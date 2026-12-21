import type { WorkflowsGetWorkflowStatusResponse } from "@/api/generated/contract";
import type {
  DailyIngestionConfiguration,
  WorkflowView,
} from "@/features/workflows/model";

type Dataset = DailyIngestionConfiguration["datasets"][number];
export const MENU_DAILY_DATASETS = [
  "item_sales",
  "coupon_redemptions",
] as const satisfies readonly Dataset[];
export const MENU_WEEKLY_DATASETS = [
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
] as const satisfies readonly Dataset[];
export type DailyScope = Pick<
  DailyIngestionConfiguration,
  "storeNames" | "datasets" | "hqAccountRef"
>;
export type WeeklyUpdateRecord = NonNullable<
  WorkflowsGetWorkflowStatusResponse["weeklyUpdates"]
>[number];
export type WeeklyUpdateStatus = WeeklyUpdateRecord["status"];

export function versionAtLeast(
  version: string,
  major: number,
  minor: number,
  patch: number,
) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version);
  if (!match) return false;
  const [, a, b, c] = match.map(Number);
  return (
    a! > major || (a === major && (b! > minor || (b === minor && c! >= patch)))
  );
}

export function supportsMenuDatasets(
  capability: WorkflowView["capability"] | undefined,
) {
  return (
    capability?.id === "enterprise-workflows-v1" &&
    capability.configurationSchemaVersion === 1 &&
    versionAtLeast(capability.version, 1, 2, 0)
  );
}

export function supportsMenuInstallation(
  installation: Pick<
    WorkflowsGetWorkflowStatusResponse["installations"][number],
    "workflowPackageVersion" | "launcherVersion"
  >,
) {
  const { workflowPackageVersion, launcherVersion } = installation;
  if (!versionAtLeast(workflowPackageVersion, 1, 1, 0)) return false;

  // Workflow packages carry their own launcher floor, even on older tasks.
  if (versionAtLeast(workflowPackageVersion, 1, 3, 0))
    return versionAtLeast(launcherVersion, 0, 35, 0);
  return versionAtLeast(workflowPackageVersion, 1, 2, 0)
    ? versionAtLeast(launcherVersion, 0, 34, 0)
    : versionAtLeast(launcherVersion, 0, 32, 0);
}

export function isWeeklyDataset(dataset: Dataset) {
  return MENU_WEEKLY_DATASETS.some((key) => key === dataset);
}
export function usesMenuDatasets(datasets: readonly Dataset[]) {
  return datasets.some(
    (dataset) =>
      isWeeklyDataset(dataset) ||
      MENU_DAILY_DATASETS.some((key) => key === dataset),
  );
}
export function hasHeadquartersDataset(datasets: readonly Dataset[]) {
  return datasets.includes("dish_catalog") || datasets.includes("cost_cards");
}

export function dailyScopeOf({
  storeNames,
  datasets,
  hqAccountRef,
}: DailyScope): DailyScope {
  return {
    storeNames,
    datasets,
    ...(hasHeadquartersDataset(datasets) && hqAccountRef
      ? { hqAccountRef }
      : {}),
  };
}

// Keep the editor marker when disabling the last menu source. A legacy editor
// cannot use a six-source payload to silently remove an enabled source.
export function applyDailyScope(
  config: DailyIngestionConfiguration,
  scope: DailyScope,
): DailyIngestionConfiguration {
  const next = { ...config, ...dailyScopeOf(scope) };
  if (usesMenuDatasets(scope.datasets)) next.menuVersion = 1;
  if (!hasHeadquartersDataset(scope.datasets) || !scope.hqAccountRef)
    delete next.hqAccountRef;
  return next;
}
