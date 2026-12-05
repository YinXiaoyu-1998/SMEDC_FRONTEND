import type { WorkflowBundle } from "@/features/workflows/api";
import type {
  AuthorizationDraft,
  AuthorizationScope,
  Dataset,
  EmailPurpose,
  ReviewChannel,
  WeComDelivery,
  WeComDiscovery,
  WorkflowAuthorization,
  WorkflowStore,
  WorkflowType,
  WorkflowView,
} from "@/features/workflows/model";
import {
  authorizationActions,
  buildAuthorizationScope,
  defaultAuthorizationDraft,
  isActiveAuthorization,
  sameWeComTarget,
  WEEKLY_DOWNLOAD_DATASETS,
  workflowEmailPurpose,
} from "@/features/workflows/model";
import {
  WorkflowEditError,
  type RecordOperation,
  type WorkflowEdit,
} from "@/features/workflows/recordEdits";

const uploadDatasets: readonly Dataset[] = [
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "delivery_ledger",
];
export const reviewChannels: readonly ReviewChannel[] = ["meituan", "dianping"];

export interface AuthorizationRecord {
  readonly saved: WorkflowAuthorization | null;
  readonly draft: AuthorizationDraft;
  readonly purpose: EmailPurpose | null;
}

export function authorizationDisplayScope(
  scope: AuthorizationScope,
): AuthorizationScope {
  if (scope.kind === "upload" && scope.datasets.includes("dishes")) {
    return {
      ...scope,
      datasets: scope.datasets.filter((dataset) => dataset !== "combo_sales"),
    };
  }
  return scope;
}

export function authorizationRecord(
  type: WorkflowType,
  saved: WorkflowAuthorization | null = null,
): AuthorizationRecord {
  const defaults = defaultAuthorizationDraft(type);
  if (saved === null) {
    return { saved, draft: defaults, purpose: workflowEmailPurpose(type) };
  }

  const scope = authorizationDisplayScope(saved.scope);
  const draft = { ...defaults, kind: scope.kind, storeNames: scope.storeNames };
  if (scope.kind === "email") {
    return {
      saved,
      purpose: scope.purpose,
      draft: {
        ...draft,
        recipients: scope.recipients,
        allowedSender: scope.allowedSender,
      },
    };
  }

  if (scope.kind === "wecom") {
    return {
      saved,
      purpose: null,
      draft: { ...draft, botId: scope.botId, targets: scope.targets },
    };
  }

  return {
    saved,
    purpose: workflowEmailPurpose(type),
    draft:
      "datasets" in scope
        ? { ...draft, datasets: scope.datasets }
        : { ...draft, channels: scope.channels },
  };
}

export function allowedAuthorizationStores(
  view: WorkflowView | undefined,
  stores: readonly WorkflowStore[],
): readonly string[] {
  // A configured name can be an official name that is absent from the catalog.
  const retired = new Set(
    stores.filter((store) => store.retired).map((store) => store.name),
  );
  return (view?.configuration?.storeNames ?? []).filter(
    (name) => !retired.has(name),
  );
}

export function authorizationDatasets(
  kind: AuthorizationDraft["kind"],
): readonly Dataset[] {
  return kind === "download" ? WEEKLY_DOWNLOAD_DATASETS : uploadDatasets;
}

export function authorizationScopeAllowed(
  type: WorkflowType,
  allowedStores: readonly string[],
  { draft, purpose }: AuthorizationRecord,
  delivery?: WeComDelivery,
): boolean {
  if (
    !authorizationActions(type).includes(draft.kind) ||
    draft.storeNames.some((name) => !allowedStores.includes(name))
  ) {
    return false;
  }
  if (draft.kind === "email") {
    return purpose === workflowEmailPurpose(type);
  }
  if (draft.kind === "wecom") {
    return (
      delivery?.enabled === true &&
      draft.botId !== undefined &&
      draft.botId === delivery.botId &&
      draft.targets?.every((target) =>
        delivery.targets.some((candidate) =>
          sameWeComTarget(candidate, target),
        ),
      ) === true
    );
  }
  if (draft.kind === "download" || draft.kind === "upload") {
    return draft.datasets.every((name) =>
      authorizationDatasets(draft.kind).includes(name),
    );
  }
  return draft.channels.every((channel) => reviewChannels.includes(channel));
}

type WeComScope = Extract<AuthorizationScope, { kind: "wecom" }>;
type DescribeWeCom = (
  scope: WeComScope,
  discovery?: WeComDiscovery | null,
) => unknown;

function scopeForReview(
  scope: AuthorizationScope,
  describeWeCom?: (scope: WeComScope) => unknown,
) {
  if (scope.kind === "wecom" && describeWeCom !== undefined)
    return describeWeCom(scope);
  if (scope.kind !== "email") return scope;
  const { kind, purpose, storeNames, recipients, allowedSender } = scope;
  return { kind, purpose, storeNames, recipients, allowedSender };
}

export function authorizationRecordEdit(
  type: WorkflowType,
  stores: readonly WorkflowStore[],
  operation: RecordOperation<AuthorizationRecord>,
  describeWeCom?: DescribeWeCom,
): WorkflowEdit {
  const original = operation.kind === "add" ? null : operation.original.saved;
  const targetId = original?.authorizationId;
  const value = operation.kind === "remove" ? null : operation.value;
  const deliveryVersion =
    original?.scope.kind === "email" ? original.scope.deliveryVersion : 1;
  const scope =
    value === null
      ? null
      : buildAuthorizationScope(type, value.draft, deliveryVersion);

  const current = (bundle: WorkflowBundle): WorkflowAuthorization | null =>
    bundle.views[type]?.authorizations.find(
      (authorization) => authorization.authorizationId === targetId,
    ) ?? null;

  return {
    confirmation:
      scope?.kind === "wecom" || original?.scope.kind === "wecom"
        ? "standard"
        : undefined,
    before: original,
    after: scope === null ? null : { scope },
    current,
    review: (bundle, discovery) => {
      const saved = current(bundle);
      const describe =
        describeWeCom === undefined
          ? undefined
          : (scope: WeComScope) => describeWeCom(scope, discovery);
      return {
        before:
          saved === null
            ? null
            : {
                scope: scopeForReview(
                  authorizationDisplayScope(saved.scope),
                  describe,
                ),
                ...(saved.revokedAt === null
                  ? {}
                  : { revokedAt: saved.revokedAt }),
              },
        after:
          scope === null ? null : { scope: scopeForReview(scope, describe) },
      };
    },
    change: (bundle) => {
      const configuration = bundle.views[type]?.configuration;
      if (operation.kind !== "add") {
        const target = current(bundle);
        if (target === null || !isActiveAuthorization(target)) {
          throw new WorkflowEditError("recordMissing");
        }
      }
      if (
        value !== null &&
        (scope === null ||
          !authorizationScopeAllowed(
            type,
            allowedAuthorizationStores(bundle.views[type], stores),
            value,
            configuration?.type === "weekly-business-report"
              ? configuration.wecomDelivery
              : undefined,
          ))
      ) {
        throw new WorkflowEditError("authorizationScopeChanged");
      }

      return {
        kind: "authorization",
        grant: scope === null ? [] : [scope],
        revokeAuthorizationIds: targetId === undefined ? [] : [targetId],
      };
    },
  };
}
