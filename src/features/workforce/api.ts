import { useQuery } from "@tanstack/react-query";

import { isUnconfirmedWrite, requestWebApi, WebApiError } from "@/api/client";
import {
  webApiRoutes,
  workforceCommandResponseSchema,
  workforceContextResponseSchema,
  workforceQueryResponseSchema,
  type WorkforceCommandBody,
  type WorkforceContextResponse,
  type WorkforceQueryBody,
  type WorkforceQueryResponse,
} from "@/api/generated/contract";
import type { Session } from "@/api/session";
import { errorKeyFor } from "@/ui/errors";

export type WorkforceClient = Pick<Session, "identity" | "csrfToken">;
export type WorkforceEnterprise =
  WorkforceContextResponse["enterprises"][number];
export type WorkforceStore = WorkforceEnterprise["stores"][number];
export type WorkforceResult<Action extends WorkforceQueryBody["action"]> =
  Extract<WorkforceQueryResponse, { action: Action }>;

export function contextQueryKey(client: WorkforceClient) {
  return [
    "workforce-context",
    client.identity.orgId,
    client.identity.userAccountId,
  ] as const;
}

export function useWorkforceContext(client: WorkforceClient) {
  return useQuery({
    queryKey: contextQueryKey(client),
    queryFn: ({ signal }) =>
      requestWebApi(
        {
          ...webApiRoutes["workforce.context"],
          params: { orgId: client.identity.orgId },
          body: {},
          csrfToken: client.csrfToken,
          handleForbiddenLocally: true,
          signal,
        },
        workforceContextResponseSchema,
      ),
    gcTime: 0,
    staleTime: 10_000,
    retry: false,
  });
}

export async function readWorkforce<Body extends WorkforceQueryBody>(
  client: WorkforceClient,
  body: Body,
  signal?: AbortSignal,
): Promise<WorkforceResult<Body["action"]>> {
  const result = await requestWebApi(
    {
      ...webApiRoutes["workforce.query"],
      params: { orgId: client.identity.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
      ...(signal === undefined ? {} : { signal }),
    },
    workforceQueryResponseSchema,
  );
  if (result.action !== body.action) {
    throw new WebApiError({
      status: 500,
      code: "INVALID_RESPONSE",
      message: "Unexpected workforce response action.",
    });
  }
  return result as WorkforceResult<Body["action"]>;
}

export function useWorkforceQuery<Body extends WorkforceQueryBody>(
  client: WorkforceClient,
  body: Body,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      "workforce",
      client.identity.orgId,
      client.identity.userAccountId,
      body,
    ],
    queryFn: ({ signal }) => readWorkforce(client, body, signal),
    enabled,
    gcTime: 0,
    retry: false,
  });
}

export function commandWorkforce(
  client: WorkforceClient,
  body: WorkforceCommandBody,
) {
  return requestWebApi(
    {
      ...webApiRoutes["workforce.command"],
      params: { orgId: client.identity.orgId },
      body,
      csrfToken: client.csrfToken,
      handleForbiddenLocally: true,
    },
    workforceCommandResponseSchema,
  );
}

export function isWorkforceConflict(error: unknown) {
  return error instanceof WebApiError && error.code === "WORKFORCE_CONFLICT";
}

export function isWorkforceUnavailable(error: unknown) {
  return (
    error instanceof WebApiError &&
    error.status === 404 &&
    error.code !== "WORKFORCE_NOT_FOUND"
  );
}

export function isUnconfirmedWorkforceCommand(error: unknown) {
  return (
    isUnconfirmedWrite(error) ||
    (error instanceof WebApiError && error.code === "INVALID_RESPONSE")
  );
}

export function isWorkforceAccessError(error: unknown) {
  return (
    error instanceof WebApiError &&
    ([401, 403].includes(error.status) ||
      error.code === "WORKFORCE_NOT_FOUND" ||
      error.code === "WORKFORCE_UNBOUND")
  );
}

export function workforceErrorKey(error: unknown) {
  if (error === "WORKFORCE_INVALID") return "workforce.error.invalid";
  if (isWorkforceUnavailable(error)) return "workforce.unavailable";
  if (isUnconfirmedWorkforceCommand(error)) return "workforce.error.unknown";
  if (error instanceof WebApiError) {
    switch (error.code) {
      case "WORKFORCE_SELF_APPROVAL":
        return "workforce.selfApproval";
      case "WORKFORCE_UNBOUND":
        return "workforce.noSelf";
      case "WORKFORCE_ROBOT_UNAVAILABLE":
        return "workforce.binding.noRobot";
      case "WORKFORCE_CONFLICT":
        return "workforce.error.conflict";
      case "WORKFORCE_INVALID":
        return "workforce.error.invalid";
    }
    if (isWorkforceAccessError(error)) return "workforce.error.forbidden";
  }
  return errorKeyFor(error);
}
