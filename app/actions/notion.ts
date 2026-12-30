"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { createNotionPage, NotionError } from "@/lib/notion-mcp";

/** 기사를 노션에 저장한다. 실패하면 화면에 보여 줄 오류 문구를 돌려준다. */
export async function saveToNotion(articleId: number): Promise<{ error?: string }> {
  const { userId } = await auth.protect();
  const owned = and(eq(articles.userId, userId), eq(articles.id, Number(articleId)));

  const [article] = await db
    .select({
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      url: articles.url,
      publishedAt: articles.publishedAt,
      notionPageId: articles.notionPageId,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(owned);
  if (!article) return { error: "기사를 찾지 못했습니다." };

  // 이미 저장한 기사는 노션에 다시 만들지 않는다
  if (!article.notionPageId) {
    try {
      const notionPageId = await createNotionPage({
        title: article.titleKo,
        summary: article.summaryKo,
        category: article.categoryName ?? "미분류",
        url: article.url,
        publishedAt: article.publishedAt,
      });
      await db.update(articles).set({ notionPageId }).where(owned);
    } catch (cause) {
      console.error(cause);
      return { error: cause instanceof NotionError ? cause.message : "노션에 저장하지 못했습니다." };
    }
  }

  refresh();
  return {};
}
