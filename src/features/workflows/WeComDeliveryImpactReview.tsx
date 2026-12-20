import type { WeComDeliveryImpact } from "@/features/workflows/model";
import { wecomTargetKey } from "@/features/workflows/model";
import { targetOptions } from "@/features/workflows/wecomLabels";
import { useWorkflowText } from "@/features/workflows/text";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";
import { wecomDeliveryMode } from "@/features/workflows/wecomProtocol";

import styles from "@/features/workflows/Page.module.css";

export function WeComDeliveryImpactReview({
  impact,
}: {
  readonly impact: WeComDeliveryImpact & {
    readonly storeNames?: readonly string[];
  };
}) {
  const { w } = useWorkflowText();
  const after = impact.after;
  const bot =
    after?.botId === undefined
      ? undefined
      : impact.discovery?.bots.find(
          (candidate) => candidate.botId === after.botId,
        );
  const labels = after
    ? targetOptions(bot?.targets ?? [], after.targets, w)
    : new Map<string, string>();
  const targets = after
    ? after.targets.map(
        (target) =>
          labels.get(wecomTargetKey(target)) ??
          `${target.chatId} · ${w(target.chatType)}`,
      )
    : [];
  const mode = after === null ? null : wecomDeliveryMode(after);

  return (
    <section
      className={styles.subpanel}
      aria-label={w("wecomImpactReviewTitle")}
    >
      <h3 className={styles.subheading}>{w("wecomImpactReviewTitle")}</h3>
      <RecordDetails
        fields={[
          {
            label: w("wecomDelivery"),
            value: w(after?.enabled ? "enabled" : "settingDisabled"),
          },
          ...(mode === null
            ? []
            : [
                {
                  label: w("wecomDeliveryMode"),
                  value: w(
                    mode === "server" ? "wecomModeServer" : "wecomModeHost",
                  ),
                },
              ]),
          ...(mode === "server"
            ? [
                {
                  label: w("wecomEffectiveFrom"),
                  value: after?.effectiveFrom ?? w("empty"),
                },
              ]
            : []),
          {
            label: w("wecomBot"),
            value: bot?.displayName ?? after?.botId ?? w("empty"),
          },
          { label: w("wecomTargets"), value: targets.join("\n") },
          ...(impact.storeNames === undefined
            ? []
            : [
                {
                  label: w("storeNames"),
                  value: impact.storeNames.join("\n"),
                },
              ]),
          { label: w("wecomImpactChannel"), value: w("wecomChannelValue") },
        ]}
      />
      {after?.enabled ? (
        <p className={styles.hint}>{w("wecomImpactPartsNote")}</p>
      ) : null}
      <p className={styles.hint}>{w("wecomImpactHint")}</p>
    </section>
  );
}
