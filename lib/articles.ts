import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

/** 사용자의 기사를 카테고리 이름과 함께 최신 발행일 순으로 돌려준다. */
export function getArticles(userId: string) {
  return db
    .select({
      id: articles.id,
      source: articles.source,
      url: articles.url,
      originalTitle: articles.originalTitle,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      publishedAt: articles.publishedAt,
      categoryId: articles.categoryId,
      categoryName: categories.name,
      notionPageId: articles.notionPageId,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.userId, userId))
    .orderBy(desc(articles.publishedAt));
}

export type ArticleCard = Awaited<ReturnType<typeof getArticles>>[number];
