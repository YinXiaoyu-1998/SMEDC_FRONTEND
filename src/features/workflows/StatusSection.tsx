import { LoadingStatus } from "@/ui/LoadingStatus";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ActionButton } from "@/ui/ActionButton";
import { PageSection } from "@/ui/PageSection";
import { ErrorNotice } from "@/features/workflows/ErrorNotice";
import { Summary } from "@/features/workflows/Summary";
import {
  readActionIdentities,
  readWorkflowStatus,
  type WorkflowClient,
  type ActionIdentity,
} from "@/features/workflows/api";
import type { WorkflowStatus, WorkflowView } from "@/features/workflows/model";
import { DailySourceResults } from "./DailySourceResults";
import { WeeklyDeliveryResults } from "@/features/workflows/WeeklyDeliveryResults";
import { WeeklyUpdates } from "@/features/workflows/WeeklyUpdates";
import {
  supportsMenuInstallation,
  versionAtLeast,
  usesMenuDatasets,
} from "@/features/workflows/menuDatasets";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";

type StatusPage = WorkflowStatus;
type RunRecord = StatusPage["runs"][number];
type PendingAction = StatusPage["pendingActions"][number];
type Installation = StatusPage["installations"][number];

function isHistoricalMailCheck(capability: string) {
  return capability === "email_identity" || capability === "sent_mail_lookup";
}

export interface StatusSectionProps {
  readonly client: WorkflowClient;
  readonly view: WorkflowView | undefined;
  readonly revision: number;
}

