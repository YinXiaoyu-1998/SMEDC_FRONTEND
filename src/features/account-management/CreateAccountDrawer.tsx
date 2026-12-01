import { useId, type ReactNode, type RefObject } from "react";

import { Panel } from "@/features/permissions/panel";
import { ActionButton } from "@/ui/ActionButton";
import styles from "./Page.module.css";

export function CreateAccountDrawer({
  open,
  title,
  subtitle,
  cancelLabel,
  submitLabel,
  submitting,
  submitDisabled,
  onRequestClose,
  onSubmit,
  returnFocusRef,
  children,
}: {
  readonly open: boolean;
  readonly title: string;
  readonly subtitle: string;
  readonly cancelLabel: string;
  readonly submitLabel: string;
  readonly submitting: boolean;
  readonly submitDisabled: boolean;
  readonly onRequestClose: () => void;
  readonly onSubmit: () => void;
  readonly returnFocusRef?: RefObject<HTMLElement | null>;
  readonly children: ReactNode;
}) {
  const formId = useId();
  if (!open) return null;

  return (
    <Panel
      open
      title={title}
      subtitle={subtitle}
      onRequestClose={onRequestClose}
      {...(returnFocusRef === undefined ? {} : { returnFocusRef })}
      footer={
        <>
          <ActionButton
            label={cancelLabel}
            variant="secondary"
            disabled={submitting}
            onRun={onRequestClose}
          />
          <ActionButton
            label={submitLabel}
            type="submit"
            form={formId}
            busy={submitting}
            disabled={submitDisabled}
            onRun={() => undefined}
          />
        </>
      }
    >
      <form
        id={formId}
        className={styles.drawerForm}
        onSubmit={(event) => {
          event.preventDefault();
          if (submitDisabled || submitting) return;
          onSubmit();
        }}
      >
        {children}
      </form>
    </Panel>
  );
}
