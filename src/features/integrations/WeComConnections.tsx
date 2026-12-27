import { useSession } from "@/api/session";
import { useText } from "@/i18n/useText";
import { AttendanceRobot, type RobotDesignation } from "./AttendanceRobot";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";

import { Field } from "@/ui/Field";
import { WorkflowEditError } from "@/features/workflows/recordEdits";
import { ActionButton } from "@/ui/ActionButton";
import { AdminIcon } from "@/ui/AdminIcon";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { PageSection } from "@/ui/PageSection";
import { ErrorNotice } from "@/features/workflows/ErrorNotice";
import {
  CheckboxField,
  SelectField,
  TextField,
} from "@/features/workflows/Fields";
import {
  runWecomRobotOperation,
  workflowQueryKeys,
  type WorkflowClient,
} from "@/features/workflows/api";
import { useWorkflowText } from "@/features/workflows/text";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";
import { WorkflowEditDialog } from "@/features/workflows/WorkflowEditDialog";
import type {
  WeComRobot,
  WeComRobotOperation,
  WeComRobotResponse,
  WeComRobotTarget,
} from "@/features/workflows/wecomProtocol";

import styles from "@/features/workflows/Page.module.css";

type RobotAction =
  | { readonly kind: "connect" }
  | { readonly kind: "rotate"; readonly robot: WeComRobot }
  | { readonly kind: "pair"; readonly robot: WeComRobot }
  | {
      readonly kind: "confirm";
      readonly robot: WeComRobot;
      readonly target: WeComRobotTarget;
    }
  | {
      readonly kind: "revoke-target";
      readonly robot: WeComRobot;
      readonly target: WeComRobotTarget;
    }
  | {
      readonly kind: "test";
      readonly robot: WeComRobot;
      readonly target: WeComRobotTarget;
    }
  | { readonly kind: "disable"; readonly robot: WeComRobot }
  | { readonly kind: "enable"; readonly robot: WeComRobot }
  | { readonly kind: "remove"; readonly robot: WeComRobot };

interface PairingCode {
  readonly robotName: string;
  readonly robotId: string;
  readonly code: string;
  readonly expiresAt?: string;
}

function connectionFocusFallback(): HTMLElement | null {
  return document.getElementById("wecom-connections");
}

function formatDateTime(value: string, locale: "en" | "zh"): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(locale === "zh" ? "zh-CN" : "en-US", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Asia/Shanghai",
      });
}

const reasonKeys: Readonly<Record<string, string>> = {
  PAIRING_EXPIRED: "wecomPairExpired",
  VERIFICATION_EXPIRED: "wecomVerificationExpired",
  PROOF_MISMATCH: "wecomProofMismatch",
  replaced: "wecomRobotReplaced",
  credentials_rejected: "wecomRobotCredentials",
  network_error: "wecomRobotOffline",
  connection_lost: "wecomRobotOffline",
  reconnect_exhausted: "wecomRobotOffline",
  sdk_unavailable: "unavailable",
  text_failed: "wecomTextFailed",
  file_failed: "wecomFileFailed",
  text_unknown: "wecomTextUnknown",
  file_unknown: "wecomFileUnknown",
};
function connectionReason(reason: string, w: (key: string) => string) {
  return reason
    .split(",")
    .map((code) => w(reasonKeys[code] ?? "unavailable"))
    .join(" · ");
}

function TargetDetails({ target }: { readonly target: WeComRobotTarget }) {
  const { w, locale } = useWorkflowText();
  return (
    <RecordDetails
      fields={[
        { label: w("chatType"), value: w(target.chatType) },
        {
          label: w("wecomTargetState"),
          value: w(`wecomTargetState_${target.state}`),
        },
        {
          label: w("wecomTextVerified"),
          value: w(target.textVerified ? "verified" : "unverified"),
        },
        {
          label: w("wecomFileVerified"),
          value: w(target.fileVerified ? "verified" : "unverified"),
        },
        ...(target.checkedAt === undefined
          ? []
          : [
              {
                label: w("checkedAt"),
                value: formatDateTime(target.checkedAt, locale),
              },
            ]),
        ...(target.reason === undefined
          ? []
          : [
              {
                label: w("reason"),
                value: connectionReason(target.reason, w),
              },
            ]),
      ]}
    />
  );
}

