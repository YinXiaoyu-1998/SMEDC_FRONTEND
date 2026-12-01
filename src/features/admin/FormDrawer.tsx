import { useId, useRef, type RefObject, type ReactNode } from "react";
import { Panel } from "@/features/permissions/panel";
import { useText } from "@/i18n/useText";
import { AdminIcon } from "@/ui/AdminIcon";
import { Button } from "@/ui/Button";
import styles from "./FormDrawer.module.css";

export function FormDrawer({
  title,
  subtitle,
  returnFocusRef,
  open,
  onOpen,
  onClose,
  onSubmit,
  saveDisabled,
  triggerDisabled,
  submitting,
  checking = false,
  submitLabel,
  children,
}: {
  title: string;
  subtitle?: string;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
  open: boolean;
  onOpen?: () => void;
  onClose: () => void;
  onSubmit: () => void;
  saveDisabled: boolean;
  triggerDisabled?: boolean;
  submitting: boolean;
  checking?: boolean;
  submitLabel?: string;
  children: ReactNode;
}) {
  const formId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const { locale } = useText();
  return (
    <>
      {onOpen && (
        <Button
          className={styles.createTrigger}
          disabled={triggerDisabled}
          onClick={(event) => {
            trigger.current = event.currentTarget;
            onOpen();
          }}
        >
          <AdminIcon name="plus" />
          {title}
        </Button>
      )}
      {open && (
        <Panel
          open
          title={title}
          {...(subtitle ? { subtitle } : {})}
          returnFocusRef={returnFocusRef ?? trigger}
          onRequestClose={onClose}
          footer={
            <>
              <Button
                variant="secondary"
                disabled={submitting}
                onClick={onClose}
              >
                {locale === "zh" ? "取消" : "Cancel"}
              </Button>
              <Button
                type="submit"
                form={formId}
                busy={submitting || checking}
                disabled={saveDisabled}
              >
                {submitLabel ?? (locale === "zh" ? "保存" : "Save")}
              </Button>
            </>
          }
        >
          <form
            className={styles.drawerFields}
            id={formId}
            onSubmit={(event) => {
              event.preventDefault();
              if (!saveDisabled && !submitting && !checking) onSubmit();
            }}
          >
            {children}
          </form>
        </Panel>
      )}
    </>
  );
}
