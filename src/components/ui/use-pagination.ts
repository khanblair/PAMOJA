"use client";

import { useState } from "react";
import { clampPage } from "@/lib/pagination";

type Options = { resetKey?: string; initialPageSize?: number };

export type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

/** Slices a list into pages. A new resetKey (filters, search text) returns to page 1. */
export function usePagination<T>(items: readonly T[], options: Options = {}) {
  const { resetKey = "", initialPageSize = 10 } = options;
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [state, setState] = useState({ page: 1, key: resetKey });
  let requested = state.page;
  if (state.key !== resetKey) {
    requested = 1;
    setState({ page: 1, key: resetKey });
  }
  const page = clampPage(requested, items.length, pageSize);
  const paginationProps: PaginationProps = {
    page,
    pageSize,
    total: items.length,
    onPageChange: (next) => setState({ page: next, key: resetKey }),
    onPageSizeChange: (next) => {
      setPageSize(next);
      setState({ page: 1, key: resetKey });
    },
  };
  return { pageItems: items.slice((page - 1) * pageSize, page * pageSize), paginationProps };
}