function TargetItem({
  robot,
  target,
  onAction,
}: {
  readonly robot: WeComRobot;
  readonly target: WeComRobotTarget;
  readonly onAction: (action: RobotAction) => void;
}) {
  const { w } = useWorkflowText();
  const label = `${target.displayName} · ${w(target.chatType)}`;
  return (
    <li className={styles.updateRow}>
      <div>
        <strong>{label}</strong> · {w(`wecomTargetState_${target.state}`)}
      </div>
      <TargetDetails target={target} />
      <div className={styles.actionsRow}>
        {target.state === "pending" ? (
          <ActionButton
            label={w("wecomConfirmTarget")}
            aria-label={`${w("wecomConfirmTarget")} ${target.displayName}`}
            variant="secondary"
            disabled={robot.state !== "online"}
            onRun={() => onAction({ kind: "confirm", robot, target })}
          />
        ) : null}
        {target.state === "bound" ? (
          <ActionButton
            label={w("wecomTestTarget")}
            aria-label={`${w("wecomTestTarget")} ${target.displayName}`}
            variant="secondary"
            disabled={robot.state !== "online"}
            onRun={() => onAction({ kind: "test", robot, target })}
          />
        ) : null}
        {target.state === "revoked" ? null : (
          <ActionButton
            label={w("wecomRevokeTarget")}
            aria-label={`${w("wecomRevokeTarget")} ${target.displayName}`}
            variant="ghost"
            onRun={() => onAction({ kind: "revoke-target", robot, target })}
          />
        )}
      </div>
    </li>
  );
}

function RobotPanel({
  robot,
  onAction,
  designation,
}: {
  readonly robot: WeComRobot;
  readonly onAction: (action: RobotAction) => void;
  readonly designation?: RobotDesignation;
}) {
  const { w, locale } = useWorkflowText();
  const { t } = useText();
  const designated = designation?.robotId === robot.id;
  return (
    <article className={styles.subpanel} aria-label={robot.displayName}>
      <div className={styles.actionsRow}>
        <h3 className={styles.subheading}>{robot.displayName}</h3>
        <strong>{w(`wecomRobotState_${robot.state}`)}</strong>
        {designated && <strong>{t("workforce.robot.current")}</strong>}
      </div>
      <RecordDetails
        fields={[
          { label: w("wecomRobotId"), value: robot.id },
          { label: w("wecomVersion"), value: String(robot.version) },
          ...(robot.reason === undefined
            ? []
            : [
                {
                  label: w("reason"),
                  value: connectionReason(robot.reason, w),
                },
              ]),
          ...(robot.checkedAt === undefined
            ? []
            : [
                {
                  label: w("checkedAt"),
                  value: formatDateTime(robot.checkedAt, locale),
                },
              ]),
        ]}
      />
      <div className={styles.actionsRow}>
        <ActionButton
          label={w("wecomPair")}
          aria-label={`${w("wecomPair")} ${robot.displayName}`}
          variant="secondary"
          disabled={robot.state !== "online"}
          onRun={() => onAction({ kind: "pair", robot })}
        />
        <ActionButton
          label={w("wecomRotateSecret")}
          aria-label={`${w("wecomRotateSecret")} ${robot.displayName}`}
          variant="secondary"
          onRun={() => onAction({ kind: "rotate", robot })}
        />
        {robot.state === "disabled" ? (
          <ActionButton
            label={w("wecomEnable")}
            aria-label={`${w("wecomEnable")} ${robot.displayName}`}
            variant="secondary"
            onRun={() => onAction({ kind: "enable", robot })}
          />
        ) : (
          <ActionButton
            label={w("wecomDisable")}
            aria-label={`${w("wecomDisable")} ${robot.displayName}`}
            variant="secondary"
            onRun={() => onAction({ kind: "disable", robot })}
          />
        )}
        <ActionButton
          label={w("wecomRemove")}
          aria-label={`${w("wecomRemove")} ${robot.displayName}`}
          variant="ghost"
          onRun={() => onAction({ kind: "remove", robot })}
        />
      </div>
      {designation && (
        <ActionButton
          label={t(
            designated ? "workforce.robot.clear" : "workforce.robot.use",
          )}
          variant="secondary"
          aria-label={
            t(designated ? "workforce.robot.clear" : "workforce.robot.use") +
            " · " +
            robot.displayName
          }
          disabled={
            designation.busy || (!designated && robot.state !== "online")
          }
          onRun={() => designation.request(robot)}
        />
      )}
      <h4 className={styles.subheading}>{w("wecomTargets")}</h4>
      {robot.targets.length === 0 ? (
        <p className={styles.hint}>{w("wecomNoTargets")}</p>
      ) : (
        <ul className={styles.detailsList}>
          {robot.targets.map((target) => (
            <TargetItem
              key={target.id}
              robot={robot}
              target={target}
              onAction={onAction}
            />
          ))}
        </ul>
      )}
    </article>
  );
}

