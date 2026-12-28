"use client";

import { useState, useTransition } from "react";
import { fetchNews, type FetchNewsResult } from "@/app/actions/news";

export function FetchButton() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<FetchNewsResult | null>(null);

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      try {
        setResult(await fetchNews());
      } catch (error) {
        console.error(error);
        setResult({ added: 0, failedFeeds: [], error: "뉴스를 가져오지 못했습니다. 다시 시도해 주세요." });
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-2 text-sm">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="cursor-pointer rounded-lg bg-primary px-4 py-2 font-semibold text-surface hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "가져오는 중…" : "뉴스 가져오기"}
      </button>
      {result?.failedFeeds.map((name) => (
        <p key={name} role="alert" className="text-danger">
          {name} 피드를 읽지 못했습니다.
        </p>
      ))}
      {result?.error ? (
        <p role="alert" className="text-danger">
          {result.error}
        </p>
      ) : (
        result && (
          <p role="status" className="text-muted">
            새 기사 {result.added}건을 추가했습니다.
          </p>
        )
      )}
    </div>
  );
}
