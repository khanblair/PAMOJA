"use client";

import { useEffect, useRef, useState } from "react";
import { Megaphone } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PaginatedList } from "@/components/ui/paginated-list";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Broadcast } from "@/types";

export default function BroadcastsPage() {
  const app = useApp();
  const actor = app.session;
  const scope = app.data.orgScopes.find((entry) => entry.orgId === actor?.orgId);
  const stadiums = app.data.stadiums.filter((entry) => scope?.stadiumIds.includes(entry.id));
  const [stadiumId, setStadiumId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [body, setBody] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const selectedStadium = stadiumId || stadiums[0]?.id || "";
  const recipientCount =
    actor?.role === "org"
      ? app.service.listVisible(actor, {
          stadiumId: selectedStadium,
          matchId: matchId || undefined,
        }).length
      : 0;
  const history = actor?.role === "org" ? app.service.listBroadcasts(actor) : [];

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  function statusLabel(status: Broadcast["status"]): string {
    switch (status) {
      case "queued":
        return app.t("statusQueued");
      case "sent":
        return app.t("statusSent");
      case "delivered":
        return app.t("statusDelivered");
      case "done_with_failures":
        return app.t("statusDoneWithFailures");
    }
  }

  function chooseTemplate(id: string) {
    setTemplateId(id);
    const messages: Record<string, string> = {
      gate: app.t("templateGate"),
      delay: app.t("templateDelay"),
      safe: app.t("templateSafe"),
    };
    setBody(messages[id] ?? "");
  }

  function send() {
    if (!actor || actor.role !== "org") return;
    const result = app.service.sendBroadcast(actor, {
      audience: { stadiumId: selectedStadium, matchId: matchId || undefined },
      body: body.trim(),
      language: app.locale,
      templateId: templateId || undefined,
    });
    if (!result.ok) {
      setNotice(app.t("errorGeneric"));
      setConfirmOpen(false);
      return;
    }
    setNotice(app.t("sendBroadcast"));
    setConfirmOpen(false);
    setBody("");
    setTemplateId("");
    const broadcastId = result.value.id;
    const advance = () => {
      const advanced = app.service.advanceBroadcast(actor, broadcastId);
      if (!advanced.ok) setNotice(app.t("errorGeneric"));
    };
    timers.current.push(setTimeout(advance, 400), setTimeout(advance, 1200));
  }

  return (
    <div className="container page">
      <PageHeader title={app.t("broadcasts")} description={app.t("sendConfirmText")} />
      {notice && (
        <div
          className={`alert ${notice === app.t("errorGeneric") ? "error" : "success"}`}
          role={notice === app.t("errorGeneric") ? "alert" : "status"}
        >
          {notice}
        </div>
      )}
      <div className="two-col broadcast-layout">
        <section className="panel form-stack">
          <h2>{app.t("compose")}</h2>
          <div className="field">
            <label htmlFor="broadcast-stadium">{app.t("stadium")}</label>
            <Select
              id="broadcast-stadium"
              value={selectedStadium}
              onChange={(value) => {
                setStadiumId(value);
                setMatchId("");
              }}
              options={stadiums.map((entry) => ({ value: entry.id, label: entry.name }))}
            />
          </div>
          <div className="field">
            <label htmlFor="broadcast-match">{app.t("match")}</label>
            <Select
              id="broadcast-match"
              value={matchId}
              onChange={setMatchId}
              options={[
                { value: "", label: app.t("allMatches") },
                ...app.data.matches
                  .filter((entry) => entry.stadiumId === selectedStadium)
                  .map((entry) => ({ value: entry.id, label: entry.label })),
              ]}
            />
          </div>
          <div className="field">
            <label htmlFor="broadcast-template">{app.t("template")}</label>
            <Select
              id="broadcast-template"
              value={templateId}
              onChange={chooseTemplate}
              options={[
                { value: "", label: app.t("customMessage") },
                { value: "gate", label: app.t("templateGateLabel") },
                { value: "delay", label: app.t("templateDelayLabel") },
                { value: "safe", label: app.t("templateSafeLabel") },
              ]}
            />
          </div>
          <div className="field">
            <label htmlFor="broadcast-body">{app.t("message")}</label>
            <textarea
              id="broadcast-body"
              maxLength={320}
              value={body}
              onChange={(event) => {
                setBody(event.target.value);
                setTemplateId("");
              }}
              aria-describedby="broadcast-count"
            />
            <small id="broadcast-count">{body.length}/320</small>
          </div>
          <Button
            variant="primary"
            disabled={!selectedStadium || !body.trim() || !recipientCount}
            onClick={() => setConfirmOpen(true)}
          >
            {app.t("sendBroadcast")} · {recipientCount} {app.t("fans")}
          </Button>
        </section>
        <div className="form-stack">
          <section className="panel">
            <h2 className="panel-title">{app.t("preview")}</h2>
            <div className="phone-preview">
              <span className="eyebrow">{app.t("appName")}</span>
              <p>{body || app.t("message")}</p>
            </div>
          </section>
          <section className="panel">
            <h2 className="panel-title">{app.t("history")}</h2>
            <PaginatedList
              items={history}
              itemKey={(entry) => entry.id}
              label={app.t("history")}
              renderItem={(entry) => (
                <>
                  <StatusBadge
                    icon={Megaphone}
                    tone={
                      entry.status === "delivered"
                        ? "success"
                        : entry.status === "done_with_failures"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {statusLabel(entry.status)}
                  </StatusBadge>
                  <p>{entry.body}</p>
                  <small>
                    {entry.recipientCount} {app.t("fans")}
                  </small>
                </>
              )}
              emptyState={<EmptyState icon={Megaphone} title={app.t("noBroadcasts")} />}
            />
          </section>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title={app.t("sendBroadcast")}
        description={`${app.t("sendConfirmText")} ${recipientCount} ${app.t("fans")}.`}
        confirmLabel={app.t("sendBroadcast")}
        onClose={() => setConfirmOpen(false)}
        onConfirm={send}
      >
        <blockquote className="message-quote">{body}</blockquote>
      </ConfirmDialog>
    </div>
  );
}
