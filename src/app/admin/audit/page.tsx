"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { DataTable } from "@/components/ui/data-table";
import { DatePicker } from "@/components/ui/date-picker";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { isoToEat } from "@/lib/calendar";

export default function AdminAuditPage() {
  const app = useApp();
  const [action, setAction] = useState("");
  const [actorId, setActorId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const entries =
    app.session?.role === "admin"
      ? app.service.listAudit(app.session, {
          action: action || undefined,
          actorId: actorId || undefined,
          from: from || undefined,
          to: to || undefined,
        })
      : [];
  const actions = [...new Set(app.data.audit.map((entry) => entry.action))];
  return (
    <div className="container page">
      <PageHeader title={app.t("audit")} description={app.t("adminRoleText")} />
      <div className="toolbar">
        <Field label={app.t("action")}>
          {({ id }) => (
            <Select
              id={id}
              value={action}
              onChange={setAction}
              options={[
                { value: "", label: app.t("choose") },
                ...actions.map((value) => ({ value, label: value })),
              ]}
              searchable
            />
          )}
        </Field>
        <Field label={app.t("actor")}>
          {({ id }) => (
            <Select
              id={id}
              value={actorId}
              onChange={setActorId}
              options={[
                { value: "", label: app.t("choose") },
                ...app.data.users.map((entry) => ({ value: entry.id, label: entry.name })),
              ]}
            />
          )}
        </Field>
        <Field label={app.t("from")}>
          {({ id }) => <DatePicker id={id} value={from} onChange={setFrom} clearable />}
        </Field>
        <Field label={app.t("to")}>
          {({ id }) => <DatePicker id={id} value={to} onChange={setTo} clearable />}
        </Field>
      </div>
      <DataTable
        columns={[
          {
            id: "time",
            header: app.t("time"),
            cell: (entry) => {
              const eat = isoToEat(entry.at);
              return eat
                ? `${eat.date} ${String(eat.hour).padStart(2, "0")}:${String(eat.minute).padStart(2, "0")} ${app.t("timezoneEat")}`
                : "";
            },
          },
          {
            id: "actor",
            header: app.t("actor"),
            cell: (entry) =>
              app.data.users.find((user) => user.id === entry.actorId)?.name ?? entry.actorId,
          },
          { id: "action", header: app.t("action"), cell: (entry) => entry.action },
          {
            id: "target",
            header: app.t("target"),
            cell: (entry) => `${entry.targetType} · ${entry.targetId}`,
          },
        ]}
        rows={entries}
        rowKey={(entry) => entry.id}
        caption={app.t("audit")}
        emptyState={<EmptyState icon={ClipboardList} title={app.t("noResults")} />}
        resetKey={`${action}|${actorId}|${from}|${to}`}
      />
    </div>
  );
}
