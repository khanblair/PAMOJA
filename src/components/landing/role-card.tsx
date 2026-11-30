import type { LucideIcon } from "lucide-react";
import { ExternalLink } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { Button } from "@/components/ui/button";

type RoleCardProps = {
  title: string;
  text: string;
  action: string;
  icon: LucideIcon;
  primary?: boolean;
  onChoose: () => void;
};

export function RoleCard({ title, text, action, icon: Icon, primary, onChoose }: RoleCardProps) {
  const { t } = useApp();
  return (
    <article className={primary ? "land-role land-role-fan" : "land-role"}>
      <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{text}</p>
      <Button variant={primary ? "secondary" : "primary"} onClick={onChoose}>
        {action}
        <ExternalLink size={16} aria-hidden="true" />
        <span className="sr-only"> ({t("opensInNewTab")})</span>
      </Button>
    </article>
  );
}
