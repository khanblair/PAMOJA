"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { COUNTRIES, HOST_COUNTRIES, AFRICAN_COUNTRIES, OUTSIDE_COUNTRIES } from "@/data/countries";
import { TicketStub } from "@/components/fan/ticket-stub";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { DatePicker } from "@/components/ui/date-picker";
import { PageHeader } from "@/components/ui/page-header";
import { Select, type SelectOption } from "@/components/ui/select";
import { useApp } from "@/components/shell/app-provider";
import { maskPhone, normalizeTicket } from "@/lib/privacy";
import type { Registration } from "@/types";

const formSchema = z
  .object({
    stadiumId: z.string(),
    matchId: z.string().min(1),
    venue: z.string(),
    date: z.string(),
    country: z.string().min(2),
    dialCode: z.string().regex(/^\d{1,4}$/),
    nationalPhone: z.string().min(6),
    ticketCode: z.string().min(6),
    consent: z.boolean().refine(Boolean),
  })
  .superRefine((values, context) => {
    if (values.matchId === "OTHER" && !values.venue.trim())
      context.addIssue({ code: "custom", path: ["venue"], message: "required" });
    if (values.matchId === "OTHER" && !/^\d{4}-\d{2}-\d{2}$/.test(values.date))
      context.addIssue({ code: "custom", path: ["date"], message: "required" });
    if (!/^[A-Z0-9-]{6,24}$/.test(normalizeTicket(values.ticketCode)))
      context.addIssue({ code: "custom", path: ["ticketCode"], message: "invalidTicket" });
    if (!/^\d{6,12}$/.test(values.nationalPhone.replace(/\D/g, "").replace(/^0+/, "")))
      context.addIssue({ code: "custom", path: ["nationalPhone"], message: "invalidPhone" });
  });
type FormValues = z.infer<typeof formSchema>;

