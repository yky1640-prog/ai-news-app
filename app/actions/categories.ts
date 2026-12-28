"use server";

import { auth } from "@clerk/nextjs/server";
import { refresh } from "next/cache";
import { db } from "@/db";
import { categories } from "@/db/schema";

// 탭에 이미 있는 이름
const RESERVED = ["전체", "미분류"];
const MAX_LENGTH = 30;

/** 카테고리를 추가한다. 실패하면 화면에 보여 줄 오류 문구를 돌려준다. */
export async function addCategory(input: string): Promise<{ error?: string }> {
  const { userId } = await auth.protect();
  const name = String(input).trim();
  if (!name) return {};
  if (name.length > MAX_LENGTH) return { error: `카테고리 이름은 ${MAX_LENGTH}자까지 쓸 수 있습니다.` };

  const duplicated = { error: "이미 있는 카테고리입니다." };
  if (RESERVED.includes(name)) return duplicated;

  const inserted = await db
    .insert(categories)
    .values({ userId, name })
    .onConflictDoNothing()
    .returning({ id: categories.id });
  if (inserted.length === 0) return duplicated;

  refresh();
  return {};
}
