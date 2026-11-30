"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Check, Megaphone, ShieldCheck, Ticket, Users } from "lucide-react";
import { TicketStub } from "@/components/fan/ticket-stub";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { RoleCard } from "@/components/landing/role-card";
import { BarChart } from "@/components/org/bar-chart";
import { useApp } from "@/components/shell/app-provider";
import { ButtonLink } from "@/components/ui/button-link";
import { formatDate } from "@/lib/calendar";
import type { TextKey } from "@/lib/i18n";
import "./landing.css";

const STEPS: Array<{ title: TextKey; text: TextKey }> = [
  { title: "step1Title", text: "step1Text" },
  { title: "step2Title", text: "step2Text" },
  { title: "step3Title", text: "step3Text" },
];
const PRIVACY_POINTS: TextKey[] = ["privacy1", "privacy2", "privacy3", "privacy4", "privacy5"];

export default function HomePage() {
  const app = useApp();
  const router = useRouter();
  const byStadium: Record<string, number> = {};
  for (const entry of app.data.registrations) {
    if (entry.status !== "active") continue;
    const name = app.data.stadiums.find((item) => item.id === entry.stadiumId)?.name;
    const label = name ?? app.t("unassigned");
    byStadium[label] = (byStadium[label] ?? 0) + 1;
  }

  function enter(userId: string, href: string) {
    if (!app.login(userId)) return;
    // The new tab copies this tab's session when it opens. This tab goes back to signed out.
    if (window.open(href, "_blank")) app.endSession();
    else router.push(href);
  }

  return (
    <>
      <LandingHeader />
      <main id="main">
        <section className="land-wrap land-hero" aria-labelledby="hero-title">
          <div className="land-hero-copy">
            <p className="eyebrow">{app.t("heroRegion")}</p>
            <h1 id="hero-title">{app.t("heroTitle")}</h1>
            <p className="land-lead">{app.t("heroText")}</p>
            <div className="land-actions">
              <ButtonLink href="/register/" variant="primary" iconAfter={ArrowRight}>
                {app.t("registerButton")}
              </ButtonLink>
              <ButtonLink href="#roles">{app.t("heroOrganizerCta")}</ButtonLink>
            </div>
            <p className="land-trust">
              <ShieldCheck size={18} aria-hidden="true" />
              {app.t("heroTrust")}
            </p>
          </div>
          <div className="land-visual" aria-hidden="true">
            <div className="ticket">
              <div className="ticket-main">
                <p className="eyebrow">AFCON 2027</p>
                <h2>Mandela National Stadium</h2>
                <p className="muted">Kampala · {formatDate("2027-06-20", app.locale)}</p>
              </div>
              <TicketStub
                ticketCode="PMJ-00001"
                phone="+256 7** *** 001"
                stadium="Mandela National Stadium"
                date={formatDate("2027-06-20", app.locale)}
              />
            </div>
            <div className="land-message">
              <p className="land-message-title">
                <Megaphone size={16} aria-hidden="true" />
                {app.t("heroCardTitle")}
              </p>
              <p>{app.t("templateGate")}</p>
            </div>
          </div>
        </section>

        <section id="roles" className="land-section" aria-labelledby="roles-title">
          <div className="land-wrap">
            <div className="land-heading">
              <h2 id="roles-title">{app.t("rolesTitle")}</h2>
              <p>{app.t("rolesText")}</p>
            </div>
            <div className="land-roles">
              <RoleCard
                primary
                icon={Ticket}
                title={app.t("roleFan")}
                text={app.t("fanRoleText")}
                action={app.t("signInFan")}
                onChoose={() => enter("fan", "/tickets/")}
              />
              <RoleCard
                icon={Users}
                title={app.t("roleOrg")}
                text={app.t("orgRoleText")}
                action={app.t("signInOrg")}
                onChoose={() => enter("organizer", "/org/")}
              />
              <RoleCard
                icon={ShieldCheck}
                title={app.t("roleAdmin")}
                text={app.t("adminRoleText")}
                action={app.t("signInAdmin")}
                onChoose={() => enter("admin", "/admin/")}
              />
            </div>
          </div>
        </section>

        <section id="how" className="land-section" aria-labelledby="how-title">
          <div className="land-wrap land-how">
            <h2 id="how-title">{app.t("stepsTitle")}</h2>
            <ol className="land-steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className="land-step">
                  <span className="land-step-no" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h3>{app.t(step.title)}</h3>
                    <p>{app.t(step.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="privacy" className="land-band land-section" aria-labelledby="privacy-title">
          <div className="land-wrap land-privacy">
            <div>
              <ShieldCheck size={32} strokeWidth={1.5} aria-hidden="true" />
              <h2 id="privacy-title">{app.t("privacyTitle")}</h2>
            </div>
            <ul className="land-checks">
              {PRIVACY_POINTS.map((key) => (
                <li key={key}>
                  <span className="land-check" aria-hidden="true">
                    <Check size={14} strokeWidth={2.5} />
                  </span>
                  {app.t(key)}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="organizers" className="land-section" aria-labelledby="organizers-title">
          <div className="land-wrap land-organizers">
            <BarChart
              title={app.t("organizersChart")}
              counts={byStadium}
              emptyText={app.t("noRegistrations")}
            />
            <div className="land-organizers-copy">
              <h2 id="organizers-title">{app.t("organizersTitle")}</h2>
              <p>{app.t("organizersText")}</p>
            </div>
          </div>
        </section>

        <section className="land-section" aria-labelledby="final-title">
          <div className="land-wrap">
            <div className="land-final">
              <h2 id="final-title">{app.t("finalTitle")}</h2>
              <p>{app.t("finalText")}</p>
              <ButtonLink href="/register/" iconAfter={ArrowRight}>
                {app.t("registerButton")}
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter />
    </>
  );
}
