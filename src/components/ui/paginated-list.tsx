"use client";

import type { ReactNode } from "react";
import { Pagination } from "./pagination";
import { usePagination } from "./use-pagination";

type PaginatedListProps<T> = {
  items: readonly T[];
  itemKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  emptyState: ReactNode;
  label?: string;
  resetKey?: string;
  initialPageSize?: number;
};

/** A paginated list of cards or rows. */
export function PaginatedList<T>({
  items,
  itemKey,
  renderItem,
  emptyState,
  label,
  resetKey,
  initialPageSize,
}: PaginatedListProps<T>) {
  const { pageItems, paginationProps } = usePagination(items, { resetKey, initialPageSize });
  if (items.length === 0) return <>{emptyState}</>;
  return (
    <div className="paginated">
      <ul className="stack-list" aria-label={label}>
        {pageItems.map((item) => (
          <li key={itemKey(item)}>{renderItem(item)}</li>
        ))}
      </ul>
      <Pagination {...paginationProps} />
    </div>
  );
}
