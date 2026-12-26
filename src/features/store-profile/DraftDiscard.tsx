import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

export function DraftDiscard({
  disabled,
  onDiscard,
}: {
  disabled: boolean;
  onDiscard: () => void;
}) {
  const { t } = useText();
  const flow = useConfirmFlow({ prepare: () => undefined, submit: onDiscard });
  return (
    <>
      <ActionButton
        label={t("permissions.discardChanges")}
        disabled={disabled}
        variant="secondary"
        onRun={() => void flow.request()}
      />
      <ConfirmDialog
        flow={flow}
        title={t("permissions.discardTitle")}
        description={t("permissions.discardDescription")}
        destructive
        cancelLabel={t("permissions.discard.keep")}
        confirmLabel={t("permissions.discardChanges")}
      />
    </>
  );
}
