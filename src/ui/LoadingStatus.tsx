import type { ReactNode } from "react";
import styles from "./Spinner.module.css";

export function LoadingStatus({ children }: { readonly children: ReactNode }) {
  return (
    <span className={styles.label} role="status">
      <span aria-hidden="true" className={styles.spinner} />
      {children}
    </span>
  );
}
