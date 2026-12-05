import { useState } from "react";

import { ActionButton } from "@/ui/ActionButton";
import { ErrorNotice } from "@/features/workflows/ErrorNotice";
import {
  CheckboxField,
  Checklist,
  SelectField,
} from "@/features/workflows/Fields";
import {
  type WeComBot,
  type WeComDelivery,
  type WeComDiscovery,
  type WeComTarget,
  disabledWeComDelivery,
  isWeComDiscoveryFresh,
  MAX_WECOM_TARGETS,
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

import styles from "@/features/workflows/Page.module.css";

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
}: {
  readonly delivery: WeComDelivery | null;
  readonly discovery: WeComDiscovery | null | undefined;
}) {
  const { w } = useWorkflowText();
  return (
    <>
      <RecordDetails
        fields={[
          {
            label: w("settingState"),
            value: w(delivery?.enabled ? "enabled" : "settingDisabled"),
          },
        ]}
      />
      {delivery?.botId === undefined ? null : (
        <WeComDestinationDetails
          botId={delivery.botId}
          targets={delivery.targets}
          discovery={discovery}
        />
      )}
    </>
  );
}

export function WeComDeliveryFields({
  delivery,
  discovery,
  onChange,
  onRefresh,
}: {
  readonly delivery: WeComDelivery;
  readonly discovery: WeComDiscovery | null | undefined;
  readonly onChange: (delivery: WeComDelivery) => void;
  readonly onRefresh: (() => Promise<unknown>) | undefined;
}) {
  const { w, locale } = useWorkflowText();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<unknown>(null);
  const stale = discovery != null && !isWeComDiscoveryFresh(discovery);
  const bots = stale ? [] : (discovery?.bots ?? []);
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
    <div className={styles.stack}>
      <CheckboxField
        label={w("wecomEnabled")}
        checked={delivery.enabled}
        onChange={(enabled) => onChange({ ...delivery, enabled })}
      />
      {delivery.enabled ? (
        <>
          {discovery == null ? null : (
            <RecordDetails
              fields={[
                {
                  label: w("wecomCandidateSource"),
                  value: discovery.deviceAlias,
                },
                {
                  label: w("wecomCandidateUpdatedAt"),
                  value: new Date(discovery.discoveredAt).toLocaleString(
                    locale === "zh" ? "zh-CN" : "en-US",
                  ),
                },
              ]}
            />
          )}
          {stale ? (
            <p className={styles.hint}>{w("wecomCandidatesStale")}</p>
          ) : bots.length === 0 ||
            (bot !== undefined && bot.targets.length === 0) ? (
            <p className={styles.hint}>{w("wecomCandidatesEmpty")}</p>
          ) : null}
          <SelectField
            label={w("wecomBot")}
            value={delivery.botId ?? ""}
            options={options}
            placeholder={w("choose")}
            required
            onChange={(botId) =>
              onChange(
                botId === ""
                  ? { ...disabledWeComDelivery, enabled: true }
                  : { enabled: true, botId, targets: [] },
              )
            }
          />
          {delivery.botId === undefined ? null : (
            <WeComTargetChecklist
              candidates={bot?.targets ?? []}
              selected={delivery.targets}
              onChange={(targets) => onChange({ ...delivery, targets })}
            />
          )}
          <p className={styles.hint}>{w("wecomCandidatesHelp")}</p>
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
