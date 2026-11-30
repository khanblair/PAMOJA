import { z } from "zod";
import type { Registration, Result } from "@/types";
import { fail, ok } from "@/types";
import { isPhone, normalizeTicket } from "@/lib/privacy";
import { COUNTRIES } from "@/data/countries";
import { auditEntry, type ServiceContext } from "../context";

const registerInputSchema = z.object({
  ownerKey: z.string().min(1),
  ticketCode: z.string().min(1),
  matchId: z.string().min(1).optional(),
  otherMatch: z
    .object({ venue: z.string().trim().min(1).max(120), date: z.string().date() })
    .optional(),
  country: z.string().regex(/^(?:[A-Z]{2}|OTHER)$/),
  dialCode: z.string().regex(/^\d{1,4}$/),
  phone: z.string(),
  consent: z.boolean(),
  locale: z.enum(["en", "sw"]),
});
type RegisterInput = z.infer<typeof registerInputSchema>;

const PENDING_LIFETIME_MS = 15 * 60 * 1000;

function createRegisterService(ctx: ServiceContext) {
  return {
    register(input: RegisterInput): Result<Registration> {
      const parsed = registerInputSchema.safeParse(input);
      if (!parsed.success) return fail("invalid_input");
      const values = parsed.data;
      const ticketCode = normalizeTicket(values.ticketCode);
      if (!/^[A-Z0-9-]{6,24}$/.test(ticketCode)) return fail("invalid_ticket_format");
      if (!values.consent) return fail("consent_required");
      if (
        !isPhone(values.phone) ||
        values.phone.slice(1, values.dialCode.length + 1) !== values.dialCode
      )
        return fail("invalid_phone");
      if (
        values.country !== "OTHER" &&
        !COUNTRIES.some(
          (entry) => entry.code === values.country && entry.dialCode === values.dialCode,
        )
      )
        return fail("invalid_country");
      const data = ctx.store.getSnapshot();
      const match = values.matchId
        ? data.matches.find((entry) => entry.id === values.matchId)
        : undefined;
      if ((!match && !values.otherMatch) || (match && values.otherMatch))
        return fail("match_not_found");
      const fresh = data.registrations.filter(
        (entry) =>
          entry.status === "active" ||
          ctx.now().getTime() - new Date(entry.createdAt).getTime() < PENDING_LIFETIME_MS,
      );
      if (fresh.some((entry) => entry.ticketCode === ticketCode))
        return fail("ticket_already_registered");
      const now = ctx.now().toISOString();
      const registration: Registration = {
        id: ctx.id(),
        ticketCode,
        matchId: match?.id,
        stadiumId: match?.stadiumId,
        otherMatch: values.otherMatch,
        country: values.country,
        dialCode: values.dialCode,
        phone: values.phone,
        consentAt: now,
        consentVersion: "v1",
        locale: values.locale,
        status: "pending_code",
        ownerKey: values.ownerKey,
        createdAt: now,
        updatedAt: now,
      };
      ctx.store.update((current) => ({ ...current, registrations: [...fresh, registration] }));
      return ok(registration);
    },
  };
}

function createOwnershipService(ctx: ServiceContext) {
  return {
    verifyPhoneCode(id: string, code: string, ownerKey: string): Result<Registration> {
      if (!/^\d{6}$/.test(code)) return fail("invalid_code");
      const data = ctx.store.getSnapshot();
      const current = data.registrations.find(
        (entry) => entry.id === id && entry.ownerKey === ownerKey,
      );
      if (!current || current.status !== "pending_code") return fail("registration_not_found");
      if (ctx.now().getTime() - new Date(current.createdAt).getTime() >= PENDING_LIFETIME_MS)
        return fail("code_expired");
      const active: Registration = {
        ...current,
        status: "active",
        phoneVerifiedAt: ctx.now().toISOString(),
        updatedAt: ctx.now().toISOString(),
      };
      const actor = { userId: ownerKey, role: "fan" as const };
      ctx.store.update((state) => ({
        ...state,
        registrations: state.registrations.map((entry) => (entry.id === id ? active : entry)),
        audit: [...state.audit, auditEntry(ctx, actor, "registration.create", "registration", id)],
      }));
      return ok(active);
    },

    listMine(ownerKey: string): Registration[] {
      return ctx.store
        .getSnapshot()
        .registrations.filter((entry) => entry.ownerKey === ownerKey && entry.status === "active")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    deleteRegistration(id: string, ownerKey: string): Result<void> {
      const current = ctx.store
        .getSnapshot()
        .registrations.find((entry) => entry.id === id && entry.ownerKey === ownerKey);
      if (!current) return fail("registration_not_found");
      const actor = { userId: ownerKey, role: "fan" as const };
      ctx.store.update((state) => ({
        ...state,
        registrations: state.registrations.filter((entry) => entry.id !== id),
        deliveries: state.deliveries.filter((entry) => entry.registrationId !== id),
        audit: [...state.audit, auditEntry(ctx, actor, "registration.delete", "registration", id)],
      }));
      return ok(undefined);
    },

    checkIn(id: string, ownerKey: string, state: "safe" | "help", reason?: string): Result<void> {
      const registration = ctx.store
        .getSnapshot()
        .registrations.find(
          (entry) => entry.id === id && entry.ownerKey === ownerKey && entry.status === "active",
        );
      if (!registration) return fail("registration_not_found");
      if (state === "help" && (!reason || !reason.trim())) return fail("reason_required");
      const at = ctx.now().toISOString();
      ctx.store.update((data) => ({
        ...data,
        registrations: data.registrations.map((entry) =>
          entry.id === id ? { ...entry, checkIn: { state, at }, updatedAt: at } : entry,
        ),
        incidents:
          state === "help"
            ? [
                ...data.incidents,
                {
                  id: ctx.id(),
                  stadiumId: registration.stadiumId,
                  matchId: registration.matchId,
                  registrationId: id,
                  kind: "help_request",
                  note: reason!.trim().slice(0, 500),
                  status: "open",
                  createdAt: at,
                  createdBy: ownerKey,
                },
              ]
            : data.incidents,
      }));
      return ok(undefined);
    },
  };
}

export function createRegistrationService(ctx: ServiceContext) {
  return { ...createRegisterService(ctx), ...createOwnershipService(ctx) };
}
