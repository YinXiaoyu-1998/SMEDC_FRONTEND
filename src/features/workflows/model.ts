import { WebApiError } from "@/api/client";
import { hasHeadquartersDataset } from "@/features/workflows/menuDatasets";
import type {
  WorkflowsGetEnterpriseWorkflowResponse,
  WorkflowsGetWorkflowStatusResponse,
  WorkflowsPrepareEnterpriseWorkflowChangeBody,
  WorkflowsPrepareEnterpriseWorkflowChangeResponse,
} from "@/api/generated/contract";

export const workflowTypes = [
  "meituan-daily-ingestion",
  "meituan-review-operations",
  "weekly-business-report",
] as const;

export type WorkflowType = (typeof workflowTypes)[number];

export type WorkflowView = WorkflowsGetEnterpriseWorkflowResponse;
export type WorkflowConfiguration = NonNullable<WorkflowView["configuration"]>;
export type DailyIngestionConfiguration = Extract<
  WorkflowConfiguration,
  { type: "meituan-daily-ingestion" }
>;
export type LecaiDiscovery = NonNullable<WorkflowView["lecaiDiscovery"]>;
export type LecaiConfiguration = NonNullable<
  DailyIngestionConfiguration["lecai"]
>;
export type ReviewOperationsConfiguration = Extract<
  WorkflowConfiguration,
  { type: "meituan-review-operations" }
>;
export type WeeklyReportConfiguration = Extract<
  WorkflowConfiguration,
  { type: "weekly-business-report" }
>;
export type IntegrationConfiguration =
  WorkflowView["integration"]["configuration"];
export type WorkflowChange =
  WorkflowsPrepareEnterpriseWorkflowChangeBody["change"];
export type MailConfiguration =
  ReviewOperationsConfiguration["draftNotification"];
export type WeComDelivery = NonNullable<
  WeeklyReportConfiguration["wecomDelivery"]
>;
export type WeComTarget = WeComDelivery["targets"][number];
export type WeComDiscovery = NonNullable<WorkflowView["wecomDiscovery"]>;
export type WeComBot = WeComDiscovery["bots"][number];

export type WorkflowCapability = WorkflowView["capability"];
export type WorkflowStatus = WorkflowsGetWorkflowStatusResponse;
export type WorkflowRun = WorkflowStatus["runs"][number];
export type WeComHandoff = NonNullable<WorkflowRun["wecomHandoff"]>;
export type WeComHandoffPart = WeComHandoff["parts"][number];
export type WorkflowChangeRequest =
  WorkflowsPrepareEnterpriseWorkflowChangeBody;
export type WeComDeliveryImpact = NonNullable<
  WorkflowsPrepareEnterpriseWorkflowChangeResponse["wecomDeliveryImpact"]
>;
export const disabledWeComDelivery: WeComDelivery = {
  enabled: false,
  targets: [],
};

export function wecomTargetKey(target: WeComTarget): string {
  return JSON.stringify([target.chatType, target.chatId]);
}

export function sameWeComTarget(
  left: WeComTarget,
  right: WeComTarget,
): boolean {
  return left.chatId === right.chatId && left.chatType === right.chatType;
}

export const MAX_WECOM_TARGETS = 20;
const WECOM_DISCOVERY_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const WECOM_DISCOVERY_CLOCK_TOLERANCE_MS = 60 * 1000;

export function isWeComDiscoveryFresh(discovery: WeComDiscovery): boolean {
  const age = Date.now() - Date.parse(discovery.discoveredAt);
  return (
    age < WECOM_DISCOVERY_MAX_AGE_MS &&
    age >= -WECOM_DISCOVERY_CLOCK_TOLERANCE_MS
  );
}

