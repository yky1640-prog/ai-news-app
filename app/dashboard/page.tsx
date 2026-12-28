import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import { FetchButton } from "@/components/FetchButton";
import { NewsBoard } from "@/components/NewsBoard";
import { getArticles } from "@/lib/articles";
import { getOrCreateCategories } from "@/lib/categories";

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">최신 AI 뉴스</h1>
          <p className="mt-1 text-muted">해외 AI 소식을 한국어 요약으로 빠르게 읽어 보세요.</p>
        </div>
        <FetchButton />
      </div>
      <Suspense fallback={<p className="mt-8 text-muted">불러오는 중…</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

async function Dashboard() {
  // 로그인하지 않았으면 /sign-in으로 보낸다
  const { userId } = await auth.protect();
  // 첫 로그인이면 기본 카테고리를 만든다
  const [categories, articles] = await Promise.all([getOrCreateCategories(userId), getArticles(userId)]);

  return <NewsBoard categories={categories.map(({ id, name }) => ({ id, name }))} articles={articles} />;
}
