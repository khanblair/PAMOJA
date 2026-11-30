import type { AppData, AuditEntry, Result, Session } from "@/types";
import {
  fail,
  matchSchema,
  ok,
  organizationSchema,
  orgScopeSchema,
  stadiumSchema,
  userSchema,
} from "@/types";
import { actorIs, auditEntry, type ServiceContext } from "../context";

type EditableCollection = "users" | "organizations" | "orgScopes" | "stadiums" | "matches";
const schemas = {
  users: userSchema,
  organizations: organizationSchema,
  orgScopes: orgScopeSchema,
  stadiums: stadiumSchema,
  matches: matchSchema,
};

export function createAdminService(ctx: ServiceContext) {
  return {
    listAudit(
      actor: Session,
      filters: { action?: string; actorId?: string; from?: string; to?: string } = {},
    ): AuditEntry[] {
      const data = ctx.store.getSnapshot();
      let entries: AuditEntry[];
      if (actorIs(data, actor, "admin")) entries = data.audit;
      else if (actorIs(data, actor, "org")) {
        const members = new Set(
          data.users.filter((user) => user.orgId === actor.orgId).map((user) => user.id),
        );
        entries = data.audit.filter((entry) => members.has(entry.actorId));
      } else return [];
      return entries
        .filter(
          (entry) =>
            (!filters.action || entry.action === filters.action) &&
            (!filters.actorId || entry.actorId === filters.actorId) &&
            (!filters.from || entry.at.slice(0, 10) >= filters.from) &&
            (!filters.to || entry.at.slice(0, 10) <= filters.to),
        )
        .sort((a, b) => b.at.localeCompare(a.at));
    },

    updateEntity<K extends EditableCollection>(
      actor: Session,
      collection: K,
      entity: AppData[K][number],
    ): Result<AppData[K][number]> {
      const data = ctx.store.getSnapshot();
      if (!actorIs(data, actor, "admin")) return fail("forbidden");
      if (!schemas[collection].safeParse(entity).success) return fail("invalid_input");
      if (
        collection === "matches" &&
        !data.stadiums.some((item) => item.id === (entity as AppData["matches"][number]).stadiumId)
      )
        return fail("missing_stadium");
      if (
        collection === "orgScopes" &&
        (!data.organizations.some(
          (item) => item.id === (entity as AppData["orgScopes"][number]).orgId,
        ) ||
          (entity as AppData["orgScopes"][number]).stadiumIds.some(
            (id) => !data.stadiums.some((item) => item.id === id),
          ))
      )
        return fail("invalid_scope");
      if (collection === "users") {
        const user = entity as AppData["users"][number];
        if (user.id === actor.userId && !user.active) return fail("cannot_deactivate_self");
        if (user.role === "org" && !data.organizations.some((item) => item.id === user.orgId))
          return fail("missing_organization");
      }
      const key = collection === "orgScopes" ? "orgId" : "id";
      const entityKey = entity[key as keyof typeof entity];
      if (typeof entityKey !== "string" || !entityKey) return fail("invalid_input");
      ctx.store.update((data) => {
        const current = data[collection] as Array<typeof entity>;
        const hasEntry = current.some((item) => item[key as keyof typeof item] === entityKey);
        const next = hasEntry
          ? current.map((item) => (item[key as keyof typeof item] === entityKey ? entity : item))
          : [...current, entity];
        return {
          ...data,
          [collection]: next,
          audit: [...data.audit, auditEntry(ctx, actor, "admin.update", collection, entityKey)],
        };
      });
      return ok(entity);
    },

    deleteEntity(actor: Session, collection: EditableCollection, id: string): Result<void> {
      const data = ctx.store.getSnapshot();
      if (!actorIs(data, actor, "admin")) return fail("forbidden");
      if (collection === "users" && id === actor.userId) return fail("cannot_delete_self");
      if (
        collection === "stadiums" &&
        (data.matches.some((match) => match.stadiumId === id) ||
          data.registrations.some((registration) => registration.stadiumId === id))
      )
        return fail("entity_in_use");
      if (
        collection === "stadiums" &&
        data.orgScopes.some((scope) => scope.stadiumIds.includes(id))
      )
        return fail("entity_in_use");
      if (
        collection === "matches" &&
        data.registrations.some((registration) => registration.matchId === id)
      )
        return fail("entity_in_use");
      if (collection === "organizations" && data.users.some((user) => user.orgId === id))
        return fail("entity_in_use");
      const key = collection === "orgScopes" ? "orgId" : "id";
      if (
        !(data[collection] as Array<{ id?: string; orgId?: string }>).some(
          (entry) => entry[key] === id,
        )
      )
        return fail("entity_not_found");
      ctx.store.update((state) => ({
        ...state,
        [collection]: (state[collection] as Array<{ id?: string; orgId?: string }>).filter(
          (entry) => entry[key] !== id,
        ),
        orgScopes:
          collection === "organizations"
            ? state.orgScopes.filter((scope) => scope.orgId !== id)
            : state.orgScopes,
        audit: [...state.audit, auditEntry(ctx, actor, "admin.delete", collection, id)],
      }));
      return ok(undefined);
    },

    purge(actor: Session): Result<number> {
      const data = ctx.store.getSnapshot();
      if (!actorIs(data, actor, "admin")) return fail("forbidden");
      const count = data.registrations.length;
      ctx.store.update((state) => ({
        ...state,
        registrations: [],
        deliveries: [],
        audit: [
          ...state.audit,
          auditEntry(ctx, actor, "retention.purge", "registration", "all", { count }),
        ],
      }));
      return ok(count);
    },

    reset(actor: Session): Result<void> {
      if (!actorIs(ctx.store.getSnapshot(), actor, "admin")) return fail("forbidden");
      const now = ctx.now().toISOString();
      ctx.store.reset({
        ...structuredClone(ctx.seed),
        meta: { ...ctx.seed.meta, lastResetAt: now },
        audit: [
          ...ctx.store.getSnapshot().audit,
          auditEntry(ctx, actor, "data.reset", "data", "all"),
        ],
      });
      return ok(undefined);
    },
  };
}