export function wecomDeliveryAvailable(
  delivery: WeComDelivery,
  discovery: WeComDiscovery | null | undefined,
  previous?: WeComDelivery,
): boolean {
  if (!delivery.enabled) return true;
  if (
    delivery.botId === undefined ||
    delivery.targets.length === 0 ||
    delivery.targets.length > MAX_WECOM_TARGETS
  )
    return false;

  const targetsToVerify =
    previous?.enabled &&
    (previous.mode ?? "host") === (delivery.mode ?? "host") &&
    previous.botId === delivery.botId
      ? delivery.targets.filter(
          (target) =>
            !previous.targets.some((saved) => sameWeComTarget(saved, target)),
        )
      : delivery.targets;
  if (targetsToVerify.length === 0) return true;

  const bot = discovery?.bots.find(({ botId }) => botId === delivery.botId);
  return (
    discovery != null &&
    isWeComDiscoveryFresh(discovery) &&
    bot !== undefined &&
    targetsToVerify.every((target) =>
      bot.targets.some((candidate) => sameWeComTarget(candidate, target)),
    )
  );
}

export type WorkflowStore = {
  readonly storeId?: string;
  readonly name: string;
  readonly retired: boolean;
};
export type SourceIdentity =
  IntegrationConfiguration["storeMappings"][number]["source"];
export type SourceAccount = IntegrationConfiguration["sourceAccounts"][number];
export type SourceProduct = SourceAccount["product"];
export type SourceSettings = Pick<
  IntegrationConfiguration,
  "sourceAccounts" | "storeMappings" | "exclusions"
>;
export type SourceStoreMapping =
  IntegrationConfiguration["storeMappings"][number];
export type SourceExclusion = IntegrationConfiguration["exclusions"][number];
export type IgnoredReviewIdentity =
  ReviewOperationsConfiguration["ignoredReviewIdentities"][number];
export type ReportGroup = WeeklyReportConfiguration["groups"][number];

export function configurationFor(
  views: Readonly<Partial<Record<WorkflowType, WorkflowView>>>,
  type: WorkflowType,
): WorkflowConfiguration {
  const saved = views[type]?.configuration;
  if (saved !== null && saved !== undefined) {
    // 服务端按 type 分支返回配置，这里再收窄一次，避免把别的分支当成当前任务类型
    if (saved.type === type) return saved;
  }
  return defaultConfiguration(type);
}

export function defaultConfiguration(
  type: WorkflowType,
): WorkflowConfiguration {
  const common = {
    schemaVersion: 1 as const,
    storeNames: [] as string[],
    notificationPolicy: "action_required" as const,
  };

  if (type === "meituan-daily-ingestion") {
    return {
      ...common,
      type,
      datasets: [],
      orderScope: "settled_only",
      cleanupPolicy: "confirmed_files_only",
    };
  }

  if (type === "meituan-review-operations") {
    return {
      ...common,
      type,
      executionPolicy: { id: "verified-review-operations", version: 1 },
      ignoredReviewIdentities: [],
      channels: [],
      publication: { enabled: false, storeNames: [] },
      brandFacts: "",
      tone: "",
      draftNotification: { enabled: false, recipients: [] },
      cleanupPolicy: "complete_run_only",
    };
  }

  return {
    ...common,
    type,
    groups: [],
    delivery: { enabled: false, recipients: [] },
    cleanupPolicy: "retain_final_report",
  };
}

export function defaultIntegrationConfiguration(): IntegrationConfiguration {
  return {
    schemaVersion: 1,
    timezone: "Asia/Shanghai",
    sourceAccounts: [],
    storeMappings: [],
    exclusions: [],
  };
}

export function workflowSourceProduct(
  type: WorkflowType,
): SourceProduct | null {
  const products = {
    "meituan-daily-ingestion": "meituan_erp",
    "meituan-review-operations": "meituan_reviews",
    "weekly-business-report": null,
  } as const;
  return products[type];
}

export function sourceSettingsFor(
  configuration: IntegrationConfiguration,
  product: SourceProduct,
): SourceSettings {
  return {
    sourceAccounts: configuration.sourceAccounts.filter(
      (item) => item.product === product,
    ),
    storeMappings: configuration.storeMappings.filter(
      (item) => item.source.product === product,
    ),
    exclusions: configuration.exclusions.filter(
      (item) => item.source.product === product,
    ),
  };
}

export function newSourceIdentity(product: SourceProduct): SourceIdentity {
  return {
    product,
    channel: product === "meituan_reviews" ? "meituan" : "erp",
    accountRef: "",
    sourceStoreName: "",
  };
}

