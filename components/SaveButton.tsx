"use client";

import { useState, useTransition } from "react";
import { saveToNotion } from "@/app/actions/notion";

type Props = { articleId: number; title: string; saved: boolean };

export function SaveButton({ articleId, title, saved }: Props) {
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();
  const isSaved = saved || done;

  function handleClick() {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await saveToNotion(articleId);
        if (result.error) setError(result.error);
        else setDone(true);
      } catch (cause) {
        console.error(cause);
        setError("노션에 저장하지 못했습니다.");
      }
    });
  }

  const label = isPending ? "저장 중…" : isSaved ? "저장됨 ✓" : error ? "다시 시도" : "뉴스 저장";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending || isSaved}
        aria-label={`${label}: ${title}`}
        className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {label}
      </button>
      {error && !isSaved && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
