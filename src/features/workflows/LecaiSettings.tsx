import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { directoryApi } from "@/features/directory/api";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { stableSerialize } from "@/ui/stableSerialize";
import { formatMessage } from "@/i18n/text";

import { readEnterpriseWorkflow, type WorkflowClient } from "./api";
import { LecaiFields, LecaiScopeDetails } from "./LecaiFields";
import {
  lecaiDepartmentPaths,
  groupSuggestions,
  flattenSuggestions,
  type LecaiEditorValue,
  prepareLecaiDraft,
  validateLecai,
} from "./lecaiConfiguration";
import {
  configurationFor,
  type DailyIngestionConfiguration,
  type LecaiConfiguration,
  type LecaiDiscovery,
  type WorkflowStore,
} from "./model";
import { WorkflowEditError, type SubmitWorkflowEdit } from "./recordEdits";
import { WorkflowEditDialog } from "./WorkflowEditDialog";
import { RecordDetails } from "./WorkflowRecordList";
import { useWorkflowText } from "./text";

import styles from "./Page.module.css";
import records from "./WorkflowRecords.module.css";

const discoveryDuration = 24 * 60 * 60 * 1_000;

export type LecaiSettingsContext = {
  client: WorkflowClient;
  enterpriseKey: string;
  enterpriseName: string;
  installationId: string | null;
  deviceAlias: string | undefined;
  supportedInstallation: boolean | undefined;
  initialDiscovery: LecaiDiscovery | null | undefined;
};

function freshDiscovery(discovery: LecaiDiscovery | null) {
  if (!discovery) return null;
  const age = Date.now() - Date.parse(discovery.discoveredAt);
  return age >= -60_000 && age < discoveryDuration ? discovery : null;
}

function initialConfiguration(
  discovery: LecaiDiscovery | null,
): LecaiConfiguration {
  return {
    companyRef: discovery?.companyRef ?? "",
    ...(discovery ? { companyName: discovery.companyName } : {}),
    stores: [],
    departments: [],
  };
}

