"use client";

import { useRef, useState } from "react";
import { CategoryTabs, type CategoryFilter } from "@/components/CategoryTabs";
import { NewsCard } from "@/components/NewsCard";
import { Pagination } from "@/components/Pagination";
import type { ArticleCard } from "@/lib/articles";

type Props = {
  categories: { id: number; name: string }[];
  articles: ArticleCard[];
};

const PAGE_SIZE = 9;

const EMPTY = "mt-6 rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-muted";

export function NewsBoard({ categories, articles }: Props) {
  const [selected, setSelected] = useState<CategoryFilter>("all");
  const [requestedPage, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);
  const visible = selected === "all" ? articles : articles.filter((a) => a.categoryId === selected);
  const pageCount = Math.ceil(visible.length / PAGE_SIZE);
  // 기사 수가 줄어도 없는 페이지에 머물지 않는다
  const page = Math.min(requestedPage, Math.max(pageCount, 1));

  function selectCategory(category: CategoryFilter) {
    setSelected(category);
    setPage(1);
  }

  function changePage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div ref={topRef} className="scroll-mt-4">
      <CategoryTabs categories={categories} selected={selected} onSelect={selectCategory} />
      {visible.length === 0 ? (
        <p className={EMPTY}>
          {articles.length === 0 ? "아직 저장된 뉴스가 없습니다." : "이 카테고리에는 뉴스가 없습니다."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((article) => (
            <li key={article.id}>
              <NewsCard article={article} />
            </li>
          ))}
        </ul>
      )}
      {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onChange={changePage} />}
    </div>
  );
}