export function StatusSection({ client, view, revision }: StatusSectionProps) {
  const { w, locale } = useWorkflowText();
  const workflowId = view?.workflowId;
  const [extraRuns, setExtraRuns] = useState<readonly RunRecord[]>([]);
  const [extraActions, setExtraActions] = useState<readonly PendingAction[]>(
    [],
  );
  const [runCursorState, setRunCursorState] = useState<{
    readonly cursor: string | null;
  } | null>(null);
  const [actionCursorState, setActionCursorState] = useState<{
    readonly cursor: string | null;
  } | null>(null);
  const [loadingMore, setLoadingMore] = useState<"runs" | "actions" | null>(
    null,
  );
  const [moreError, setMoreError] = useState<unknown>(null);

  const statusQuery = useQuery({
    queryKey: ["workflows", "status", client.orgId, workflowId, revision],
    enabled: workflowId !== undefined,
    retry: false,
    queryFn: async () => {
      if (workflowId === undefined) throw new Error("缺少任务标识");
      return readWorkflowStatus(client, { workflowId, limit: 25 });
    },
  });

  const runCursor =
    runCursorState === null
      ? (statusQuery.data?.nextCursor ?? null)
      : runCursorState.cursor;
  const actionCursor =
    actionCursorState === null
      ? (statusQuery.data?.nextActionCursor ?? null)
      : actionCursorState.cursor;

  const actions = [
    ...(statusQuery.data?.pendingActions ?? []),
    ...extraActions,
  ];
  const actionIds = actions.map((action) => action.actionId);
  const identityKey = actionIds.join(",");

  const identities = useQuery({
    queryKey: [
      "workflows",
      "action-identities",
      client.orgId,
      workflowId,
      identityKey,
    ],
    enabled: workflowId !== undefined && actionIds.length > 0,
    retry: false,
    queryFn: async () => {
      if (workflowId === undefined) throw new Error("缺少任务标识");
      return readActionIdentities(client, workflowId, actionIds);
    },
  });

  const runs = [...(statusQuery.data?.runs ?? []), ...extraRuns];

  const loadMoreRuns = async () => {
    if (workflowId === undefined || runCursor === null) return;
    setLoadingMore("runs");
    setMoreError(null);
    try {
      const page = await readWorkflowStatus(client, {
        workflowId,
        cursor: runCursor,
        limit: 25,
      });
      setExtraRuns((current) => [...current, ...page.runs]);
      setRunCursorState({ cursor: page.nextCursor });
    } catch (error) {
      setMoreError(error);
    } finally {
      setLoadingMore(null);
    }
  };

  const loadMoreActions = async () => {
    if (workflowId === undefined || actionCursor === null) return;
    setLoadingMore("actions");
    setMoreError(null);
    try {
      const page = await readWorkflowStatus(client, {
        workflowId,
        actionCursor,
        limit: 25,
      });
      setExtraActions((current) => [...current, ...page.pendingActions]);
      setActionCursorState({ cursor: page.nextActionCursor });
    } catch (error) {
      setMoreError(error);
    } finally {
      setLoadingMore(null);
    }
  };

  if (view === undefined || workflowId === undefined) return null;

  const status = statusQuery.isError ? undefined : statusQuery.data;
  const actionIdentities =
    !identities.isError && !identities.isFetching ? identities.data : undefined;
  const designated = status?.installations.find(
    (installation) =>
      installation.installationId === status.assignedInstallationId,
  );

  const latestRun = runs[0];
  const lecai =
    status?.configuration?.type === "meituan-daily-ingestion" &&
    status.configuration.lecai;
  const hasLecai =
    lecai &&
    lecai.stores.some(({ untilDay }) => {
      const today = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Shanghai",
      }).format(new Date());
      return untilDay === undefined || untilDay >= today;
    });
  const weeklyUpdates = status?.weeklyUpdates ?? [];
  const setupIssues = designated?.readinessChecks?.filter(
    (check) =>
      check.status !== "ready" && !isHistoricalMailCheck(check.capability),
  );

  return (
    <PageSection title={w("status")}>
      {statusQuery.isPending ? (
        <LoadingStatus>{w("loading")}</LoadingStatus>
      ) : null}
      <ErrorNotice error={statusQuery.error} />

      {status === undefined ? null : (
        <div className={styles.stack}>
          <dl className={styles.summary}>
            <div className={styles.summaryRow}>
              <dt>{w("designated")}</dt>
              <dd>
                {designated
                  ? `${designated.deviceAlias} · ${w(designated.state)}`
                  : w(
                      status.assignedInstallationId
                        ? "deviceNameUnavailable"
                        : "notAssigned",
                    )}
              </dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>{w("runs")}</dt>
              <dd>
                {latestRun ? <RunSummary run={latestRun} /> : w("runsEmpty")}
              </dd>
            </div>
          </dl>

          {designated &&
          status.configuration?.type === "meituan-daily-ingestion" &&
          usesMenuDatasets(status.configuration.datasets) &&
          !supportsMenuInstallation(designated) ? (
            <p className={styles.notice}>
              {w("versionIncompatible")} {w("menuVersions")}
            </p>
          ) : null}
          {designated &&
          hasLecai &&
          (!versionAtLeast(designated.workflowPackageVersion, 1, 4, 0) ||
            !versionAtLeast(designated.launcherVersion, 0, 40, 0)) ? (
            <p className={styles.notice}>{w("lecaiInstallationVersion")}</p>
          ) : null}
          {designated &&
          hasLecai &&
          !designated.readinessChecks?.some(
            (check) => check.capability === "lecai",
          ) ? (
            <p className={styles.hint}>{w("lecaiNotChecked")}</p>
          ) : null}
          {view.workflowType === "meituan-daily-ingestion" &&
            latestRun?.snapshot.lecaiWindow && (
              <DailySourceResults
                key={latestRun.id}
                client={client}
                workflowId={workflowId}
                run={latestRun}
                enterpriseKey={view.enterpriseKey}
              />
            )}
          {weeklyUpdates.length > 0 ? (
            <WeeklyUpdates
              updates={weeklyUpdates}
              client={client}
              workflowId={workflowId}
              accounts={status.integration.configuration.sourceAccounts}
            />
          ) : null}

          {view.workflowType === "weekly-business-report" &&
          latestRun !== undefined ? (
            <WeeklyDeliveryResults
              key={latestRun.id}
              client={client}
              workflowId={workflowId}
              runId={latestRun.id}
            />
          ) : null}

          {status.assignedInstallationId === null ? (
            <p className={styles.hint}>
              {w(
                status.installations.length === 0
                  ? "installOnComputer"
                  : "assignComputer",
              )}
            </p>
          ) : null}
          {status.possibleMissedWindow ? (
            <p className={styles.notice}>{w("possibleMissed")}</p>
          ) : null}
          {setupIssues?.map((check) => (
            <p className={styles.notice} key={check.capability}>
              <strong>
                {w(check.capability)} · {w(check.status)}
              </strong>{" "}
              {check.nextStep}
            </p>
          ))}

          {actions.length > 0 || actionCursor !== null ? (
            <div className={styles.notice}>
              <strong>{w("pendingActions")}</strong>
              <p>{w("pendingHelp")}</p>
              <details className={styles.statusDetails}>
                <summary>{w("actionDetails")}</summary>
                <div className={styles.stack}>
                  {actions.map((action) => (
                    <div className={styles.subpanel} key={action.actionId}>
                      <p>
                        {w(action.state)} ·{" "}
                        {formatDateTime(action.updatedAt, locale)}
                      </p>
                      {actionIdentities?.get(action.actionId) !== undefined ? (
                        <>
                          {status.capability.workflowMail === false &&
                          actionIdentities.get(action.actionId)?.kind ===
                            "email" ? (
                            <p className={styles.hint}>{w("mailNoDispatch")}</p>
                          ) : null}
                          <Summary
                            value={actionIdentitySummary(
                              actionIdentities.get(action.actionId),
                            )}
                          />
                        </>
                      ) : identities.isPending ? null : (
                        <p className={styles.hint}>{w("unavailable")}</p>
                      )}
                    </div>
                  ))}
                  {actionCursor === null ? null : (
                    <ActionButton
                      label={w("more")}
                      variant="secondary"
                      busy={loadingMore === "actions"}
                      disabled={loadingMore !== null}
                      onRun={() => void loadMoreActions()}
                    />
                  )}
                </div>
              </details>
            </div>
          ) : null}

          {runs.length > 1 || runCursor !== null ? (
            <details className={styles.statusDetails}>
              <summary>{w("earlierRuns")}</summary>
              {runs.slice(1).map((run) => (
                <div className={styles.runRow} key={run.id}>
                  <RunSummary run={run} />
                  {view.workflowType === "meituan-daily-ingestion" &&
                    run.snapshot.lecaiWindow && (
                      <DailySourceResults
                        client={client}
                        workflowId={workflowId}
                        run={run}
                        enterpriseKey={view.enterpriseKey}
                      />
                    )}
                  {view.workflowType === "weekly-business-report" ? (
                    <WeeklyDeliveryResults
                      client={client}
                      workflowId={workflowId}
                      runId={run.id}
                    />
                  ) : null}
                </div>
              ))}
              {runCursor === null ? null : (
                <ActionButton
                  label={w("more")}
                  variant="secondary"
                  busy={loadingMore === "runs"}
                  disabled={loadingMore !== null}
                  onRun={() => void loadMoreRuns()}
                />
              )}
            </details>
          ) : null}

          {status.installations.length > 0 ? (
            <details className={styles.statusDetails}>
              <summary>{w("deviceDetails")}</summary>
              <div className={styles.stack}>
                {status.installations.map((installation) => (
                  <InstallationPanel
                    installation={installation}
                    key={installation.installationId}
                  />
                ))}
              </div>
            </details>
          ) : null}

          <ErrorNotice error={moreError} />
        </div>
      )}
    </PageSection>
  );
}

