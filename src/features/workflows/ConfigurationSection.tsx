import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { directoryApi } from "@/features/directory/api";
import type { ReactNode } from "react";

import { ActionButton } from "@/ui/ActionButton";
import { PageSection } from "@/ui/PageSection";
import { stableSerialize } from "@/ui/stableSerialize";
import {
  CheckboxField,
  Checklist,
  SelectField,
  StoreChecklist,
  TextField,
} from "@/features/workflows/Fields";
import {
  configurationFor,
  sourceAccountLabel,
  disabledWeComDelivery,
  sameWeComTarget,
  firstConfigurationError,
  validateConfiguration,
  type MailConfiguration,
  type ReviewOperationsConfiguration,
  type SourceAccount,
  type WeeklyReportConfiguration,
  type DailyIngestionConfiguration,
  type LecaiConfiguration,
  type WeComDiscovery,
  type WorkflowConfiguration,
  type WorkflowStore,
  wecomDeliveryAvailable,
} from "@/features/workflows/model";
import {
  isMondayDate,
  wecomDeliveryMode,
} from "@/features/workflows/wecomProtocol";
import {
  MENU_DAILY_DATASETS,
  MENU_WEEKLY_DATASETS,
  applyDailyScope,
  dailyScopeOf,
  hasHeadquartersDataset,
  isWeeklyDataset,
  usesMenuDatasets,
  type DailyScope,
} from "@/features/workflows/menuDatasets";
import { applyPublication } from "./notificationModel";
import { ReportGroups } from "@/features/workflows/ReportGroups";
import { ReviewExclusions } from "@/features/workflows/ReviewExclusions";
import {
  WeComDeliveryDetails,
  WeComDeliveryFields,
} from "@/features/workflows/WeComDelivery";
import { WorkflowEditDialog } from "@/features/workflows/WorkflowEditDialog";
import { RecordDetails } from "@/features/workflows/WorkflowRecordList";
import {
  WorkflowEditError,
  type SubmitWorkflowEdit,
} from "@/features/workflows/recordEdits";
import { LecaiFields, LecaiScopeDetails } from "./LecaiFields";
import { normalizeLecai, validateLecai } from "./lecaiConfiguration";
import type { WorkflowClient } from "./api";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";
import records from "@/features/workflows/WorkflowRecords.module.css";

const DATASETS = [
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
] as const;
const CHANNELS = ["meituan", "dianping"] as const;

export interface ConfigurationSectionProps {
  readonly configuration: WorkflowConfiguration;
  readonly configured: boolean;
  readonly lecaiContext?:
    { client: WorkflowClient; enterpriseKey: string } | undefined;
  readonly accounts: readonly SourceAccount[];
  readonly erpAccounts: readonly SourceAccount[];
  readonly menuDatasetsSupported: boolean;
  readonly stores: readonly WorkflowStore[];
  readonly discovery?: WeComDiscovery | null | undefined;
  readonly serverWecomDiscovery?: WeComDiscovery | null | undefined;
  readonly serverWecomSupported?: boolean | undefined;
  readonly serverWecomBlockedReason?: string | undefined;
  readonly refreshCandidates?: (() => Promise<unknown>) | undefined;
  readonly disabled: boolean;
  readonly submitEdit: SubmitWorkflowEdit;
}

function configurationError(
  configuration: WorkflowConfiguration,
): WorkflowEditError | null {
  const errors = validateConfiguration(configuration);
  if (
    configuration.type === "weekly-business-report" &&
    errors.groups !== undefined
  ) {
    const affected = configuration.groups
      .filter((group) =>
        group.storeNames.some(
          (name) => !configuration.storeNames.includes(name),
        ),
      )
      .map((group) => group.name);
    if (affected.length > 0)
      return new WorkflowEditError("scopeGroupsInUse", affected.join("、"));
  }
  if (
    configuration.type === "meituan-review-operations" &&
    errors.publication !== undefined
  ) {
    const affected = configuration.publication.storeNames.filter(
      (name) => !configuration.storeNames.includes(name),
    );
    if (affected.length > 0)
      return new WorkflowEditError(
        "scopePublicationInUse",
        affected.join("、"),
      );
  }
  const error = firstConfigurationError(errors);
  return error === null ? null : new WorkflowEditError(error);
}

