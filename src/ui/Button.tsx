import indicator from "./Spinner.module.css";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly busy?: boolean;
  readonly leadingIcon?: ReactNode;
}

export function Button({
  variant = "primary",
  busy = false,
  leadingIcon,
  disabled,
  children,
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [styles.button, styles[variant], className]
    .filter((value): value is string => value !== undefined && value !== "")
    .join(" ");

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled === true || busy}
      aria-busy={busy ? true : undefined}
    >
      <span className={styles.label}>
        {leadingIcon != null && (
          <span className={styles.icon} aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        {busy && (
          <span
            className={`${indicator.spinner} ${leadingIcon == null ? styles.progress : styles.iconProgress}`}
            data-testid="button-spinner"
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    </button>
  );
}