export function expectedVersions(
  view: WorkflowView | undefined,
  integrationVersion: number,
): {
  readonly expectedVersion: number;
  readonly expectedIntegrationVersion: number;
  readonly expectedControlVersion: number;
} {
  return {
    expectedVersion: view?.version ?? 0,
    expectedIntegrationVersion: integrationVersion,
    expectedControlVersion: view?.controlVersion ?? 0,
  };
}

/** 复选清单只改当前可见选项，隐藏/退役但已选的值必须保留。 */
export function selectVisible(
  selected: readonly string[],
  visible: readonly string[],
  checked: readonly string[],
): string[] {
  return [
    ...new Set([
      ...selected.filter((name) => !visible.includes(name)),
      ...checked,
    ]),
  ];
}

export type ConfigurationErrorField =
  | "storeNames"
  | "datasets"
  | "hqAccountRef"
  | "channels"
  | "publication"
  | "groups";

export type ConfigurationErrors = Partial<
  Record<ConfigurationErrorField, string>
>;

export const configurationErrorFields: readonly ConfigurationErrorField[] = [
  "storeNames",
  "datasets",
  "hqAccountRef",
  "channels",
  "publication",
  "groups",
];

export function validateConfiguration(
  configuration: WorkflowConfiguration,
): ConfigurationErrors {
  const errors: ConfigurationErrors = {};

  if (configuration.storeNames.length === 0) {
    errors.storeNames = "storesRequired";
  }

  if (configuration.type === "meituan-daily-ingestion") {
    if (configuration.datasets.length === 0) {
      errors.datasets = "datasetsRequired";
    }
    if (hasHeadquartersDataset(configuration.datasets)) {
      if ((configuration.hqAccountRef ?? "").trim() === "") {
        errors.hqAccountRef = "hqAccountRefRequired";
      }
    }
  } else if (configuration.type === "meituan-review-operations") {
    if (configuration.channels.length === 0) {
      errors.channels = "channelsRequired";
    }
    const publication = configuration.publication;
    const outsideStores = publication.storeNames.some(
      (name) => !configuration.storeNames.includes(name),
    );
    if (
      (publication.enabled && publication.storeNames.length === 0) ||
      outsideStores
    ) {
      errors.publication = "publicationInvalid";
    }
    if (
      configuration.wecomNotification?.enabled &&
      (!publication.enabled ||
        configuration.wecomNotification.rules.some((rule) =>
          rule.storeNames.some(
            (name) => !publication.storeNames.includes(name),
          ),
        ))
    ) {
      errors.publication = "noticePublicationConflict";
    }
  } else {
    const names = configuration.groups.map((group) => group.name);
    const stores = configuration.groups.flatMap((group) => group.storeNames);
    if (
      names.some((name) => name.trim() === "") ||
      new Set(names).size !== names.length ||
      configuration.groups.some((group) => group.storeNames.length === 0) ||
      stores.some((name) => !configuration.storeNames.includes(name)) ||
      new Set(stores).size !== stores.length
    ) {
      errors.groups = "groupsInvalid";
    }
  }

  return errors;
}

export function firstConfigurationError(
  errors: ConfigurationErrors,
): string | null {
  for (const field of configurationErrorFields) {
    const message = errors[field];
    if (message !== undefined) return message;
  }
  return null;
}

export function isVersionConflict(error: unknown): boolean {
  return (
    error instanceof WebApiError && error.code === "WORKFLOW_VERSION_CONFLICT"
  );
}

/** 摘要不重复渲染内部哈希、版本与身份字段，与旧网页的跳过清单一致。 */
export const summarySkippedKeys: ReadonlySet<string> = new Set([
  "schemaVersion",
  "type",
  "executionPolicy",
  "cleanupPolicy",
  "notificationPolicy",
  "configurationVersion",
  "controlVersion",
  "sourceHash",
  "metadataHash",
  "manifestHash",
  "artifactHash",
  "identityHash",
  "correlationMarker",
]);

export function sourceAccountLabel(account: SourceAccount) {
  return account.displayName === account.accountRef
    ? account.accountRef
    : `${account.displayName} · ${account.accountRef}`;
}