export function LecaiSettings({
  configuration,
  stores,
  context,
  disabled,
  blockedReason,
  submitEdit,
}: {
  configuration: DailyIngestionConfiguration;
  stores: readonly WorkflowStore[];
  context: LecaiSettingsContext;
  disabled: boolean;
  blockedReason: string | undefined;
  submitEdit: SubmitWorkflowEdit;
}) {
  const { w, locale } = useWorkflowText();
  const title = useId();
  const {
    client,
    enterpriseKey,
    enterpriseName,
    installationId,
    deviceAlias,
    supportedInstallation,
  } = context;
  const current = configuration.lecai ?? null;
  const savedEnabled = Boolean(current?.stores.length);
  const [draft, setDraft] = useState<{
    before: LecaiConfiguration | null;
    value: LecaiEditorValue;
    enabled: boolean;
    trigger: HTMLElement | null;
  } | null>(null);
  const discoveryQuery = useQuery({
    queryKey: [
      "workflows",
      "lecai-discovery",
      client.orgId,
      enterpriseKey,
      installationId,
    ],
    enabled: blockedReason === undefined && installationId !== null,
    queryFn: () =>
      readEnterpriseWorkflow(client, {
        enterpriseKey,
        workflowType: "meituan-daily-ingestion",
      }),
    refetchOnWindowFocus: false,
    retry: false,
    gcTime: 0,
  });
  const observed =
    blockedReason !== undefined || discoveryQuery.isError
      ? null
      : discoveryQuery.data === undefined
        ? context.initialDiscovery
        : discoveryQuery.data.lecaiDiscovery;
  const matchingDevice =
    observed?.installationId === installationId ? (observed ?? null) : null;
  const companyChanged = Boolean(
    current &&
    matchingDevice &&
    (current.companyRef !== matchingDevice.companyRef ||
      (current.companyName &&
        current.companyName !== matchingDevice.companyName)),
  );
  const displayCatalog = companyChanged ? null : matchingDevice;
  const discovery =
    discoveryQuery.isError || supportedInstallation === false
      ? null
      : freshDiscovery(displayCatalog);
  const catalog = discovery?.stores ?? [];
  const departmentPaths = lecaiDepartmentPaths(catalog);
  const directory = useQuery({
    queryKey: ["workflows", "lecai-departments", client.orgId, enterpriseKey],
    enabled: blockedReason === undefined,
    queryFn: ({ signal }) =>
      directoryApi.directory(
        client,
        { enterpriseKey, management: true },
        signal,
      ),
    retry: false,
    gcTime: 0,
  });
  const departments = directory.isError
    ? []
    : (directory.data?.departments ?? []);
  const value = draft && {
    ...draft.value,
    stores: draft.enabled ? draft.value.stores : [],
    departments: draft.enabled
      ? flattenSuggestions(
          draft.value.departments,
          draft.before?.departments ?? [],
        )
      : (draft.before?.departments ?? []),
  };
  const unchanged =
    value === null ||
    (!draft?.before && !draft?.enabled) ||
    stableSerialize(value) === stableSerialize(draft?.before);
  const nextValue =
    value && draft?.enabled && !unchanged
      ? prepareLecaiDraft(value, draft.before, discovery)
      : value;
  const draftError =
    !draft || !nextValue || !draft.enabled
      ? undefined
      : draft.value.departments.some((group) => !group.paths.length)
        ? "lecaiDepartmentScopeInvalid"
        : nextValue.stores.length === 0
          ? "lecaiPickMapping"
          : validateLecai(
              nextValue,
              draft.before,
              discovery,
              new Set(departmentPaths),
            );
  const editable = savedEnabled || discovery !== null;
  const message =
    installationId === null
      ? "lecaiAssignComputer"
      : supportedInstallation === false
        ? "lecaiInstallationVersion"
        : companyChanged
          ? "lecaiCompanyMismatch"
          : matchingDevice && !freshDiscovery(matchingDevice)
            ? "lecaiReadAgain"
            : observed
              ? undefined
              : "lecaiDirectoryMissing";
  const infoLabel =
    matchingDevice && !companyChanged
      ? new Intl.DateTimeFormat(locale, {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Asia/Shanghai",
        }).format(new Date(matchingDevice.discoveredAt))
      : undefined;
  const details = (value: unknown, reviewing = false) => (
    <LecaiScopeDetails
      reviewing={reviewing}
      value={value as LecaiConfiguration | null}
      catalog={displayCatalog}
      departments={departments}
    />
  );

  return (
    <section className={styles.subpanel} aria-labelledby={title}>
      <div className={records.heading}>
        <h3 id={title}>{w("lecai")}</h3>
        <ActionButton
          label={w("recordEdit")}
          aria-label={w("recordEdit") + " " + w("lecai")}
          variant="secondary"
          disabled={disabled || blockedReason !== undefined || !editable}
          onRun={() => {
            const trigger = document.activeElement;
            setDraft({
              before: current,
              value: {
                ...(current ?? initialConfiguration(discovery)),
                departments: groupSuggestions(current?.departments ?? []),
              },
              enabled: savedEnabled,
              trigger: trigger instanceof HTMLElement ? trigger : null,
            });
          }}
        />
      </div>
      <p className={styles.hint}>{w("lecaiSettingsHelp")}</p>
      {details(current)}
      {matchingDevice && !companyChanged && (
        <RecordDetails
          fields={[
            { label: w("lecaiReadDevice"), value: matchingDevice.deviceAlias },
            ...(matchingDevice.operatorName
              ? [
                  {
                    label: w("lecaiReadOperator"),
                    value: matchingDevice.operatorName,
                  },
                ]
              : []),
            { label: w("lecaiReadTime"), value: infoLabel },
          ]}
        />
      )}
      {blockedReason ? (
        <p className={styles.hint}>{blockedReason}</p>
      ) : (
        <>
          {message && <p className={styles.hint}>{w(message)}</p>}
          {discoveryQuery.isError && (
            <p className={styles.error} role="alert">
              {w("lecaiReadFailed")}
            </p>
          )}
          <div className={styles.row}>
            {installationId !== null && (
              <ActionButton
                label={w("lecaiReload")}
                variant="secondary"
                busy={discoveryQuery.isFetching}
                onRun={() => void discoveryQuery.refetch()}
              />
            )}
          </div>
          <LecaiReadInstructions
            enterpriseName={enterpriseName}
            deviceAlias={deviceAlias ?? matchingDevice?.deviceAlias}
            initiallyOpen={!editable}
          />
        </>
      )}
      {draft && nextValue && (
        <WorkflowEditDialog
          title={w("recordEdit") + " · " + w("lecai")}
          description={[
            displayCatalog?.companyName ?? current?.companyName,
            w("lecaiSettingsHelp"),
          ]
            .filter(Boolean)
            .join(" · ")}
          actionLabel={w("lecaiPreview")}
          reviewHelp={w("lecaiReviewHelp")}
          trigger={draft.trigger}
          disabled={unchanged || draftError !== undefined}
          renderReviewValue={(value) => details(value, true)}
          onClose={() => setDraft(null)}
          onSubmit={() =>
            submitEdit({
              before: draft.before,
              after: nextValue,
              requireImpactReview: true,
              previewValue: (change) => {
                if (
                  change.kind !== "configuration" ||
                  change.configuration.type !== configuration.type ||
                  !change.configuration.lecai
                ) {
                  throw new WorkflowEditError("lecaiReadAgain");
                }
                return change.configuration.lecai;
              },
              current: (bundle) => {
                const latest = configurationFor(
                  bundle.views,
                  configuration.type,
                );
                return latest.type === configuration.type
                  ? (latest.lecai ?? null)
                  : null;
              },
              change: (bundle) => {
                const latest = configurationFor(
                  bundle.views,
                  configuration.type,
                );
                if (
                  latest.type !== configuration.type ||
                  (latest.lecai &&
                    latest.lecai.companyRef !== nextValue.companyRef)
                ) {
                  throw new WorkflowEditError("lecaiCompanyMismatch");
                }
                if (draft.enabled) {
                  const approved = freshDiscovery(discovery);
                  const error = validateLecai(
                    nextValue,
                    latest.lecai ?? null,
                    approved,
                    new Set(lecaiDepartmentPaths(approved?.stores ?? [])),
                  );
                  if (error) throw new WorkflowEditError(error);
                }
                return {
                  kind: "configuration",
                  configuration: {
                    ...latest,
                    lecai:
                      !draft.enabled && latest.lecai
                        ? { ...latest.lecai, stores: [] }
                        : nextValue,
                  },
                };
              },
            })
          }
        >
          <LecaiFields
            enabled={draft.enabled}
            onToggle={(enabled) => setDraft({ ...draft, enabled })}
            value={draft.value}
            originalStores={draft.before?.stores ?? []}
            onChange={(value) => setDraft({ ...draft, value })}
            stores={stores}
            catalog={catalog}
            displayCatalog={displayCatalog?.stores ?? []}
            departments={departments}
            departmentPaths={departmentPaths}
            departmentError={directory.isError}
            retryDepartments={() => void directory.refetch()}
            loadingDepartments={directory.isFetching}
          />
          {draftError && <p className={styles.hint}>{w(draftError)}</p>}
        </WorkflowEditDialog>
      )}
    </section>
  );
}