function actionIdentitySummary(identity: ActionIdentity | undefined) {
  if (identity?.kind !== "attendance") return identity;
  return {
    kind: identity.kind,
    storeNames: identity.storeNames,
    window: identity.window,
  };
}

function RunSummary({ run }: { readonly run: RunRecord }) {
  const { w, locale } = useWorkflowText();
  const { startDate, endDate } = run.snapshot.window;
  const { executionDate, weekStart } = run.snapshot;
  return (
    <div>
      <strong>{w(run.status)}</strong>
      <p className={styles.hint}>
        {w("startedAt")} {formatDateTime(run.startedAt, locale)} · {w("window")}{" "}
        {startDate === endDate ? startDate : `${startDate} – ${endDate}`}
      </p>
      {executionDate === undefined ? null : (
        <p className={styles.hint}>
          {w("executionDate")} {executionDate}
        </p>
      )}
      {weekStart === undefined ? null : (
        <p className={styles.hint}>
          {w("weekStart")} {weekStart}
        </p>
      )}
      {run.wecomHandoff === undefined ? null : (
        <p className={styles.hint}>
          {w("wecomHandoff")}：
          {w(`wecomHandoffState_${run.wecomHandoff.state}`)}
        </p>
      )}
    </div>
  );
}

function InstallationPanel({
  installation,
}: {
  readonly installation: Installation;
}) {
  const { w, locale } = useWorkflowText();
  const checks = installation.readinessChecks ?? [];
  const host = installation.hostSnapshot;

  return (
    <div className={styles.subpanel}>
      <h3 className={styles.subheading}>{installation.deviceAlias}</h3>
      <p>{w(installation.state)}</p>
      <p>
        {w("firstRun")}: {w(installation.firstRunVerification)}
      </p>

      <h4 className={styles.subheading}>{w("preparation")}</h4>
      {checks.length === 0 ? (
        <p className={styles.hint}>{w("not_checked")}</p>
      ) : (
        checks.map((check) => (
          <div className={styles.subpanel} key={check.capability}>
            <strong>{w(check.capability)}</strong>
            <p>{w(check.status)}</p>
            {check.sampleStatus === undefined ? null : (
              <p className={styles.hint}>{w(check.sampleStatus)}</p>
            )}
            {isHistoricalMailCheck(check.capability) ? (
              <p className={styles.hint}>{w("mailCheckHistory")}</p>
            ) : (
              <p>
                {w("nextStep")}: {check.nextStep}
              </p>
            )}
            <small>
              {w("checkedAt")}: {formatDateTime(check.checkedAt, locale)}
            </small>
          </div>
        ))
      )}

      {host === null ? null : (
        <div className={styles.stack}>
          <h4 className={styles.subheading}>{w("schedule")}</h4>
          <Summary
            value={{
              cron: host.cron,
              host_timezone: host.timezone,
              model: host.model,
              reasoningEffort: host.reasoningEffort,
              state: host.state,
              verifiedAt: formatDateTime(host.verifiedAt, locale),
            }}
          />
        </div>
      )}
    </div>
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
