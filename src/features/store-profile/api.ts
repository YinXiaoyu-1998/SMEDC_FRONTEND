import {
  requestWebApi,
  requestWebApiResponse,
  WebApiError,
} from "@/api/client";
import {
  inspectionsContextResponseSchema,
  permissionsEnterprisesListResponseSchema,
  permissionsMeReadResponseSchema,
  storeProfilesAttachmentsArchiveResponseSchema,
  storeProfilesAttachmentsDownloadUrlResponseSchema,
  storeProfilesAttachmentsUploadResponseSchema,
  storeProfilesQueryResponseSchema,
  storeProfilesRentSaveResponseSchema,
  storeProfilesSaveResponseSchema,
  webApiRoutes,
  type StoreProfilesAttachmentsArchiveBody,
  type StoreProfilesAttachmentsArchiveResponse,
  type StoreProfilesAttachmentsContentQuery,
  type StoreProfilesAttachmentsDownloadUrlBody,
  type StoreProfilesAttachmentsDownloadUrlResponse,
  type StoreProfilesAttachmentsUploadResponse,
  type StoreProfilesQueryBody,
  type StoreProfilesQueryResponse,
  type StoreProfilesRentSaveBody,
  type StoreProfilesRentSaveResponse,
  type StoreProfilesSaveBody,
  type StoreProfilesSaveResponse,
} from "@/api/generated/contract";

import { STORE_PROFILE_CATEGORY_KEY } from "@/features/permissions/constants";

// 业务层只从这里引用契约类型，避免在功能目录重复导入 generated
export type {
  StoreProfilesAttachmentsArchiveBody,
  StoreProfilesAttachmentsArchiveResponse,
  StoreProfilesAttachmentsContentQuery,
  StoreProfilesAttachmentsDownloadUrlBody,
  StoreProfilesAttachmentsDownloadUrlResponse,
  StoreProfilesAttachmentsUploadResponse,
  StoreProfilesQueryBody,
  StoreProfilesQueryResponse,
  StoreProfilesRentSaveBody,
  StoreProfilesRentSaveResponse,
  StoreProfilesSaveBody,
  StoreProfilesSaveResponse,
};

export type StoreProfileItem = StoreProfilesQueryResponse["items"][number];
export type StoreProfileFields = NonNullable<StoreProfileItem["profile"]>;
export type StoreRentRecord = StoreProfileItem["rentHistory"][number];
export type StoreAttachment = StoreProfileItem["attachments"][number];
export type CoordinateSystem = NonNullable<
  StoreProfileFields["coordinateSystem"]
>;

export interface StoreProfileClient {
  readonly orgId: string;
  readonly csrfToken: string;
}

export interface EnterpriseChoice {
  readonly enterpriseKey: string;
  readonly enterpriseName: string;
}

export const attachmentMaxBytes =
  webApiRoutes["storeProfiles.attachments.upload"].maxFileBytes;

/** 浏览器能直接渲染的类型走在线查看；办公文档只能下载后打开。 */
export const inlineViewableContentTypes: readonly string[] = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function canViewInline(attachment: StoreAttachment): boolean {
  return inlineViewableContentTypes.includes(attachment.contentType);
}

export function queryStoreProfiles(
  client: StoreProfileClient,
  body: StoreProfilesQueryBody,
  signal?: AbortSignal,
): Promise<StoreProfilesQueryResponse> {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.query"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      // 无读权时页面自己表达受限状态，不触发全局 403 页
      handleForbiddenLocally: true,
      ...(signal === undefined ? {} : { signal }),
    },
    storeProfilesQueryResponseSchema,
  );
}

export function saveStoreProfile(
  client: StoreProfileClient,
  body: StoreProfilesSaveBody,
): Promise<StoreProfilesSaveResponse> {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.save"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesSaveResponseSchema,
  );
}

export function saveRentRecord(
  client: StoreProfileClient,
  body: StoreProfilesRentSaveBody,
): Promise<StoreProfilesRentSaveResponse> {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.rent.save"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesRentSaveResponseSchema,
  );
}

export function uploadAttachment(
  client: StoreProfileClient,
  input: {
    readonly enterpriseKey: string;
    readonly storeId: string;
    readonly expectedVersion: string;
    readonly title?: string;
    readonly file: File;
  },
): Promise<StoreProfilesAttachmentsUploadResponse> {
  const body = new FormData();
  body.append("enterpriseKey", input.enterpriseKey);
  body.append("storeId", input.storeId);
  body.append("expectedVersion", input.expectedVersion);
  body.append("kind", "floor_plan");
  if (input.title !== undefined && input.title !== "")
    body.append("title", input.title);
  body.append("file", input.file);
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.attachments.upload"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesAttachmentsUploadResponseSchema,
  );
}

