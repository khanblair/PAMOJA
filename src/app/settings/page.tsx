"use client";

import { useState } from "react";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export default function SettingsPage() {
  const app = useApp();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const count = app.service.listMine(app.ownerKey).length;

  function deleteAll() {
    const records = app.service.listMine(app.ownerKey);
    const results = records.map((entry) => app.service.deleteRegistration(entry.id, app.ownerKey));
    const allSucceeded = results.every((result) => result.ok);
    setFailed(!allSucceeded);
    setNotice(allSucceeded ? app.t("deleteAll") : app.t("errorGeneric"));
    setDeleteOpen(false);
  }

  return (
    <div className="container fan page">
      <PageHeader title={app.t("settings")} />
      {notice && (
        <div className={`alert ${failed ? "error" : "success"}`} role="status">
          {notice}
        </div>
      )}
      <div className="form-stack">
        <section className="panel">
          <h2 className="panel-title">{app.t("language")}</h2>
          <div className="chip-row">
            <Button
              variant={app.locale === "en" ? "primary" : "secondary"}
              onClick={() => app.setLocale("en")}
            >
              {app.t("english")}
            </Button>
            <Button
              variant={app.locale === "sw" ? "primary" : "secondary"}
              onClick={() => app.setLocale("sw")}
            >
              {app.t("swahili")}
            </Button>
          </div>
        </section>
        <section className="panel">
          <h2 className="panel-title">{app.t("deleteAll")}</h2>
          <p className="muted">{app.t("deleteConfirmText")}</p>
          <Button variant="danger" disabled={!count} onClick={() => setDeleteOpen(true)}>
            {app.t("deleteAll")} ({count})
          </Button>
        </section>
      </div>
      <ConfirmDialog
        open={deleteOpen}
        title={app.t("deleteAll")}
        description={app.t("deleteConfirmText")}
        confirmLabel={app.t("deleteAll")}
        onClose={() => setDeleteOpen(false)}
        onConfirm={deleteAll}
        danger
      />
    </div>
  );
}
