"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { TextInput } from "@/components/ui/text-input";
import { formatDate } from "@/lib/calendar";
import { purgeDate } from "@/lib/privacy";

export default function RetentionPage() {
  const app = useApp();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const date = purgeDate(
    process.env.NEXT_PUBLIC_TOURNAMENT_END_DATE ?? app.data.meta.tournamentEndDate,
  );
  const [today] = useState(() => Date.now());
  const days = Math.max(
    0,
    Math.ceil((new Date(`${date}T00:00:00Z`).getTime() - today) / 86_400_000),
  );

  function purge() {
    if (app.session?.role !== "admin" || typed !== "PURGE") return;
    const result = app.service.purge(app.session);
    setFailed(!result.ok);
    setNotice(result.ok ? `${result.value} ${app.t("registered")}` : app.t("errorGeneric"));
    setOpen(false);
    setTyped("");
  }

  return (
    <div className="container page">
      <PageHeader title={app.t("retention")} description={app.t("purgeText")} />
      {notice && (
        <div className={`alert ${failed ? "error" : "success"}`} role="status">
          {notice}
        </div>
      )}
      <div className="two-col">
        <section className="panel retention-card">
          <p className="eyebrow">{app.t("purgeDate")}</p>
          <strong className="retention-date mono">{formatDate(date, app.locale)}</strong>
          <p>
            {app.t("daysLeft")}: <span className="mono">{days}</span>
          </p>
        </section>
        <section className="panel form-stack">
          <h2>{app.t("purge")}</h2>
          <p className="muted">{app.t("purgeText")}</p>
          <Button variant="danger" onClick={() => setOpen(true)}>
            {app.t("purge")}
          </Button>
        </section>
      </div>
      <ConfirmDialog
        open={open}
        title={app.t("purge")}
        description={app.t("purgeText")}
        confirmLabel={app.t("purge")}
        onClose={() => {
          setOpen(false);
          setTyped("");
        }}
        onConfirm={purge}
        disabled={typed !== "PURGE"}
        danger
      >
        <Field label={app.t("typePurge")}>
          {({ id }) => (
            <TextInput
              id={id}
              autoComplete="off"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
          )}
        </Field>
      </ConfirmDialog>
    </div>
  );
}
