import { AddCategory } from "@/components/AddCategory";

/** "all"은 전체, null은 미분류, 숫자는 카테고리 id */
export type CategoryFilter = "all" | number | null;

type Props = {
  categories: { id: number; name: string }[];
  selected: CategoryFilter;
  onSelect: (filter: CategoryFilter) => void;
};

const BASE =
  "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function CategoryTabs({ categories, selected, onSelect }: Props) {
  const tabs: { value: CategoryFilter; label: string }[] = [
    { value: "all", label: "전체" },
    ...categories.map(({ id, name }) => ({ value: id, label: name })),
    { value: null, label: "미분류" },
  ];

  return (
    <div role="group" aria-label="카테고리 필터" className="flex flex-1 basis-96 flex-wrap items-center gap-2">
      {tabs.map(({ value, label }) => (
        <button
          key={value ?? "none"}
          type="button"
          aria-pressed={selected === value}
          onClick={() => onSelect(value)}
          className={`${BASE} ${
            selected === value
              ? "border-primary bg-primary text-surface"
              : "border-line bg-surface text-muted hover:border-primary/40 hover:text-foreground"
          }`}
        >
          {label}
        </button>
      ))}
      <AddCategory />
    </div>
  );
}