function SettingsCard<C extends WorkflowConfiguration, T>({
  title,
  description,
  configuration,
  disabled,
  blockedReason,
  submitEdit,
  read,
  update,
  detail,
  fields,
  validateDraft,
  requireImpactReview,
}: {
  readonly title: string;
  readonly description?: string | undefined;
  readonly configuration: C;
  readonly disabled: boolean;
  readonly blockedReason?: string | undefined;
  readonly submitEdit: SubmitWorkflowEdit;
  readonly read: (configuration: C) => T;
  readonly update: (configuration: C, value: T) => C;
  readonly requireImpactReview?: true;
  readonly validateDraft?: (value: T, previous: T) => string | undefined;
  readonly detail: (value: T) => ReactNode;
  readonly fields: (value: T, onChange: (value: T) => void) => ReactNode;
}) {
  const { w } = useWorkflowText();
  const titleId = useId();
  const [draft, setDraft] = useState<{
    before: T;
    value: T;
    trigger: HTMLElement;
  } | null>(null);
  const current = read(configuration);
  const next = draft === null ? null : update(configuration, draft.value);
  const invalid = next === null ? null : configurationError(next);
  const draftError =
    draft === null ? undefined : validateDraft?.(draft.value, current);
  const unchanged =
    draft !== null &&
    next !== null &&
    [draft.value, read(next)].some(
      (value) => stableSerialize(value) === stableSerialize(draft.before),
    );
  return (
    <section className={styles.subpanel} aria-labelledby={titleId}>
      <div className={records.heading}>
        <h3 id={titleId}>{title}</h3>
        <ActionButton
          label={w("recordEdit")}
          aria-label={`${w("recordEdit")} ${title}`}
          variant="secondary"
          disabled={disabled || blockedReason !== undefined}
          onRun={() => {
            const trigger = document.activeElement;
            if (trigger instanceof HTMLElement)
              setDraft({ before: current, value: current, trigger });
          }}
        />
      </div>
      {description === undefined ? null : (
        <p className={styles.hint}>{description}</p>
      )}
      {detail(current)}
      {blockedReason === undefined ? null : (
        <p className={styles.hint}>{blockedReason}</p>
      )}
      {draft === null ? null : (
        <WorkflowEditDialog
          title={`${w("recordEdit")} · ${title}`}
          description={description}
          actionLabel={w(requireImpactReview ? "lecaiPreview" : "recordSave")}
          disabled={invalid !== null || draftError !== undefined || unchanged}
          onClose={() => setDraft(null)}
          trigger={draft.trigger}
          onSubmit={() =>
            submitEdit({
              before: draft.before,
              after:
                requireImpactReview && next !== null ? read(next) : draft.value,
              ...(requireImpactReview ? { requireImpactReview } : {}),
              current: (bundle) =>
                read(configurationFor(bundle.views, configuration.type) as C),
              change: (bundle) => {
                const latest = configurationFor(
                  bundle.views,
                  configuration.type,
                ) as C;
                const next = update(latest, draft.value);
                const error = configurationError(next);
                if (error !== null) throw error;
                return { kind: "configuration", configuration: next };
              },
            })
          }
        >
          {fields(draft.value, (value) => setDraft({ ...draft, value }))}
          {draftError === undefined ? null : (
            <p className={styles.hint}>{w(draftError)}</p>
          )}
          {invalid === null ? null : (
            <p className={styles.hint}>
              {w(invalid.message)} {invalid.details}
            </p>
          )}
        </WorkflowEditDialog>
      )}
    </section>
  );
}

