import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/ui/Button";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { stableSerialize } from "@/ui/stableSerialize";
import { Summary } from "./Summary";
import { NotificationFields } from "./NotificationFields";
import { NotificationReceipts } from "./NotificationReceipts";
import { LoadFailure } from "./ErrorNotice";
import { wecomNotifications, type WorkflowClient } from "./api";
import { WorkflowEditDialog } from "./WorkflowEditDialog";
import {
  WorkflowEditError,
  type WorkflowEditResult,
  type SubmitWorkflowEdit,
} from "./recordEdits";
import {
  isVersionConflict,
  type WorkflowConfiguration,
  type WeComDiscovery,
} from "./model";
import { useWorkflowText } from "./text";
import {
  notificationError,
  notificationSummary,
  type Notification,
} from "./notificationModel";
import styles from "./Page.module.css";
import records from "./WorkflowRecords.module.css";

type BusinessConfig = Exclude<
  WorkflowConfiguration,
  { type: "weekly-business-report" }
>;
type Props = {
  client: WorkflowClient;
  enterpriseKey: string;
  enterpriseName: string;
} & (
  | {
      kind: "ledger";
    }
  | {
      kind: "review" | "daily";
      configuration: BusinessConfig;
      discovery: WeComDiscovery | undefined;
      blocked: string | undefined;
      submitEdit: SubmitWorkflowEdit;
    }
);

type Draft = {
  original: Notification;
  value: Notification;
  version: number;
  trigger: HTMLElement;
};

function workflowValue(config: BusinessConfig): Notification {
  return (
    config.wecomNotification ??
    (config.type === "meituan-daily-ingestion"
      ? { enabled: false, targets: [] }
      : { enabled: false, rules: [] })
  );
}

