"use client";

import type { ReactNode } from "react";
import { Pagination } from "./pagination";
import { usePagination } from "./use-pagination";

export type DataColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "end";
  className?: string;
};

type DataTableProps<T> = {
  columns: DataColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  caption: string;
  emptyState: ReactNode;
  resetKey?: string;
  initialPageSize?: number;
};

/** A paginated table. On phones each row becomes a labelled card. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  emptyState,
  resetKey,
  initialPageSize,
}: DataTableProps<T>) {
  const { pageItems, paginationProps } = usePagination(rows, { resetKey, initialPageSize });
  if (rows.length === 0) return <>{emptyState}</>;
  return (
    <div className="data-table">
      <div className="table-wrap">
        <table className="table responsive-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.id} scope="col" className={cellClass(column)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageItems.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.id} data-label={column.header} className={cellClass(column)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination {...paginationProps} />
    </div>
  );
}

function cellClass<T>(column: DataColumn<T>): string | undefined {
  return (
    [column.align === "end" ? "align-end" : "", column.className].filter(Boolean).join(" ") ||
    undefined
  );
}
