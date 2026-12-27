import type { ReactNode } from "react";

import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { workforceErrorKey } from "./api";
import styles from "./Workforce.module.css";

export function WorkforceError({ error }: { error: unknown }) {
  const { t } = useText();
  return error == null ? null : (
    <p className={styles.error} role="alert">
      {t(workforceErrorKey(error))}
    </p>
  );
}

export function WorkforceReadState({
  pending,
  error,
  fetching,
  retry,
  children,
}: {
  pending: boolean;
  error: unknown;
  fetching: boolean;
  retry: () => void;
  children: ReactNode;
}) {
  const { t } = useText();
  if (pending) return <LoadingStatus>{t("workforce.loading")}</LoadingStatus>;
  if (error != null) {
    return (
      <div className={styles.actions}>
        <WorkforceError error={error} />
        <ActionButton
          label={t("workforce.retry")}
          busy={fetching}
          variant="secondary"
          onRun={retry}
        />
      </div>
    );
  }
  return children;
}
