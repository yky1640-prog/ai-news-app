"use server";

import { auth } from "@clerk/nextjs/server";
import { refresh } from "next/cache";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { readFeeds } from "@/lib/rss";

export type FetchNewsResult = { added: number; failedFeeds: string[]; error?: string };

export async function fetchNews(): Promise<FetchNewsResult> {
  const { userId } = await auth.protect();
  const { items, failedFeeds } = await readFeeds();
  if (items.length === 0) return { added: 0, failedFeeds };

  // 중복은 (userId, url) 유일 제약으로 거른다
  const inserted = await db
    .insert(articles)
    .values(
      items.map((item) => ({
        userId,
        source: item.source,
        url: item.url,
        originalTitle: item.originalTitle,
        author: item.author,
        // 번역·요약(lib/claude.ts)을 붙이기 전까지 원문 제목과 요약을 임시로 넣는다
        titleKo: item.originalTitle,
        summaryKo: item.excerpt,
        publishedAt: item.publishedAt,
      })),
    )
    .onConflictDoNothing({ target: [articles.userId, articles.url] })
    .returning({ id: articles.id });

  refresh();
  return { added: inserted.length, failedFeeds };
}