function LecaiReadInstructions({
  enterpriseName,
  deviceAlias,
  initiallyOpen,
}: {
  enterpriseName: string;
  deviceAlias: string | undefined;
  initiallyOpen: boolean;
}) {
  const { w } = useWorkflowText();
  const [copy, setCopy] = useState<"copied" | "failed" | null>(null);
  const prompt = formatMessage(w("lecaiAgentPrompt"), {
    enterprise: enterpriseName,
  });
  return (
    <details className={styles.statusDetails} open={initiallyOpen || undefined}>
      <summary>{w("lecaiReadInstructions")}</summary>
      <div className={styles.stack}>
        <p>
          {deviceAlias
            ? formatMessage(w("lecaiReadDeviceStep"), { device: deviceAlias })
            : w("lecaiReadDefaultStep")}
        </p>
        <p>{w("lecaiReloadStep")}</p>
        <p className={styles.notice}>{prompt}</p>
        <div className={styles.row}>
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                setCopy("copied");
              } catch {
                setCopy("failed");
              }
            }}
          >
            {w("lecaiCopyAgentPrompt")}
          </Button>
          {copy && (
            <p role="status">
              {w(copy === "copied" ? "lecaiCopied" : "lecaiCopyFailed")}
            </p>
          )}
        </div>
      </div>
    </details>
  );
}
