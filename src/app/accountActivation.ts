import { WebApiError } from "@/api/client";

export const ACCOUNT_NOT_ACTIVATED_CODE = "ACCOUNT_NOT_ACTIVATED";

/** 密码正确但账号尚未激活时，后端以 403 + ACCOUNT_NOT_ACTIVATED 拒绝登录。 */
export function isAccountNotActivatedError(error: unknown): boolean {
  return (
    error instanceof WebApiError &&
    error.status === 403 &&
    error.code === ACCOUNT_NOT_ACTIVATED_CODE
  );
}
