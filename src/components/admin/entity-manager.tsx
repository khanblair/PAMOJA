"use client";

import { useState } from "react";
import { Database } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type DataColumn } from "@/components/ui/data-table";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Select, type SelectOption } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { TextInput } from "@/components/ui/text-input";
import { isoToEat } from "@/lib/calendar";
import type { TextKey } from "@/lib/i18n";
import type { Match, Organization, Stadium, User } from "@/types";

type Collection = "organizations" | "stadiums" | "matches" | "users";
type Entity = Organization | Stadium | Match | User;
type Draft = {
  id: string;
  name: string;
  label: string;
  countryCode: string;
  city: string;
  stadiumId: string;
  kickoffAt: string;
  status: Match["status"];
  role: User["role"];
  orgId: string;
  active: boolean;
  isPlaceholder: boolean;
};
type DraftKey = keyof Draft;
const STATUS_KEYS: Record<Match["status"], TextKey> = {
  scheduled: "statusScheduled",
  live: "statusLive",
  finished: "statusFinished",
  changed: "statusChanged",
};
const ROLE_KEYS: Record<User["role"], TextKey> = {
  fan: "roleFan",
  org: "roleOrg",
  admin: "roleAdmin",
};

function makeDraft(row: Entity | undefined, stadiumId: string, orgId: string): Draft {
  return {
    id: row?.id ?? crypto.randomUUID(),
    name: row && "name" in row ? row.name : "",
    label: row && "label" in row ? row.label : "",
    countryCode: row && "countryCode" in row ? row.countryCode : "UG",
    city: row && "city" in row ? row.city : "",
    stadiumId: row && "stadiumId" in row ? row.stadiumId : stadiumId,
    kickoffAt: row && "kickoffAt" in row ? row.kickoffAt : "",
    status: row && "status" in row ? row.status : "scheduled",
    role: row && "role" in row ? row.role : "fan",
    orgId: row && "orgId" in row ? (row.orgId ?? orgId) : orgId,
    active: row && "active" in row ? row.active : true,
    isPlaceholder: row && "isPlaceholder" in row ? row.isPlaceholder : true,
  };
}

