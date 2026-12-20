import { requestWebApi } from "@/api/client";
import {
  permissionsEnterprisesListResponseSchema,
  permissionsStoresListResponseSchema,
  webApiRoutes,
  workflowsRecordWorkflowActionResponseSchema,
} from "@/api/generated/contract";
import type {
  PermissionsEnterprisesListResponse,
  PermissionsStoresListResponse,
  WorkflowsGetEnterpriseWorkflowBody,
  WorkflowsListEnterpriseWorkflowsBody,
  WorkflowsGetWorkflowStatusBody,
  WorkflowsRecordWorkflowActionResponse,
  WorkflowsSaveEnterpriseWorkflowBody,
} from "@/api/generated/contract";
import type {
  WorkflowChangeRequest,
  WorkflowListResponse,
  WorkflowPrepareResponse,
  WorkflowStatus,
  WorkflowType,
  WorkflowView,
} from "@/features/workflows/model";
import {
  parseWecomRobotResponse,
  parseWorkflowListResponse,
  parseWorkflowPrepareResponse,
  parseWorkflowStatusResponse,
  parseWorkflowViewResponse,
  wecomRobotRequestSchema,
  wecomRobotsPath,
  type WeComRobotOperation,
  type WeComRobotResponse,
} from "@/features/workflows/wecomProtocol";

export const workflowQueryKeys = {
  enterprises: (orgId: string) => ["workflows", "enterprises", orgId] as const,
  stores: (orgId: string) => ["workflows", "stores", orgId] as const,
  weeklyDiscovery: (
    orgId: string,
    enterpriseKey: string,
    installationId: string | null,
    revision: number,
  ) =>
    [
      "workflows",
      "wecom-discovery",
      orgId,
      enterpriseKey,
      installationId,
      revision,
    ] as const,
  bundle: (orgId: string, enterpriseKey: string) =>
    ["workflows", "bundle", orgId, enterpriseKey] as const,
  wecomRobots: (orgId: string, enterpriseKey: string) =>
    ["workflows", "wecom-robots", orgId, enterpriseKey] as const,
};

export interface WorkflowClient {
  readonly orgId: string;
  readonly csrfToken: string;
}

export interface WorkflowBundle {
  readonly capability?: WorkflowView["capability"];
  readonly views: Readonly<Partial<Record<WorkflowType, WorkflowView>>>;
  readonly integration: WorkflowView["integration"] | null;
  readonly needsConfiguration: boolean;
}

type ActionInventoryResponse = Extract<
  WorkflowsRecordWorkflowActionResponse,
  { readonly actions: readonly unknown[] }
>;
type ActionInventoryEntry = ActionInventoryResponse["actions"][number];
type RecordedWorkflowAction = Extract<
  ActionInventoryEntry,
  { readonly identity: unknown }
>;
export type ActionIdentity = RecordedWorkflowAction["identity"];

export async function listEnterprises(
  client: WorkflowClient,
): Promise<PermissionsEnterprisesListResponse> {
  return requestWebApi(
    {
      method: "GET",
      path: webApiRoutes["permissions.enterprises.list"].path,
      params: { orgId: client.orgId },
    },
    permissionsEnterprisesListResponseSchema,
  );
}

export async function listStores(
  client: WorkflowClient,
): Promise<PermissionsStoresListResponse> {
  return requestWebApi(
    {
      method: "GET",
      path: webApiRoutes["permissions.stores.list"].path,
      params: { orgId: client.orgId },
    },
    permissionsStoresListResponseSchema,
  );
}

export async function listWorkflowPage(
  client: WorkflowClient,
  body: WorkflowsListEnterpriseWorkflowsBody,
): Promise<WorkflowListResponse> {
  const raw: unknown = await requestWebApi({
    method: "POST",
    path: webApiRoutes["workflows.listEnterpriseWorkflows"].path,
    params: { orgId: client.orgId },
    csrfToken: client.csrfToken,
    body,
  });
  return parseWorkflowListResponse(raw);
}

