import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { appPaths } from "@/app/paths";
import { ActionButton } from "@/ui/ActionButton";
import { DataTable } from "@/ui/DataTable";
import { LoadingStatus } from "@/ui/LoadingStatus";
import {
  readWorkflowActions,
  readWorkflowStatus,
  type WorkflowClient,
} from "./api";
import { ErrorNotice } from "./ErrorNotice";
import type { WorkflowRun } from "./model";
import { useWorkflowText } from "./text";
import { RecordDetails } from "./WorkflowRecordList";

import styles from "./Page.module.css";

type ResultAction = Awaited<ReturnType<typeof readWorkflowActions>>[number];
type CoverageDay = {
  day: string;
  storeId: string;
  storeName: string;
  result?: NonNullable<
    NonNullable<ResultAction["receipt"]>["attendance"]
  >["days"][number];
};

export function DailySourceResults({
  client,
  workflowId,
  enterpriseKey,
  run,
}: {
  client: WorkflowClient;
  workflowId: string;
  enterpriseKey: string;
  run: WorkflowRun;
}) {
  const { w } = useWorkflowText();
  const [open, setOpen] = useState(false);
  const results = useInfiniteQuery({
    queryKey: [
      "workflows",
      "daily-source-results",
      client.orgId,
      workflowId,
      run.id,
    ],
    enabled: open,
    gcTime: 0,
    retry: false,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const status = await readWorkflowStatus(client, {
        workflowId,
        runId: run.id,
        limit: 100,
        ...(pageParam === null ? {} : { actionCursor: pageParam }),
      });
      const actions = await readWorkflowActions(
        client,
        workflowId,
        status.runActionRefs?.map(({ actionId }) => actionId) ?? [],
      );
      return {
        actions,
        run: status.runs.find(({ id }) => id === run.id),
        nextCursor: status.nextRunActionCursor ?? null,
      };
    },
    getNextPageParam: (page) => page.nextCursor,
  });
  const actions = results.isError
    ? []
    : (results.data?.pages.flatMap((page) => page.actions) ?? []);
  const lecai = actions.filter(
    ({ identity }) => identity.kind === "attendance",
  );
  const meituan = actions.filter(
    ({ identity }) =>
      identity.kind === "download" || identity.kind === "upload",
  );
  const latestRun =
    results.isSuccess && !results.isFetching
      ? results.data.pages.at(-1)?.run
      : undefined;
  const window = latestRun?.snapshot.lecaiWindow;
  const attendanceCounts = latestRun?.attendanceCounts;
  const coverage =
    latestRun && window
      ? storeCoverage(latestRun, lecai, !results.hasNextPage)
      : [];

  return (
    <details
      className={styles.statusDetails}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{w("dailySourceResults")}</summary>
      {open && (
        <div className={styles.stack}>
          {window && (
            <p>
              {w("lecaiRunWindow")} · {window.startDate} – {window.endDate}
            </p>
          )}
          {results.isPending && (
            <LoadingStatus>{w("dailySourceLoading")}</LoadingStatus>
          )}
          <ErrorNotice error={results.error} />
          {results.isSuccess && (
            <>
              <div className={styles.subpanel}>
                <h4 className={styles.subheading}>{w("meituan")}</h4>
                {meituan.length === 0 ? (
                  <p className={styles.hint}>{w("dailySourceNoReceipts")}</p>
                ) : (
                  <ul className={styles.summaryList}>
                    {meituan.map(
                      ({ actionId, identity, state }) =>
                        "dataset" in identity && (
                          <li key={actionId}>
                            {w(identity.dataset)} ·{" "}
                            {w(
                              state === "confirmed"
                                ? identity.kind === "download"
                                  ? "lecaiDownloadConfirmed"
                                  : "lecaiUploadConfirmed"
                                : state,
                            )}
                          </li>
                        ),
                    )}
                  </ul>
                )}
              </div>
              {window && (
                <div className={styles.subpanel}>
                  <h4 className={styles.subheading}>{w("lecai")}</h4>
                  {attendanceCounts && (
                    <RecordDetails
                      fields={[
                        {
                          label: w("lecaiCreatedCount"),
                          value: attendanceCounts.created,
                        },
                        {
                          label: w("lecaiLinkedCount"),
                          value: attendanceCounts.linked,
                        },
                        {
                          label: w("lecaiPendingCount"),
                          value: attendanceCounts.pending,
                        },
                        {
                          label: w("lecaiIncompleteCount"),
                          value: attendanceCounts.incomplete,
                        },
                      ]}
                    />
                  )}
                  {lecai.some(({ state }) => state === "failed") && (
                    <p role="status" className={styles.notice}>
                      {w("lecaiActionFailed")}
                    </p>
                  )}
                  {lecai.some(({ state }) => state === "unknown") && (
                    <p role="status" className={styles.notice}>
                      {w("lecaiActionUnknown")}
                    </p>
                  )}
                  {coverage.length > 0 && (
                    <DataTable<CoverageDay>
                      label={w("lecai")}
                      stackWhenNarrow
                      rows={coverage}
                      getRowId={(row) => row.storeId + "/" + row.day}
                      columns={[
                        {
                          id: "store",
                          header: w("stores"),
                          cell: (row) => row.storeName,
                        },
                        {
                          id: "day",
                          header: w("lecaiAttendDate"),
                          cell: (row) => row.day,
                        },
                        {
                          id: "status",
                          header: w("status"),
                          cell: ({ result }) =>
                            w(
                              result
                                ? result.changed
                                  ? "lecaiAccepted"
                                  : "lecaiRunUnchanged"
                                : "lecaiRunNoResult",
                            ),
                        },
                        {
                          id: "version",
                          header: w("lecaiResultVersion"),
                          cell: ({ result }) => result?.version ?? "—",
                        },
                        {
                          id: "rows",
                          header: w("lecaiResultRows"),
                          cell: ({ result }) => result?.rows ?? "—",
                        },
                      ]}
                    />
                  )}
                  {Boolean(attendanceCounts?.pending) &&
                    coverage.some(({ result }) => result) && (
                      <ul className={styles.summaryList}>
                        {[
                          ...new Map(
                            coverage
                              .filter(({ result }) => result)
                              .map((row) => [row.storeId, row.storeName]),
                          ),
                        ].map(([storeId, storeName]) => (
                          <li key={storeId}>
                            <Link
                              to={
                                appPaths.directory(client.orgId) +
                                "?" +
                                new URLSearchParams({
                                  tab: "identity",
                                  enterprise: enterpriseKey,
                                  store: storeId,
                                }).toString()
                              }
                            >
                              {w("lecaiRunViewIssues")} · {storeName}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              )}
            </>
          )}
          <div className={styles.row}>
            <ActionButton
              label={w("lecaiRefreshResults")}
              variant="secondary"
              busy={results.isRefetching}
              disabled={results.isFetchingNextPage}
              onRun={() => void results.refetch()}
            />
            {results.hasNextPage && (
              <ActionButton
                label={w("more")}
                variant="secondary"
                busy={results.isFetchingNextPage}
                disabled={results.isRefetching}
                onRun={() => void results.fetchNextPage()}
              />
            )}
          </div>
        </div>
      )}
    </details>
  );
}

function storeCoverage(
  run: WorkflowRun,
  actions: ResultAction[],
  showGaps: boolean,
): CoverageDay[] {
  const { lecaiWindow, configuration } = run.snapshot;
  if (!lecaiWindow || configuration.type !== "meituan-daily-ingestion")
    return [];
  const imported = new Map(
    actions.flatMap(
      ({ receipt }) =>
        receipt?.attendance?.days.map(
          (day) => [day.storeId + "/" + day.day, day] as const,
        ) ?? [],
    ),
  );
  const result: CoverageDay[] = [];
  const begin = Date.parse(lecaiWindow.startDate);
  const end = Date.parse(lecaiWindow.endDate);
  for (const store of configuration.lecai?.stores ?? []) {
    for (let time = begin; time <= end; time += 86_400_000) {
      const day = new Date(time).toISOString().slice(0, 10);
      if (day < store.fromDay || (store.untilDay && day > store.untilDay))
        continue;
      const entry = imported.get(store.storeId + "/" + day);
      if (entry)
        result.push({
          day,
          storeId: store.storeId,
          storeName: store.storeName,
          result: entry,
        });
      else if (showGaps)
        result.push({
          day,
          storeId: store.storeId,
          storeName: store.storeName,
        });
    }
  }
  return result;
}