function formatMatchDate(value: string, locale: "en" | "sw"): string {
  return new Intl.DateTimeFormat(locale === "sw" ? "sw-KE" : "en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

export default function RegisterPage() {
  const app = useApp();
  const [pending, setPending] = useState<Registration | null>(null);
  const [complete, setComplete] = useState<Registration | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [formError, setFormError] = useState("");
  const [dialTouched, setDialTouched] = useState(false);
  const [dialCountry, setDialCountry] = useState("UG");
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      stadiumId: "",
      matchId: "",
      venue: "",
      date: "",
      country: "",
      dialCode: "256",
      nationalPhone: "",
      ticketCode: "",
      consent: false,
    },
  });
  const values = watch();
  const stadium = app.data.stadiums.find((entry) => entry.id === values.stadiumId);
  const matches = app.data.matches.filter((entry) => entry.stadiumId === values.stadiumId);
  const match = app.data.matches.find((entry) => entry.id === values.matchId);
  const dial = values.dialCode;
  const digits = values.nationalPhone?.replace(/\D/g, "").replace(/^0+/, "") ?? "";
  const previewPhone = digits.length >= 6 ? maskPhone(`+${dial}${digits}`, dial) : `+${dial} •••`;
  const previewStadium = values.matchId === "OTHER" ? values.venue : stadium?.name;
  const previewDate = values.matchId === "OTHER" ? values.date : match?.kickoffAt.slice(0, 10);

  function onCountryChange(country: string) {
    if (dialTouched) return;
    const item = COUNTRIES.find((entry) => entry.code === country);
    if (!item) return;
    setValue("dialCode", item.dialCode);
    setDialCountry(item.code);
  }

  function submit(values: FormValues) {
    setFormError("");
    const national = values.nationalPhone.replace(/\D/g, "").replace(/^0+/, "");
    const result = app.service.register({
      ownerKey: app.ownerKey,
      ticketCode: values.ticketCode,
      matchId: values.matchId === "OTHER" ? undefined : values.matchId,
      otherMatch:
        values.matchId === "OTHER" ? { venue: values.venue.trim(), date: values.date } : undefined,
      country: values.country,
      dialCode: values.dialCode,
      phone: `+${values.dialCode}${national}`,
      consent: values.consent,
      locale: app.locale,
    });
    if (result.ok) {
      setPending(result.value);
      return;
    }
    if (result.error === "ticket_already_registered")
      setError("ticketCode", { message: "duplicateTicket" }, { shouldFocus: true });
    else if (result.error === "invalid_phone")
      setError("nationalPhone", { message: "invalidPhone" }, { shouldFocus: true });
    else if (result.error === "invalid_ticket_format")
      setError("ticketCode", { message: "invalidTicket" }, { shouldFocus: true });
    else setFormError(app.t("errorGeneric"));
  }

  function confirmCode() {
    if (!pending) return;
    const result = app.service.verifyPhoneCode(pending.id, code, app.ownerKey);
    if (result.ok) {
      setComplete(result.value);
      setPending(null);
      setCodeError("");
    } else setCodeError(app.t(result.error === "invalid_code" ? "invalidCode" : "errorGeneric"));
  }

  function changeNumber() {
    if (pending) app.service.deleteRegistration(pending.id, app.ownerKey);
    setPending(null);
    setCode("");
    setCodeError("");
  }

  useEffect(() => {
    if (pending) document.getElementById("otp")?.focus();
  }, [pending]);

  const stadiumOptions: SelectOption[] = app.data.stadiums.map((entry) => ({
    value: entry.id,
    label: `${entry.name} · ${entry.city}`,
  }));
  const matchOptions: SelectOption[] = [
    ...matches.map((entry) => ({
      value: entry.id,
      label: `${entry.label} · ${formatMatchDate(entry.kickoffAt, app.locale)}`,
    })),
    { value: "OTHER", label: app.t("otherMatch") },
  ];
  const countryOptions: SelectOption[] = [
    ...HOST_COUNTRIES.map((entry) => ({
      value: entry.code,
      label: entry.name,
      group: app.t("groupHost"),
    })),
    ...AFRICAN_COUNTRIES.map((entry) => ({
      value: entry.code,
      label: entry.name,
      group: app.t("groupAfrica"),
    })),
    { value: "OTHER", label: app.t("groupOutside"), group: app.t("groupOutside") },
  ];
  const dialOptions: SelectOption[] = [
    [HOST_COUNTRIES, app.t("groupHost")],
    [AFRICAN_COUNTRIES, app.t("groupAfrica")],
    [OUTSIDE_COUNTRIES, app.t("groupOutside")],
  ].flatMap(([list, group]) =>
    (list as typeof COUNTRIES).map((entry) => ({
      value: entry.code,
      label: `+${entry.dialCode} ${entry.name}`,
      group: group as string,
    })),
  );

  const saved = complete;
  return (
    <div className="container fan page">
      <PageHeader
        title={
          saved
            ? app.t("registeredTitle")
            : pending
              ? app.t("phoneCodeTitle")
              : app.t("registerTitle")
        }
        description={
          saved ? app.t("myTicketsText") : pending ? app.t("phoneCodeText") : app.t("registerText")
        }
      />
      <div className="ticket">
        <div className="ticket-main">
          {saved ? (
            <div className="form-stack">
              <div className="alert success" role="status">
                {app.t("registeredTitle")}
              </div>
              <ButtonLink href="/tickets/">{app.t("tickets")}</ButtonLink>
              <Button
                variant="primary"
                onClick={() => {
                  setComplete(null);
                  setDialTouched(false);
                  setDialCountry("UG");
                  reset();
                }}
              >
                {app.t("registerAnother")}
              </Button>
            </div>
          ) : pending ? (
            <div className="form-stack">
              <div className="field">
                <label htmlFor="otp">{app.t("code")}</label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                  aria-describedby={codeError ? "otp-error" : undefined}
                  aria-invalid={Boolean(codeError)}
                />
                {codeError && (
                  <span id="otp-error" className="field-error" role="alert">
                    {codeError}
                  </span>
                )}
              </div>
              <Button variant="primary" onClick={confirmCode}>
                {app.t("confirmCode")}
              </Button>
              <Button variant="quiet" onClick={changeNumber}>
                {app.t("changeNumber")}
              </Button>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit(submit)} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="stadium">{app.t("stadium")}</label>
                  <Controller
                    control={control}
                    name="stadiumId"
                    render={({ field }) => (
                      <Select
                        id="stadium"
                        value={field.value}
                        options={stadiumOptions}
                        placeholder={app.t("chooseStadium")}
                        onChange={(next) => {
                          field.onChange(next);
                          setValue("matchId", "");
                        }}
                      />
                    )}
                  />
                </div>
                <div className="field">
                  <label htmlFor="match">{app.t("match")}</label>
                  <Controller
                    control={control}
                    name="matchId"
                    render={({ field }) => (
                      <Select
                        id="match"
                        fieldRef={field.ref}
                        value={field.value}
                        options={matchOptions}
                        placeholder={app.t("chooseMatch")}
                        invalid={Boolean(errors.matchId)}
                        aria-describedby={errors.matchId ? "match-error" : undefined}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  {errors.matchId && (
                    <span className="field-error" id="match-error" role="alert">
                      {app.t("required")}
                    </span>
                  )}
                </div>
                {values.matchId === "OTHER" && (
                  <>
                    <div className="field">
                      <label htmlFor="venue">{app.t("venueName")}</label>
                      <input
                        id="venue"
                        type="text"
                        maxLength={120}
                        {...register("venue")}
                        aria-invalid={Boolean(errors.venue)}
                        aria-describedby="venue-error"
                      />
                      {errors.venue && (
                        <span className="field-error" id="venue-error" role="alert">
                          {app.t("required")}
                        </span>
                      )}
                    </div>
                    <div className="field">
                      <label htmlFor="date">{app.t("matchDate")}</label>
                      <Controller
                        control={control}
                        name="date"
                        render={({ field }) => (
                          <DatePicker
                            id="date"
                            fieldRef={field.ref}
                            value={field.value}
                            onChange={field.onChange}
                            invalid={Boolean(errors.date)}
                            aria-describedby={errors.date ? "date-error" : undefined}
                          />
                        )}
                      />
                      {errors.date && (
                        <span className="field-error" id="date-error" role="alert">
                          {app.t("required")}
                        </span>
                      )}
                    </div>
                  </>
                )}
                <div className="field">
                  <label htmlFor="country">{app.t("country")}</label>
                  <Controller
                    control={control}
                    name="country"
                    render={({ field }) => (
                      <Select
                        id="country"
                        fieldRef={field.ref}
                        searchable
                        value={field.value}
                        options={countryOptions}
                        placeholder={app.t("chooseCountry")}
                        invalid={Boolean(errors.country)}
                        aria-describedby={errors.country ? "country-error" : undefined}
                        onChange={(next) => {
                          field.onChange(next);
                          onCountryChange(next);
                        }}
                      />
                    )}
                  />
                  {errors.country && (
                    <span className="field-error" id="country-error" role="alert">
                      {app.t("required")}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="ticket-code">{app.t("ticketCode")}</label>
                  <input
                    id="ticket-code"
                    className="mono"
                    type="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    maxLength={24}
                    {...register("ticketCode")}
                    aria-invalid={Boolean(errors.ticketCode)}
                    aria-describedby="ticket-hint ticket-error"
                  />
                  <span className="field-hint" id="ticket-hint">
                    {app.t("ticketHint")}
                  </span>
                  {errors.ticketCode && (
                    <span className="field-error" id="ticket-error" role="alert">
                      {app.t(
                        errors.ticketCode.message === "duplicateTicket"
                          ? "duplicateTicket"
                          : "invalidTicket",
                      )}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="dial">{app.t("dialCode")}</label>
                  <Select
                    id="dial"
                    searchable
                    value={dialCountry}
                    options={dialOptions}
                    onChange={(next) => {
                      const item = COUNTRIES.find((entry) => entry.code === next);
                      if (!item) return;
                      setDialTouched(true);
                      setDialCountry(item.code);
                      setValue("dialCode", item.dialCode);
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor="phone">{app.t("phone")}</label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    {...register("nationalPhone")}
                    aria-invalid={Boolean(errors.nationalPhone)}
                    aria-describedby="phone-hint phone-error"
                  />
                  <span className="field-hint" id="phone-hint">
                    {app.t("phoneHint")}
                  </span>
                  {errors.nationalPhone && (
                    <span className="field-error" id="phone-error" role="alert">
                      {app.t("invalidPhone")}
                    </span>
                  )}
                </div>
              </div>
              <div className="consent-box">
                <label>
                  <input type="checkbox" {...register("consent")} />
                  <span>{app.t("consent")}</span>
                </label>
                <p className="field-hint">{app.t("privacyNote")}</p>
                {errors.consent && (
                  <span className="field-error" role="alert">
                    {app.t("consentRequired")}
                  </span>
                )}
              </div>
              {formError && (
                <div className="alert error" role="alert">
                  {formError}
                </div>
              )}
              <Button variant="primary" type="submit" disabled={isSubmitting || !app.ownerKey}>
                {isSubmitting ? app.t("saving") : app.t("registerButton")}
              </Button>
            </form>
          )}
        </div>
        <TicketStub
          ticketCode={
            saved?.ticketCode ?? pending?.ticketCode ?? normalizeTicket(values.ticketCode ?? "")
          }
          phone={
            saved
              ? maskPhone(saved.phone, saved.dialCode)
              : pending
                ? maskPhone(pending.phone, pending.dialCode)
                : previewPhone
          }
          stadium={
            saved
              ? (app.data.stadiums.find((entry) => entry.id === saved.stadiumId)?.name ??
                saved.otherMatch?.venue)
              : pending
                ? (app.data.stadiums.find((entry) => entry.id === pending.stadiumId)?.name ??
                  pending.otherMatch?.venue)
                : previewStadium
          }
          date={
            saved
              ? (saved.otherMatch?.date ??
                app.data.matches
                  .find((entry) => entry.id === saved.matchId)
                  ?.kickoffAt.slice(0, 10))
              : pending
                ? (pending.otherMatch?.date ??
                  app.data.matches
                    .find((entry) => entry.id === pending.matchId)
                    ?.kickoffAt.slice(0, 10))
                : previewDate
          }
        />
      </div>
    </div>
  );
}
