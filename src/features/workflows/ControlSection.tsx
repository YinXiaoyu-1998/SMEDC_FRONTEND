import { ActionButton } from "@/ui/ActionButton";
import { PageSection } from "@/ui/PageSection";

import type { WorkflowView } from "@/features/workflows/model";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";

type ControlState = WorkflowView["controlState"];

export interface ControlSectionProps {
  readonly view: WorkflowView | undefined;
  readonly showOrderScopeHelp: boolean;
  readonly onRequest: (state: ControlState) => void;
}

export function ControlSection({
  view,
  showOrderScopeHelp,
  onRequest,
}: ControlSectionProps) {
  const { w } = useWorkflowText();
  if (!view) return null;

  const currentState = view.controlState;

  const targets: readonly {
    readonly state: ControlState;
    readonly label: string;
    readonly variant: "primary" | "secondary" | "danger";
  }[] = [
    {
      state: "active",
      label: w("activate"),
      variant: "primary",
    },
    {
      state: "paused",
      label: w("pause"),
      variant: "secondary",
    },
    {
      state: "revoked",
      label: w("revokeControl"),
      variant: "danger",
    },
  ];

  return (
    <PageSection title={w("control")}>
      <p className={styles.notice}>
        {w("state")}: {w(currentState)}
      </p>
      {currentState !== "active" && (
        <p className={styles.hint}>{w("activateHelp")}</p>
      )}
      {showOrderScopeHelp ? (
        <p className={styles.hint}>{w("activateOrderScopeHelp")}</p>
      ) : null}

      <div className={styles.actionsRow}>
        {targets
          .filter((target) => target.state !== currentState)
          .map((target) => (
            <ActionButton
              key={target.state}
              label={target.label}
              variant={target.variant}
              onRun={() => onRequest(target.state)}
            />
          ))}
      </div>
    </PageSection>
  );
}
