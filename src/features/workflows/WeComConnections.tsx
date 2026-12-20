import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { ActionButton } from "@/ui/ActionButton";
import { AdminIcon } from "@/ui/AdminIcon";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { PageSection } from "@/ui/PageSection";
import { ErrorNotice } from "@/features/workflows/ErrorNotice";
import {
  CheckboxField,
  Checklist,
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
        { label: w("storeNames"), value: target.storeNames.join("\n") },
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
          : [{ label: w("reason"), value: target.reason }]),
        ...(target.proof === undefined
          ? []
          : [{ label: w("wecomProof"), value: target.proof }]),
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
            onRun={() => onAction({ kind: "confirm", robot, target })}
          />
        ) : null}
        {target.state === "bound" ? (
          <ActionButton
            label={w("wecomTestTarget")}
            aria-label={`${w("wecomTestTarget")} ${target.displayName}`}
            variant="secondary"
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
  canPair,
  onAction,
}: {
  readonly robot: WeComRobot;
  readonly canPair: boolean;
  readonly onAction: (action: RobotAction) => void;
}) {
  const { w, locale } = useWorkflowText();
  return (
    <article className={styles.subpanel} aria-label={robot.displayName}>
      <div className={styles.actionsRow}>
        <h3 className={styles.subheading}>{robot.displayName}</h3>
        <strong>{w(`wecomRobotState_${robot.state}`)}</strong>
      </div>
      <RecordDetails
        fields={[
          { label: w("wecomRobotId"), value: robot.id },
          { label: w("wecomVersion"), value: String(robot.version) },
          ...(robot.reason === undefined
            ? []
            : [{ label: w("reason"), value: robot.reason }]),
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
          disabled={!canPair}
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
        <code dir="ltr">{pairing.code}</code>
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
        label={w("wecomBotId")}
        value={botId}
        required
        maxLength={128}
        onChange={setBotId}
      />
      <TextField
        label={w("wecomDisplayName")}
        value={displayName}
        required
        maxLength={255}
        onChange={setDisplayName}
      />
      <TextField
        label={w("wecomSecret")}
        value={secret}
        type="password"
        required
        onChange={setSecret}
      />
      <p className={styles.notice}>{w("wecomConnectWarning")}</p>
      <CheckboxField
        label={w("wecomConnectAck")}
        checked={confirmed}
        onChange={setConfirmed}
      />
      <p className={styles.hint}>{w("wecomSecretStored")}</p>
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
      disabled={secret === "" || !confirmed}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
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
  storeNames,
  onClose,
  onResult,
  onPaired,
  trigger,
}: {
  readonly robot: WeComRobot;
  readonly storeNames: readonly string[];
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
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const valid = displayName.trim() !== "" && selectedStores.length > 0;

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
          storeNames: selectedStores,
        });
        if (response.code !== undefined) {
          onPaired({
            robotName: robot.displayName,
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
      <Checklist
        legend={w("wecomPairStoreScope")}
        required
        options={storeNames.map((name) => ({ value: name, label: name }))}
        selected={selectedStores}
        onChange={setSelectedStores}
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
  return (
    <WorkflowEditDialog
      title={w("wecomConfirmTargetTitle")}
      description={w("wecomConfirmTargetHelp")}
      actionLabel={w("wecomConfirmTarget")}
      onClose={onClose}
      trigger={trigger}
      fallbackFocus={connectionFocusFallback}
      onSubmit={async () => {
        await onResult({
          kind: "confirm",
          id: robot.id,
          version: robot.version,
          targetId: target.id,
          ...(target.proof === undefined ? {} : { proof: target.proof }),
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

export function WeComConnectionsSection({
  client,
  enterpriseKey,
  enterpriseName,
  storeNames,
  onChanged,
}: {
  readonly client: WorkflowClient;
  readonly enterpriseKey: string;
  readonly enterpriseName: string;
  readonly storeNames: readonly string[];
  readonly onChanged?: () => void;
}) {
  const { w } = useWorkflowText();
  const queryClient = useQueryClient();
  const queryKey = workflowQueryKeys.wecomRobots(client.orgId, enterpriseKey);
  const robotsQuery = useQuery({
    queryKey,
    queryFn: () =>
      runWecomRobotOperation(client, enterpriseKey, { kind: "list" }),
    retry: false,
  });
  const [action, setAction] = useState<RobotAction | null>(null);
  const [pairing, setPairing] = useState<PairingCode | null>(null);
  const [notice, setNotice] = useState(false);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  const open = (next: RobotAction) => {
    setTrigger(
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null,
    );
    setNotice(false);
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
      queryClient.setQueryData(queryKey, response);
      setNotice(true);
      setPairing((current) => (operation.kind === "pair" ? current : null));
      onChanged?.();
      return response;
    } catch (error) {
      void robotsQuery.refetch();
      throw error;
    }
  };

  const robots = robotsQuery.data?.robots ?? [];
  const canPair = storeNames.length > 0;

  return (
    <PageSection
      title={w("wecomConnections")}
      description={w("wecomConnectionsHelp")}
    >
      <div className={styles.stack}>
        <p className={styles.hint}>
          {w("enterprise")}：{enterpriseName}
        </p>
        <div className={styles.actionsRow}>
          <ActionButton
            label={w("wecomRefreshConnections")}
            variant="secondary"
            busy={robotsQuery.isFetching}
            onRun={() => {
              void robotsQuery.refetch().then((result) => {
                if (!result.isError) setNotice(true);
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
          <p className={styles.success} role="status">
            {w("wecomConnectionsRefreshed")}
          </p>
        ) : null}
        <ErrorNotice error={robotsQuery.error} />
        {robotsQuery.isPending ? (
          <LoadingStatus>{w("loading")}</LoadingStatus>
        ) : null}
        {robotsQuery.isSuccess && robots.length === 0 ? (
          <p className={styles.hint}>{w("wecomConnectionsEmpty")}</p>
        ) : null}
        {!canPair ? (
          <p className={styles.hint}>{w("wecomNoStoresForPair")}</p>
        ) : null}
        {pairing === null ? null : (
          <PairingCodePanel
            pairing={pairing}
            onDismiss={() => setPairing(null)}
          />
        )}
        {robots.map((robot) => (
          <RobotPanel
            key={robot.id}
            robot={robot}
            canPair={canPair}
            onAction={open}
          />
        ))}
      </div>
      {action === null ? null : (
        <ConnectionActionDialog
          action={action}
          storeNames={storeNames}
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
  storeNames,
  trigger,
  onClose,
  onResult,
  onPaired,
}: {
  readonly action: RobotAction;
  readonly storeNames: readonly string[];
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
          storeNames={storeNames}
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
