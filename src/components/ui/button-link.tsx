import Link from "next/link";
import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./button";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconAfter?: LucideIcon;
};

export function ButtonLink({
  variant = "secondary",
  size = "md",
  icon: Icon,
  iconAfter: IconAfter,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  const iconSize = size === "sm" ? 16 : 18;
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {Icon && <Icon size={iconSize} strokeWidth={1.75} aria-hidden="true" />}
      {children}
      {IconAfter && <IconAfter size={iconSize} strokeWidth={1.75} aria-hidden="true" />}
    </Link>
  );
}
