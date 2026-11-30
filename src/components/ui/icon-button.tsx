import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";

type IconButtonProps = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  label: string;
  icon: LucideIcon;
  bordered?: boolean;
};

/** An icon-only button. The label is the accessible name and the tooltip. */
export function IconButton({
  label,
  icon: Icon,
  bordered = false,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  const classes = ["icon-button", bordered ? "bordered" : "", className].filter(Boolean);
  return (
    <button type={type} className={classes.join(" ")} aria-label={label} title={label} {...rest}>
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
