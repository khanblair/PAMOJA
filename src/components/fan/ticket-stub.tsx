"use client";

import { useApp } from "@/components/shell/app-provider";

type TicketStubProps = { ticketCode?: string; phone?: string; stadium?: string; date?: string };

export function TicketStub({ ticketCode, phone, stadium, date }: TicketStubProps) {
  const { t } = useApp();
  return (
    <aside className="ticket-stub" aria-label={t("preview")}>
      <strong>{t("admitOne")}</strong>
      <dl>
        <div>
          <dt>{t("ticketCode")}</dt>
          <dd>{ticketCode || "••••••"}</dd>
        </div>
        <div>
          <dt>{t("phone")}</dt>
          <dd>{phone || "•••"}</dd>
        </div>
        <div>
          <dt>{t("stadium")}</dt>
          <dd>{stadium || t("notChosen")}</dd>
        </div>
        <div>
          <dt>{t("matchDate")}</dt>
          <dd>{date || t("notChosen")}</dd>
        </div>
      </dl>
    </aside>
  );
}
