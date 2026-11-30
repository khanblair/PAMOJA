"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ClipboardList,
  Download,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Settings,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { IconButton } from "@/components/ui/icon-button";
import type { Session } from "@/types";
import type { TextKey } from "@/lib/i18n";
import { useApp } from "./app-provider";
import { StatusBanners } from "./status-banners";
import { ThemeMenu } from "./theme-menu";
import { useShellStatus } from "./use-shell-status";

type NavItem = { href: string; label: TextKey; icon: typeof Home };

const FAN_NAV: NavItem[] = [
  { href: "/register/", label: "register", icon: ClipboardList },
  { href: "/tickets/", label: "tickets", icon: Ticket },
  { href: "/messages/", label: "messages", icon: MessageSquare },
  { href: "/settings/", label: "settings", icon: Settings },
];
const ORG_NAV: NavItem[] = [
  { href: "/org/", label: "dashboard", icon: LayoutDashboard },
  { href: "/org/fans/", label: "fans", icon: Users },
  { href: "/org/broadcasts/", label: "broadcasts", icon: Megaphone },
  { href: "/org/incidents/", label: "incidents", icon: Activity },
  { href: "/org/audit/", label: "audit", icon: ShieldCheck },
];
const ADMIN_NAV: NavItem[] = [
  { href: "/admin/", label: "admin", icon: LayoutDashboard },
  { href: "/admin/organizations/", label: "organizations", icon: Users },
  { href: "/admin/stadiums/", label: "stadiums", icon: Home },
  { href: "/admin/matches/", label: "matches", icon: Ticket },
  { href: "/admin/users/", label: "users", icon: Users },
  { href: "/admin/audit/", label: "audit", icon: ShieldCheck },
  { href: "/admin/retention/", label: "retention", icon: Activity },
];
const ADMIN_PHONE_NAV: NavItem[] = [
  ADMIN_NAV[0],
  ADMIN_NAV[1],
  ADMIN_NAV[2],
  ADMIN_NAV[5],
  { href: "/admin/more/", label: "more", icon: Settings },
];

const ROLE_LABEL: Record<Session["role"], TextKey> = {
  fan: "roleFan",
  org: "roleOrg",
  admin: "roleAdmin",
};

function sectionOf(pathname: string): "org" | "admin" | "fan" {
  if (pathname.startsWith("/org/")) return "org";
  if (pathname.startsWith("/admin/")) return "admin";
  return "fan";
}

function NavLinks({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const { t } = useApp();
  return (
    <ul className="nav-list">
      {items.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            className="nav-link"
            href={href}
            aria-label={t(label)}
            title={t(label)}
            aria-current={pathname === href ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t(label)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const app = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const status = useShellStatus();

  if (pathname === "/")
    return (
      <>
        <StatusBanners offline={status.offline} updateReady={status.updateReady} />
        {children}
      </>
    );

  const section = sectionOf(pathname);
  const nav = { org: ORG_NAV, admin: ADMIN_NAV, fan: FAN_NAV }[section];
  const phoneNav = section === "admin" ? ADMIN_PHONE_NAV : nav;
  const role = app.session?.role;

  function signOut() {
    app.logout();
    router.push("/");
  }

  return (
    <>
      <a className="skip" href="#main">
        {app.t("skipContent")}
      </a>
      <StatusBanners offline={status.offline} updateReady={status.updateReady} />
      <header className="app-header">
        <Link href="/" className="brand">
          <Logo />
        </Link>
        <div className="header-actions">
          {status.canInstall && (
            <IconButton
              bordered
              label={app.t("install")}
              icon={Download}
              onClick={status.install}
            />
          )}
          <Link
            href="/"
            className="icon-button bordered"
            aria-label={app.t("backHome")}
            title={app.t("backHome")}
          >
            <Home size={20} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <ThemeMenu />
          {role && <IconButton bordered label={app.t("signOut")} icon={LogOut} onClick={signOut} />}
        </div>
      </header>
      <div className="shell-layout">
        <nav className="side-nav" aria-label={app.t("mainNavigation")}>
          {role && <p className="side-role">{app.t(ROLE_LABEL[role])}</p>}
          <NavLinks items={nav} pathname={pathname} />
        </nav>
        <main id="main" className="shell-main">
          {children}
          <footer className="footer">{app.t("independent")}</footer>
        </main>
      </div>
      <nav className="bottom-nav" aria-label={app.t("mobileNavigation")}>
        <NavLinks items={phoneNav} pathname={pathname} />
      </nav>
    </>
  );
}