function PairingCodePanel({
  pairing,
  onDismiss,
}: {
  readonly pairing: PairingCode;
  readonly onDismiss: () => void;
}) {
  const { w, locale } = useWorkflowText();
  return (
    <section
      className={styles.notice}
      aria-label={w("wecomPairCodeTitle")}
      role="status"
    >
      <h3 className={styles.subheading}>{w("wecomPairCodeTitle")}</h3>
      <p>
        {w("wecomBot")}：{pairing.robotName}
      </p>
      <p>
        <code dir="ltr">
          绑定 {pairing.code} {w("wecomPairDigits")}
        </code>
      </p>
      {pairing.expiresAt === undefined ? null : (
        <p className={styles.hint}>
          {w("wecomPairCodeExpires")}{" "}
          {formatDateTime(pairing.expiresAt, locale)}
        </p>
      )}
      <p className={styles.hint}>{w("wecomPairCodeHelp")}</p>
      <ActionButton
        label={w("wecomPairCodeDismiss")}
        variant="secondary"
        onRun={onDismiss}
      />
    </section>
  );
}

function ConnectDialog({
  onClose,
  onResult,
  trigger,
}: {
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  const [botId, setBotId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [secret, setSecret] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const valid =
    botId.trim() !== "" &&
    displayName.trim() !== "" &&
    secret !== "" &&
    !/\s/.test(secret) &&
    confirmed;

  return (
    <WorkflowEditDialog
      title={w("wecomConnectTitle")}
      description={w("wecomConnectHelp")}
      actionLabel={w("wecomConnect")}
      disabled={!valid}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        setSecret("");
        setConfirmed(false);
        await onResult({
          kind: "connect",
          botId: botId.trim(),
          displayName: displayName.trim(),
          secret,
        });
        return { status: "saved" };
      }}
    >
      <TextField
        label={w("wecomDisplayName")}
        value={displayName}
        required
        maxLength={255}
        onChange={setDisplayName}
      />
      <TextField
        label={w("wecomBotId")}
        value={botId}
        required
        maxLength={128}
        onChange={setBotId}
      />
      <TextField
        label={w("wecomSecret")}
        value={secret}
        type="password"
        maxLength={512}
        required
        onChange={setSecret}
      />
      <p className={styles.notice}>{w("wecomConnectWarning")}</p>
      <CheckboxField
        label={w("wecomConnectAck")}
        checked={confirmed}
        onChange={setConfirmed}
      />
    </WorkflowEditDialog>
  );
}

