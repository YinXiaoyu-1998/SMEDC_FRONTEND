import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";

import type { PermissionsEnterprisesListResponse } from "@/api/generated/contract";
import { useEnterpriseChoice } from "@/features/admin/useAdminEnterprises";
import { EnterprisePicker } from "./EnterprisePicker";
import { appPaths } from "@/app/paths";
import { PageSection } from "@/ui/PageSection";
import { BusinessNotifications } from "./BusinessNotifications";
import { AdminIcon } from "@/ui/AdminIcon";
import { ConfigurationSection } from "@/features/workflows/ConfigurationSection";
import { TextField } from "./Fields";
import { ControlSection } from "@/features/workflows/ControlSection";
import { IntegrationSection } from "@/features/workflows/IntegrationSection";
import { StatusSection } from "@/features/workflows/StatusSection";
import { WorkflowEditDialog } from "@/features/workflows/WorkflowEditDialog";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";
import { createWorkflowSubmit } from "@/features/workflows/submitWorkflowEdit";
import {
  WorkflowEditError,
  type SubmitWorkflowEdit,
} from "@/features/workflows/recordEdits";
import {
  readEnterpriseWorkflow,
  readWorkflowStatus,
  workflowQueryKeys,
  type WorkflowBundle,
  type WorkflowClient,
} from "@/features/workflows/api";
import type {
  WorkflowStore,
  WorkflowType,
  WorkflowView,
} from "@/features/workflows/model";
import {
  configurationFor,
  defaultIntegrationConfiguration,
  sourceSettingsFor,
  workflowSourceProduct,
  workflowTypes,
} from "@/features/workflows/model";
import { useWorkflowText } from "@/features/workflows/text";
import {
  supportsMenuDatasets,
  versionAtLeast,
  usesMenuDatasets,
} from "@/features/workflows/menuDatasets";
import {
  serverWeComInstallationCompatible,
  serverWeComSupported,
} from "@/features/workflows/wecomProtocol";

import styles from "@/features/workflows/Page.module.css";

type SavedView = WorkflowView;
type ControlState = WorkflowView["controlState"];

interface ControlEdit {
  readonly original: ControlState;
  readonly state: ControlState;
  readonly reason: string;
  readonly trigger: HTMLElement | null;
}

export interface WorkflowEditorProps {
  readonly client: WorkflowClient;
  readonly enterpriseKey: string;
  readonly enterpriseName: string;
  readonly enterprises: PermissionsEnterprisesListResponse["enterprises"];
  readonly stores: readonly WorkflowStore[];
  readonly bundle: WorkflowBundle;
  readonly onUpdateBundle: (
    next: WorkflowBundle | ((current: WorkflowBundle) => WorkflowBundle),
  ) => void;
}

function applySavedView(
  bundle: WorkflowBundle,
  saved: SavedView,
): WorkflowBundle {
  const views: Partial<Record<WorkflowType, WorkflowView>> = {
    ...bundle.views,
  };
  const current = views[saved.workflowType];
  if (
    current === undefined ||
    (current.version <= saved.version &&
      current.controlVersion <= saved.controlVersion)
  ) {
    views[saved.workflowType] = saved;
  }
  const integration =
    (bundle.integration?.version ?? 0) > saved.integration.version
      ? bundle.integration
      : saved.integration;
  if (integration !== null) {
    for (const type of workflowTypes) {
      const view = views[type];
      if (view !== undefined) views[type] = { ...view, integration };
    }
  }
  return {
    ...bundle,
    views,
    integration,
    needsConfiguration:
      saved.configuration === null ? bundle.needsConfiguration : false,
  };
}

