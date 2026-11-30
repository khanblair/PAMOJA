"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PaginatedList } from "@/components/ui/paginated-list";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Incident } from "@/types";

export default function IncidentsPage() {
  const app = useApp();
  const actor = app.session;
  const incidents =
    actor?.role === "org"
      ? app.service
          .listIncidents(actor)
          .slice()
          .sort(
            (a, b) =>
              Number(b.status === "open") - Number(a.status === "open") ||
              b.createdAt.localeCompare(a.createdAt),
          )
      : [];
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor?.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const [stadiumId, setStadiumId] = useState("");
  const [kind, setKind] = useState<Incident["kind"]>("other");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const kindLabels: Record<Incident["kind"], string> = {
    help_request: app.t("kindHelpRequest"),
    lost_child: app.t("lostChild"),
    medical: app.t("medical"),
    fixture_change: app.t("kindFixtureChange"),
    other: app.t("other"),
  };

  function createIncident() {
    if (!actor || actor.role !== "org") return;
    const result = app.service.createIncident(actor, {
      stadiumId: stadiumId || stadiums[0]?.id || "",
      kind,
      note,
    });
    setNotice(result.ok ? app.t("incidents") : app.t("errorGeneric"));
    if (result.ok) setNote("");
  }

  function updateIncident(id: string, status: Incident["status"]) {
    if (!actor || actor.role !== "org") return;
    const result = app.service.updateIncident(actor, id, status);
    setNotice(result.ok ? app.t(status) : app.t("errorGeneric"));
  }

  return (
    <div className="container page">
      <PageHeader title={app.t("incidents")} description={app.t("orgRoleText")} />
      {notice && (
        <div
          className={`alert ${notice === app.t("errorGeneric") ? "error" : "info"}`}
          role={notice === app.t("errorGeneric") ? "alert" : "status"}
        >
          {notice}
        </div>
      )}
      <div className="two-col incident-layout">
        <section className="panel">
          <h2 className="panel-title">{app.t("incidents")}</h2>
          <PaginatedList
            items={incidents}
            itemKey={(entry) => entry.id}
            label={app.t("incidents")}
            renderItem={(entry) => (
              <>
                <div className="toolbar">
                  <strong>{kindLabels[entry.kind]}</strong>
                  <StatusBadge
                    tone={
                      entry.status === "open"
                        ? "danger"
                        : entry.status === "acknowledged"
                          ? "info"
                          : "success"
                    }
                  >
                    {app.t(entry.status)}
                  </StatusBadge>
                </div>
                <p>{entry.note}</p>
                <small>
                  {app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name ??
                    app.t("unassigned")}
                </small>
                <div className="field">
                  <label htmlFor={`incident-${entry.id}`}>{app.t("status")}</label>
                  <Select
                    id={`incident-${entry.id}`}
                    value={entry.status}
                    onChange={(value) => updateIncident(entry.id, value as Incident["status"])}
                    options={[
                      { value: "open", label: app.t("open") },
                      { value: "acknowledged", label: app.t("acknowledged") },
                      { value: "closed", label: app.t("closed") },
                    ]}
                  />
                </div>
              </>
            )}
            emptyState={<EmptyState icon={TriangleAlert} title={app.t("noIncidents")} />}
          />
        </section>
        <section className="panel form-stack">
          <h2>
            {app.t("add")} {app.t("incidents")}
          </h2>
          <div className="field">
            <label htmlFor="incident-stadium">{app.t("stadium")}</label>
            <Select
              id="incident-stadium"
              value={stadiumId || stadiums[0]?.id || ""}
              onChange={setStadiumId}
              options={stadiums.map((entry) => ({ value: entry.id, label: entry.name }))}
            />
          </div>
          <div className="field">
            <label htmlFor="incident-kind">{app.t("kind")}</label>
            <Select
              id="incident-kind"
              value={kind}
              onChange={(value) => setKind(value as Incident["kind"])}
              options={[
                { value: "other", label: kindLabels.other },
                { value: "help_request", label: kindLabels.help_request },
                { value: "medical", label: kindLabels.medical },
                { value: "lost_child", label: kindLabels.lost_child },
                { value: "fixture_change", label: kindLabels.fixture_change },
              ]}
            />
          </div>
          <div className="field">
            <label htmlFor="incident-note">{app.t("note")}</label>
            <textarea
              id="incident-note"
              value={note}
              maxLength={500}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          <Button variant="primary" disabled={!note.trim()} onClick={createIncident}>
            {app.t("add")}
          </Button>
        </section>
      </div>
    </div>
  );
}
