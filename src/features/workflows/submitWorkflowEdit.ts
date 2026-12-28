import type { WorkflowsSaveEnterpriseWorkflowResponse } from "@/api/generated/contract";
import {
  loadEnterpriseWorkflows,
  prepareWorkflowChange,
  saveWorkflowChange,
  type WorkflowBundle,
  type WorkflowClient,
} from "@/features/workflows/api";
import {
  expectedVersions,
  isVersionConflict,
  type WorkflowChange,
  type WorkflowType,
  type WorkflowConfiguration,
} from "@/features/workflows/model";
import {
  WorkflowEditError,
  type SubmitWorkflowEdit,
  type WorkflowEdit,
  type WorkflowEditResult,
} from "@/features/workflows/recordEdits";
import { stableSerialize } from "@/ui/stableSerialize";

// 分组、排除项和企微通知都能单独保存。始终取当前版本的历史地址，
// 包括冲突后重新应用草稿的情况。旧服务没有能力标识时同样关闭邮件。
function withEmailDisabled(
  change: WorkflowChange,
  saved: WorkflowConfiguration | null | undefined,
): WorkflowChange {
  if (change.kind !== "configuration") return change;
  const config = change.configuration;
  if (config.type === "meituan-review-operations") {
    const previous =
      saved?.type === config.type
        ? saved.draftNotification
        : { recipients: [] };
    return {
      ...change,
      configuration: {
        ...config,
        draftNotification: { ...previous, enabled: false },
      },
    };
  }
  if (config.type === "weekly-business-report") {
    const previous =
      saved?.type === config.type ? saved.delivery : { recipients: [] };
    return {
      ...change,
      configuration: { ...config, delivery: { ...previous, enabled: false } },
    };
  }
  return change;
}

export function createWorkflowSubmit({
  client,
  enterpriseKey,
  workflowType,
  bundle,
  onRefresh,
  onSaved,
}: {
  readonly client: WorkflowClient;
  readonly enterpriseKey: string;
  readonly workflowType: WorkflowType;
  readonly bundle: WorkflowBundle;
  readonly onRefresh: (next: WorkflowBundle) => void;
  readonly onSaved: (saved: WorkflowsSaveEnterpriseWorkflowResponse) => void;
}): SubmitWorkflowEdit {
  const conflict = (
    edit: WorkflowEdit,
    latest: WorkflowBundle,
  ): WorkflowEditResult => ({
    status: "conflict",
    before: edit.current(latest),
    after: edit.after,
    confirm: () => attempt(edit, latest),
  });

  const reloadForConflict = async (edit: WorkflowEdit) => {
    const latest = await loadEnterpriseWorkflows(client, enterpriseKey);
    onRefresh(latest);
    return conflict(edit, latest);
  };

  const attempt = async (
    edit: WorkflowEdit,
    base: WorkflowBundle,
  ): Promise<WorkflowEditResult> => {
    try {
      const change = withEmailDisabled(
        edit.change(base),
        base.views[workflowType]?.configuration,
      );
      const binding = {
        enterpriseKey,
        workflowType,
        ...expectedVersions(
          base.views[workflowType],
          base.integration?.version ?? 0,
        ),
      };
      const preview = await prepareWorkflowChange(client, {
        ...binding,
        change,
      });
      if (preview.change.kind === "configuration") {
        const config = preview.change.configuration;
        if (
          (config.type === "meituan-review-operations" &&
            config.draftNotification.enabled) ||
          (config.type === "weekly-business-report" && config.delivery.enabled)
        )
          throw new WorkflowEditError("mailDisabled");
      }
      const commit = async (): Promise<WorkflowEditResult> => {
        try {
          const saved = await saveWorkflowChange(client, {
            ...binding,
            previewId: preview.previewId,
            confirmationDigest: preview.confirmationDigest,
          });
          onSaved(saved);
          return { status: "saved" };
        } catch (error) {
          if (isVersionConflict(error)) return reloadForConflict(edit);
          throw error;
        }
      };

      if (
        edit.requireImpactReview ||
        preview.impact?.affectedWorkflows.length ||
        preview.wecomDeliveryImpact !== undefined
      ) {
        const storeNames =
          change.kind === "configuration" &&
          change.configuration.type === "weekly-business-report"
            ? change.configuration.storeNames
            : undefined;
        return {
          status: "impact",
          before: edit.current(base),
          after: edit.previewValue
            ? edit.previewValue(preview.change)
            : edit.after,
          impact: preview.impact,
          ...(preview.wecomDeliveryImpact === undefined
            ? {}
            : {
                wecomImpact: {
                  ...preview.wecomDeliveryImpact,
                  ...(storeNames === undefined ? {} : { storeNames }),
                },
              }),
          confirm: commit,
        };
      }
      return commit();
    } catch (error) {
      if (isVersionConflict(error)) return reloadForConflict(edit);
      throw error;
    }
  };

  return async (edit) => {
    // Window focus can refresh the cache while the user edits a record.
    if (
      stableSerialize(edit.current(bundle)) !== stableSerialize(edit.before)
    ) {
      return conflict(edit, bundle);
    }
    return attempt(edit, bundle);
  };
}