function RotateDialog({
  robot,
  onClose,
  onResult,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  const [secret, setSecret] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  return (
    <WorkflowEditDialog
      title={w("wecomRotateTitle")}
      description={w("wecomRotateHelp")}
      actionLabel={w("wecomRotateSecret")}
      disabled={secret === "" || /\s/.test(secret) || !confirmed}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        setSecret("");
        setConfirmed(false);
        await onResult({
          kind: "rotate",
          id: robot.id,
          version: robot.version,
          secret,
        });
        return { status: "saved" };
      }}
    >
      <RecordDetails
        fields={[
          { label: w("wecomBot"), value: robot.displayName },
          { label: w("wecomRobotId"), value: robot.id },
          { label: w("wecomVersion"), value: String(robot.version) },
        ]}
      />
      <TextField
        label={w("wecomSecretNew")}
        value={secret}
        type="password"
        maxLength={512}
        required
        onChange={setSecret}
      />
      <CheckboxField
        label={w("wecomRotateAck")}
        checked={confirmed}
        onChange={setConfirmed}
      />
      <p className={styles.hint}>{w("wecomSecretStored")}</p>
    </WorkflowEditDialog>
  );
}

function PairDialog({
  robot,
  onClose,
  onResult,
  onPaired,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly onPaired: (pairing: PairingCode) => void;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  const [chatType, setChatType] = useState<"group" | "single">("group");
  const [displayName, setDisplayName] = useState("");
  const valid = displayName.trim() !== "";

  return (
    <WorkflowEditDialog
      title={w("wecomPairTitle")}
      description={w("wecomPairHelp")}
      actionLabel={w("wecomPair")}
      disabled={!valid}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        const response = await onResult({
          kind: "pair",
          id: robot.id,
          version: robot.version,
          chatType,
          displayName: displayName.trim(),
        });
        if (response.code !== undefined) {
          onPaired({
            robotName: robot.displayName,
            robotId: robot.id,
            code: response.code,
            ...(response.expiresAt === undefined
              ? {}
              : { expiresAt: response.expiresAt }),
          });
        }
        return { status: "saved" };
      }}
    >
      <RecordDetails
        fields={[
          { label: w("wecomBot"), value: robot.displayName },
          { label: w("wecomRobotId"), value: robot.id },
        ]}
      />
      <SelectField
        label={w("chatType")}
        value={chatType}
        options={[
          { value: "group", label: w("group") },
          { value: "single", label: w("single") },
        ]}
        required
        onChange={(value) =>
          setChatType(value === "single" ? "single" : "group")
        }
      />
      <TextField
        label={w("wecomPairDisplayName")}
        value={displayName}
        required
        hint={w("wecomPairDisplayNameHelp")}
        maxLength={255}
        onChange={setDisplayName}
      />
      <p className={styles.hint}>{w("wecomPairCodeOnce")}</p>
    </WorkflowEditDialog>
  );
}

function ConfirmTargetDialog({
  robot,
  target,
  onClose,
  onResult,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly target: WeComRobotTarget;
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  const [proof, setProof] = useState("");
  const [version, setVersion] = useState(robot.version);
  const [closed, setClosed] = useState(false);
  return (
    <WorkflowEditDialog
      title={w("wecomConfirmTargetTitle")}
      description={w("wecomConfirmTargetHelp")}
      actionLabel={w("wecomConfirmTarget")}
      disabled={closed || !/^[0-9]{6}$/.test(proof)}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        setProof("");
        const response = await onResult({
          kind: "confirm",
          id: robot.id,
          version,
          targetId: target.id,
          proof,
        });
        const updated = response.robots.find((item) => item.id === robot.id);
        const binding = updated?.targets.find((item) => item.id === target.id);
        if (binding?.state !== "bound") {
          if (
            updated &&
            binding?.state === "pending" &&
            binding.reason === "PROOF_MISMATCH"
          ) {
            setVersion(updated.version);
            throw new WorkflowEditError("wecomProofMismatch");
          }
          setClosed(true);
          throw new WorkflowEditError(
            binding?.reason === "PAIRING_EXPIRED"
              ? "wecomPairExpired"
              : "wecomConfirmUnknown",
          );
        }
        return { status: "saved" };
      }}
    >
      <p>
        <strong>{target.displayName}</strong> · {w(target.chatType)}
      </p>
      <TargetDetails target={target} />
      {closed ? null : (
        <Field label={w("wecomProof")} required hint={w("wecomProofHelp")}>
          <input
            type="password"
            autoComplete="off"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={proof}
            onChange={(e) => setProof(e.currentTarget.value)}
          />
        </Field>
      )}
    </WorkflowEditDialog>
  );
}

