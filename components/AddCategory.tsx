"use client";

import { useState, useTransition } from "react";
import { addCategory } from "@/app/actions/categories";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const SMALL = `cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

export function AddCategory() {
  const [isOpen, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function close() {
    setOpen(false);
    setName("");
    setError(undefined);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || isPending) return;
    startTransition(async () => {
      try {
        const { error } = await addCategory(name);
        if (error) setError(error);
        else close();
      } catch (e) {
        console.error(e);
        setError("추가하지 못했습니다. 다시 시도해 주세요.");
      }
    });
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`cursor-pointer rounded-full border border-dashed border-primary/50 px-4 py-1.5 text-sm font-semibold text-primary transition hover:bg-primary-soft ${FOCUS}`}
      >
        + 카테고리 추가
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => e.key === "Escape" && !e.nativeEvent.isComposing && close()}
      className="flex flex-col gap-1"
    >
      <div className="flex flex-wrap items-center gap-2">
        <input
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(undefined);
          }}
          maxLength={30}
          aria-label="새 카테고리 이름"
          className={`rounded-full border border-line bg-surface px-4 py-1.5 text-sm ${FOCUS}`}
        />
        <button type="submit" disabled={isPending} className={SMALL}>
          추가
        </button>
        <button type="button" onClick={close} className={SMALL}>
          취소
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
