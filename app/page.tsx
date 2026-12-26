import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import { getOrCreateCategories } from "@/lib/categories";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <NewsHome />
      </Suspense>
    </main>
  );
}

async function NewsHome() {
  // 로그인하지 않았으면 /sign-in으로 보낸다
  const { userId } = await auth.protect();
  const categories = await getOrCreateCategories(userId);

  return (
    <div className="flex flex-col items-center gap-4">
      <ul aria-label="카테고리" className="flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <li key={category.id} className="rounded-full border px-3 py-1 text-sm">
            {category.name}
          </li>
        ))}
      </ul>
      <p>뉴스 목록은 아직 준비 중입니다.</p>
    </div>
  );
}