function TestTargetDialog({
  robot,
  target,
  onClose,
  onResult,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly target: WeComRobotTarget;
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  return (
    <WorkflowEditDialog
      title={w("wecomTestTargetTitle")}
      description={w("wecomTestTargetHelp")}
      actionLabel={w("wecomTestTarget")}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        await onResult({
          kind: "test",
          id: robot.id,
          version: robot.version,
          targetId: target.id,
        });
        return { status: "saved" };
      }}
    >
      <p>
        <strong>{target.displayName}</strong> · {w(target.chatType)}
      </p>
      <TargetDetails target={target} />
    </WorkflowEditDialog>
  );
}

function RevokeTargetDialog({
  robot,
  target,
  onClose,
  onResult,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly target: WeComRobotTarget;
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  return (
    <WorkflowEditDialog
      title={w("wecomRevokeTargetTitle")}
      description={w("wecomRevokeTargetHelp")}
      actionLabel={w("wecomRevokeTarget")}
      destructive
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        await onResult({
          kind: "revoke",
          id: robot.id,
          version: robot.version,
          targetId: target.id,
        });
        return { status: "saved" };
      }}
    >
      <p>
        <strong>{target.displayName}</strong> · {w(target.chatType)}
      </p>
      <TargetDetails target={target} />
    </WorkflowEditDialog>
  );
}

function RobotStateDialog({
  robot,
  kind,
  onClose,
  onResult,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly kind: "disable" | "enable" | "remove";
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly trigger: HTMLElement | null;
}) {
  const { w } = useWorkflowText();
  const title =
    kind === "disable"
      ? w("wecomDisableTitle")
      : kind === "enable"
        ? w("wecomEnableTitle")
        : w("wecomRemoveTitle");
  const help =
    kind === "disable"
      ? w("wecomDisableHelp")
      : kind === "enable"
        ? w("wecomEnableHelp")
        : w("wecomRemoveHelp");
  const action =
    kind === "disable"
      ? w("wecomDisable")
      : kind === "enable"
        ? w("wecomEnable")
        : w("wecomRemove");

  return (
    <WorkflowEditDialog
      title={title}
      description={help}
      actionLabel={action}
      destructive={kind === "remove"}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        await onResult({
          kind,
          id: robot.id,
          version: robot.version,
        });
        return { status: "saved" };
      }}
    >
      <RecordDetails
        fields={[
          { label: w("wecomBot"), value: robot.displayName },
          { label: w("wecomRobotId"), value: robot.id },
          { label: w("wecomVersion"), value: String(robot.version) },
          {
            label: w("wecomConnectionState"),
            value: w(`wecomRobotState_${robot.state}`),
          },
          { label: w("wecomTargets"), value: String(robot.targets.length) },
        ]}
      />
    </WorkflowEditDialog>
  );
}

export function WeComConnectionsSection(
  props: Parameters<typeof EnterpriseConnections>[0],
) {
  return (
    <EnterpriseConnections
      key={JSON.stringify([props.client.orgId, props.enterpriseKey])}
      {...props}
    />
  );
}

