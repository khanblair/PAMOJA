import type { LucideIcon } from "lucide-react";
import { ExternalLink } from "lucide-react";
import { useApp } from "@/components/shell/app-provider";
import { ButtonLink } from "@/components/ui/button-link";

type RoleCardProps = {
  title: string;
  text: string;
  action: string;
  href: string;
  icon: LucideIcon;
  primary?: boolean;
};

/** A role card is a link. It opens that role in a new tab, where the "as" parameter signs that tab in. */
export function RoleCard({ title, text, action, href, icon: Icon, primary }: RoleCardProps) {
  const { t } = useApp();
  return (
    <article className={primary ? "land-role land-role-fan" : "land-role"}>
      <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{text}</p>
      <ButtonLink
        href={href}
        target="_blank"
        rel="noopener"
        variant={primary ? "secondary" : "primary"}
        iconAfter={ExternalLink}
      >
        {action}
        <span className="sr-only"> ({t("opensInNewTab")})</span>
      </ButtonLink>
    </article>
  );
}
