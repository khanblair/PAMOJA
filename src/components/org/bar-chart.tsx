"use client";

import { useApp } from "@/components/shell/app-provider";

export function BarChart({
  title,
  counts,
  emptyText,
}: {
  title: string;
  counts: Record<string, number>;
  emptyText?: string;
}) {
  const { t } = useApp();
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 10);
  if (sorted.length > 10)
    top.push([t("other"), sorted.slice(10).reduce((total, item) => total + item[1], 0)]);
  const max = Math.max(1, ...top.map((item) => item[1]));
  const summary = top.map(([label, count]) => [label, count].join(" ")).join(", ");
  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
      {top.length ? (
        <div role="img" aria-label={`${title}: ${summary}`}>
          {top.map(([label, count]) => (
            <div className="bar-row" key={label}>
              <span title={label}>{label}</span>
              <span className="bar-track">
                <span
                  className="bar-fill"
                  style={{ display: "block", width: `${(count / max) * 100}%` }}
                />
              </span>
              <span className="mono">{count}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">{emptyText ?? t("noResults")}</p>
      )}
    </section>
  );
}
