"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/shell/app-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

const LINKS = [
  ["organizations", "/admin/organizations/"],
  ["stadiums", "/admin/stadiums/"],
  ["matches", "/admin/matches/"],
  ["users", "/admin/users/"],
  ["audit", "/admin/audit/"],
  ["retention", "/admin/retention/"],
] as const;

export default function AdminPage() {
  const app = useApp();
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  function reset() {
    if (app.session?.role !== "admin") return;
    const result = app.service.reset(app.session);
    setFailed(!result.ok);
    setNotice(result.ok ? app.t("resetData") : app.t("errorGeneric"));
    setResetOpen(false);
  }
  return (
    <div className="container page">
      <PageHeader
        title={app.t("admin")}
        description={app.t("adminRoleText")}
        actions={
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            {app.t("resetData")}
          </Button>
        }
      />
      {notice && (
        <div className={`alert ${failed ? "error" : "success"}`} role="status">
          {notice}
        </div>
      )}
      <div className="stats-grid">
        <div className="stat primary">
          <span className="label">{app.t("registered")}</span>
          <strong className="number">{app.data.registrations.length}</strong>
        </div>
        <div className="stat">
          <span className="label">{app.t("organizations")}</span>
          <strong className="number">{app.data.organizations.length}</strong>
        </div>
        <div className="stat">
          <span className="label">{app.t("stadiums")}</span>
          <strong className="number">{app.data.stadiums.length}</strong>
        </div>
        <div className="stat">
          <span className="label">{app.t("matches")}</span>
          <strong className="number">{app.data.matches.length}</strong>
        </div>
      </div>
      <div className="three-col admin-links">
        {LINKS.map(([key, href]) => (
          <Link href={href} className="panel link-card" key={href}>
            <h2>{app.t(key)}</h2>
            <span className="muted">{app.t("edit")}</span>
          </Link>
        ))}
      </div>
      <ConfirmDialog
        open={resetOpen}
        title={app.t("resetData")}
        description={app.t("resetConfirmText")}
        confirmLabel={app.t("resetData")}
        onClose={() => setResetOpen(false)}
        onConfirm={reset}
        danger
      />
    </div>
  );
}
