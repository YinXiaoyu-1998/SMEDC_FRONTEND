import type { WorkflowsWecomNotificationsResponse } from "@/api/generated/contract";
import {
  wecomDeliveryAvailable,
  type DailyIngestionConfiguration,
  type ReviewOperationsConfiguration,
  type WeComDiscovery,
} from "./model";
import { wecomDestinationLabels } from "./wecomLabels";

export type GroupedNotification =
  WorkflowsWecomNotificationsResponse["configuration"];
export type DailyNotification = NonNullable<
  DailyIngestionConfiguration["wecomNotification"]
>;
export type Notification = GroupedNotification | DailyNotification;
export type Rule = GroupedNotification["rules"][number];

export function notificationError(
  value: Notification,
  stores: readonly string[],
  discovery: WeComDiscovery | undefined,
) {
  if (!value.enabled) return;
  if ("rules" in value) {
    if (
      !value.rules.length ||
      value.rules.some(
        (rule) =>
          !rule.storeNames.length ||
          rule.storeNames.some((name) => !stores.includes(name)) ||
          !wecomDeliveryAvailable({ ...rule, enabled: true }, discovery),
      )
    )
      return "noticeSelect";
  } else if (!wecomDeliveryAvailable(value, discovery))
    return "noticeDailyInvalid";
}

export function notificationSummary(
  value: Notification,
  discovery: WeComDiscovery | undefined,
  w: (key: string) => string,
  showState = true,
) {
  const state = showState
    ? {
        settingState: w(value.enabled ? "enabled" : "settingDisabled"),
      }
    : {};
  if (!value.enabled) return state;
  if ("rules" in value)
    return {
      ...state,
      noticeRules: value.rules.map((rule) => ({
        storeNames: rule.storeNames,
        ...wecomDestinationLabels(rule.botId, rule.targets, discovery, w),
      })),
    };
  return {
    ...state,
    ...wecomDestinationLabels(value.botId, value.targets, discovery, w),
  };
}

// Removing a store from the reply whitelist cannot leave a live delivery route
// for that store. Expanding the whitelist never adds recipients automatically.
export function applyPublication(
  config: ReviewOperationsConfiguration,
  publication: ReviewOperationsConfiguration["publication"],
): ReviewOperationsConfiguration {
  const notification = config.wecomNotification;
  if (!notification?.enabled) return { ...config, publication };
  const rules = notification.rules
    .map((rule) => ({
      ...rule,
      storeNames: rule.storeNames.filter((store) =>
        publication.storeNames.includes(store),
      ),
    }))
    .filter((rule) => rule.storeNames.length);
  return {
    ...config,
    publication,
    wecomNotification: {
      enabled: publication.enabled && rules.length > 0,
      rules,
    },
  };
}