export function EntityManager({ collection, title }: { collection: Collection; title: TextKey }) {
  const app = useApp();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Partial<Record<DraftKey, string>>>({});
  const [assigned, setAssigned] = useState<string[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const rows: readonly Entity[] = app.data[collection];

  function update<K extends DraftKey>(key: K, value: Draft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : null));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }
  function textField(key: "name" | "label" | "city", label: TextKey) {
    return (
      <Field label={app.t(label)} error={errors[key]} required>
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            value={draft?.[key] ?? ""}
            onChange={(event) => update(key, event.target.value)}
            aria-describedby={describedBy}
            invalid={invalid}
          />
        )}
      </Field>
    );
  }
  function selectField(
    key: "countryCode" | "stadiumId" | "orgId" | "role" | "status",
    label: TextKey,
    options: SelectOption[],
  ) {
    return (
      <Field label={app.t(label)} error={errors[key]} required>
        {({ id, describedBy, invalid }) => (
          <Select
            id={id}
            value={draft?.[key] ?? ""}
            onChange={(value) => update(key, value)}
            options={options}
            aria-describedby={describedBy}
            invalid={invalid}
          />
        )}
      </Field>
    );
  }
  function checkbox(key: "active" | "isPlaceholder", label: TextKey) {
    return (
      <label className="check-row">
        <input
          type="checkbox"
          checked={Boolean(draft?.[key])}
          onChange={(event) => update(key, event.target.checked)}
        />
        {app.t(label)}
      </label>
    );
  }
  function startEdit(row?: Entity) {
    setDraft(makeDraft(row, app.data.stadiums[0]?.id ?? "", app.data.organizations[0]?.id ?? ""));
    setAssigned(
      row && collection === "organizations"
        ? (app.data.orgScopes.find((scope) => scope.orgId === row.id)?.stadiumIds ?? [])
        : [],
    );
    setErrors({});
    setNotice("");
  }
  function save() {
    if (!draft || app.session?.role !== "admin") return;
    const required: DraftKey[] =
      collection === "organizations"
        ? ["name", "countryCode"]
        : collection === "stadiums"
          ? ["name", "city", "countryCode"]
          : collection === "matches"
            ? ["label", "stadiumId", "kickoffAt", "status"]
            : draft.role === "org"
              ? ["name", "role", "orgId"]
              : ["name", "role"];
    const nextErrors: Partial<Record<DraftKey, string>> = {};
    for (const key of required) if (!String(draft[key]).trim()) nextErrors[key] = app.t("required");
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const id = draft.id;
    const result =
      collection === "organizations"
        ? app.service.updateEntity(app.session, "organizations", {
            id,
            name: draft.name.trim(),
            countryCode: draft.countryCode,
          })
        : collection === "stadiums"
          ? app.service.updateEntity(app.session, "stadiums", {
              id,
              name: draft.name.trim(),
              city: draft.city.trim(),
              countryCode: draft.countryCode,
              isPlaceholder: draft.isPlaceholder,
            })
          : collection === "matches"
            ? app.service.updateEntity(app.session, "matches", {
                id,
                label: draft.label.trim(),
                stadiumId: draft.stadiumId,
                kickoffAt: draft.kickoffAt,
                status: draft.status,
              })
            : app.service.updateEntity(app.session, "users", {
                id,
                name: draft.name.trim(),
                role: draft.role,
                orgId: draft.role === "org" ? draft.orgId : undefined,
                active: draft.active,
              });
    if (!result.ok) {
      setFailed(true);
      setNotice(app.t("errorGeneric"));
      return;
    }
    if (collection === "organizations") {
      const scopeResult = app.service.updateEntity(app.session, "orgScopes", {
        orgId: id,
        stadiumIds: assigned,
      });
      if (!scopeResult.ok) {
        setFailed(true);
        setNotice(app.t("errorGeneric"));
        return;
      }
    }
    setFailed(false);
    setNotice(app.t("save"));
    setDraft(null);
  }
  function remove() {
    if (!deleteId || app.session?.role !== "admin") return;
    const result = app.service.deleteEntity(app.session, collection, deleteId);
    setFailed(!result.ok);
    setNotice(result.ok ? app.t("delete") : app.t("errorGeneric"));
    setDeleteId(null);
  }
  const columns: DataColumn<Entity>[] = [
    { id: "name", header: app.t("name"), cell: (row) => ("label" in row ? row.label : row.name) },
    ...(collection === "organizations" || collection === "stadiums"
      ? [
          {
            id: "country",
            header: app.t("countryCode"),
            cell: (row: Entity) => ("countryCode" in row ? row.countryCode : ""),
          },
        ]
      : []),
    ...(collection === "stadiums"
      ? [
          {
            id: "city",
            header: app.t("city"),
            cell: (row: Entity) => ("city" in row ? row.city : ""),
          },
        ]
      : []),
    ...(collection === "matches"
      ? [
          {
            id: "stadium",
            header: app.t("stadium"),
            cell: (row: Entity) =>
              "stadiumId" in row
                ? (app.data.stadiums.find((stadium) => stadium.id === row.stadiumId)?.name ??
                  row.stadiumId)
                : "",
          },
          {
            id: "kickoff",
            header: app.t("kickoffAt"),
            cell: (row: Entity) => {
              if (!("kickoffAt" in row)) return null;
              const eat = isoToEat(row.kickoffAt);
              return eat
                ? `${eat.date} ${String(eat.hour).padStart(2, "0")}:${String(eat.minute).padStart(2, "0")} ${app.t("timezoneEat")}`
                : "";
            },
          },
        ]
      : []),
    ...(collection === "users"
      ? [
          {
            id: "role",
            header: app.t("role"),
            cell: (row: Entity) => ("role" in row ? app.t(ROLE_KEYS[row.role]) : ""),
          },
        ]
      : []),
    ...(collection === "matches" || collection === "users"
      ? [
          {
            id: "status",
            header: app.t("status"),
            cell: (row: Entity) =>
              "active" in row ? (
                <StatusBadge tone={row.active ? "success" : "neutral"}>
                  {app.t(row.active ? "active" : "closed")}
                </StatusBadge>
              ) : "status" in row ? (
                <StatusBadge tone={row.status === "live" ? "success" : "neutral"}>
                  {app.t(STATUS_KEYS[row.status])}
                </StatusBadge>
              ) : null,
          },
        ]
      : []),
    {
      id: "actions",
      header: app.t("edit"),
      cell: (row) => (
        <div className="chip-row">
          <Button size="sm" onClick={() => startEdit(row)}>
            {app.t("edit")}
          </Button>
          {!(collection === "users" && row.id === app.session?.userId) && (
            <Button size="sm" variant="quiet" onClick={() => setDeleteId(row.id)}>
              {app.t("delete")}
            </Button>
          )}
        </div>
      ),
    },
  ];
  return (
    <div className="container page">
      <PageHeader
        title={app.t(title)}
        description={app.t("adminRoleText")}
        actions={
          <Button variant="primary" onClick={() => startEdit()}>
            {app.t("add")} {app.t(title)}
          </Button>
        }
      />
      {notice && (
        <div className={`alert ${failed ? "error" : "success"}`} role="status">
          {notice}
        </div>
      )}
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        caption={app.t(title)}
        emptyState={<EmptyState icon={Database} title={app.t("noResults")} />}
      />
      <ConfirmDialog
        open={Boolean(draft)}
        title={`${app.t("edit")} ${app.t(title)}`}
        description={app.t("adminRoleText")}
        confirmLabel={app.t("save")}
        onClose={() => setDraft(null)}
        onConfirm={save}
      >
        {draft && failed && notice && (
          <div className="alert error" role="alert">
            {notice}
          </div>
        )}
        {draft && (
          <div className="form-stack admin-form">
            {collection === "organizations" && (
              <>
                {textField("name", "name")}
                {selectField(
                  "countryCode",
                  "countryCode",
                  ["KE", "TZ", "UG"].map((value) => ({ value, label: value })),
                )}
                <fieldset className="field">
                  <legend>{app.t("assignedStadiums")}</legend>
                  {app.data.stadiums.map((stadium) => (
                    <label className="check-row" key={stadium.id}>
                      <input
                        type="checkbox"
                        checked={assigned.includes(stadium.id)}
                        onChange={(event) =>
                          setAssigned((current) =>
                            event.target.checked
                              ? [...current, stadium.id]
                              : current.filter((id) => id !== stadium.id),
                          )
                        }
                      />
                      {stadium.name}
                    </label>
                  ))}
                </fieldset>
              </>
            )}
            {collection === "stadiums" && (
              <>
                {textField("name", "name")}
                {textField("city", "city")}
                {selectField(
                  "countryCode",
                  "countryCode",
                  ["KE", "TZ", "UG"].map((value) => ({ value, label: value })),
                )}
                {checkbox("isPlaceholder", "other")}
              </>
            )}
            {collection === "matches" && (
              <>
                {textField("label", "name")}
                {selectField(
                  "stadiumId",
                  "stadium",
                  app.data.stadiums.map((entry) => ({ value: entry.id, label: entry.name })),
                )}
                <Field label={app.t("kickoffAt")} error={errors.kickoffAt} required>
                  {({ id, describedBy, invalid }) => (
                    <DateTimePicker
                      id={id}
                      value={draft.kickoffAt}
                      onChange={(value) => update("kickoffAt", value)}
                      aria-describedby={describedBy}
                      invalid={invalid}
                    />
                  )}
                </Field>
                {selectField(
                  "status",
                  "status",
                  (["scheduled", "live", "finished", "changed"] as const).map((value) => ({
                    value,
                    label: app.t(STATUS_KEYS[value]),
                  })),
                )}
              </>
            )}
            {collection === "users" && (
              <>
                {textField("name", "name")}
                {selectField(
                  "role",
                  "role",
                  (["fan", "org", "admin"] as const).map((value) => ({
                    value,
                    label: app.t(ROLE_KEYS[value]),
                  })),
                )}
                {draft.role === "org" &&
                  selectField(
                    "orgId",
                    "organizations",
                    app.data.organizations.map((entry) => ({ value: entry.id, label: entry.name })),
                  )}
                {checkbox("active", "active")}
              </>
            )}
          </div>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        open={Boolean(deleteId)}
        title={`${app.t("delete")} ${app.t(title)}`}
        description={app.t("deleteConfirmText")}
        confirmLabel={app.t("delete")}
        onClose={() => setDeleteId(null)}
        onConfirm={remove}
        danger
      />
    </div>
  );
}
