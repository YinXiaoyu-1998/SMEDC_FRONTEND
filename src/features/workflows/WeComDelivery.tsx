import { useState } from "react";
import { Link, useParams } from "react-router";
import { appPaths } from "@/app/paths";

import { ActionButton } from "@/ui/ActionButton";
import { ErrorNotice } from "@/features/workflows/ErrorNotice";
import {
  CheckboxField,
  Checklist,
  SelectField,
  TextField,
} from "@/features/workflows/Fields";
import {
  type WeComBot,
  type WeComDelivery,
  type WeComDiscovery,
  type WeComTarget,
  isWeComDiscoveryFresh,
  MAX_WECOM_TARGETS,
  sameWeComTarget,
  wecomTargetKey,
} from "@/features/workflows/model";
import {
  botLabel,
  savedBotLabel,
  targetOptions,
  wecomDestinationLabels,
} from "@/features/workflows/wecomLabels";
import { useWorkflowText } from "@/features/workflows/text";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";
import {
  isMondayDate,
  wecomDeliveryMode,
} from "@/features/workflows/wecomProtocol";

import styles from "@/features/workflows/Page.module.css";

function ConnectionsLink() {
  const { orgId, enterpriseKey } = useParams();
  const { w } = useWorkflowText();
  if (!orgId || !enterpriseKey) return null;
  return (
    <p className={styles.hint}>
      <Link to={appPaths.integration(orgId, enterpriseKey)}>
        {w("wecomManageConnections")}
      </Link>
    </p>
  );
}

export function WeComDestinationDetails({
  botId,
  targets,
  discovery,
}: {
  readonly botId: string | undefined;
  readonly targets: readonly WeComTarget[];
  readonly discovery: WeComDiscovery | null | undefined;
}) {
  const { w } = useWorkflowText();
  const labels = wecomDestinationLabels(botId, targets, discovery, w);
  return (
    <RecordDetails
      fields={[
        { label: w("wecomBot"), value: labels.wecomBot },
        { label: w("wecomTargets"), value: labels.wecomTargets.join("\n") },
      ]}
    />
  );
}

export function WeComTargetChecklist({
  candidates,
  selected,
  onChange,
}: {
  readonly candidates: readonly WeComBot["targets"][number][];
  readonly selected: readonly WeComTarget[];
  readonly onChange: (targets: WeComTarget[]) => void;
}) {
  const { w } = useWorkflowText();
  const options = targetOptions(candidates, selected, w);
  const byKey = new Map(
    [...candidates, ...selected].map(({ chatId, chatType }) => {
      const target = { chatId, chatType };
      return [wecomTargetKey(target), target];
    }),
  );

  return (
    <Checklist
      legend={w("wecomTargets")}
      required
      error={
        selected.length > MAX_WECOM_TARGETS ? w("wecomTargetsLimit") : undefined
      }
      options={Array.from(options, ([value, label]) => ({ value, label }))}
      selected={selected.map(wecomTargetKey)}
      onChange={(keys) => onChange(keys.flatMap((key) => byKey.get(key) ?? []))}
    />
  );
}

export function WeComDeliveryDetails({
  delivery,
  discovery,
  serverDiscovery,
  serverWecomSupported,
}: {
  readonly delivery: WeComDelivery | null;
  readonly serverWecomSupported?: boolean | undefined;
  readonly discovery: WeComDiscovery | null | undefined;
  readonly serverDiscovery?: WeComDiscovery | null | undefined;
}) {
  const { w } = useWorkflowText();
  const mode = delivery === null ? "host" : wecomDeliveryMode(delivery);
  const activeDiscovery = mode === "server" ? serverDiscovery : discovery;

  return (
    <>
      <RecordDetails
        fields={[
          {
            label: w("settingState"),
            value: w(delivery?.enabled ? "enabled" : "settingDisabled"),
          },
          ...(delivery === null
            ? []
            : [
                {
                  label: w("wecomDeliveryMode"),
                  value: w(
                    mode === "server" ? "wecomModeServer" : "wecomModeHost",
                  ),
                },
              ]),
          ...(delivery?.mode === "server" &&
          delivery.effectiveFrom !== undefined
            ? [
                {
                  label: w("wecomEffectiveFrom"),
                  value: delivery.effectiveFrom,
                },
              ]
            : []),
        ]}
      />
      {delivery?.botId === undefined ? null : (
        <WeComDestinationDetails
          botId={delivery.botId}
          targets={delivery.targets}
          discovery={activeDiscovery}
        />
      )}
      {serverWecomSupported === true ? <ConnectionsLink /> : null}
    </>
  );
}

