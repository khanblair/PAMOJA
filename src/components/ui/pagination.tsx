"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { fill } from "@/lib/i18n";
import { PAGE_SIZE_OPTIONS, pageCount, pageRange, pageTokens } from "@/lib/pagination";
import { IconButton } from "./icon-button";
import { Select } from "./select";
import type { PaginationProps } from "./use-pagination";

type Props = PaginationProps & { pageSizeOptions?: readonly number[] };

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: Props) {
  const { t } = useApp();
  if (total === 0) return null;
  const count = pageCount(total, pageSize);
  const { from, to } = pageRange(page, total, pageSize);
  const first = page <= 1;
  const last = page >= count;
  return (
    <nav className="pagination" aria-label={t("paginationLabel")}>
      <p className="pagination-range" aria-live="polite">
        {fill(t("showingRange"), { from, to, total })}
      </p>
      <div className="pagination-controls">
        <IconButton
          className="page-edge"
          label={t("firstPage")}
          icon={ChevronsLeft}
          disabled={first}
          onClick={() => onPageChange(1)}
        />
        <IconButton
          label={t("previousPage")}
          icon={ChevronLeft}
          disabled={first}
          onClick={() => onPageChange(page - 1)}
        />
        <span className="pagination-mobile">{fill(t("pageOfTotal"), { page, total: count })}</span>
        <ol className="page-numbers">
          {pageTokens(page, count).map((token) =>
            typeof token === "number" ? (
              <li key={token}>
                <button
                  type="button"
                  className="page-button"
                  aria-current={token === page ? "page" : undefined}
                  aria-label={fill(t("goToPage"), { page: token })}
                  onClick={() => onPageChange(token)}
                >
                  {token}
                </button>
              </li>
            ) : (
              <li key={token} className="page-gap" aria-hidden="true">
                …
              </li>
            ),
          )}
        </ol>
        <IconButton
          label={t("nextPage")}
          icon={ChevronRight}
          disabled={last}
          onClick={() => onPageChange(page + 1)}
        />
        <IconButton
          className="page-edge"
          label={t("lastPage")}
          icon={ChevronsRight}
          disabled={last}
          onClick={() => onPageChange(count)}
        />
      </div>
      <div className="pagination-size">
        <span>{t("rowsPerPage")}</span>
        <Select
          size="sm"
          aria-label={t("rowsPerPage")}
          value={String(pageSize)}
          onChange={(value) => onPageSizeChange(Number(value))}
          options={pageSizeOptions.map((option) => ({
            value: String(option),
            label: String(option),
          }))}
        />
      </div>
    </nav>
  );
}