export function WorkflowEditor({
  client,
  enterpriseKey,
  enterpriseName,
  enterprises,
  stores,
  bundle,
  onUpdateBundle,
}: WorkflowEditorProps) {
  const { w } = useWorkflowText();
  const [params, setParams] = useSearchParams();
  const task = params.get("task");
  const selected =
    workflowTypes.find((type) => type === task) ?? workflowTypes[0];
  const [savedNotice, setSavedNotice] = useState<WorkflowType | null>(null);
  const [statusRevision, setStatusRevision] = useState(0);

  const view = bundle.views[selected];
  const installationId = view?.assignedInstallationId ?? null;
  const { remember } = useEnterpriseChoice();
  const hasActiveStores = stores.some((store) => !store.retired);
  const discoveryEnabled =
    selected === "weekly-business-report" && view !== undefined;
  const discoveryQuery = useQuery({
    queryKey: workflowQueryKeys.weeklyDiscovery(
      client.orgId,
      enterpriseKey,
      installationId,
      statusRevision,
    ),
    queryFn: async () => {
      const current = await readEnterpriseWorkflow(client, {
        enterpriseKey,
        workflowType: "weekly-business-report",
      });
      return {
        host: current.wecomDiscovery ?? null,
        server: current.serverWecomDiscovery ?? null,
      };
    },
    enabled: discoveryEnabled,
    retry: false,
  });
  const discovery = discoveryEnabled
    ? discoveryQuery.data === undefined
      ? view?.wecomDiscovery
      : discoveryQuery.data.host
    : undefined;
  const serverDiscovery = discoveryEnabled
    ? discoveryQuery.data === undefined
      ? view?.serverWecomDiscovery
      : discoveryQuery.data.server
    : undefined;

  const statusQuery = useQuery({
    queryKey: [
      "workflows",
      "status",
      client.orgId,
      view?.workflowId,
      statusRevision,
    ],
    enabled: view?.workflowId !== undefined,
    retry: false,
    queryFn: async () => {
      if (view?.workflowId === undefined) throw new Error("缺少任务标识");
      return readWorkflowStatus(client, {
        workflowId: view.workflowId,
        limit: 25,
      });
    },
  });
  const serverWecomSupported = serverWeComSupported(
    view?.capability ?? bundle.capability,
  );
  const assignedInstallation = statusQuery.data?.installations.find(
    (installation) =>
      installation.installationId === view?.assignedInstallationId,
  );
  const serverWecomBlockedReason = !serverWecomSupported
    ? undefined
    : statusQuery.isPending && view !== undefined
      ? "loading"
      : statusQuery.isError
        ? "unavailable"
        : view?.assignedInstallationId === null ||
            view?.assignedInstallationId === undefined ||
            assignedInstallation === undefined ||
            assignedInstallation.state === "revoked"
          ? "serverWecomNoInstallation"
          : !serverWeComInstallationCompatible(assignedInstallation)
            ? "serverWecomVersionIncompatible"
            : undefined;

  const noticeBlocked = !serverWecomSupported
    ? "serverWecomUnsupported"
    : statusQuery.isPending
      ? "loading"
      : statusQuery.isError
        ? "unavailable"
        : !assignedInstallation ||
            assignedInstallation.state === "revoked" ||
            !serverWeComInstallationCompatible(assignedInstallation) ||
            !versionAtLeast(
              assignedInstallation.workflowPackageVersion,
              1,
              3,
              0,
            )
          ? "noticeInstallation"
          : undefined;
  const configuration = configurationFor(bundle.views, selected);
  const product = workflowSourceProduct(selected);
  const integration =
    bundle.integration?.configuration ?? defaultIntegrationConfiguration();
  const saveEdit = createWorkflowSubmit({
    client,
    enterpriseKey,
    workflowType: selected,
    bundle,
    onRefresh: onUpdateBundle,
    onSaved: (saved) => {
      onUpdateBundle((current) => applySavedView(current, saved));
      setSavedNotice(selected);
      setStatusRevision((current) => current + 1);
    },
  });
  const submitEdit: SubmitWorkflowEdit = (edit) => {
    setSavedNotice(null);
    return saveEdit(edit);
  };

  return (
    <div className={styles.page}>
      <div className={styles.enterpriseHeader}>
        <span className={styles.enterpriseIcon}>
          <AdminIcon name="building" />
        </span>
        <div className={styles.enterpriseInfo}>
          {enterprises.length > 1 ? (
            <EnterprisePicker
              orgId={client.orgId}
              enterprises={enterprises}
              selected={enterpriseKey}
            />
          ) : (
            <h2 className={styles.enterpriseName}>{enterpriseName}</h2>
          )}
          {hasActiveStores && !installationId && (
            <p className={styles.hint}>
              {w(view ? "installHelp" : "createGuide")}
            </p>
          )}
        </div>
      </div>

      {!hasActiveStores && (
        <div className={styles.notice}>
          <p>{w("noStores")}</p>
          <Link
            to={appPaths.directory(client.orgId)}
            onClick={() => remember(enterpriseKey)}
          >
            {w("storeDirectory")}
          </Link>
        </div>
      )}

      {savedNotice === selected ? (
        <p className={styles.success} role="status">
          {w("saved")}
        </p>
      ) : null}

      <nav className={styles.tabs} aria-label={w("title")}>
        {workflowTypes.map((type) => (
          <button
            key={type}
            type="button"
            className={styles.tab}
            aria-current={selected === type ? "page" : undefined}
            onClick={() => {
              const next = new URLSearchParams(params);
              next.set("task", type);
              setParams(next, { replace: true });
              setSavedNotice(null);
            }}
          >
            {w(type)}
          </button>
        ))}
      </nav>

      {view === undefined ? null : (
        <p className={styles.hint}>
          {configuration.type === "meituan-daily-ingestion" &&
          configuration.lecai?.stores.length ? (
            w("lecaiVersions")
          ) : configuration.type === "meituan-daily-ingestion" &&
            usesMenuDatasets(configuration.datasets) ? (
            w("menuVersions")
          ) : (
            <>
              {w("minimumLauncher")}: {view.capability.minimumLauncherVersion}
            </>
          )}
        </p>
      )}

      <ConfigurationSection
        key={`settings:${selected}`}
        configuration={configuration}
        configured={view?.configuration != null}
        lecaiContext={
          (view?.capability ?? bundle.capability)?.lecai === true
            ? {
                client,
                enterpriseKey,
                enterpriseName,
                installationId,
                deviceAlias: assignedInstallation?.deviceAlias,
                supportedInstallation:
                  assignedInstallation === undefined
                    ? undefined
                    : assignedInstallation.state !== "revoked" &&
                      versionAtLeast(
                        assignedInstallation.workflowPackageVersion,
                        1,
                        4,
                        0,
                      ) &&
                      versionAtLeast(
                        assignedInstallation.launcherVersion,
                        0,
                        40,
                        0,
                      ),
                initialDiscovery: view?.lecaiDiscovery,
              }
            : undefined
        }
        accounts={integration.sourceAccounts.filter(
          (account) => account.product === "meituan_reviews",
        )}
        erpAccounts={integration.sourceAccounts.filter(
          (account) => account.product === "meituan_erp",
        )}
        menuDatasetsSupported={supportsMenuDatasets(
          view?.capability ?? bundle.capability,
        )}
        stores={stores}
        discovery={discovery}
        serverWecomDiscovery={serverDiscovery}
        serverWecomSupported={serverWecomSupported}
        serverWecomBlockedReason={serverWecomBlockedReason}
        refreshCandidates={
          discoveryEnabled
            ? () => discoveryQuery.refetch({ throwOnError: true })
            : undefined
        }
        disabled={false}
        submitEdit={submitEdit}
      />

      {configuration.type !== "weekly-business-report" &&
      view?.configuration &&
      (serverWecomSupported || configuration.wecomNotification?.enabled) ? (
        <PageSection
          title={w(
            configuration.type === "meituan-daily-ingestion"
              ? "dailyNotice"
              : "reviewNotice",
          )}
          description={w(
            configuration.type === "meituan-daily-ingestion"
              ? "dailyNoticeHelp"
              : "reviewNoticeHelp",
          )}
        >
          <BusinessNotifications
            key={configuration.type}
            enterpriseName={enterpriseName}
            enterpriseKey={enterpriseKey}
            kind={
              configuration.type === "meituan-daily-ingestion"
                ? "daily"
                : "review"
            }
            client={client}
            configuration={configuration}
            discovery={view.serverWecomDiscovery ?? undefined}
            blocked={noticeBlocked}
            submitEdit={submitEdit}
          />
        </PageSection>
      ) : null}
      {product === null ? null : (
        <IntegrationSection
          key={product}
          product={product}
          settings={sourceSettingsFor(integration, product)}
          stores={stores}
          bundle={bundle}
          submitEdit={submitEdit}
          disabled={false}
        />
      )}

      <WorkflowControls
        key={`controls:${selected}`}
        view={view}
        type={selected}
        submitEdit={submitEdit}
        showOrderScopeHelp={
          configuration.type === "meituan-daily-ingestion" &&
          configuration.datasets.includes("in_store_orders")
        }
      />

      <StatusSection
        key={`${view?.workflowId ?? "none"}:${statusRevision}`}
        client={client}
        view={view}
        revision={statusRevision}
      />
    </div>
  );
}

