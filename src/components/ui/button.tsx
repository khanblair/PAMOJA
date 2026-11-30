import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";
export type ButtonSize = "md" | "sm";

export function buttonClass(variant: ButtonVariant, size: ButtonSize, extra = ""): string {
  return ["button", variant, size === "sm" ? "small" : "", extra].filter(Boolean).join(" ");
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
};

export function Button({
  variant = "secondary",
  size = "md",
  icon: Icon,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {Icon && <Icon size={size === "sm" ? 16 : 18} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </button>
  );
}
