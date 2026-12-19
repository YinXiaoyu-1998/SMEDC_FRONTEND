import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { readWorkflowActions, type WorkflowClient } from "./api";
import { ErrorNotice } from "./ErrorNotice";
import {
  type SourceAccount,
  sourceAccountLabel,
} from "@/features/workflows/model";
import {
  type WeeklyUpdateRecord,
  type WeeklyUpdateStatus,
} from "@/features/workflows/menuDatasets";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";

const statusKeys: Record<WeeklyUpdateStatus, string> = {
  confirmed: "weeklyStatusConfirmed",
  due: "weeklyStatusDue",
  pending: "weeklyStatusPending",
  failed: "weeklyStatusFailed",
};

export interface WeeklyUpdatesProps {
  readonly client: WorkflowClient;
  readonly workflowId: string;
  readonly updates: readonly WeeklyUpdateRecord[];
  readonly accounts: readonly SourceAccount[];
}

/** 周更资料按周起始日汇总，显示适用范围、来源账号和成功检查时间。 */
export function WeeklyUpdates({
  updates,
  accounts,
  client,
  workflowId,
}: WeeklyUpdatesProps) {
  const { w, locale } = useWorkflowText();
  if (updates.length === 0) return null;
  const weeks = [...new Set(updates.map((item) => item.weekStart))].sort(
    (left, right) => right.localeCompare(left),
  );
  const accountLabel = (accountRef: string) => {
    const found = accounts.find(
      (account) =>
        account.product === "meituan_erp" && account.accountRef === accountRef,
    );
    return found ? sourceAccountLabel(found) : accountRef;
  };

  return (
    <section className={styles.subpanel} aria-label={w("weeklyUpdates")}>
      <h3 className={styles.subheading}>{w("weeklyUpdates")}</h3>
      <p className={styles.hint}>{w("weeklyUpdatesHelp")}</p>
      {weeks.map((week) => {
        const rows = updates.filter((item) => item.weekStart === week);
        const count = (status: WeeklyUpdateStatus) =>
          rows.filter((item) => item.status === status).length;
        return (
          <div className={styles.stack} key={week}>
            <p>
              <strong>
                {w("weekStart")} {week}
              </strong>{" "}
              · {w("weeklyStatusConfirmed")} {count("confirmed")} ·{" "}
              {w("weeklyStatusDue")} {count("due")} · {w("weeklyStatusPending")}{" "}
              {count("pending")} · {w("weeklyStatusFailed")} {count("failed")}
            </p>
            <ul className={styles.detailsList}>
              {rows.map((item) => (
                <li
                  className={styles.updateRow}
                  key={JSON.stringify([
                    item.dataset,
                    item.accountRef,
                    item.storeName,
                    item.refreshId,
                  ])}
                >
                  <p>
                    <strong>{w(item.dataset)}</strong> ·{" "}
                    <span
                      className={
                        item.status === "confirmed"
                          ? styles.success
                          : item.status === "failed"
                            ? styles.error
                            : undefined
                      }
                    >
                      {w(statusKeys[item.status])}
                    </span>
                  </p>
                  <p className={styles.hint}>
                    {w("weeklyScope")}{" "}
                    {item.storeName ?? w("headquartersScope")} ·{" "}
                    {w("weeklySourceAccount")} {accountLabel(item.accountRef)}
                  </p>
                  {item.checkedAt && (
                    <p className={styles.hint}>
                      {w("checkedAt")} {formatDateTime(item.checkedAt, locale)}
                    </p>
                  )}
                  {item.lastConfirmedAt &&
                    item.lastConfirmedAt !== item.checkedAt && (
                      <p className={styles.hint}>
                        {w("lastConfirmedAt")}{" "}
                        {formatDateTime(item.lastConfirmedAt, locale)}
                      </p>
                    )}
                  {item.status !== "confirmed" && (
                    <p className={styles.hint}>
                      {w(
                        item.status === "pending"
                          ? "weeklyPendingHelp"
                          : item.status === "due"
                            ? "weeklyDueHelp"
                            : "weeklyRetryHelp",
                      )}
                    </p>
                  )}
                  {item.actionId && item.status === "failed" && (
                    <FailureReceipt
                      client={client}
                      workflowId={workflowId}
                      actionId={item.actionId}
                      runId={item.runId}
                    />
                  )}
                  {item.actionId === undefined ? null : (
                    <p className={styles.hint}>
                      {w("weeklyActionReference")} {item.actionId}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

function FailureReceipt({
  client,
  workflowId,
  actionId,
  runId,
}: {
  client: WorkflowClient;
  workflowId: string;
  actionId: string;
  runId: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const { w } = useWorkflowText();
  const result = useQuery({
    queryKey: [
      "workflows",
      "failure",
      client.orgId,
      workflowId,
      actionId,
      runId,
    ],
    enabled: open,
    retry: false,
    queryFn: async () => {
      const [entry] = await readWorkflowActions(client, workflowId, [actionId]);
      return entry?.actionId === actionId &&
        entry.state === "failed" &&
        (!runId || runId === entry.runId)
        ? (entry.receipt?.reason ?? null)
        : null;
    },
  });
  return (
    <details
      className={styles.statusDetails}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{w("weeklyFailureReason")}</summary>
      <ErrorNotice error={result.error} />
      {open && !result.isError && (
        <p className={styles.hint}>
          {result.isPending ? w("loading") : result.data || w("weeklyNoReason")}
        </p>
      )}
    </details>
  );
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