/** 切换发送方式必须丢弃另一来源的机器人或会话引用，避免把旧 ID 当新绑定使用。 */
function changeWeComDeliveryMode(
  delivery: WeComDelivery,
  mode: "host" | "server",
): WeComDelivery {
  return { enabled: delivery.enabled, mode, targets: [] };
}

function changeWeComBot(delivery: WeComDelivery, botId: string): WeComDelivery {
  const next: WeComDelivery = { ...delivery, targets: [] };
  if (botId === "") delete next.botId;
  else next.botId = botId;
  return next;
}

export function WeComDeliveryFields({
  delivery,
  discovery,
  serverDiscovery,
  serverWecomSupported,
  serverWecomBlockedReason,
  onChange,
  onRefresh,
}: {
  readonly delivery: WeComDelivery;
  readonly discovery: WeComDiscovery | null | undefined;
  readonly serverDiscovery?: WeComDiscovery | null | undefined;
  readonly serverWecomSupported?: boolean | undefined;
  readonly serverWecomBlockedReason?: string | undefined;
  readonly onChange: (delivery: WeComDelivery) => void;
  readonly onRefresh: (() => Promise<unknown>) | undefined;
}) {
  const { w, locale } = useWorkflowText();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<unknown>(null);

  const mode = wecomDeliveryMode(delivery);
  const isServer = mode === "server";
  const activeDiscovery = isServer ? serverDiscovery : discovery;
  const stale =
    activeDiscovery != null && !isWeComDiscoveryFresh(activeDiscovery);
  const bots = stale ? [] : (activeDiscovery?.bots ?? []);
  const bot = bots.find(({ botId }) => botId === delivery.botId);
  const modeOptions = [
    { value: "host", label: w("wecomModeHost") },
    ...(serverWecomSupported === true || isServer
      ? [{ value: "server", label: w("wecomModeServer") }]
      : []),
  ];
  const unavailableSelection =
    !stale &&
    delivery.botId !== undefined &&
    (bot === undefined ||
      delivery.targets.some(
        (target) =>
          !bot.targets.some((candidate) => sameWeComTarget(candidate, target)),
      ));
  const effectiveFromInvalid =
    delivery.effectiveFrom !== undefined &&
    delivery.effectiveFrom !== "" &&
    !isMondayDate(delivery.effectiveFrom);
  const candidateSourceLabel = isServer
    ? w("wecomCandidateSourceServer")
    : w("wecomCandidateSource");

  return (
    <div className={styles.stack}>
      <CheckboxField
        label={w("wecomEnabled")}
        checked={delivery.enabled}
        onChange={(enabled) => onChange({ ...delivery, enabled })}
      />
      {delivery.enabled ? (
        <>
          <SelectField
            label={w("wecomDeliveryMode")}
            value={mode}
            options={modeOptions}
            required
            hint={w(isServer ? "wecomModeServerHint" : "wecomModeHostHint")}
            onChange={(value) =>
              onChange(
                changeWeComDeliveryMode(
                  delivery,
                  value === "server" ? "server" : "host",
                ),
              )
            }
          />
          {isServer && serverWecomBlockedReason !== undefined ? (
            <p className={styles.notice}>{w(serverWecomBlockedReason)}</p>
          ) : null}
          {activeDiscovery == null ? null : (
            <RecordDetails
              fields={[
                {
                  label: candidateSourceLabel,
                  value: activeDiscovery.deviceAlias,
                },
                {
                  label: w("wecomCandidateUpdatedAt"),
                  value: new Date(activeDiscovery.discoveredAt).toLocaleString(
                    locale === "zh" ? "zh-CN" : "en-US",
                  ),
                },
              ]}
            />
          )}
          {stale ? (
            <p className={styles.hint}>
              {w(
                isServer
                  ? "serverWecomCandidatesStale"
                  : "wecomCandidatesStale",
              )}
            </p>
          ) : bots.length === 0 ||
            (bot !== undefined && bot.targets.length === 0) ? (
            <p className={styles.hint}>
              {w(
                isServer
                  ? "serverWecomCandidatesEmpty"
                  : "wecomCandidatesEmpty",
              )}
            </p>
          ) : null}
          <WeComDestinationFields
            delivery={delivery}
            bots={bots}
            onChange={onChange}
          />
          {isServer ? (
            <TextField
              label={w("wecomEffectiveFrom")}
              value={delivery.effectiveFrom ?? ""}
              type="date"
              min="0001-01-01"
              step={7}
              required
              hint={w("wecomEffectiveFromHelp")}
              error={
                effectiveFromInvalid
                  ? w("wecomEffectiveFromInvalid")
                  : undefined
              }
              onChange={(effectiveFrom) =>
                onChange({
                  ...delivery,
                  effectiveFrom:
                    effectiveFrom === "" ? undefined : effectiveFrom,
                })
              }
            />
          ) : null}
          <p className={styles.hint}>
            {w(isServer ? "serverWecomCandidatesHelp" : "wecomCandidatesHelp")}
          </p>
          {unavailableSelection ? (
            <p className={styles.notice}>
              {w("wecomUnavailableSelectionHelp")}
            </p>
          ) : null}
          {isServer &&
          serverWecomSupported === true &&
          (stale ||
            bots.length === 0 ||
            bot?.targets.length === 0 ||
            unavailableSelection) ? (
            <ConnectionsLink />
          ) : null}
          {onRefresh === undefined ? null : (
            <div className={styles.actionsRow}>
              <ActionButton
                label={w("wecomRefreshCandidates")}
                variant="secondary"
                busy={refreshing}
                onRun={async () => {
                  setRefreshing(true);
                  setRefreshError(null);
                  try {
                    await onRefresh();
                  } catch (error) {
                    setRefreshError(error);
                  } finally {
                    setRefreshing(false);
                  }
                }}
              />
            </div>
          )}
          <ErrorNotice error={refreshError} />
        </>
      ) : null}
    </div>
  );
}

export function WeComDestinationFields({
  delivery,
  bots,
  onChange,
}: {
  readonly delivery: WeComDelivery;
  readonly bots: readonly WeComBot[];
  readonly onChange: (value: WeComDelivery) => void;
}) {
  const { w } = useWorkflowText();
  const bot = bots.find(({ botId }) => botId === delivery.botId);
  const options = bots.map((candidate) => ({
    value: candidate.botId,
    label: botLabel(candidate, bots),
  }));
  if (delivery.botId !== undefined && bot === undefined) {
    options.push({
      value: delivery.botId,
      label: savedBotLabel(delivery.botId, bots, w),
    });
  }
  return (
    <>
      <SelectField
        label={w("wecomBot")}
        value={delivery.botId ?? ""}
        options={options}
        placeholder={w("choose")}
        required
        onChange={(botId) => onChange(changeWeComBot(delivery, botId))}
      />
      {delivery.botId === undefined ? null : (
        <WeComTargetChecklist
          candidates={bot?.targets ?? []}
          selected={delivery.targets}
          onChange={(targets) => onChange({ ...delivery, targets })}
        />
      )}
    </>
  );
}
