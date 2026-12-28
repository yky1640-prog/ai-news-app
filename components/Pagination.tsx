import { getPageItems } from "@/lib/pagination";

type Props = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

const BASE =
  "cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50";
const IDLE = `${BASE} border-line bg-surface text-primary enabled:hover:bg-primary-soft`;
const CURRENT = `${BASE} border-primary bg-primary text-surface`;

export function Pagination({ page, pageCount, onChange }: Props) {
  return (
    <nav aria-label="페이지" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={IDLE} disabled={page === 1} onClick={() => onChange(1)}>
        처음
      </button>
      <button type="button" className={IDLE} disabled={page === 1} onClick={() => onChange(page - 1)}>
        이전
      </button>
      {getPageItems(page, pageCount).map((item) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            className={item === page ? CURRENT : IDLE}
            aria-current={item === page ? "page" : undefined}
            aria-label={`${item}페이지`}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ) : (
          <span key={item} className="px-1 text-sm text-muted">
            ...
          </span>
        ),
      )}
      <button type="button" className={IDLE} disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        다음
      </button>
      <button type="button" className={IDLE} disabled={page === pageCount} onClick={() => onChange(pageCount)}>
        끝
      </button>
    </nav>
  );
}