/** 旧网页按 100 条游标把整家企业的工作流一次读完，这里保持同样的分页方式。 */
export async function loadEnterpriseWorkflows(
  client: WorkflowClient,
  enterpriseKey: string,
): Promise<WorkflowBundle> {
  const views: Partial<Record<WorkflowType, WorkflowView>> = {};
  let integration: WorkflowView["integration"] | null = null;
  let capability: WorkflowView["capability"];
  let needsConfiguration = false;
  let cursor: string | undefined;

  do {
    const page = await listWorkflowPage(client, {
      enterpriseKey,
      limit: 100,
      ...(cursor === undefined ? {} : { cursor }),
    });

    capability = page.capability;
    needsConfiguration = needsConfiguration || page.needsConfiguration;
    for (const item of page.workflows) {
      // 列表项与单项读取结构一致；显式赋给 WorkflowView 让编译器确认这一点
      const view: WorkflowView = item;
      views[view.workflowType] = view;
      integration ??= view.integration;
    }
    cursor = page.nextCursor ?? undefined;
  } while (cursor !== undefined);

  return { views, integration, needsConfiguration, capability };
}

export async function readEnterpriseWorkflow(
  client: WorkflowClient,
  body: WorkflowsGetEnterpriseWorkflowBody,
): Promise<WorkflowView> {
  const raw: unknown = await requestWebApi({
    method: "POST",
    path: webApiRoutes["workflows.getEnterpriseWorkflow"].path,
    params: { orgId: client.orgId },
    csrfToken: client.csrfToken,
    body,
  });
  return parseWorkflowViewResponse(raw);
}

export async function readWorkflowStatus(
  client: WorkflowClient,
  body: WorkflowsGetWorkflowStatusBody,
): Promise<WorkflowStatus> {
  const raw: unknown = await requestWebApi({
    method: "POST",
    path: webApiRoutes["workflows.getWorkflowStatus"].path,
    params: { orgId: client.orgId },
    csrfToken: client.csrfToken,
    body,
  });
  return parseWorkflowStatusResponse(raw);
}

export async function prepareWorkflowChange(
  client: WorkflowClient,
  body: WorkflowChangeRequest,
): Promise<WorkflowPrepareResponse> {
  const raw: unknown = await requestWebApi({
    method: "POST",
    path: webApiRoutes["workflows.prepareEnterpriseWorkflowChange"].path,
    params: { orgId: client.orgId },
    csrfToken: client.csrfToken,
    body,
  });
  return parseWorkflowPrepareResponse(raw);
}

export async function saveWorkflowChange(
  client: WorkflowClient,
  body: WorkflowsSaveEnterpriseWorkflowBody,
): Promise<WorkflowView> {
  const raw: unknown = await requestWebApi({
    method: "POST",
    path: webApiRoutes["workflows.saveEnterpriseWorkflow"].path,
    params: { orgId: client.orgId },
    csrfToken: client.csrfToken,
    body,
  });
  return parseWorkflowViewResponse(raw);
}

/** 企业微信连接与绑定只走固定协议的机器人入口；请求体在发送前按本地类型校验。 */
export async function runWecomRobotOperation(
  client: WorkflowClient,
  enterpriseKey: string,
  operation: WeComRobotOperation,
): Promise<WeComRobotResponse> {
  const request = wecomRobotRequestSchema.parse({
    enterpriseKey,
    operation,
  });
  const raw: unknown = await requestWebApi({
    method: "POST",
    path: wecomRobotsPath,
    params: { orgId: client.orgId },
    csrfToken: client.csrfToken,
    body: request,
  });
  return parseWecomRobotResponse(raw);
}

/** 只读取未解决动作的身份摘要；不登记意图、不写回执。 */
export async function readActionIdentities(
  client: WorkflowClient,
  workflowId: string,
  actionIds: readonly string[],
): Promise<ReadonlyMap<string, ActionIdentity>> {
  const actions = await readWorkflowActions(client, workflowId, actionIds);
  return new Map(actions.map(({ actionId, identity }) => [actionId, identity]));
}

export async function readWorkflowActions(
  client: WorkflowClient,
  workflowId: string,
  actionIds: readonly string[],
): Promise<RecordedWorkflowAction[]> {
  if (actionIds.length === 0) return [];

  const response = await requestWebApi(
    {
      method: "POST",
      path: webApiRoutes["workflows.recordWorkflowAction"].path,
      params: { orgId: client.orgId },
      csrfToken: client.csrfToken,
      body: {
        workflowId,
        operation: { kind: "get", actionIds: [...actionIds] },
      },
    },
    workflowsRecordWorkflowActionResponseSchema,
  );

  return "actions" in response
    ? response.actions.filter(
        (action): action is RecordedWorkflowAction => "identity" in action,
      )
    : [];
}
