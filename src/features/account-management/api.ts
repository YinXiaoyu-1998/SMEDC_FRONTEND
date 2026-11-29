import { requestWebApi } from "@/api/client";
import {
  accountManagementCreateBodySchema,
  accountManagementCreateResponseSchema,
  accountManagementListResponseSchema,
  accountManagementResendResponseSchema,
  webApiRoutes,
  type AccountManagementCreateBody,
  type AccountManagementListResponse,
  type AccountManagementResendBody,
} from "@/api/generated/contract";

export type Account = AccountManagementListResponse["accounts"][number];
export type CreateAccount = AccountManagementCreateBody;
export const accountEmailSchema = accountManagementCreateBodySchema.shape.email;
export const accountRoleSchema = accountManagementCreateBodySchema.shape.role;

export function listOrganizationAccounts(orgId: string, signal: AbortSignal) {
  return requestWebApi(
    { ...webApiRoutes["accountManagement.list"], params: { orgId }, signal },
    accountManagementListResponseSchema,
  );
}

export function createOrganizationAccount(
  orgId: string,
  csrfToken: string,
  body: CreateAccount,
) {
  return requestWebApi(
    {
      ...webApiRoutes["accountManagement.create"],
      params: { orgId },
      body,
      csrfToken,
    },
    accountManagementCreateResponseSchema,
  );
}

export function resendOrganizationInvitation(
  orgId: string,
  csrfToken: string,
  userAccountId: string,
  body: AccountManagementResendBody,
) {
  return requestWebApi(
    {
      ...webApiRoutes["accountManagement.resend"],
      params: { orgId, userAccountId },
      body,
      csrfToken,
    },
    accountManagementResendResponseSchema,
  );
}
