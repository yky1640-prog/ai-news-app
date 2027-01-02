import { DeleteButton } from "@/components/DeleteButton";
import { SaveButton } from "@/components/SaveButton";
import type { ArticleCard } from "@/lib/articles";
import { SOURCE_NAMES } from "@/lib/sources";

const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeZone: "Asia/Seoul" });

export function NewsCard({ article }: { article: ArticleCard }) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:border-primary/40 hover:shadow-md">
      <div className="flex flex-wrap items-start gap-2">
        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          {article.categoryName ?? "미분류"}
        </span>
        <DeleteButton articleId={article.id} title={article.titleKo} />
      </div>
      <h2 className="text-lg font-bold leading-snug">{article.titleKo}</h2>
      <p className="text-[15px] leading-7 text-muted">{article.summaryKo}</p>
      <footer className="mt-auto flex flex-col gap-3 border-t border-line pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted">
            {SOURCE_NAMES[article.source]} ·{" "}
            <time dateTime={article.publishedAt.toISOString()}>{dateFormat.format(article.publishedAt)}</time>
          </p>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`원문 보기: ${article.titleKo}`}
            className="shrink-0 font-semibold text-primary hover:underline"
          >
            원문 보기 ↗
          </a>
        </div>
        <SaveButton articleId={article.id} title={article.titleKo} saved={article.notionPageId !== null} />
      </footer>
    </article>
  );
}