function AddableScope<C extends WorkflowConfiguration, Option extends string>({
  title,
  configuration,
  stores,
  disabled,
  submitEdit,
  options,
  optionLabel,
  readOptions,
  update,
}: {
  readonly title: string;
  readonly configuration: C;
  readonly stores: readonly WorkflowStore[];
  readonly disabled: boolean;
  readonly submitEdit: SubmitWorkflowEdit;
  readonly options: readonly Option[];
  readonly optionLabel?: string;
  readonly readOptions: (configuration: C) => Option[];
  readonly update: (configuration: C, stores: string[], options: Option[]) => C;
}) {
  const { w } = useWorkflowText();
  return (
    <SettingsCard
      title={title}
      configuration={configuration}
      disabled={disabled}
      submitEdit={submitEdit}
      read={(config) => ({
        storeNames: config.storeNames,
        options: readOptions(config),
      })}
      update={(config, scope) =>
        update(config, scope.storeNames, scope.options)
      }
      detail={(scope) => (
        <RecordDetails
          fields={[
            { label: w("stores"), value: scope.storeNames.join("\n") },
            ...(optionLabel === undefined
              ? []
              : [
                  {
                    label: optionLabel,
                    value: scope.options.map(w).join("\n"),
                  },
                ]),
          ]}
        />
      )}
      fields={(scope, onChange) => (
        <>
          <StoreChecklist
            legend={w("stores")}
            stores={stores}
            selected={scope.storeNames}
            required
            onChange={(storeNames) => onChange({ ...scope, storeNames })}
          />
          {optionLabel === undefined ? null : (
            <Checklist
              legend={optionLabel}
              selected={scope.options}
              options={options.map((value) => ({ value, label: w(value) }))}
              required
              onChange={(selected) =>
                onChange({
                  ...scope,
                  options: options.filter((option) =>
                    selected.includes(option),
                  ),
                })
              }
            />
          )}
        </>
      )}
    />
  );
}

function MailHistory({ mail }: { readonly mail: MailConfiguration }) {
  const { w } = useWorkflowText();
  if (!mail.allowedSender && mail.recipients.length === 0) return null;

  return (
    <details className={styles.statusDetails}>
      <summary>{w("mailHistory")}</summary>
      <p className={styles.hint}>{w("mailDisabled")}</p>
      <RecordDetails
        fields={[
          { label: w("sender"), value: mail.allowedSender },
          { label: w("recipients"), value: mail.recipients.join("\n") },
        ]}
      />
    </details>
  );
}

