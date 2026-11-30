"use client";

import Link from "next/link";
import { useApp } from "@/components/shell/app-provider";

export default function OrganizerLayout({ children }: { children: React.ReactNode }) {
  const { session, ready, t } = useApp();
  if (!ready) return null;
  if (session?.role !== "org")
    return (
      <div className="container page">
        <div className="panel empty">
          <h1>{t("signInOrg")}</h1>
          <p>{t("forbidden")}</p>
          <Link className="button primary" href="/">
            {t("home")}
          </Link>
        </div>
      </div>
    );
  return children;
}
