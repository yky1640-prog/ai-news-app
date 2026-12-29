"use server";

import { auth } from "@clerk/nextjs/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { getOrCreateCategories } from "@/lib/categories";
import { summarizeArticles } from "@/lib/claude";
import { readFeeds, type FeedItem } from "@/lib/rss";

export type FetchNewsResult = { added: number; failedFeeds: string[]; error?: string };

// Claude 호출 한 번에 보내는 최대 기사 수
const BATCH_SIZE = 30;

// id가 있으면 저장돼 있지만 아직 번역하지 않은 기사
type Target =
  | (FeedItem & { id?: undefined })
  | { id: number; originalTitle: string; excerpt: string; categoryId: number | null };

export async function fetchNews(): Promise<FetchNewsResult> {
  const { userId } = await auth.protect();
  const { items, failedFeeds } = await readFeeds();

  // 이미 저장한 기사는 Claude에 다시 보내지 않는다
  const saved = items.length
    ? await db
        .select({ url: articles.url })
        .from(articles)
        .where(and(eq(articles.userId, userId), inArray(articles.url, items.map((item) => item.url))))
    : [];
  const savedUrls = new Set(saved.map(({ url }) => url));
  const newItems = items.filter((item) => !savedUrls.has(item.url));

  // 번역 전에 저장한 기사는 남는 자리만큼 함께 처리한다. 이때 summaryKo에는 RSS 발췌가 들어 있다.
  const room = Math.max(BATCH_SIZE - newItems.length, 0);
  const untranslated = room
    ? await db
        .select({
          id: articles.id,
          originalTitle: articles.originalTitle,
          excerpt: articles.summaryKo,
          categoryId: articles.categoryId,
        })
        .from(articles)
        .where(and(eq(articles.userId, userId), eq(articles.titleKo, articles.originalTitle)))
        .orderBy(desc(articles.publishedAt))
        .limit(room)
    : [];

  const targets: Target[] = [...newItems, ...untranslated];
  if (targets.length === 0) return { added: 0, failedFeeds };

  const categories = await getOrCreateCategories(userId);
  const categoryIds = new Map(categories.map(({ id, name }) => [name, id]));

  let added = 0;
  let error: string | undefined;

  // 묶음마다 저장하므로, 뒤의 호출이 실패해도 앞에서 번역한 기사는 남는다
  for (let start = 0; start < targets.length; start += BATCH_SIZE) {
    let results;
    try {
      results = await summarizeArticles(targets.slice(start, start + BATCH_SIZE), [...categoryIds.keys()]);
    } catch (cause) {
      console.error(cause);
      error = "뉴스를 번역하지 못했습니다. 다시 시도해 주세요.";
      break;
    }

    const inserts: (typeof articles.$inferInsert)[] = [];
    for (const { item, titleKo, summaryKo, category } of results) {
      // 목록에 없는 '미분류'는 null이 된다
      const categoryId = categoryIds.get(category) ?? null;
      if (item.id === undefined) {
        const { source, url, originalTitle, author, publishedAt } = item;
        inserts.push({ userId, source, url, originalTitle, author, publishedAt, titleKo, summaryKo, categoryId });
      } else {
        await db
          .update(articles)
          .set({ titleKo, summaryKo, categoryId: item.categoryId ?? categoryId })
          .where(and(eq(articles.userId, userId), eq(articles.id, item.id)));
      }
    }

    if (inserts.length > 0) {
      // 동시에 두 번 눌러도 (userId, url) 유일 제약으로 중복이 생기지 않는다
      const inserted = await db
        .insert(articles)
        .values(inserts)
        .onConflictDoNothing({ target: [articles.userId, articles.url] })
        .returning({ id: articles.id });
      added += inserted.length;
    }
  }

  refresh();
  return { added, failedFeeds, error };
}
