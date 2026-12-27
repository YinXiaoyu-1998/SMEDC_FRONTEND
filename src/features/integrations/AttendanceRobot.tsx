import { useCallback, useRef, useState, type ReactNode } from "react";

import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  commandWorkforce,
  isUnconfirmedWorkforceCommand,
  isWorkforceAccessError,
  isWorkforceConflict,
  isWorkforceUnavailable,
  useWorkforceQuery,
  type WorkforceClient,
} from "@/features/workforce/api";
import { WorkforceError } from "@/features/workforce/Feedback";
import workforceStyles from "@/features/workforce/Workforce.module.css";
import type { WeComRobot } from "@/features/workflows/wecomProtocol";

export interface RobotDesignation {
  robotId: string | null;
  busy: boolean;
  request: (robot: WeComRobot) => void;
}

export function AttendanceRobot({
  client,
  enterpriseKey,
  robots,
  children,
}: {
  client: WorkforceClient;
  enterpriseKey: string;
  robots: readonly WeComRobot[];
  children: (designation?: RobotDesignation) => ReactNode;
}) {
  const { t } = useText();
  const query = useWorkforceQuery(client, { action: "robot", enterpriseKey });
  const configured = query.isError ? undefined : query.data;
  const next = useRef<Pick<WeComRobot, "id" | "displayName"> | null>(null);
  const [saved, setSaved] = useState(false);
  const flow = useConfirmFlow({
    prepare: () =>
      next.current && configured
        ? {
            label: next.current.displayName,
            expectedVersion: configured.version,
            robotId:
              configured.robotId === next.current.id ? null : next.current.id,
          }
        : null,
    submit: async (prepared) => {
      if (!prepared) return;
      try {
        await commandWorkforce(client, {
          action: "set_robot",
          enterpriseKey,
          expectedVersion: prepared.expectedVersion,
          robotId: prepared.robotId,
        });
        await query.refetch();
        setSaved(true);
      } catch (error) {
        if (
          isWorkforceConflict(error) ||
          isUnconfirmedWorkforceCommand(error) ||
          isWorkforceAccessError(error)
        )
          await query.refetch();
        throw error;
      }
    },
  });
  const configuredId = configured?.robotId ?? null;
  const missing =
    configuredId !== null && !robots.some(({ id }) => id === configuredId);
  const unavailable = isWorkforceUnavailable(query.error);
  const { request: confirm } = flow;
  const request = useCallback(
    (robot: Pick<WeComRobot, "id" | "displayName">) => {
      next.current = robot;
      setSaved(false);
      void confirm();
    },
    [confirm],
  );
  return (
    <>
      <RobotDesignationContent
        designation={
          configured
            ? {
                robotId: configuredId,
                busy: query.isFetching || flow.isSubmitting,
                request,
              }
            : undefined
        }
      >
        {children}
      </RobotDesignationContent>
      {query.isError && !unavailable && (
        <div className={workforceStyles.actions}>
          <WorkforceError error={query.error} />
          <ActionButton
            label={t("workforce.retry")}
            variant="secondary"
            busy={query.isFetching}
            onRun={() => void query.refetch()}
          />
        </div>
      )}
      {missing && (
        <div className={workforceStyles.reviewSummary}>
          <p className={workforceStyles.muted}>
            {t("workforce.robot.missing")}
          </p>
          <ActionButton
            label={t("workforce.robot.clear")}
            variant="secondary"
            onRun={() => {
              request({ id: configuredId, displayName: configuredId });
            }}
          />
        </div>
      )}
      {saved && (
        <p role="status" className={workforceStyles.success}>
          {t("workforce.saved")}
        </p>
      )}
      <ConfirmDialog
        flow={flow}
        title={t("workforce.robot.title")}
        confirmLabel={t(
          flow.prepared?.robotId === null
            ? "workforce.robot.clear"
            : "workforce.robot.use",
        )}
        cancelLabel={t("workforce.cancel")}
        confirmDisabled={
          flow.prepared?.expectedVersion !== configured?.version ||
          isWorkforceConflict(flow.error) ||
          isUnconfirmedWorkforceCommand(flow.error)
        }
        destructive={configuredId !== null}
        error={null}
      >
        {flow.prepared && <p>{flow.prepared.label}</p>}
        {configuredId !== null && <p>{t("workforce.robot.impact")}</p>}
        <WorkforceError error={flow.error} />
      </ConfirmDialog>
    </>
  );
}

function RobotDesignationContent({
  children,
  designation,
}: {
  children: (designation?: RobotDesignation) => ReactNode;
  designation: RobotDesignation | undefined;
}) {
  return children(designation);
}