function DailyScopeSettings({
  configuration,
  stores,
  erpAccounts,
  disabled,
  submitEdit,
  menuDatasetsSupported,
}: {
  readonly configuration: DailyIngestionConfiguration;
  readonly stores: readonly WorkflowStore[];
  readonly erpAccounts: readonly SourceAccount[];
  readonly disabled: boolean;
  readonly submitEdit: SubmitWorkflowEdit;
  readonly menuDatasetsSupported: boolean;
}) {
  const { w } = useWorkflowText();
  const accountLabel = (ref: string) => {
    const account = erpAccounts.find((item) => item.accountRef === ref);
    return account ? sourceAccountLabel(account) : ref;
  };
  const datasetOptions = [
    ...DATASETS.map((value) => ({
      value,
      label: w(value),
      group: w("datasetGroupDaily"),
    })),
    ...[MENU_DAILY_DATASETS, MENU_WEEKLY_DATASETS].flatMap((datasets, index) =>
      datasets.map((value) => ({
        value,
        label: w(value),
        group: w(index === 0 ? "datasetGroupDaily" : "datasetGroupWeekly"),
        disabled: !menuDatasetsSupported,
      })),
    ),
  ];

  return (
    <SettingsCard
      title={w("dailySettingsScope")}
      configuration={configuration}
      disabled={disabled}
      submitEdit={submitEdit}
      read={dailyScopeOf}
      update={applyDailyScope}
      blockedReason={
        !menuDatasetsSupported && usesMenuDatasets(configuration.datasets)
          ? w("menuDatasetsUnsupported")
          : undefined
      }
      validateDraft={(scope) =>
        scope.hqAccountRef &&
        !erpAccounts.some(
          (account) => account.accountRef === scope.hqAccountRef,
        )
          ? "sourceAccountUnavailable"
          : undefined
      }
      detail={(scope: DailyScope) => (
        <RecordDetails
          fields={[
            { label: w("stores"), value: scope.storeNames.join("\n") },
            {
              label: w("datasetGroupDaily"),
              value: scope.datasets
                .filter((dataset) => !isWeeklyDataset(dataset))
                .map(w)
                .join("\n"),
            },
            ...(scope.datasets.some(isWeeklyDataset)
              ? [
                  {
                    label: w("datasetGroupWeekly"),
                    value: scope.datasets
                      .filter(isWeeklyDataset)
                      .map(w)
                      .join("\n"),
                  },
                ]
              : []),
            ...(scope.hqAccountRef === undefined
              ? []
              : [
                  {
                    label: w("hqAccountRef"),
                    value: accountLabel(scope.hqAccountRef),
                  },
                ]),
          ]}
        />
      )}
      fields={(scope, onChange) => {
        const headquarters = hasHeadquartersDataset(scope.datasets);
        const hqAccountOptions = erpAccounts.map((account) => ({
          value: account.accountRef,
          label: sourceAccountLabel(account),
        }));
        if (
          scope.hqAccountRef !== undefined &&
          scope.hqAccountRef !== "" &&
          !hqAccountOptions.some(
            (option) => option.value === scope.hqAccountRef,
          )
        ) {
          hqAccountOptions.push({
            value: scope.hqAccountRef,
            label: scope.hqAccountRef,
          });
        }
        const hqMissing =
          headquarters && (scope.hqAccountRef ?? "").trim() === "";
        return (
          <>
            <StoreChecklist
              legend={w("stores")}
              stores={stores}
              selected={scope.storeNames}
              required
              onChange={(storeNames) => onChange({ ...scope, storeNames })}
            />
            <Checklist
              legend={w("datasets")}
              selected={scope.datasets}
              options={datasetOptions}
              required
              onChange={(selected) =>
                onChange(
                  dailyScopeOf({
                    ...scope,
                    datasets: datasetOptions
                      .filter((option) => selected.includes(option.value))
                      .map((option) => option.value),
                  }),
                )
              }
            />
            {menuDatasetsSupported ? null : (
              <p className={styles.hint}>{w("menuDatasetsUnsupported")}</p>
            )}
            {headquarters ? (
              <SelectField
                label={w("hqAccountRef")}
                value={scope.hqAccountRef ?? ""}
                options={hqAccountOptions}
                placeholder={w("choose")}
                required
                hint={w("hqAccountRefHelp")}
                disabled={erpAccounts.length === 0}
                error={hqMissing ? w("hqAccountRefRequired") : undefined}
                onChange={(hqAccountRef) =>
                  onChange({ ...scope, hqAccountRef })
                }
              />
            ) : null}
            {headquarters && erpAccounts.length === 0 ? (
              <p className={styles.hint}>{w("hqAccountMissing")}</p>
            ) : null}
          </>
        );
      }}
    />
  );
}

const blankLecai: LecaiConfiguration = {
  companyRef: "",
  accountRef: "",
  stores: [],
  departments: [],
};

function LecaiSettings({
  configuration,
  stores,
  client,
  enterpriseKey,
  disabled,
  blockedReason,
  submitEdit,
}: {
  configuration: DailyIngestionConfiguration;
  stores: readonly WorkflowStore[];
  client: WorkflowClient;
  enterpriseKey: string;
  disabled: boolean;
  blockedReason: string | undefined;
  submitEdit: SubmitWorkflowEdit;
}) {
  const { w } = useWorkflowText();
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

  return (
    <SettingsCard
      title={w("lecai")}
      description={w("lecaiSettingsHelp")}
      configuration={configuration}
      disabled={disabled}
      blockedReason={blockedReason}
      submitEdit={submitEdit}
      requireImpactReview
      read={(config) => config.lecai ?? blankLecai}
      update={(config, draft) => ({ ...config, lecai: normalizeLecai(draft) })}
      validateDraft={validateLecai}
      detail={(value) => (
        <LecaiScopeDetails value={value} departments={departments} />
      )}
      fields={(value, onChange) => (
        <LecaiFields
          value={value}
          onChange={onChange}
          stores={stores}
          departments={departments}
          departmentError={directory.isError}
          retryDepartments={() => void directory.refetch()}
          loadingDepartments={directory.isFetching}
        />
      )}
    />
  );
}

