"use client";

import { useState } from "react";
import { CategoryTabs, type CategoryFilter } from "@/components/CategoryTabs";
import { NewsCard } from "@/components/NewsCard";
import type { ArticleCard } from "@/lib/articles";

type Props = {
  categories: { id: number; name: string }[];
  articles: ArticleCard[];
};

const EMPTY = "mt-6 rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-muted";

export function NewsBoard({ categories, articles }: Props) {
  const [selected, setSelected] = useState<CategoryFilter>("all");
  const visible = selected === "all" ? articles : articles.filter((a) => a.categoryId === selected);

  return (
    <>
      <CategoryTabs categories={categories} selected={selected} onSelect={setSelected} />
      {visible.length === 0 ? (
        <p className={EMPTY}>
          {articles.length === 0 ? "아직 저장된 뉴스가 없습니다." : "이 카테고리에는 뉴스가 없습니다."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((article) => (
            <li key={article.id}>
              <NewsCard article={article} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
