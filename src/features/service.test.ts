import { describe, expect, it } from "vitest";
import { createSeed } from "@/data/seed";
import type { AppData } from "@/types";
import { MemoryStore } from "@/lib/store/memory-store";
import { createAppService } from "./service";

/** Adds two regional organizers on top of the single seeded one, to test stadium scoping. */
function withRegionalOrganizers(seed: AppData): AppData {
  return {
    ...seed,
    users: [
      ...seed.users,
      { id: "org-ke", name: "Kenya organizer", role: "org", orgId: "org-ke", active: true },
      { id: "org-ug", name: "Uganda organizer", role: "org", orgId: "org-ug", active: true },
    ],
    organizations: [
      ...seed.organizations,
      { id: "org-ke", name: "Kenya stadium operations", countryCode: "KE" },
      { id: "org-ug", name: "Uganda stadium operations", countryCode: "UG" },
    ],
    orgScopes: [
      ...seed.orgScopes,
      { orgId: "org-ke", stadiumIds: ["kasarani", "nyayo"] },
      { orgId: "org-ug", stadiumIds: ["nambole", "hoima"] },
    ],
  };
}

function fixture() {
  const seed = withRegionalOrganizers(createSeed());
  const store = new MemoryStore(seed);
  let next = 0;
  const service = createAppService(
    store,
    seed,
    () => new Date("2026-11-30T12:00:00.000Z"),
    () => `new_${++next}`,
  );
  const organizer = { userId: "org-ke", role: "org" as const, orgId: "org-ke" };
  const admin = { userId: "admin", role: "admin" as const };
  return { seed, store, service, organizer, admin };
}

describe("fan domain", () => {
  it("registers once, verifies a phone code and frees a deleted ticket", () => {
    const { service } = fixture();
    const input = {
      ownerKey: "new-device",
      ticketCode: " pmj 123 ",
      matchId: "m01",
      country: "UG",
      dialCode: "256",
      phone: "+256700000888",
      consent: true,
      locale: "en" as const,
    };
    const pending = service.register(input);
    expect(pending.ok).toBe(true);
    expect(service.register(input)).toEqual({ ok: false, error: "ticket_already_registered" });
    if (!pending.ok) return;
    expect(service.verifyPhoneCode(pending.value.id, "123", input.ownerKey)).toEqual({
      ok: false,
      error: "invalid_code",
    });
    expect(service.verifyPhoneCode(pending.value.id, "123456", input.ownerKey).ok).toBe(true);
    expect(service.listMine(input.ownerKey)[0].ticketCode).toBe("PMJ123");
    expect(service.deleteRegistration(pending.value.id, input.ownerKey).ok).toBe(true);
    expect(service.register(input).ok).toBe(true);
  });
});

describe("organizer domain", () => {
  it("limits an organizer to assigned stadiums and Unassigned rows", () => {
    const { service, organizer, admin } = fixture();
    const kenya = service.listVisible(organizer);
    expect(kenya.length).toBeGreaterThan(1);
    expect(kenya.some((row) => row.stadiumId === "mkapa")).toBe(false);
    expect(kenya.some((row) => row.id === "reg_other")).toBe(true);
    expect(service.listVisible(admin)).toHaveLength(61);
    expect(kenya.every((row) => row.phone.includes("*"))).toBe(true);
  });

  it("logs reveal and requires a reason for full export without logging phone or ticket", () => {
    const { service, store, organizer } = fixture();
    const row = service.listVisible(organizer)[0];
    expect(service.revealPhone(organizer, row.id, "").ok).toBe(true);
    expect(
      service.revealPhone(organizer, row.id, `Safety response ${row.ticketCode} +256700000001`).ok,
    ).toBe(true);
    expect(service.exportCsv(organizer, {}, { includeFullPhone: true }).ok).toBe(false);
    const masked = service.exportCsv(organizer);
    expect(masked.ok && masked.value).toContain("*");
    const full = service.exportCsv(
      organizer,
      {},
      { includeFullPhone: true, reason: "Steward request" },
    );
    expect(full.ok && full.value).toContain("'+256");
    expect(JSON.stringify(store.getSnapshot().audit)).not.toContain(row.ticketCode);
    expect(JSON.stringify(store.getSnapshot().audit)).not.toContain("+256700000");
  });

  it("sends a scoped broadcast and exposes it to the matching fan", () => {
    const { service, organizer } = fixture();
    const sent = service.sendBroadcast(organizer, {
      audience: { stadiumId: "kasarani" },
      body: "Gate update",
      language: "en",
    });
    expect(sent.ok).toBe(true);
    if (!sent.ok) return;
    expect(sent.value.recipientCount).toBeGreaterThan(0);
    expect(
      service.sendBroadcast(organizer, {
        audience: { stadiumId: "mkapa" },
        body: "No",
        language: "en",
      }),
    ).toEqual({ ok: false, error: "forbidden" });
    expect(service.advanceBroadcast(organizer, sent.value.id).ok).toBe(true);
    expect(service.advanceBroadcast(organizer, sent.value.id).ok).toBe(true);
    expect(
      service.listMessages("fan").some((message) => message.broadcast.id === sent.value.id),
    ).toBe(true);
  });
});