function WorkflowControls({
  view,
  type,
  submitEdit,
  showOrderScopeHelp,
}: {
  readonly view: WorkflowView | undefined;
  readonly type: WorkflowType;
  readonly submitEdit: SubmitWorkflowEdit;
  readonly showOrderScopeHelp: boolean;
}) {
  const { w } = useWorkflowText();
  const [edit, setEdit] = useState<ControlEdit | null>(null);

  return (
    <>
      <ControlSection
        view={view}
        showOrderScopeHelp={showOrderScopeHelp}
        onRequest={(state) => {
          if (view === undefined) return;
          setEdit({
            original: view.controlState,
            state,
            reason: "",
            trigger:
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null,
          });
        }}
      />
      {edit === null ? null : (
        <WorkflowEditDialog
          title={w("preview")}
          description={w("confirmHelp")}
          actionLabel={w("confirm")}
          destructive={edit.state === "revoked"}
          trigger={edit.trigger}
          onClose={() => setEdit(null)}
          disabled={!edit.reason.trim()}
          onSubmit={() =>
            submitEdit({
              before: { state: edit.original },
              after: { state: edit.state, reason: edit.reason },
              current: (latest) => ({
                state: latest.views[type]?.controlState ?? null,
              }),
              change: (latest) => {
                if (latest.views[type] === undefined)
                  throw new WorkflowEditError("recordMissing");
                return {
                  kind: "control",
                  state: edit.state,
                  reason: edit.reason,
                };
              },
            })
          }
        >
          <RecordDetails
            fields={[
              { label: w("before"), value: w(edit.original) },
              { label: w("after"), value: w(edit.state) },
            ]}
          />
          <TextField
            label={w("reason")}
            value={edit.reason}
            required
            multiline
            rows={3}
            maxLength={2000}
            hint={edit.reason.trim() ? w("reasonHint") : w("reasonRequired")}
            onChange={(reason) => setEdit({ ...edit, reason })}
          />
        </WorkflowEditDialog>
      )}
    </>
  );
}
