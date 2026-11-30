import type { ComponentProps } from "react";

type TextInputProps = ComponentProps<"input"> & { invalid?: boolean };

export function TextInput({ invalid, className, ...rest }: TextInputProps) {
  const classes = ["input", invalid ? "invalid" : "", className].filter(Boolean);
  return <input className={classes.join(" ")} aria-invalid={invalid || undefined} {...rest} />;
}
