import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";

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
  await auth.protect();

  return <p>로그인되었습니다. 뉴스 목록은 아직 준비 중입니다.</p>;
}
