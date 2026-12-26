import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";

const DEFAULT_CATEGORIES = ["LLM/모델", "투자/비즈니스", "정책/규제", "제품/서비스", "연구", "기타"];

/** 사용자의 카테고리를 돌려준다. 하나도 없으면 기본 카테고리를 먼저 만든다. */
export async function getOrCreateCategories(userId: string) {
  const list = () =>
    db.select().from(categories).where(eq(categories.userId, userId)).orderBy(asc(categories.id));

  const existing = await list();
  if (existing.length > 0) return existing;

  // 동시에 두 번 요청돼도 (userId, name) 유일 제약으로 중복이 생기지 않는다
  await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES.map((name) => ({ userId, name })))
    .onConflictDoNothing();
  return list();
}
