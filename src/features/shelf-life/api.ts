import { requestWebApi } from "@/api/client";
import {
  shelfLifeListResponseSchema,
  shelfLifeSaveResponseSchema,
  webApiRoutes,
  type ShelfLifeListResponse,
  type ShelfLifeSaveResponse,
} from "@/api/generated/contract";
import type { ShelfLifeChange } from "@/features/shelf-life/draft";

const listRoute = webApiRoutes["shelfLife.list"];
const saveRoute = webApiRoutes["shelfLife.save"];

export interface ShelfLifeListQuery {
  readonly q: string;
  readonly cursor: string | null;
}

/** 搜索与游标都由调用方维护；空搜索不发 q，首页不发 cursor。 */
export function readShelfLife(
  query: ShelfLifeListQuery,
  signal?: AbortSignal,
): Promise<ShelfLifeListResponse> {
  return requestWebApi(
    {
      method: listRoute.method,
      path: listRoute.path,
      query: {
        ...(query.q === "" ? {} : { q: query.q }),
        ...(query.cursor === null ? {} : { cursor: query.cursor }),
      },
      ...(signal === undefined ? {} : { signal }),
    },
    shelfLifeListResponseSchema,
  );
}

/** 写入必须带 CSRF；403 交给页面保留草稿，不触发整页无权限替换。 */
export function saveShelfLife(
  changes: readonly ShelfLifeChange[],
  csrfToken: string,
  signal?: AbortSignal,
): Promise<ShelfLifeSaveResponse> {
  return requestWebApi(
    {
      method: saveRoute.method,
      path: saveRoute.path,
      body: { changes },
      csrfToken,
      handleForbiddenLocally: true,
      ...(signal === undefined ? {} : { signal }),
    },
    shelfLifeSaveResponseSchema,
  );
}
