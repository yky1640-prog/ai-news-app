import { useState, type SubmitEvent } from "react";

type Props = {
  /** 검색어를 적용한다. 빈 문자열이면 검색을 해제한다 */
  onSearch: (keyword: string) => void;
  searching: boolean;
};

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function SearchBar({ onSearch, searching }: Props) {
  const [draft, setDraft] = useState("");

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onSearch(draft.trim());
  }

  function reset() {
    setDraft("");
    onSearch("");
  }

  return (
    <form role="search" onSubmit={submit} className="ml-auto flex w-full items-center gap-2 sm:w-auto">
      <input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="키워드로 뉴스 검색"
        aria-label="뉴스 검색어"
        className={`min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 py-1.5 text-sm sm:w-56 sm:flex-none ${FOCUS}`}
      />
      <button
        type="submit"
        className={`cursor-pointer shrink-0 rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-surface hover:opacity-90 ${FOCUS}`}
      >
        검색
      </button>
      {searching && (
        <button
          type="button"
          onClick={reset}
          className={`cursor-pointer shrink-0 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft ${FOCUS}`}
        >
          초기화
        </button>
      )}
    </form>
  );
}
