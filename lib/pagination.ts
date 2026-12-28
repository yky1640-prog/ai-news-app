const SIBLINGS = 2;

export type PageItem = number | "start-ellipsis" | "end-ellipsis";

/** 첫 페이지, 마지막 페이지, 현재 페이지 앞뒤 2개를 보여 주고 끊긴 곳은 줄임표로 표시한다. */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  const first = Math.max(2, page - SIBLINGS);
  const last = Math.min(pageCount - 1, page + SIBLINGS);
  const items: PageItem[] = [1];

  if (first > 2) items.push("start-ellipsis");
  for (let number = first; number <= last; number++) items.push(number);
  if (last < pageCount - 1) items.push("end-ellipsis");
  if (pageCount > 1) items.push(pageCount);

  return items;
}
