import {
  type WeComDiscovery,
  type WeComHandoff,
  type WeComHandoffPart,
  wecomTargetKey,
} from "@/features/workflows/model";
import { targetOptions } from "@/features/workflows/wecomLabels";
import { useWorkflowText } from "@/features/workflows/text";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";

import styles from "@/features/workflows/Page.module.css";

function handoffTargetLabel(
  discovery: WeComDiscovery | null | undefined,
  chatId: string,
  chatType: WeComHandoffPart["chatType"],
  w: (key: string) => string,
): string {
  const candidates = discovery?.bots.flatMap((bot) => bot.targets) ?? [];
  if (
    !candidates.some(
      (candidate) =>
        candidate.chatId === chatId && candidate.chatType === chatType,
    )
  )
    return `${chatId} · ${w(chatType)}`;
  return (
    targetOptions(candidates, [{ chatId, chatType }], w).get(
      wecomTargetKey({ chatId, chatType }),
    ) ?? `${chatId} · ${w(chatType)}`
  );
}

export function WeComHandoffDetails({
  handoff,
  discovery,
  period,
}: {
  readonly handoff: WeComHandoff;
  readonly discovery: WeComDiscovery | null | undefined;
  readonly period?: { readonly startDate: string; readonly endDate: string };
}) {
  const { w } = useWorkflowText();
  const groups = new Map<
    string,
    {
      readonly chatId: string;
      readonly chatType: WeComHandoffPart["chatType"];
      readonly parts: WeComHandoffPart[];
    }
  >();
  for (const part of handoff.parts) {
    const key = wecomTargetKey(part);
    const existing = groups.get(key);
    if (existing === undefined) {
      groups.set(key, {
        chatId: part.chatId,
        chatType: part.chatType,
        parts: [part],
      });
    } else {
      existing.parts.push(part);
    }
  }

  return (
    <section className={styles.subpanel} aria-label={w("wecomHandoff")}>
      <h3 className={styles.subheading}>{w("wecomHandoff")}</h3>
      <p>
        <strong>{w(`wecomHandoffState_${handoff.state}`)}</strong>
      </p>
      <RecordDetails
        fields={[
          ...(period === undefined
            ? []
            : [
                {
                  label: w("window"),
                  value:
                    period.startDate === period.endDate
                      ? period.startDate
                      : `${period.startDate} – ${period.endDate}`,
                },
              ]),
          ...(handoff.artifactHash === undefined
            ? []
            : [
                {
                  label: w("wecomHandoffArtifactHash"),
                  value: handoff.artifactHash,
                },
              ]),
        ]}
      />
      {handoff.parts.length === 0 ? (
        <p className={styles.hint}>{w("wecomHandoffNoParts")}</p>
      ) : (
        <ul className={styles.detailsList}>
          {Array.from(groups.entries(), ([key, group]) => (
            <li className={styles.updateRow} key={key}>
              <strong>
                {handoffTargetLabel(discovery, group.chatId, group.chatType, w)}
              </strong>
              <ul className={styles.summaryList}>
                {group.parts.map((part, index) => (
                  <li key={`${part.part}-${index}`}>
                    <p>
                      <strong>{w(part.part)}</strong> ·{" "}
                      {w(`wecomHandoffPart_${part.state}`)}
                    </p>
                    {part.reason === undefined ? null : (
                      <p className={styles.hint}>
                        {w("reason")}：{part.reason}
                      </p>
                    )}
                    {part.actionId === undefined ? null : (
                      <p className={styles.hint}>
                        {w("weeklyActionReference")} {part.actionId}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.hint}>{w("wecomHandoffHelp")}</p>
    </section>
  );
}
