"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { getOrCreateCategories } from "@/lib/categories";
import { summarizeArticles } from "@/lib/claude";
import { readFeeds } from "@/lib/rss";

export type FetchNewsResult = { added: number; failedFeeds: string[]; error?: string };

export async function fetchNews(): Promise<FetchNewsResult> {
  const { userId } = await auth.protect();
  const { items, failedFeeds } = await readFeeds();

  // 비용 관리: 이미 저장한 기사는 Claude에 보내지 않는다
  const saved = items.length
    ? await db
        .select({ url: articles.url })
        .from(articles)
        .where(and(eq(articles.userId, userId), inArray(articles.url, items.map((item) => item.url))))
    : [];
  const savedUrls = new Set(saved.map((row) => row.url));
  const newItems = items.filter((item) => !savedUrls.has(item.url));
  if (newItems.length === 0) return { added: 0, failedFeeds };

  if (!process.env.ANTHROPIC_API_KEY) {
    return { added: 0, failedFeeds, error: "ANTHROPIC_API_KEY가 없어 기사를 번역할 수 없습니다. .env.local에 추가해 주세요." };
  }

  const categories = await getOrCreateCategories(userId);
  let summaries;
  try {
    summaries = await summarizeArticles(newItems, categories.map((c) => c.name));
  } catch (error) {
    console.error(error);
    return { added: 0, failedFeeds, error: "번역·요약에 실패했습니다. 잠시 후 다시 시도해 주세요." };
  }
  if (summaries.length === 0) return { added: 0, failedFeeds };

  const categoryIds = new Map(categories.map((c) => [c.name, c.id]));
  const inserted = await db
    .insert(articles)
    .values(
      summaries.map(({ item, titleKo, summaryKo, category }) => ({
        userId,
        source: item.source,
        url: item.url,
        originalTitle: item.originalTitle,
        author: item.author,
        titleKo,
        summaryKo,
        categoryId: categoryIds.get(category) ?? null,
        publishedAt: item.publishedAt,
      })),
    )
    .onConflictDoNothing()
    .returning({ id: articles.id });

  refresh();
  return { added: inserted.length, failedFeeds };
}
