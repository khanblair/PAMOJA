"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, Eye, EyeOff, Search, Users } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { countryName } from "@/data/countries";

const REVEAL_MS = 30_000;

function downloadCsv(csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `pamoja-register-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function FansPage() {
  const app = useApp();
  const actor = app.session;
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [stadiumId, setStadiumId] = useState("");
  const [country, setCountry] = useState("");
  const [searchError, setSearchError] = useState("");
  const [notice, setNotice] = useState("");
  const [revealId, setRevealId] = useState<string | null>(null);
  const [revealReason, setRevealReason] = useState("");
  const [revealed, setRevealed] = useState<{ id: string; phone: string; until: number } | null>(
    null,
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [fullNumbers, setFullNumbers] = useState(false);
  const [exportReason, setExportReason] = useState("");
  const [safetyWork, setSafetyWork] = useState(false);
  const filters = {
    stadiumId: stadiumId || undefined,
    country: country || undefined,
    query: query || undefined,
  };
  const rows = actor?.role === "org" ? app.service.listVisible(actor, filters) : [];
  const visible = actor?.role === "org" ? app.service.listVisible(actor) : [];
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor?.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));

  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => setRevealed(null), Math.max(0, revealed.until - Date.now()));
    return () => clearTimeout(timer);
  }, [revealed]);

  function runSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!actor || actor.role !== "org") return;
    const result = app.service.search(actor, searchText, {
      stadiumId: stadiumId || undefined,
      country: country || undefined,
    });
    if (!result.ok) {
      setSearchError(app.t("searchHint"));
      setNotice(app.t("errorGeneric"));
      return;
    }
    setQuery(searchText.trim());
    setSearchError("");
  }

  function reveal() {
    if (!actor || actor.role !== "org" || !revealId) return;
    const result = app.service.revealPhone(actor, revealId, revealReason);
    if (result.ok)
      setRevealed({ id: revealId, phone: result.value, until: Date.now() + REVEAL_MS });
    else setNotice(app.t("errorGeneric"));
    setRevealId(null);
    setRevealReason("");
  }

  function exportRows() {
    if (!actor || actor.role !== "org") return;
    const result = app.service.exportCsv(actor, filters, {
      includeFullPhone: fullNumbers,
      reason: exportReason,
    });
    if (result.ok) {
      downloadCsv(result.value);
      setNotice(`${app.t("export")}: ${rows.length}`);
      setExportOpen(false);
      setFullNumbers(false);
      setExportReason("");
      setSafetyWork(false);
    } else setNotice(app.t("errorGeneric"));
  }

  return (
    <div className="container page">
      <PageHeader
        title={app.t("fans")}
        description={app.t("searchHint")}
        actions={<Button onClick={() => setExportOpen(true)}>{app.t("export")}</Button>}
      />
      {notice && (
        <div
          className={`alert ${notice === app.t("errorGeneric") ? "error" : "info"}`}
          role={notice === app.t("errorGeneric") ? "alert" : "status"}
        >
          {notice}
        </div>
      )}
      <form className="toolbar" onSubmit={runSearch}>
        <div className="field search-field">
          <label htmlFor="fan-search">{app.t("searchLabel")}</label>
          <div className="input-with-icon">
            <Search size={18} aria-hidden="true" />
            <input
              className="filter-input"
              id="fan-search"
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              aria-describedby="search-error"
            />
          </div>
          {searchError && (
            <span id="search-error" className="field-error" role="alert">
              {searchError}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="fan-stadium">{app.t("stadium")}</label>
          <Select
            id="fan-stadium"
            value={stadiumId}
            onChange={setStadiumId}
            options={[
              { value: "", label: app.t("allStadiums") },
              ...stadiums.map((entry) => ({ value: entry.id, label: entry.name })),
              { value: "unassigned", label: app.t("unassigned") },
            ]}
          />
        </div>
        <div className="field">
          <label htmlFor="fan-country">{app.t("country")}</label>
          <Select
            id="fan-country"
            value={country}
            onChange={setCountry}
            options={[
              { value: "", label: app.t("allCountries") },
              ...[...new Set(visible.map((entry) => entry.country))].map((entry) => ({
                value: entry,
                label: countryName(entry),
              })),
            ]}
          />
        </div>
        <Button variant="primary" type="submit">
          {app.t("searchLabel")}
        </Button>
        {(query || stadiumId || country) && (
          <Button
            variant="quiet"
            onClick={() => {
              setSearchText("");
              setQuery("");
              setStadiumId("");
              setCountry("");
            }}
          >
            {app.t("clearFilters")}
          </Button>
        )}
      </form>
      <p className="muted result-count">
        {rows.length} {app.t("fans")}
      </p>
      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        caption={app.t("fans")}
        resetKey={`${query}|${stadiumId}|${country}`}
        initialPageSize={10}
        columns={[
          {
            id: "ticket",
            header: app.t("ticketCode"),
            className: "mono",
            cell: (row) => row.ticketCode,
          },
          {
            id: "match",
            header: app.t("match"),
            cell: (row) =>
              app.data.matches.find((entry) => entry.id === row.matchId)?.label ??
              row.otherMatch?.venue ??
              app.t("otherMatch"),
          },
          {
            id: "country",
            header: app.t("country"),
            cell: (row) => countryName(row.country),
          },
          {
            id: "phone",
            header: app.t("phone"),
            className: "mono",
            cell: (row) => {
              const shownPhone = revealed?.id === row.id ? revealed.phone : null;
              if (shownPhone) return shownPhone;
              return (
                <>
                  <span className="sr-only">{`${app.t("masked")}, ${row.phone.slice(-3)}`}</span>
                  <span aria-hidden="true">{row.phone}</span>
                </>
              );
            },
          },
          {
            id: "status",
            header: app.t("status"),
            cell: () => <StatusBadge tone="success">{app.t("registered")}</StatusBadge>,
          },
          {
            id: "reveal",
            header: app.t("reveal"),
            cell: (row) => {
              const shownPhone = revealed?.id === row.id ? revealed.phone : null;
              return (
                <div className="chip-row">
                  {shownPhone ? (
                    <>
                      <Button
                        size="sm"
                        icon={Copy}
                        onClick={() =>
                          navigator.clipboard
                            .writeText(shownPhone)
                            .then(() => setNotice(app.t("copy")))
                            .catch(() => setNotice(app.t("errorGeneric")))
                        }
                      >
                        {app.t("copy")}
                      </Button>
                      <Button
                        size="sm"
                        variant="quiet"
                        icon={EyeOff}
                        onClick={() => setRevealed(null)}
                      >
                        {app.t("hide")}
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" icon={Eye} onClick={() => setRevealId(row.id)}>
                      {app.t("reveal")}
                    </Button>
                  )}
                </div>
              );
            },
          },
        ]}
        emptyState={
          <EmptyState
            icon={Users}
            title={app.t("noResults")}
            action={
              <Button
                onClick={() => {
                  setSearchText("");
                  setQuery("");
                  setStadiumId("");
                  setCountry("");
                }}
              >
                {app.t("clearFilters")}
              </Button>
            }
          />
        }
      />
      <ConfirmDialog
        open={Boolean(revealId)}
        title={app.t("reveal")}
        description={app.t("revealConfirmText")}
        confirmLabel={app.t("reveal")}
        onClose={() => setRevealId(null)}
        onConfirm={reveal}
      >
        <div className="field">
          <label htmlFor="reveal-reason">{app.t("reason")}</label>
          <input
            id="reveal-reason"
            type="text"
            maxLength={120}
            value={revealReason}
            onChange={(event) => setRevealReason(event.target.value)}
          />
          <span className="field-hint">{app.t("optional")}</span>
        </div>
      </ConfirmDialog>
      <ConfirmDialog
        open={exportOpen}
        title={app.t("exportTitle")}
        description={`${app.t("exportText")} ${rows.length} ${app.t("fans")}.`}
        confirmLabel={app.t("download")}
        onClose={() => setExportOpen(false)}
        onConfirm={exportRows}
        disabled={fullNumbers && (!safetyWork || !exportReason.trim())}
      >
        <label className="check-row">
          <input
            type="checkbox"
            checked={fullNumbers}
            onChange={(event) => setFullNumbers(event.target.checked)}
          />
          {app.t("fullNumbers")}
        </label>
        {fullNumbers && (
          <>
            <div className="field">
              <label htmlFor="export-reason">{app.t("reason")}</label>
              <input
                id="export-reason"
                type="text"
                maxLength={120}
                value={exportReason}
                onChange={(event) => setExportReason(event.target.value)}
              />
            </div>
            <label className="check-row">
              <input
                type="checkbox"
                checked={safetyWork}
                onChange={(event) => setSafetyWork(event.target.checked)}
              />
              {app.t("safetyWork")}
            </label>
          </>
        )}
      </ConfirmDialog>
    </div>
  );
}
