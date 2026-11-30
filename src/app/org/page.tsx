"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { BarChart } from "@/components/org/bar-chart";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { countryName } from "@/data/countries";
import { isoToEat, todayEat } from "@/lib/calendar";

export default function OrganizerDashboard() {
  const app = useApp();
  const [stadiumId, setStadiumId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [country, setCountry] = useState("");
  const actor = app.session;
  if (!actor || actor.role !== "org") return null;
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const visible = app.service.listVisible(actor);
  const filtered = app.service.listVisible(actor, {
    stadiumId: stadiumId || undefined,
    matchId: matchId || undefined,
    country: country || undefined,
  });
  const byStadium: Record<string, number> = {};
  const byCountry: Record<string, number> = {};
  filtered.forEach((entry) => {
    const label =
      app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name ?? app.t("unassigned");
    byStadium[label] = (byStadium[label] ?? 0) + 1;
    const countryLabel = countryName(entry.country);
    byCountry[countryLabel] = (byCountry[countryLabel] ?? 0) + 1;
  });
  const today = todayEat();
  const stats = [
    [app.t("registered"), filtered.length],
    [app.t("today"), filtered.filter((entry) => isoToEat(entry.createdAt)?.date === today).length],
    [app.t("countries"), Object.keys(byCountry).length],
    [
      app.t("stadiumsCount"),
      Object.keys(byStadium).filter((item) => item !== app.t("unassigned")).length,
    ],
  ] as const;
  return (
    <div className="container page">
      <PageHeader
        title={app.t("dashboard")}
        description={app.t("orgRoleText")}
        actions={
          <ButtonLink href="/org/broadcasts/" variant="primary">
            {app.t("sendBroadcast")}
          </ButtonLink>
        }
      />
      <div className="toolbar">
        <div className="chip-row">
          <div className="field">
            <label htmlFor="dash-stadium">{app.t("stadium")}</label>
            <Select
              id="dash-stadium"
              value={stadiumId}
              onChange={(value) => {
                setStadiumId(value);
                setMatchId("");
              }}
              options={[
                { value: "", label: app.t("allStadiums") },
                ...stadiums.map((entry) => ({ value: entry.id, label: entry.name })),
                { value: "unassigned", label: app.t("unassigned") },
              ]}
            />
          </div>
          <div className="field">
            <label htmlFor="dash-match">{app.t("match")}</label>
            <Select
              id="dash-match"
              value={matchId}
              onChange={setMatchId}
              options={[
                { value: "", label: app.t("allMatches") },
                ...app.data.matches
                  .filter((entry) => !stadiumId || entry.stadiumId === stadiumId)
                  .filter((entry) => stadiums.some((stadium) => stadium.id === entry.stadiumId))
                  .map((entry) => ({ value: entry.id, label: entry.label })),
              ]}
            />
          </div>
          <div className="field">
            <label htmlFor="dash-country">{app.t("country")}</label>
            <Select
              id="dash-country"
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
        </div>
        {(stadiumId || matchId || country) && (
          <Button
            variant="quiet"
            onClick={() => {
              setStadiumId("");
              setMatchId("");
              setCountry("");
            }}
          >
            {app.t("clearFilters")}
          </Button>
        )}
      </div>
      <div className="stats-grid">
        {stats.map(([label, number], index) => (
          <div className={`stat ${index === 0 ? "primary" : ""}`} key={label}>
            <span className="label">{label}</span>
            <strong className="number">{number}</strong>
          </div>
        ))}
      </div>
      <p className="muted dashboard-note">
        {app.t("unassigned")}: {visible.filter((entry) => !entry.stadiumId).length}
      </p>
      {filtered.length ? (
        <div className="two-col">
          <BarChart title={app.t("byStadium")} counts={byStadium} />
          <BarChart title={app.t("byCountry")} counts={byCountry} />
        </div>
      ) : (
        <EmptyState
          icon={BarChart3}
          title={app.t("noResults")}
          action={
            <Button
              onClick={() => {
                setStadiumId("");
                setMatchId("");
                setCountry("");
              }}
            >
              {app.t("clearFilters")}
            </Button>
          }
        />
      )}
    </div>
  );
}
