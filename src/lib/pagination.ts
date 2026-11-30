export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

export type PageToken = number | "gap-start" | "gap-end";

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function clampPage(page: number, total: number, pageSize: number): number {
  return Math.min(Math.max(1, page), pageCount(total, pageSize));
}

export function pageRange(
  page: number,
  total: number,
  pageSize: number,
): { from: number; to: number } {
  if (total === 0) return { from: 0, to: 0 };
  return { from: (page - 1) * pageSize + 1, to: Math.min(total, page * pageSize) };
}

/** Page numbers to show: the first, the last, and a window around the current page. */
export function pageTokens(page: number, count: number): PageToken[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(page - 1, count - 4));
  const end = Math.min(count - 1, Math.max(page + 1, 5));
  const tokens: PageToken[] = [1];
  if (start > 2) tokens.push("gap-start");
  for (let number = start; number <= end; number++) tokens.push(number);
  if (end < count - 1) tokens.push("gap-end");
  tokens.push(count);
  return tokens;
}