function EnterpriseConnections({
  client,
  enterpriseKey,
  enterpriseName,
}: {
  readonly client: WorkflowClient;
  readonly enterpriseKey: string;
  readonly enterpriseName: string;
}) {
  const { w } = useWorkflowText();
  const workforceClient = useSession().data;
  const queryClient = useQueryClient();
  const queryKey = workflowQueryKeys.wecomRobots(client.orgId, enterpriseKey);
  const [notice, setNotice] = useState<string | null>(null);
  const [pairing, setPairing] = useState<PairingCode | null>(null);
  const [checking, setChecking] = useState<{
    robotId: string;
    targetId: string;
    previous: string | undefined;
  } | null>(null);
  const robotsQuery = useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const { robots } = await runWecomRobotOperation(
        client,
        enterpriseKey,
        {
          kind: "list",
        },
        signal,
      );
      return { robots };
    },
    gcTime: 0,
    retry: false,
    // Only re-read the list. A refresh must never re-send verification.
    refetchInterval: ({ state }) => {
      if (state.status !== "success") return false;
      if (state.data?.robots.some((robot) => robot.state === "connecting"))
        return 2_000;
      if (pairing?.expiresAt) return 3_000;
      if (!checking) return false;
      const target = state.data?.robots
        .find((robot) => robot.id === checking.robotId)
        ?.targets.find((item) => item.id === checking.targetId);
      // 投递前会先写入双 unknown 和新的 checkedAt，不能据此提前结束轮询。
      return target?.state === "bound" &&
        (target.checkedAt === checking.previous ||
          target.reason?.includes("_unknown"))
        ? 3_000
        : false;
    },
    refetchOnWindowFocus: !!pairing || !!checking,
    refetchIntervalInBackground: false,
  });
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [action, setAction] = useState<RobotAction | null>(null);

  useEffect(() => {
    if (!pairing?.expiresAt) return;
    const until = Date.parse(pairing.expiresAt) - Date.now();
    const timer = window.setTimeout(
      () => {
        setPairing(null);
        setNotice("wecomPairExpired");
      },
      Math.max(0, until),
    );
    return () => window.clearTimeout(timer);
  }, [pairing]);
  useEffect(() => {
    if (!checking) return;
    const timer = window.setTimeout(() => setChecking(null), 60_000);
    return () => window.clearTimeout(timer);
  }, [checking]);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  const open = (next: RobotAction) => {
    setTrigger(
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null,
    );
    setNotice(null);
    setAction(next);
  };
  const close = () => setAction(null);

  const runOperation = async (
    operation: WeComRobotOperation,
  ): Promise<WeComRobotResponse> => {
    try {
      const response = await runWecomRobotOperation(
        client,
        enterpriseKey,
        operation,
      );
      if (!mounted.current) return response;
      await queryClient.cancelQueries({ queryKey, exact: true });
      if (!mounted.current) return response;
      // Only the open pairing panel may hold the one-time code.
      queryClient.setQueryData(queryKey, { robots: response.robots });
      if (operation.kind === "test") {
        // 以申请被受理时的回执为基线。此前业务投递也可能更新 checkedAt。
        const before = response.robots
          .find((robot) => robot.id === operation.id)
          ?.targets.find((target) => target.id === operation.targetId);
        setChecking({
          robotId: operation.id,
          targetId: operation.targetId,
          previous: before?.checkedAt,
        });
      }
      if (
        "id" in operation &&
        pairing?.robotId === operation.id &&
        ["remove", "disable", "rotate", "confirm"].includes(operation.kind)
      )
        setPairing(null);
      const confirmed =
        operation.kind !== "confirm" ||
        response.robots.some(
          (robot) =>
            robot.id === operation.id &&
            robot.targets.some(
              (target) =>
                target.id === operation.targetId && target.state === "bound",
            ),
        );
      if (confirmed)
        setNotice(
          operation.kind === "test"
            ? "wecomVerificationRequested"
            : "wecomConnectionsRefreshed",
        );
      return response;
    } catch (error) {
      if (mounted.current) void robotsQuery.refetch();
      throw error;
    }
  };

  const robots = robotsQuery.data?.robots ?? [];

  return (
    <PageSection
      title={w("wecomConnections")}
      description={w("wecomConnectionsHelp")}
    >
      <div className={styles.stack} id="wecom-connections" tabIndex={-1}>
        <p className={styles.hint}>
          {w("enterprise")}：{enterpriseName}
        </p>
        <div className={styles.actionsRow}>
          <ActionButton
            label={w("wecomRefreshConnections")}
            variant="secondary"
            busy={robotsQuery.isFetching}
            onRun={() => {
              setNotice(null);
              void robotsQuery.refetch().then((result) => {
                if (!result.isError && mounted.current) {
                  setNotice("wecomConnectionsRefreshed");
                }
              });
            }}
          />
          <ActionButton
            label={w("wecomConnect")}
            icon={<AdminIcon name="plus" />}
            onRun={() => open({ kind: "connect" })}
          />
        </div>
        {notice ? (
          <p
            className={
              notice === "wecomPairExpired" ? styles.hint : styles.success
            }
            role="status"
          >
            {w(notice)}
          </p>
        ) : null}
        <ErrorNotice error={robotsQuery.error} />
        {robotsQuery.isPending ? (
          <LoadingStatus>{w("loading")}</LoadingStatus>
        ) : null}
        {robotsQuery.isSuccess && robots.length === 0 ? (
          <p className={styles.hint}>{w("wecomConnectionsEmpty")}</p>
        ) : null}
        {pairing === null ? null : (
          <PairingCodePanel
            pairing={pairing}
            onDismiss={() => setPairing(null)}
          />
        )}
        {workforceClient ? (
          <AttendanceRobot
            client={workforceClient}
            enterpriseKey={enterpriseKey}
            robots={robots}
          >
            {(designation) =>
              robots.map((robot) => (
                <RobotPanel
                  key={robot.id}
                  robot={robot}
                  onAction={open}
                  {...(designation ? { designation } : {})}
                />
              ))
            }
          </AttendanceRobot>
        ) : (
          robots.map((robot) => (
            <RobotPanel key={robot.id} robot={robot} onAction={open} />
          ))
        )}
      </div>
      {action === null ? null : (
        <ConnectionActionDialog
          action={action}
          trigger={trigger}
          onClose={close}
          onResult={runOperation}
          onPaired={setPairing}
        />
      )}
    </PageSection>
  );
}

