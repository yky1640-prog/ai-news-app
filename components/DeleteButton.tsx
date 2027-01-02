"use client";

import { useState, useTransition } from "react";
import { deleteArticle } from "@/app/actions/articles";

type Props = { articleId: number; title: string };

export function DeleteButton({ articleId, title }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function handleClick() {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await deleteArticle(articleId);
        if (result.error) setError(result.error);
      } catch (cause) {
        console.error(cause);
        setError("뉴스를 삭제하지 못했습니다.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={`뉴스 삭제: ${title}`}
        className="-mt-2 -mr-2 ml-auto flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-primary-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span aria-hidden="true">✕</span>
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );
}
