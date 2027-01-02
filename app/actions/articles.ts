"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { articles } from "@/db/schema";

/** 기사를 DB에서 삭제한다. 실패하면 화면에 보여 줄 오류 문구를 돌려준다. */
export async function deleteArticle(articleId: number): Promise<{ error?: string }> {
  const { userId } = await auth.protect();

  try {
    // 다른 사용자의 기사는 지워지지 않는다
    await db.delete(articles).where(and(eq(articles.userId, userId), eq(articles.id, Number(articleId))));
  } catch (cause) {
    console.error(cause);
    return { error: "뉴스를 삭제하지 못했습니다." };
  }

  refresh();
  return {};
}
