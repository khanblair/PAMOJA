"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { useApp } from "@/components/shell/app-provider";
import { LanguageMenu } from "@/components/shell/language-menu";
import { ThemeMenu } from "@/components/shell/theme-menu";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";

export function LandingHeader() {
  const { t, session, logout } = useApp();
  return (
    <header className="land-header">
      <a className="skip" href="#main">
        {t("skipContent")}
      </a>
      <div className="land-header-inner">
        <Link href="/" className="brand">
          <Logo />
        </Link>
        <nav className="land-nav" aria-label={t("mainNavigation")}>
          <a href="#how">{t("landNavHow")}</a>
          <a href="#privacy">{t("landNavPrivacy")}</a>
          <a href="#organizers">{t("landNavOrganizers")}</a>
        </nav>
        <div className="header-actions">
          {session && (
            <Button variant="quiet" size="sm" onClick={logout}>
              {t("signOut")}
            </Button>
          )}
          <LanguageMenu />
          <ThemeMenu />
          <ButtonLink href="/register/" size="sm" className="land-header-cta">
            {t("registerButton")}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
