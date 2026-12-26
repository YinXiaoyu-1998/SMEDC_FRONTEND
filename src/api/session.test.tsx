import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  login,
  read,
  sessionQueryKey,
  useLogin,
  useLogout,
  useSession,
} from "@/api/session";

type FetchFunction = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

const identity = {
  userAccountId: "employee-1",
  displayName: "张三",
  email: "zhangsan@example.com",
  orgId: "org-1",
  organizationName: "示例企业",
  role: "admin",
  clearance: 2,
};

const sessionPayload = {
  identity,
  csrfToken: "csrf-token-1",
  canManageSettings: true,
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe("会话模块", () => {
  const fetchMock = vi.fn<FetchFunction>();
  let signedIn = false;

  beforeEach(() => {
    signedIn = false;
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (input, init) => {
      const url = new URL(String(input), "http://localhost");
      const method = init?.method ?? "GET";

      if (url.pathname === "/api/web/v1/session" && method === "POST") {
        signedIn = true;
        return jsonResponse(sessionPayload);
      }
      if (url.pathname === "/api/web/v1/session" && method === "GET") {
        return signedIn
          ? jsonResponse(sessionPayload)
          : jsonResponse(
              {
                error: {
                  code: "BROWSER_SIGN_IN_REQUIRED",
                  message: "请先登录",
                },
              },
              401,
            );
      }
      if (url.pathname === "/api/web/v1/session" && method === "DELETE") {
        signedIn = false;
        return jsonResponse({ signedOut: true });
      }
      return jsonResponse(
        { error: { code: "INTERNAL_ERROR", message: "未预期的请求" } },
        500,
      );
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("旧服务拒绝共享技能参数时仍可登录和读取会话", async () => {
    fetchMock.mockImplementation(async (input) =>
      new URL(String(input), "http://localhost").searchParams.has(
        "includeOrgSkills",
      )
        ? jsonResponse(
            {
              error: {
                code: "WEB_API_INVALID_REQUEST",
                message: "请求参数无效：query",
              },
            },
            400,
          )
        : jsonResponse(sessionPayload),
    );
    expect(await login(identity.email, "secret")).toEqual(sessionPayload);
    expect(await read()).toEqual(sessionPayload);
    expect(
      fetchMock.mock.calls.map(([url, init]) => [
        init?.method,
        String(url).split("?")[1],
      ]),
    ).toEqual([
      [
        "POST",
        "includeInspection=true&includeOrgSkills=true&includeStoreProfiles=true",
      ],
      ["POST", "includeInspection=true&includeOrgSkills=true"],
      ["POST", "includeInspection=true"],
      [
        "GET",
        "includeInspection=true&includeOrgSkills=true&includeStoreProfiles=true",
      ],
      ["GET", "includeInspection=true&includeOrgSkills=true"],
      ["GET", "includeInspection=true"],
    ]);

    fetchMock.mockClear().mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: "BROWSER_INVALID_CREDENTIALS",
            message: "邮箱或密码错误。",
          },
        },
        401,
      ),
    );
    await expect(login(identity.email, "wrong")).rejects.toMatchObject({
      status: 401,
    });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("旧服务只拒绝门店资料参数时保留巡检与共享技能能力", async () => {
    fetchMock.mockImplementation(async (input) =>
      new URL(String(input), "http://localhost").searchParams.has(
        "includeStoreProfiles",
      )
        ? jsonResponse(
            {
              error: {
                code: "WEB_API_INVALID_REQUEST",
                message: "请求参数无效：query",
              },
            },
            400,
          )
        : jsonResponse(sessionPayload),
    );

    expect(await read()).toEqual(sessionPayload);
    expect(
      fetchMock.mock.calls.map(([url, init]) => [
        init?.method,
        String(url).split("?")[1],
      ]),
    ).toEqual([
      [
        "GET",
        "includeInspection=true&includeOrgSkills=true&includeStoreProfiles=true",
      ],
      ["GET", "includeInspection=true&includeOrgSkills=true"],
    ]);
  });

  it("当前服务一次接受全部能力参数，缺字段按无权限处理", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({
        ...sessionPayload,
        canReadInspections: true,
        canReadStoreProfiles: true,
        canWriteStoreProfiles: false,
      }),
    );

    const session = await read();
    expect(session?.canReadStoreProfiles).toBe(true);
    expect(session?.canWriteStoreProfiles).toBe(false);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      "includeStoreProfiles=true",
    );

    fetchMock.mockClear().mockResolvedValue(jsonResponse(sessionPayload));
    const legacy = await read();
    expect(legacy?.canReadStoreProfiles).toBeUndefined();
    expect(legacy?.canWriteStoreProfiles).toBeUndefined();
  });

  it("登录后 useSession 拿到身份，登出后清除", async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    const { result } = renderHook(
      () => ({ session: useSession(), login: useLogin(), logout: useLogout() }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.session.isSuccess).toBe(true));
    expect(result.current.session.data).toBeNull();

    await act(async () => {
      await result.current.login.mutateAsync({
        email: "zhangsan@example.com",
        password: "secret",
      });
    });

    await waitFor(() =>
      expect(result.current.session.data?.identity.email).toBe(
        "zhangsan@example.com",
      ),
    );
    expect(queryClient.getQueryData(sessionQueryKey)).toMatchObject({
      identity,
    });

    const csrfToken = result.current.session.data?.csrfToken ?? "";
    expect(csrfToken).toBe("csrf-token-1");

    // 客户端显式请求新能力，旧后端缺少可选字段时仍按旧形状工作
    const sessionReadsAndLogins = fetchMock.mock.calls.filter(
      ([input, init]) => {
        const url = new URL(String(input), "http://localhost");
        const method = init?.method ?? "GET";
        return (
          url.pathname === "/api/web/v1/session" &&
          (method === "GET" || method === "POST")
        );
      },
    );
    expect(sessionReadsAndLogins.length).toBeGreaterThan(0);
    for (const [input] of sessionReadsAndLogins) {
      const { searchParams } = new URL(String(input), "http://localhost");
      expect(searchParams.get("includeInspection")).toBe("true");
      expect(searchParams.get("includeOrgSkills")).toBe("true");
    }
    expect(result.current.session.data?.canReadInspections).toBeUndefined();
    expect(result.current.session.data?.canUseOrgSkills).toBeUndefined();

    await act(async () => {
      await result.current.logout.mutateAsync(csrfToken);
    });

    await waitFor(() => expect(result.current.session.data).toBeNull());
    expect(queryClient.getQueryData(sessionQueryKey)).toBeNull();
  });
});
