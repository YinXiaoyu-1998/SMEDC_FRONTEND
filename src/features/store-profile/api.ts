import {
  requestWebApi,
  requestWebApiResponse,
  WebApiError,
} from "@/api/client";
import {
  storeProfilesContextResponseSchema,
  storeProfilesBusinessDayPreviewResponseSchema,
  storeProfilesBusinessDaySaveResponseSchema,
  type StoreProfilesBusinessDaySaveBody,
  storeProfilesAreaSaveResponseSchema,
  storeProfilesRentVoidResponseSchema,
  type StoreProfilesAreaSaveBody,
  type StoreProfilesRentVoidBody,
  storeProfilesAttachmentsArchiveResponseSchema,
  storeProfilesAttachmentsUploadResponseSchema,
  storeProfilesQueryResponseSchema,
  storeProfilesRentSaveResponseSchema,
  storeProfilesSaveResponseSchema,
  webApiRoutes,
  type StoreProfilesAttachmentsArchiveBody,
  type StoreProfilesAttachmentsArchiveResponse,
  type StoreProfilesAttachmentsContentQuery,
  type StoreProfilesAttachmentsUploadResponse,
  type StoreProfilesQueryBody,
  type StoreProfilesQueryResponse,
  type StoreProfilesRentSaveBody,
  type StoreProfilesRentSaveResponse,
  type StoreProfilesSaveBody,
  type StoreProfilesSaveResponse,
} from "@/api/generated/contract";

// 业务层只从这里引用契约类型，避免在功能目录重复导入 generated
export type {
  StoreProfilesAttachmentsArchiveBody,
  StoreProfilesAttachmentsArchiveResponse,
  StoreProfilesAttachmentsContentQuery,
  StoreProfilesAreaSaveBody,
  StoreProfilesRentVoidBody,
  StoreProfilesAttachmentsUploadResponse,
  StoreProfilesQueryBody,
  StoreProfilesQueryResponse,
  StoreProfilesRentSaveBody,
  StoreProfilesRentSaveResponse,
  StoreProfilesSaveBody,
  StoreProfilesSaveResponse,
};

export type StoreProfileItem = StoreProfilesQueryResponse["items"][number];
export type StoreBusinessDay = NonNullable<StoreProfileItem["businessDay"]>;
export type StoreProfileFields = NonNullable<StoreProfileItem["profile"]>;
export type StoreAreaRecord = StoreProfileItem["areaHistory"][number];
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

export function previewBusinessDay(
  client: StoreProfileClient,
  body: StoreProfilesBusinessDaySaveBody,
) {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.businessDay.preview"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesBusinessDayPreviewResponseSchema,
  );
}

export function saveBusinessDay(
  client: StoreProfileClient,
  body: StoreProfilesBusinessDaySaveBody,
) {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.businessDay.save"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesBusinessDaySaveResponseSchema,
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
    readonly expectedVersion: string | null;
    readonly title?: string;
    readonly file: File;
  },
): Promise<StoreProfilesAttachmentsUploadResponse> {
  const body = new FormData();
  body.append("enterpriseKey", input.enterpriseKey);
  body.append("storeId", input.storeId);
  if (input.expectedVersion !== null)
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

/**
 * 在线查看走同源流式接口（POST + CSRF），因此不能用 iframe/anchor 直连；
 * 取回字节后以 Blob URL 在新窗口打开，按 disposition 预览或下载。
 */
export async function fetchAttachmentContent(
  client: StoreProfileClient,
  query: StoreProfilesAttachmentsContentQuery,
  accept: string,
  signal: AbortSignal,
): Promise<Blob> {
  const response = await requestWebApiResponse(
    {
      ...webApiRoutes["storeProfiles.attachments.content"],
      params: { orgId: client.orgId },
      query,
      signal,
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

export function readContext(client: StoreProfileClient, signal: AbortSignal) {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.context"],
      params: { orgId: client.orgId },
      body: {},
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
      signal,
    },
    storeProfilesContextResponseSchema,
  );
}

export function saveAreas(
  client: StoreProfileClient,
  body: StoreProfilesAreaSaveBody,
) {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.area.save"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesAreaSaveResponseSchema,
  );
}

export function voidRent(
  client: StoreProfileClient,
  body: StoreProfilesRentVoidBody,
) {
  return requestWebApi(
    {
      ...webApiRoutes["storeProfiles.rent.void"],
      params: { orgId: client.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    storeProfilesRentVoidResponseSchema,
  );
}

/** 详情续页按同一版本合并。缺页、失权或版本失效时不把部分历史交给编辑器。 */
export async function readDetail(
  client: StoreProfileClient,
  enterpriseKey: string,
  storeId: string,
  asOf: string,
  signal: AbortSignal,
) {
  const body = {
    enterpriseKey,
    storeIds: [storeId],
    view: "detail" as const,
    asOf,
    limit: 50,
  };
  let includeBusinessDay = true;
  let first: StoreProfilesQueryResponse;
  try {
    first = await queryStoreProfiles(
      client,
      { ...body, includeBusinessDay },
      signal,
    );
  } catch (error) {
    if (
      !(error instanceof WebApiError) ||
      error.status !== 400 ||
      error.code !== "WEB_API_INVALID_REQUEST"
    )
      throw error;
    includeBusinessDay = false;
    first = await queryStoreProfiles(client, body, signal);
  }
  const item = first.items[0];
  if (!item || item.storeId !== storeId || first.view !== "detail") {
    throw new WebApiError({
      status: 404,
      code: "STORE_PROFILE_NOT_FOUND",
      message: "Store unavailable.",
    });
  }
  let cursor = first.nextCursor;
  const seen = new Set<string>();
  while (cursor !== null) {
    if (seen.has(cursor))
      throw new WebApiError({
        status: 500,
        code: "INVALID_RESPONSE",
        message: "Repeated cursor.",
      });
    seen.add(cursor);
    const page = await queryStoreProfiles(
      client,
      {
        ...body,
        ...(includeBusinessDay ? { includeBusinessDay } : {}),
        cursor,
      },
      signal,
    );
    const row = page.items[0];
    if (!row || row.storeId !== storeId || row.canWrite !== item.canWrite) {
      throw new WebApiError({
        status: 403,
        code: "BROWSER_ACCESS_DENIED",
        message: "Access changed.",
      });
    }
    if (
      row.version !== item.version ||
      page.asOf !== first.asOf ||
      page.view !== "detail"
    ) {
      throw new WebApiError({
        status: 409,
        code: "STORE_PROFILE_CONFLICT",
        message: "Detail changed.",
      });
    }
    item.areaHistory.push(...row.areaHistory);
    if (includeBusinessDay && item.businessDayHistory && row.businessDayHistory)
      item.businessDayHistory.push(...row.businessDayHistory);
    item.rentHistory.push(...row.rentHistory);
    item.attachments.push(...row.attachments);
    cursor = page.nextCursor;
  }
  return { item, asOf: first.asOf, businessDate: first.businessDate };
}
