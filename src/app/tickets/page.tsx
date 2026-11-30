"use client";

import { useState } from "react";
import { CheckCircle2, LifeBuoy, Trash2 } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { TicketStub } from "@/components/fan/ticket-stub";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { PaginatedList } from "@/components/ui/paginated-list";
import { Select } from "@/components/ui/select";
import { maskPhone } from "@/lib/privacy";

export default function TicketsPage() {
  const app = useApp();
  const tickets = app.service.listMine(app.ownerKey);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [helpReason, setHelpReason] = useState("medical");
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const selected = tickets.find((entry) => entry.id === selectedId) ?? tickets[0];
  const stadiumName = selected
    ? (app.data.stadiums.find((entry) => entry.id === selected.stadiumId)?.name ??
      selected.otherMatch?.venue)
    : undefined;
  const matchDate = selected
    ? (app.data.matches.find((entry) => entry.id === selected.matchId)?.kickoffAt.slice(0, 10) ??
      selected.otherMatch?.date)
    : undefined;

  function checkSafe() {
    if (!selected) return;
    const result = app.service.checkIn(selected.id, app.ownerKey, "safe");
    setFailed(!result.ok);
    setNotice(result.ok ? app.t("safe") : app.t("errorGeneric"));
  }

  function requestHelp() {
    if (!selected) return;
    const result = app.service.checkIn(selected.id, app.ownerKey, "help", helpReason);
    setFailed(!result.ok);
    setNotice(result.ok ? app.t("sendHelp") : app.t("errorGeneric"));
    setHelpOpen(false);
  }

  function removeTicket() {
    if (!selected) return;
    const result = app.service.deleteRegistration(selected.id, app.ownerKey);
    setFailed(!result.ok);
    setNotice(result.ok ? app.t("deleteRegistration") : app.t("errorGeneric"));
    if (result.ok) setSelectedId(null);
    setDeleteOpen(false);
  }

  return (
    <div className="container fan page">
      <PageHeader
        title={app.t("myTicketsTitle")}
        description={app.t("myTicketsText")}
        actions={
          <ButtonLink variant="primary" href="/register/">
            {app.t("registerButton")}
          </ButtonLink>
        }
      />
      {notice && (
        <div className={`alert ${failed ? "error" : "success"}`} role="status">
          {notice}
        </div>
      )}
      {!tickets.length ? (
        <EmptyState
          icon={LifeBuoy}
          title={app.t("noTickets")}
          action={
            <ButtonLink variant="primary" href="/register/">
              {app.t("registerButton")}
            </ButtonLink>
          }
        />
      ) : (
        <div className="two-col ticket-layout">
          <div className="panel">
            <h2 className="panel-title">{app.t("tickets")}</h2>
            <PaginatedList
              items={tickets}
              itemKey={(entry) => entry.id}
              label={app.t("tickets")}
              emptyState={<EmptyState icon={LifeBuoy} title={app.t("noTickets")} />}
              renderItem={(entry) => (
                <button
                  className={`ticket-row ${selected?.id === entry.id ? "selected" : ""}`}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  aria-current={selected?.id === entry.id ? "true" : undefined}
                >
                  <span className="mono">{entry.ticketCode}</span>
                  <small>
                    {app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name ??
                      entry.otherMatch?.venue}
                  </small>
                </button>
              )}
            />
          </div>
          <div className="form-stack">
            <div className="ticket ticket-detail">
              <div className="ticket-main">
                <h2>{app.t("viewTicket")}</h2>
                <p className="muted">
                  {selected?.checkIn?.state === "safe"
                    ? app.t("safe")
                    : selected?.checkIn?.state === "help"
                      ? app.t("needHelp")
                      : app.t("privacyNote")}
                </p>
              </div>
              <TicketStub
                ticketCode={selected?.ticketCode}
                phone={selected ? maskPhone(selected.phone, selected.dialCode) : undefined}
                stadium={stadiumName}
                date={matchDate}
              />
            </div>
            <div className="safety-actions">
              <Button variant="primary" icon={CheckCircle2} onClick={checkSafe}>
                {app.t("safe")}
              </Button>
              <Button variant="danger" icon={LifeBuoy} onClick={() => setHelpOpen(true)}>
                {app.t("needHelp")}
              </Button>
            </div>
            <Button variant="quiet" icon={Trash2} onClick={() => setDeleteOpen(true)}>
              {app.t("deleteRegistration")}
            </Button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={helpOpen}
        title={app.t("needHelp")}
        description={app.t("helpReason")}
        confirmLabel={app.t("sendHelp")}
        onClose={() => setHelpOpen(false)}
        onConfirm={requestHelp}
        danger
      >
        <Field label={app.t("helpReason")}>
          {({ id }) => (
            <Select
              id={id}
              value={helpReason}
              onChange={setHelpReason}
              options={[
                { value: "medical", label: app.t("medical") },
                { value: "lost child", label: app.t("lostChild") },
                { value: "unsafe crowd", label: app.t("unsafeCrowd") },
                { value: "other", label: app.t("other") },
              ]}
            />
          )}
        </Field>
      </ConfirmDialog>
      <ConfirmDialog
        open={deleteOpen}
        title={app.t("deleteRegistration")}
        description={app.t("deleteConfirmText")}
        confirmLabel={app.t("deleteButton")}
        onClose={() => setDeleteOpen(false)}
        onConfirm={removeTicket}
        danger
      />
    </div>
  );
}
