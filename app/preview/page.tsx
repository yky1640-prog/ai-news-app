import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { NewsCard } from "@/components/NewsCard";
import { getArticles } from "@/lib/articles";

// 디자인 확인용. 개발 서버에서만 열리고, 로그인 없이 예제 데이터(user_example)만 보여 준다.
export default function PreviewPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold">최신 AI 뉴스</h1>
      <p className="mt-1 text-muted">해외 AI 소식을 한국어 요약으로 빠르게 읽어 보세요.</p>
      <Suspense fallback={<p className="mt-8 text-muted">불러오는 중…</p>}>
        <ExampleList />
      </Suspense>
    </main>
  );
}

async function ExampleList() {
  await connection();
  if (process.env.NODE_ENV !== "development") notFound();
  const articles = await getArticles("user_example");

  return (
    <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => (
        <li key={article.id}>
          <NewsCard article={article} />
        </li>
      ))}
    </ul>
  );
}