export function archiveAttachment(
  client: StoreProfileClient,
  body: StoreProfilesAttachmentsArchiveBody,
): Promise<StoreProfilesAttachmentsArchiveResponse> {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.attachments.archive"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesAttachmentsArchiveResponseSchema,
  );
}

export function requestAttachmentDownloadUrl(
  client: StoreProfileClient,
  body: StoreProfilesAttachmentsDownloadUrlBody,
): Promise<StoreProfilesAttachmentsDownloadUrlResponse> {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.attachments.downloadUrl"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesAttachmentsDownloadUrlResponseSchema,
  );
}

/**
 * 在线查看走同源流式接口（POST + CSRF），因此不能用 iframe/anchor 直连；
 * 取回字节后以 Blob URL 在新窗口打开，disposition 固定 inline，不强制下载。
 */
export async function fetchAttachmentContent(
  client: StoreProfileClient,
  query: StoreProfilesAttachmentsContentQuery,
  accept: string,
): Promise<Blob> {
  const response = await requestWebApiResponse(
    {
      ...webApiRoutes["storeProfiles.attachments.content"],
      params: { orgId: client.orgId },
      query,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    accept,
  );
  const blob = await response.blob();
  if (blob.size === 0) {
    throw new WebApiError({
      status: response.status,
      code: "INVALID_RESPONSE",
      message: "附件内容为空",
    });
  }
  return blob;
}

/**
 * 企业候选：管理端可读本人权限卡与已登记企业，按 store_profiles 读授权过滤。
 * 员工会话读不到这两个管理接口；当前契约里唯一对员工开放的企业目录是巡检
 * context，这里只借它取企业键与名称，门店资料的逐店读权仍由 query 判定。
 * 后端补齐门店资料自己的企业候选接口后，应替换该回退。
 */
export async function listReadableEnterprises(
  orgId: string,
  canManageSettings: boolean,
  signal?: AbortSignal,
): Promise<readonly EnterpriseChoice[]> {
  if (canManageSettings) {
    const [enterprises, me] = await Promise.all([
      requestWebApi(
        {
          ...webApiRoutes["permissions.enterprises.list"],
          params: { orgId },
          handleForbiddenLocally: true,
          ...(signal === undefined ? {} : { signal }),
        },
        permissionsEnterprisesListResponseSchema,
      ),
      requestWebApi(
        {
          ...webApiRoutes["permissions.me.read"],
          params: { orgId },
          handleForbiddenLocally: true,
          ...(signal === undefined ? {} : { signal }),
        },
        permissionsMeReadResponseSchema,
      ),
    ]);
    const categoryId = me.categories.find(
      (category) => category.key === STORE_PROFILE_CATEGORY_KEY,
    )?.id;
    if (categoryId === undefined) return [];
    const readable = new Set(
      me.grants
        .filter((grant) => grant.categoryIds.includes(categoryId))
        .map((grant) => grant.enterpriseKey),
    );
    return enterprises.enterprises.filter((enterprise) =>
      readable.has(enterprise.enterpriseKey),
    );
  }

  const choices = new Map<string, EnterpriseChoice>();
  let cursor: string | undefined;
  do {
    const page: Awaited<ReturnType<typeof readInspectionContextPage>> =
      await readInspectionContextPage(cursor, signal);
    for (const item of page.items) {
      if (item.kind !== "enterprise") continue;
      choices.set(item.enterpriseKey, {
        enterpriseKey: item.enterpriseKey,
        enterpriseName: item.enterpriseName,
      });
    }
    cursor = page.nextCursor ?? undefined;
  } while (cursor !== undefined);
  return [...choices.values()].sort((left, right) =>
    left.enterpriseKey.localeCompare(right.enterpriseKey),
  );
}

function readInspectionContextPage(
  cursor: string | undefined,
  signal?: AbortSignal,
) {
  return requestWebApi(
    {
      ...webApiRoutes["inspections.context"],
      query: cursor === undefined ? {} : { cursor },
      handleForbiddenLocally: true,
      ...(signal === undefined ? {} : { signal }),
    },
    inspectionsContextResponseSchema,
  );
}
