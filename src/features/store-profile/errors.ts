import { WebApiError } from "@/api/client";
import { errorKeyFor } from "@/ui/errors";

/** 门店资料专用错误码 → 文案键；通用码沿用全局映射，不展示服务端原始 message。 */
const storeProfileErrorKeys: Readonly<Record<string, string>> = {
  STORE_PROFILE_DATE_CONFLICT: "storeProfile.error.dateConflict",
  STORE_PROFILE_CONFLICT: "storeProfile.error.conflict",
  STORE_PROFILE_FORBIDDEN: "storeProfile.error.forbidden",
  STORE_PROFILE_INVALID: "storeProfile.error.invalid",
  STORE_PROFILE_NOT_FOUND: "storeProfile.error.notFound",
  STORE_PROFILE_LIMIT_EXCEEDED: "storeProfile.error.limit",
  STORE_PROFILE_MEDIA_UNSUPPORTED: "storeProfile.error.media",
};

export function storeProfileErrorKey(error: unknown): string {
  if (error instanceof WebApiError) {
    const key = storeProfileErrorKeys[error.code];
    if (key !== undefined) return key;
  }
  return errorKeyFor(error);
}

export function isStoreProfileConflict(error: unknown): boolean {
  return (
    error instanceof WebApiError && error.code === "STORE_PROFILE_CONFLICT"
  );
}

/** 无读权与「查不到」都按受限表达，不伪装成空列表。 */
export function isStoreProfileAccessError(error: unknown): boolean {
  return (
    error instanceof WebApiError &&
    ([401, 403, 404].includes(error.status) ||
      error.code === "BROWSER_ACCESS_DENIED" ||
      error.code === "STORE_PROFILE_FORBIDDEN")
  );
}

export function writeErrorKey(error: unknown) {
  if (
    error instanceof WebApiError &&
    (error.status === 0 ||
      error.status >= 500 ||
      error.code === "INVALID_RESPONSE")
  )
    return "storeProfile.error.unknown";
  return storeProfileErrorKey(error);
}