export function BusinessNotifications(props: Props) {
  const { client, enterpriseKey, kind, enterpriseName } = props;
  const { w } = useWorkflowText();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState(false);
  const cache = useQueryClient();
  const queryKey = [
    "workflows",
    "wecom-notifications",
    client.orgId,
    enterpriseKey,
    kind,
  ];
  const query = useQuery({
    queryKey,
    queryFn: () =>
      wecomNotifications(client, { enterpriseKey, kind, operation: "get" }),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const { data } = query;
  const title = w(kind + "Notice");
  const config =
    props.kind === "ledger"
      ? data?.configuration
      : workflowValue(props.configuration);
  const discovery =
    data?.discovery ?? (props.kind === "ledger" ? undefined : props.discovery);
  const review =
    props.kind === "review" &&
    props.configuration.type === "meituan-review-operations"
      ? props.configuration.publication
      : undefined;
  const stores = review?.storeNames ?? data?.storeNames ?? [];
  const blocked =
    props.kind === "ledger"
      ? undefined
      : (props.blocked ??
        (review && !review.enabled ? "noticePublication" : undefined));
  const error = draft?.value.enabled
    ? (blocked ?? notificationError(draft.value, stores, discovery))
    : undefined;
  const invalidSaved =
    config?.enabled && notificationError(config, stores, discovery);
  const summary = (value: Notification) =>
    notificationSummary(value, discovery, w);
  const refresh = () => query.refetch({ throwOnError: true });

  const commit = async ({
    original,
    value,
    version,
  }: Omit<Draft, "trigger">): Promise<WorkflowEditResult> => {
    if (props.kind === "ledger") {
      if (!("rules" in value)) throw new WorkflowEditError("invalid");
      try {
        await cache.cancelQueries({ queryKey });
        const saved = await wecomNotifications(client, {
          enterpriseKey,
          kind: "ledger",
          operation: "save",
          configuration: value,
          expectedVersion: version,
        });
        cache.setQueryData(queryKey, saved);
        return { status: "saved" };
      } catch (error) {
        if (!isVersionConflict(error)) throw error;
        const latest = (await refresh()).data;
        if (!latest) throw error;
        return {
          status: "conflict",
          before: notificationSummary(
            latest.configuration,
            latest.discovery,
            w,
          ),
          after: notificationSummary(value, latest.discovery, w),
          confirm: () =>
            commit({
              original: latest.configuration,
              value,
              version: latest.version,
            }),
        };
      }
    }
    const type = props.configuration.type;
    const result = await props.submitEdit({
      before: original,
      after: value,
      current: (bundle) => {
        const config = bundle.views[type]?.configuration;
        return config?.type === type ? workflowValue(config) : null;
      },
      change: (bundle) => {
        const config = bundle.views[type]?.configuration;
        if (config?.type === "meituan-daily-ingestion" && !("rules" in value))
          return {
            kind: "configuration",
            configuration: { ...config, wecomNotification: value },
          };
        if (config?.type === "meituan-review-operations" && "rules" in value)
          return {
            kind: "configuration",
            configuration: { ...config, wecomNotification: value },
          };
        throw new WorkflowEditError("recordMissing");
      },
    });
    if (result.status === "saved") return result;
    return {
      ...result,
      before: result.before ? summary(result.before as Notification) : null,
      after: summary(value),
    };
  };

  if (!config)
    return query.isError ? (
      <LoadFailure error={query.error} onRetry={() => void query.refetch()} />
    ) : (
      <LoadingStatus>{w("loading")}</LoadingStatus>
    );
  return (
    <div className={styles.stack}>
      <div className={records.heading}>
        <strong>{w(config.enabled ? "enabled" : "settingDisabled")}</strong>
        <Button
          variant="secondary"
          aria-label={w("recordEdit") + " " + title}
          disabled={!!blocked && !config.enabled}
          onClick={(event) => {
            setSaved(false);
            setDraft({
              value: config,
              original: config,
              version: data?.version ?? 0,
              trigger: event.currentTarget,
            });
          }}
        >
          {w("recordEdit")}
        </Button>
      </div>
      {blocked ? <p className={styles.hint}>{w(blocked)}</p> : null}
      {invalidSaved ? (
        <p className={styles.notice}>{w("wecomUnavailableSelectionHelp")}</p>
      ) : null}
      {config.enabled ? (
        <Summary value={notificationSummary(config, discovery, w, false)} />
      ) : null}
      {saved ? (
        <p className={styles.success} role="status">
          {w("saved")}
        </p>
      ) : null}
      {query.isError ? (
        <LoadFailure error={query.error} onRetry={() => void query.refetch()} />
      ) : null}
      {data ? (
        <NotificationReceipts
          data={data}
          refreshing={query.isFetching}
          refresh={() => void query.refetch()}
        />
      ) : null}
      {draft ? (
        <WorkflowEditDialog
          title={w("recordEdit") + " · " + title}
          description={
            enterpriseName +
            " · " +
            w(kind === "ledger" ? "ledgerNoticeConfirm" : kind + "NoticeHelp")
          }
          actionLabel={w("preview")}
          reviewHelp={w("noticeReview")}
          trigger={draft.trigger}
          onClose={() => setDraft(null)}
          onSaved={() => setSaved(kind === "ledger")}
          disabled={
            error !== undefined ||
            stableSerialize(draft.original) === stableSerialize(draft.value)
          }
          onSubmit={async () => ({
            status: "impact",
            before: summary(draft.original),
            after: summary(draft.value),
            confirm: () => commit(draft),
          })}
        >
          <NotificationFields
            orgId={client.orgId}
            enterpriseKey={enterpriseKey}
            original={draft.original}
            value={draft.value}
            onChange={(value) => setDraft({ ...draft, value })}
            discovery={discovery}
            stores={stores}
            ledger={kind === "ledger"}
            refresh={refresh}
          />
          {error ? <p className={styles.error}>{w(error)}</p> : null}
        </WorkflowEditDialog>
      ) : null}
    </div>
  );
}
