"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { useApp } from "@/components/shell/app-provider";

export function LandingFooter() {
  const { t } = useApp();
  return (
    <footer className="land-footer">
      <div className="land-wrap land-footer-grid">
        <div className="land-footer-brand">
          <Link href="/" className="brand" aria-label="PAMOJA">
            <Logo />
          </Link>
          <p>{t("footerTagline")}</p>
        </div>
        <nav aria-label={t("footerNavigation")}>
          <ul className="land-footer-links">
            <li>
              <Link href="/register/">{t("registerButton")}</Link>
            </li>
            <li>
              <a href="#how">{t("landNavHow")}</a>
            </li>
            <li>
              <a href="#privacy">{t("landNavPrivacy")}</a>
            </li>
            <li>
              <a href="#organizers">{t("landNavOrganizers")}</a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="land-wrap">
        <p className="land-footer-note">{t("independent")}</p>
      </div>
    </footer>
  );
}
