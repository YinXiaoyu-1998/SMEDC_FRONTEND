import { requestWebApi } from "@/api/client";
import {
  webApiRoutes,
  directoryListDirectoryResponseSchema,
  directoryListEmployeesResponseSchema,
  directoryGetEmployeeResponseSchema,
  directoryListIdentityIssuesResponseSchema,
  directoryResolveIdentityResponseSchema,
  directoryCreateEmployeeResponseSchema,
  directoryUpdateEmployeeResponseSchema,
  directoryManageStoreResponseSchema,
  directoryManageDepartmentResponseSchema,
  directoryCheckDepartmentNameResponseSchema,
  salesAttributionsQueryResponseSchema,
  salesAttributionsPreviewResponseSchema,
  salesAttributionsConfirmResponseSchema,
} from "@/api/generated/contract";
import type {
  DirectoryListDirectoryBody,
  DirectoryListEmployeesBody,
  DirectoryGetEmployeeBody,
  DirectoryListIdentityIssuesBody,
  DirectoryResolveIdentityBody,
  DirectoryCreateEmployeeBody,
  DirectoryUpdateEmployeeBody,
  DirectoryManageStoreBody,
  DirectoryManageDepartmentBody,
  DirectoryCheckDepartmentNameBody,
  SalesAttributionsQueryBody,
  SalesAttributionsPreviewBody,
  SalesAttributionsConfirmBody,
} from "@/api/generated/contract";

export type DirectoryApiClient = { orgId: string; csrfToken: string };

export function salesAttributionQueryKey(orgId: string, enterpriseKey: string) {
  return ["sales-attributions", orgId, enterpriseKey] as const;
}
function post<T>(
  client: DirectoryApiClient,
  route: { path: string },
  body: unknown,
  schema: import("zod").ZodType<T>,
  signal?: AbortSignal,
  handleForbiddenLocally = false,
) {
  return requestWebApi(
    {
      method: "POST",
      path: route.path,
      params: { orgId: client.orgId },
      csrfToken: client.csrfToken,
      handleForbiddenLocally,
      body,
      ...(signal ? { signal } : {}),
    },
    schema,
  );
}
export const directoryApi = {
  checkDepartmentName: (
    c: DirectoryApiClient,
    b: DirectoryCheckDepartmentNameBody,
    signal: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["directory.checkDepartmentName"],
      b,
      directoryCheckDepartmentNameResponseSchema,
      signal,
    ),
  directory: (
    c: DirectoryApiClient,
    b: DirectoryListDirectoryBody,
    signal?: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["directory.listDirectory"],
      b,
      directoryListDirectoryResponseSchema,
      signal,
      b.management !== true,
    ),
  identityIssues: (
    c: DirectoryApiClient,
    b: DirectoryListIdentityIssuesBody,
    signal?: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["directory.listIdentityIssues"],
      b,
      directoryListIdentityIssuesResponseSchema,
      signal,
      true,
    ),
  resolveIdentity: (c: DirectoryApiClient, b: DirectoryResolveIdentityBody) =>
    post(
      c,
      webApiRoutes["directory.resolveIdentity"],
      b,
      directoryResolveIdentityResponseSchema,
      undefined,
      true,
    ),
  employee: (
    c: DirectoryApiClient,
    b: DirectoryGetEmployeeBody,
    signal: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["directory.getEmployee"],
      b,
      directoryGetEmployeeResponseSchema,
      signal,
      true,
    ),
  employees: (
    c: DirectoryApiClient,
    b: DirectoryListEmployeesBody,
    signal?: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["directory.listEmployees"],
      b,
      directoryListEmployeesResponseSchema,
      signal,
    ),
  create: (c: DirectoryApiClient, b: DirectoryCreateEmployeeBody) =>
    post(
      c,
      webApiRoutes["directory.createEmployee"],
      b,
      directoryCreateEmployeeResponseSchema,
    ),
  update: (c: DirectoryApiClient, b: DirectoryUpdateEmployeeBody) =>
    post(
      c,
      webApiRoutes["directory.updateEmployee"],
      b,
      directoryUpdateEmployeeResponseSchema,
    ),
  store: (c: DirectoryApiClient, b: DirectoryManageStoreBody) =>
    post(
      c,
      webApiRoutes["directory.manageStore"],
      b,
      directoryManageStoreResponseSchema,
    ),
  department: (c: DirectoryApiClient, b: DirectoryManageDepartmentBody) =>
    post(
      c,
      webApiRoutes["directory.manageDepartment"],
      b,
      directoryManageDepartmentResponseSchema,
    ),
  salesAttributionQuery: (
    c: DirectoryApiClient,
    b: SalesAttributionsQueryBody,
    signal?: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["salesAttributions.query"],
      b,
      salesAttributionsQueryResponseSchema,
      signal,
      true,
    ),
  salesAttributionPreview: (
    c: DirectoryApiClient,
    b: SalesAttributionsPreviewBody,
    signal?: AbortSignal,
  ) =>
    post(
      c,
      webApiRoutes["salesAttributions.preview"],
      b,
      salesAttributionsPreviewResponseSchema,
      signal,
      true,
    ),
  salesAttributionConfirm: (
    c: DirectoryApiClient,
    b: SalesAttributionsConfirmBody,
  ) =>
    post(
      c,
      webApiRoutes["salesAttributions.confirm"],
      b,
      salesAttributionsConfirmResponseSchema,
      undefined,
      true,
    ),
};
