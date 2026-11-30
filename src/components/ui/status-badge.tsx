import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_CLASS: Record<StatusTone, string> = {
  neutral: "",
  success: "safe",
  warning: "warn",
  danger: "danger",
  info: "info",
};

type StatusBadgeProps = { tone?: StatusTone; icon?: LucideIcon; children: ReactNode };

/** A status with a word and, where useful, an icon. Never color alone. */
export function StatusBadge({ tone = "neutral", icon: Icon, children }: StatusBadgeProps) {
  return (
    <span className={["status", TONE_CLASS[tone]].filter(Boolean).join(" ")}>
      {Icon && <Icon size={14} strokeWidth={2} aria-hidden="true" />}
      {children}
    </span>
  );
}
