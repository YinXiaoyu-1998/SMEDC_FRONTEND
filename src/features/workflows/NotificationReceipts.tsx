import type { WorkflowsWecomNotificationsResponse } from "@/api/generated/contract";
import { ActionButton } from "@/ui/ActionButton";
import { useWorkflowText } from "./text";
import { RecordDetails } from "./WorkflowRecordList";
import { wecomDestinationLabels } from "./wecomLabels";
import styles from "./Page.module.css";
import records from "./WorkflowRecords.module.css";

const reasonKeys: Readonly<Record<string, string>> = {
  WORKFLOW_CONTROL_REVOKED: "notice_CONTROL_REVOKED",
  WORKFLOW_PERMISSION_DENIED: "notice_PERMISSION_DENIED",
  WORKFLOW_SOURCE_UNAVAILABLE: "noticeUnavailable",
  DELIVERY_EXPIRED: "notice_EXPIRED",
  LEDGER_PDF_REPLACED: "notice_REPLACED",
  LEDGER_PDF_TOO_LARGE: "notice_TOO_LARGE",
  LEDGER_PDF_INVALID: "notice_INVALID",
  PROVIDER_REJECTED: "notice_REJECTED",
  VERIFY_IN_CHAT: "noticeFailed",
};
export function NotificationReceipts({
  data,
  refreshing,
  refresh,
}: {
  data: WorkflowsWecomNotificationsResponse;
  refreshing: boolean;
  refresh: () => void;
}) {
  const { w, locale } = useWorkflowText();
  return (
    <details className={styles.statusDetails}>
      <summary>{w("noticeReceipts")}</summary>
      <div className={styles.stack}>
        <div className={records.heading}>
          <p className={styles.hint}>{w("wecomHandoffHelp")}</p>
          <ActionButton
            label={w("noticeRefresh")}
            variant="secondary"
            busy={refreshing}
            onRun={refresh}
          />
        </div>
        {!data.receipts.length ? (
          <p className={styles.hint}>{w("empty")}</p>
        ) : null}
        <ul className={records.items}>
          {data.receipts.map((row) => {
            const bot = data.discovery.bots.find((b) => b.botId === row.botId);
            const target = bot?.targets.find((t) => t.chatId === row.chatId);
            const names = wecomDestinationLabels(
              row.botId,
              target ? [target] : [],
              data.discovery,
              w,
            );
            return (
              <li className={records.row} key={row.id}>
                <RecordDetails
                  fields={[
                    {
                      label: w("noticeWhen"),
                      value: new Date(row.createdAt).toLocaleString(
                        locale === "zh" ? "zh-CN" : "en-US",
                      ),
                    },
                    {
                      label: w("noticePart"),
                      value: [w("noticePart_" + row.part), row.label]
                        .filter(Boolean)
                        .join(" · "),
                    },
                    { label: w("wecomBot"), value: names.wecomBot },
                    {
                      label: w("wecomTargets"),
                      value: names.wecomTargets[0] ?? row.chatId,
                    },
                    {
                      label: w("noticeState"),
                      value: w("noticeState_" + row.state),
                    },
                    { label: w("noticeAttempt"), value: row.attempt },
                    ...(row.reason
                      ? [
                          {
                            label: w("reason"),
                            value:
                              w(reasonKeys[row.reason] ?? "noticeFailed") +
                              " (" +
                              row.reason +
                              ")",
                          },
                        ]
                      : []),
                  ]}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
