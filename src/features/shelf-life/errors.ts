import { WebApiError } from "@/api/client";
import { shelfLifeMessages } from "@/features/shelf-life/messages";
import { errorKeyFor, errorKeyForCode } from "@/ui/errors";

export function shelfLifeErrorCode(error: unknown): string | null {
  if (error instanceof WebApiError) return error.code;
  if (typeof error === "string" && error !== "") return error;
  return null;
}

export function isShelfLifeConflict(error: unknown): boolean {
  return (
    error instanceof WebApiError &&
    (error.status === 409 || error.code === "SHELF_LIFE_CONFLICT")
  );
}

/** 业务文案优先；未知错误回退公共错误映射，避免直接展示服务端 message。 */
export function shelfLifeErrorKey(error: unknown): string {
  const code = shelfLifeErrorCode(error);
  if (code !== null) {
    const key = `shelfLife.errors.${code}`;
    if (Object.prototype.hasOwnProperty.call(shelfLifeMessages, key))
      return key;
    return errorKeyForCode(code);
  }
  return errorKeyFor(error);
}
