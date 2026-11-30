"use client";

import Link from "next/link";
import { useApp } from "@/components/shell/app-provider";
import { PageHeader } from "@/components/ui/page-header";

export default function AdminMorePage() {
  const { t } = useApp();
  const links = ["organizations", "stadiums", "matches", "users", "audit", "retention"] as const;
  return (
    <div className="container page">
      <PageHeader title={t("more")} />
      <div className="form-stack">
        {links.map((key) => (
          <Link className="panel nav-link" key={key} href={`/admin/${key}/`}>
            {t(key)}
          </Link>
        ))}
      </div>
    </div>
  );
}