export function ConfigurationSection({
  configuration,
  configured,
  lecaiContext,
  accounts,
  erpAccounts,
  menuDatasetsSupported,
  stores,
  discovery,
  serverWecomDiscovery,
  serverWecomSupported,
  serverWecomBlockedReason,
  refreshCandidates,
  disabled,
  submitEdit,
}: ConfigurationSectionProps) {
  const { w } = useWorkflowText();
  const blockedReason = configured ? undefined : w("recordSaveTaskFirst");

  return (
    <PageSection title={w("configuration")}>
      {configuration.type === "meituan-daily-ingestion" ? (
        <>
          <DailyScopeSettings
            configuration={configuration}
            stores={stores}
            erpAccounts={erpAccounts}
            disabled={disabled}
            submitEdit={submitEdit}
            menuDatasetsSupported={menuDatasetsSupported}
          />
          {lecaiContext && (
            <LecaiSettings
              configuration={configuration}
              stores={stores}
              client={lecaiContext.client}
              enterpriseKey={lecaiContext.enterpriseKey}
              disabled={disabled}
              blockedReason={blockedReason}
              submitEdit={submitEdit}
            />
          )}
          {menuDatasetsSupported ? null : (
            <p className={styles.notice}>{w("menuDatasetsUnsupported")}</p>
          )}
          <details className={styles.statusDetails}>
            <summary>{w("menuHelp")}</summary>
            <p className={styles.hint}>{w("dailyMenuScopeHelp")}</p>
            <p className={styles.hint}>{w("weeklyMenuScopeHelp")}</p>
            <p className={styles.hint}>{w("menuScopeHelp")}</p>
            <p className={styles.hint}>{w("menuPermissionHelp")}</p>
            <p className={styles.hint}>{w("cleanupIngestion")}</p>
          </details>
          {configuration.datasets.includes("in_store_orders") && (
            <p className={styles.hint}>{w("orderScope")}</p>
          )}
        </>
      ) : configuration.type === "meituan-review-operations" ? (
        <>
          <AddableScope
            title={w("reviewSettingsScope")}
            configuration={configuration}
            stores={stores}
            disabled={disabled}
            submitEdit={submitEdit}
            options={CHANNELS}
            optionLabel={w("channels")}
            readOptions={(config: ReviewOperationsConfiguration) =>
              config.channels
            }
            update={(config, storeNames, channels) => ({
              ...config,
              storeNames,
              channels,
            })}
          />
          <SettingsCard
            title={w("reviewReplySettings")}
            configuration={configuration}
            disabled={disabled}
            blockedReason={blockedReason}
            submitEdit={submitEdit}
            read={({ brandFacts, tone }) => ({ brandFacts, tone })}
            update={(config, values) => ({ ...config, ...values })}
            detail={({ brandFacts, tone }) => (
              <RecordDetails
                fields={[
                  { label: w("brandFacts"), value: brandFacts },
                  { label: w("tone"), value: tone },
                ]}
              />
            )}
            fields={(values, onChange) => (
              <>
                <TextField
                  label={w("brandFacts")}
                  value={values.brandFacts}
                  optionalLabel={w("optional")}
                  multiline
                  rows={4}
                  maxLength={20000}
                  onChange={(brandFacts) => onChange({ ...values, brandFacts })}
                />
                <TextField
                  label={w("tone")}
                  value={values.tone}
                  optionalLabel={w("optional")}
                  multiline
                  rows={2}
                  maxLength={2000}
                  onChange={(tone) => onChange({ ...values, tone })}
                />
              </>
            )}
          />
          <SettingsCard
            title={w("publication")}
            description={w("publicationScope")}
            configuration={configuration}
            disabled={disabled}
            blockedReason={blockedReason}
            submitEdit={submitEdit}
            read={(config) => config.publication}
            update={applyPublication}
            detail={(publication) => (
              <RecordDetails
                fields={[
                  {
                    label: w("publicationEnabled"),
                    value: w(
                      publication.enabled ? "enabled" : "settingDisabled",
                    ),
                  },
                  {
                    label: w("publicationStores"),
                    value: publication.storeNames.join("\n"),
                  },
                ]}
              />
            )}
            fields={(publication, onChange) => (
              <>
                <CheckboxField
                  label={w("publicationEnabled")}
                  checked={publication.enabled}
                  optionalLabel={w("optional")}
                  onChange={(enabled) => onChange({ ...publication, enabled })}
                />
                <StoreChecklist
                  legend={w("publicationStores")}
                  stores={stores.filter((store) =>
                    configuration.storeNames.includes(store.name),
                  )}
                  selected={publication.storeNames}
                  required={publication.enabled}
                  optionalLabel={w("optional")}
                  onChange={(storeNames) =>
                    onChange({ ...publication, storeNames })
                  }
                />
                {configuration.wecomNotification?.enabled &&
                (!publication.enabled ||
                  configuration.wecomNotification.rules.some((rule) =>
                    rule.storeNames.some(
                      (name) => !publication.storeNames.includes(name),
                    ),
                  )) ? (
                  <p className={styles.notice}>
                    {w("noticePublicationImpact")}
                  </p>
                ) : null}
                <p className={styles.hint}>{w("policy")}</p>
              </>
            )}
          />
          <ReviewExclusions
            configuration={configured ? configuration : null}
            accounts={accounts}
            disabled={disabled}
            submitEdit={submitEdit}
          />
          <MailHistory mail={configuration.draftNotification} />
        </>
      ) : (
        <>
          <AddableScope
            title={w("weeklySettingsScope")}
            configuration={configuration}
            stores={stores}
            disabled={disabled}
            submitEdit={submitEdit}
            options={[]}
            readOptions={() => []}
            update={(config: WeeklyReportConfiguration, storeNames) => ({
              ...config,
              storeNames,
            })}
          />
          <ReportGroups
            configuration={configured ? configuration : null}
            stores={stores}
            disabled={disabled}
            submitEdit={submitEdit}
          />
          <SettingsCard
            title={w("wecomDelivery")}
            configuration={configuration}
            disabled={disabled}
            blockedReason={blockedReason}
            submitEdit={submitEdit}
            read={(config) => config.wecomDelivery ?? disabledWeComDelivery}
            update={(config, wecomDelivery) => ({
              ...config,
              wecomDelivery: wecomDelivery.enabled
                ? wecomDelivery
                : {
                    ...disabledWeComDelivery,
                    ...(wecomDelivery.mode ? { mode: wecomDelivery.mode } : {}),
                  },
            })}
            validateDraft={(delivery, previous) => {
              if (wecomDeliveryMode(delivery) === "server") {
                if (!delivery.enabled) return undefined;
                if (!isMondayDate(delivery.effectiveFrom))
                  return "serverWecomInvalid";
                const same =
                  previous?.enabled &&
                  previous.mode === "server" &&
                  previous.botId === delivery.botId &&
                  previous.effectiveFrom === delivery.effectiveFrom;
                const narrowing =
                  same &&
                  delivery.targets.length > 0 &&
                  delivery.targets.every((target) =>
                    previous.targets.some((saved) =>
                      sameWeComTarget(target, saved),
                    ),
                  );
                if (narrowing) return undefined;
                if (serverWecomSupported !== true)
                  return "serverWecomUnsupported";
                if (serverWecomBlockedReason !== undefined)
                  return serverWecomBlockedReason;
                return wecomDeliveryAvailable(delivery, serverWecomDiscovery)
                  ? undefined
                  : "serverWecomInvalid";
              }
              return wecomDeliveryAvailable(delivery, discovery, previous)
                ? undefined
                : "wecomInvalid";
            }}
            detail={(delivery) => (
              <WeComDeliveryDetails
                delivery={delivery}
                discovery={discovery}
                serverDiscovery={serverWecomDiscovery}
                serverWecomSupported={serverWecomSupported}
              />
            )}
            fields={(delivery, onChange) => (
              <WeComDeliveryFields
                delivery={delivery}
                discovery={discovery}
                serverDiscovery={serverWecomDiscovery}
                serverWecomSupported={serverWecomSupported}
                serverWecomBlockedReason={serverWecomBlockedReason}
                onChange={onChange}
                onRefresh={refreshCandidates}
              />
            )}
          />
          <p className={styles.hint}>{w("localReport")}</p>
          <MailHistory mail={configuration.delivery} />
        </>
      )}
    </PageSection>
  );
}