describe("admin domain", () => {
  it("lets only an admin reset and purge registrations", () => {
    const { service, store, organizer, admin } = fixture();
    expect(service.purge(organizer)).toEqual({ ok: false, error: "forbidden" });
    expect(service.purge(admin)).toEqual({ ok: true, value: 61 });
    expect(store.getSnapshot().registrations).toHaveLength(0);
    expect(service.reset(admin).ok).toBe(true);
    expect(store.getSnapshot().registrations).toHaveLength(61);
  });
});

describe("reviewed authorization and edge cases", () => {
  it("rejects malformed registration, mismatched dial code and expired verification", () => {
    const { service, store } = fixture();
    const input = {
      ownerKey: "device",
      ticketCode: "FAN-123456",
      matchId: "m01",
      country: "UG",
      dialCode: "256",
      phone: "+256700000888",
      consent: true,
      locale: "en" as const,
    };
    expect(service.register({ ...input, ticketCode: "x" })).toEqual({
      ok: false,
      error: "invalid_ticket_format",
    });
    expect(service.register({ ...input, consent: false })).toEqual({
      ok: false,
      error: "consent_required",
    });
    expect(service.register({ ...input, dialCode: "254" })).toEqual({
      ok: false,
      error: "invalid_phone",
    });
    expect(service.register({ ...input, country: "ZZ" })).toEqual({
      ok: false,
      error: "invalid_country",
    });
    expect(service.register({ ...input, matchId: "missing" })).toEqual({
      ok: false,
      error: "match_not_found",
    });
    const pending = service.register(input);
    expect(pending.ok).toBe(true);
    if (!pending.ok) return;
    expect(service.verifyPhoneCode(pending.value.id, "123456", "other")).toEqual({
      ok: false,
      error: "registration_not_found",
    });
    store.update((data) => ({
      ...data,
      registrations: data.registrations.map((row) =>
        row.id === pending.value.id ? { ...row, createdAt: "2026-11-30T11:40:00.000Z" } : row,
      ),
    }));
    expect(service.verifyPhoneCode(pending.value.id, "123456", input.ownerKey)).toEqual({
      ok: false,
      error: "code_expired",
    });
  });

  it("records safe and help check-ins and confines ownership", () => {
    const { service, store } = fixture();
    expect(service.checkIn("reg_001", "stranger", "safe")).toEqual({
      ok: false,
      error: "registration_not_found",
    });
    expect(service.checkIn("reg_001", "fan", "help")).toEqual({
      ok: false,
      error: "reason_required",
    });
    expect(service.checkIn("reg_001", "fan", "safe").ok).toBe(true);
    expect(service.checkIn("reg_002", "fan", "help", "Need first aid").ok).toBe(true);
    expect(
      store
        .getSnapshot()
        .incidents.some(
          (incident) => incident.registrationId === "reg_002" && incident.note === "Need first aid",
        ),
    ).toBe(true);
    expect(service.deleteRegistration("reg_001", "stranger")).toEqual({
      ok: false,
      error: "registration_not_found",
    });
  });

  it("restricts search and reveal to the actor's stadium scope", () => {
    const { service, organizer } = fixture();
    const fan = { userId: "fan", role: "fan" as const };
    const forged = { ...organizer, orgId: "org-ug" };
    expect(service.search(fan, "PMJ")).toEqual({ ok: false, error: "forbidden" });
    expect(service.search(organizer, "D")).toEqual({ ok: false, error: "invalid_query" });
    expect(service.search(organizer, "12")).toEqual({ ok: false, error: "invalid_query" });
    expect(service.search(organizer, "001").ok).toBe(true);
    expect(service.search(organizer, "PMJ-00001").ok).toBe(true);
    expect(service.listVisible(forged)).toHaveLength(0);
    expect(service.revealPhone(organizer, "reg_002")).toEqual({ ok: false, error: "forbidden" });
    expect(service.revealPhone(fan, "reg_001")).toEqual({ ok: false, error: "forbidden" });
  });

  it("filters the CSV and rejects unauthorized full-number export", () => {
    const { service, organizer } = fixture();
    const fan = { userId: "fan", role: "fan" as const };
    expect(service.exportCsv(fan)).toEqual({ ok: false, error: "forbidden" });
    const csv = service.exportCsv(organizer, { query: "PMJ-00001" });
    expect(csv.ok && csv.value).toContain("PMJ-00001");
    expect(csv.ok && csv.value).not.toContain("PMJ-00002");
    expect(service.exportCsv(organizer, {}, { includeFullPhone: true })).toEqual({
      ok: false,
      error: "reason_required",
    });
  });

  it("requires a scoped organizer to advance a broadcast and stops at its terminal state", () => {
    const { service, store, organizer } = fixture();
    const sent = service.sendBroadcast(organizer, {
      audience: { stadiumId: "kasarani" },
      body: "Gate update",
      language: "en",
    });
    expect(sent.ok).toBe(true);
    if (!sent.ok) return;
    const other = { userId: "org-ug", role: "org" as const, orgId: "org-ug" };
    expect(service.advanceBroadcast(other, sent.value.id)).toEqual({
      ok: false,
      error: "forbidden",
    });
    expect(service.advanceBroadcast(organizer, "missing")).toEqual({
      ok: false,
      error: "broadcast_not_found",
    });
    expect(service.advanceBroadcast(organizer, sent.value.id).ok).toBe(true);
    expect(service.advanceBroadcast(organizer, sent.value.id).ok).toBe(true);
    const count = store.getSnapshot().audit.length;
    expect(service.advanceBroadcast(organizer, sent.value.id).ok).toBe(true);
    expect(store.getSnapshot().audit).toHaveLength(count);
  });

  it("validates incidents, restricts scope and audits updates", () => {
    const { service, store, organizer, admin } = fixture();
    const other = { userId: "org-ug", role: "org" as const, orgId: "org-ug" };
    expect(
      service.createIncident(organizer, { stadiumId: "mkapa", kind: "medical", note: "Aid" }),
    ).toEqual({ ok: false, error: "forbidden" });
    expect(
      service.createIncident(organizer, {
        stadiumId: "kasarani",
        matchId: "m02",
        kind: "medical",
        note: "Aid",
      }),
    ).toEqual({ ok: false, error: "match_not_found" });
    expect(
      service.createIncident(organizer, { stadiumId: "kasarani", kind: "other", note: " " }),
    ).toEqual({ ok: false, error: "invalid_input" });
    const created = service.createIncident(organizer, {
      stadiumId: "kasarani",
      kind: "medical",
      note: "Aid",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(service.listIncidents(other).some((entry) => entry.id === created.value.id)).toBe(false);
    expect(service.listIncidents(admin).some((entry) => entry.id === created.value.id)).toBe(true);
    const update = service.updateIncident;
    expect(update(other, created.value.id, "closed")).toEqual({ ok: false, error: "forbidden" });
    expect(update(organizer, created.value.id, "acknowledged", "Handled").ok).toBe(true);
    expect(
      store
        .getSnapshot()
        .audit.some(
          (entry) => entry.action === "incident.update" && entry.targetId === created.value.id,
        ),
    ).toBe(true);
  });

  it("checks admin references, self-protection, deletes and audit scope", () => {
    const { service, store, organizer, admin } = fixture();
    const seed = store.getSnapshot();
    expect(service.updateEntity(organizer, "organizations", seed.organizations[0])).toEqual({
      ok: false,
      error: "forbidden",
    });
    expect(
      service.updateEntity(admin, "matches", { ...seed.matches[0], stadiumId: "missing" }),
    ).toEqual({ ok: false, error: "missing_stadium" });
    expect(
      service.updateEntity(admin, "users", {
        ...seed.users.find((user) => user.id === "admin")!,
        active: false,
      }),
    ).toEqual({ ok: false, error: "cannot_deactivate_self" });
    expect(service.deleteEntity(admin, "users", "admin")).toEqual({
      ok: false,
      error: "cannot_delete_self",
    });
    expect(service.deleteEntity(admin, "stadiums", "kasarani")).toEqual({
      ok: false,
      error: "entity_in_use",
    });
    expect(service.deleteEntity(admin, "organizations", "org-ke")).toEqual({
      ok: false,
      error: "entity_in_use",
    });
    expect(service.deleteEntity(admin, "users", "missing")).toEqual({
      ok: false,
      error: "entity_not_found",
    });
    expect(
      service.updateEntity(admin, "organizations", {
        id: "org-new",
        name: "New operations",
        countryCode: "KE",
      }).ok,
    ).toBe(true);
    expect(service.deleteEntity(admin, "organizations", "org-new").ok).toBe(true);
    expect(
      store
        .getSnapshot()
        .audit.some((entry) => entry.action === "admin.delete" && entry.targetId === "org-new"),
    ).toBe(true);
    service.search(organizer, "PMJ-00001");
    const own = service.listAudit(organizer);
    expect(own.length).toBeGreaterThan(0);
    expect(own.every((entry) => entry.actorId === "org-ke")).toBe(true);
    expect(service.listAudit({ userId: "fan", role: "fan" })).toEqual([]);
  });

  it("preserves audit history through purge and reset", () => {
    const { service, store, admin } = fixture();
    const before = store.getSnapshot().audit.length;
    service.purge(admin);
    expect(store.getSnapshot().audit).toHaveLength(before + 1);
    service.reset(admin);
    expect(store.getSnapshot().audit).toHaveLength(before + 2);
  });

  it("records an active sign-in and rejects a missing actor", () => {
    const { service, store, organizer } = fixture();
    expect(service.recordAuth(organizer, "login").ok).toBe(true);
    expect(store.getSnapshot().audit.at(-1)?.action).toBe("auth.login");
    expect(
      service.recordAuth({ userId: "missing", role: "org", orgId: "org-ke" }, "logout"),
    ).toEqual({ ok: false, error: "user_not_found" });
  });
});
