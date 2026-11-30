"use client";

import { useApp } from "@/components/shell/app-provider";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ShieldAlert } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session, ready, t } = useApp();
  if (!ready) return null;
  if (session?.role !== "admin")
    return (
      <div className="container page">
        <PageHeader title={t("signInAdmin")} />
        <EmptyState
          icon={ShieldAlert}
          title={t("forbidden")}
          action={
            <ButtonLink variant="primary" href="/">
              {t("home")}
            </ButtonLink>
          }
        />
      </div>
    );
  return children;
}
