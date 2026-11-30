"use client";

import { ScrollText } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default function OrganizerAuditPage() {
  const app = useApp();
  const entries = app.session?.role === "org" ? app.service.listAudit(app.session) : [];
  return (
    <div className="container page">
      <PageHeader title={app.t("audit")} description={app.t("orgRoleText")} />
      <DataTable
        rows={entries}
        rowKey={(entry) => entry.id}
        caption={app.t("audit")}
        columns={[
          {
            id: "time",
            header: app.t("time"),
            cell: (entry) => entry.at.slice(0, 16).replace("T", " "),
          },
          { id: "actor", header: app.t("actor"), cell: (entry) => entry.actorId },
          { id: "action", header: app.t("action"), cell: (entry) => entry.action },
          { id: "target", header: app.t("target"), cell: (entry) => entry.targetType },
        ]}
        emptyState={<EmptyState icon={ScrollText} title={app.t("noResults")} />}
      />
    </div>
  );
}