function ConnectionActionDialog({
  action,
  trigger,
  onClose,
  onResult,
  onPaired,
}: {
  readonly action: RobotAction;
  readonly trigger: HTMLElement | null;
  readonly onClose: () => void;
  readonly onResult: (
    operation: WeComRobotOperation,
  ) => Promise<WeComRobotResponse>;
  readonly onPaired: (pairing: PairingCode) => void;
}) {
  switch (action.kind) {
    case "connect":
      return (
        <ConnectDialog
          onClose={onClose}
          onResult={onResult}
          trigger={trigger}
        />
      );
    case "rotate":
      return (
        <RotateDialog
          robot={action.robot}
          onClose={onClose}
          onResult={onResult}
          trigger={trigger}
        />
      );
    case "pair":
      return (
        <PairDialog
          robot={action.robot}
          onClose={onClose}
          onResult={onResult}
          onPaired={onPaired}
          trigger={trigger}
        />
      );
    case "confirm":
      return (
        <ConfirmTargetDialog
          robot={action.robot}
          target={action.target}
          onClose={onClose}
          onResult={onResult}
          trigger={trigger}
        />
      );
    case "revoke-target":
      return (
        <RevokeTargetDialog
          robot={action.robot}
          target={action.target}
          onClose={onClose}
          onResult={onResult}
          trigger={trigger}
        />
      );
    case "test":
      return (
        <TestTargetDialog
          robot={action.robot}
          target={action.target}
          onClose={onClose}
          onResult={onResult}
          trigger={trigger}
        />
      );
    case "disable":
    case "enable":
    case "remove":
      return (
        <RobotStateDialog
          robot={action.robot}
          kind={action.kind}
          onClose={onClose}
          onResult={onResult}
          trigger={trigger}
        />
      );
  }
}
