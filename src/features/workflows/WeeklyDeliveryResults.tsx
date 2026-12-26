import { LoadingStatus } from "@/ui/LoadingStatus";
import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

import { ActionButton } from "@/ui/ActionButton";
import {
  readWorkflowActions,
  readWorkflowStatus,
  type WorkflowClient,
} from "@/features/workflows/api";
import { ErrorNotice } from "@/features/workflows/ErrorNotice";
import { WeComDestinationDetails } from "@/features/workflows/WeComDelivery";
import { WeComHandoffDetails } from "@/features/workflows/WeComHandoffResults";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";

export function WeeklyDeliveryResults({
  client,
  workflowId,
  runId,
}: {
  readonly client: WorkflowClient;
  readonly workflowId: string;
  readonly runId: string;
}) {
  const { w } = useWorkflowText();
  const [open, setOpen] = useState(false);
  const results = useInfiniteQuery({
    queryKey: [
      "workflows",
      "delivery-results",
      client.orgId,
      workflowId,
      runId,
    ],
    enabled: open,
    retry: false,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const status = await readWorkflowStatus(client, {
        workflowId,
        runId,
        limit: 100,
        ...(pageParam === null ? {} : { actionCursor: pageParam }),
      });
      const actions = await readWorkflowActions(
        client,
        workflowId,
        status.runActionRefs?.map(({ actionId }) => actionId) ?? [],
      );
      const run = status.runs.find((candidate) => candidate.id === runId);
      const configuration = run?.snapshot.configuration;
      const serverMode =
        configuration?.type === "weekly-business-report" &&
        configuration.wecomDelivery?.mode === "server";
      return {
        actions: actions.filter(
          ({ identity }) =>
            identity.kind === "email" || identity.kind === "wecom",
        ),
        discovery: serverMode
          ? (status.serverWecomDiscovery ?? null)
          : (status.wecomDiscovery ?? null),
        handoff: run?.wecomHandoff ?? null,
        period: run?.snapshot.window,
        nextCursor: status.nextRunActionCursor ?? null,
      };
    },
    getNextPageParam: (page) => page.nextCursor,
  });
  const pages = results.data?.pages ?? [];
  const actions = new Map(
    pages.flatMap((page) =>
      page.actions.map((action) => [action.actionId, action] as const),
    ),
  );
  const discovery = pages[0]?.discovery;
  const handoff = pages[0]?.handoff;
  const period = pages[0]?.period;

  return (
    <details
      className={styles.statusDetails}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{w("weeklyDeliveryResults")}</summary>
      <ErrorNotice error={results.error} />
      {open && results.isPending && !results.isError ? (
        <LoadingStatus>{w("loading")}</LoadingStatus>
      ) : null}
      {results.isSuccess &&
      actions.size === 0 &&
      !results.hasNextPage &&
      handoff == null ? (
        <p className={styles.hint}>{w("weeklyDeliveryResultsEmpty")}</p>
      ) : null}
      {handoff == null ? null : (
        <WeComHandoffDetails
          handoff={handoff}
          discovery={discovery}
          {...(period === undefined ? {} : { period })}
        />
      )}
      <div className={styles.stack}>
        {Array.from(
          actions.values(),
          ({ actionId, identity, state, dispatch }) => (
            <div className={styles.subpanel} key={actionId}>
              <strong>
                {w(identity.kind)} · {w(state)}
              </strong>
              {identity.kind === "email" && dispatch === "not_applicable" ? (
                <p className={styles.hint}>{w("mailNoDispatch")}</p>
              ) : null}
              {identity.kind === "wecom" ? (
                <>
                  <WeComDestinationDetails
                    botId={identity.botId}
                    targets={[identity.target]}
                    discovery={discovery}
                  />
                  <RecordDetails
                    fields={[{ label: w("part"), value: w(identity.part) }]}
                  />
                </>
              ) : identity.kind === "email" ? (
                <RecordDetails
                  fields={[
                    { label: w("sender"), value: identity.sender },
                    {
                      label: w("recipients"),
                      value: identity.recipients.join("\n"),
                    },
                  ]}
                />
              ) : null}
            </div>
          ),
        )}
      </div>
      {results.hasNextPage ? (
        <ActionButton
          label={w("more")}
          variant="secondary"
          busy={results.isFetchingNextPage}
          onRun={() => void results.fetchNextPage()}
        />
      ) : null}
    </details>
  );
}
