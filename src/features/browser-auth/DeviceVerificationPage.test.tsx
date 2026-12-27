import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

type FetchFunction = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("设备授权登录密码正确但账号尚未激活时展示共享激活卡片", async () => {
  const fetchMock = vi.fn<FetchFunction>(async (input, init) => {
    const path = new URL(String(input), "http://localhost").pathname;
    if (path === "/api/web/v1/device-verification/session") {
      return jsonResponse({
        instanceName: "MacBook Pro",
        instanceHostname: "macbook.local",
        csrfToken: "device-csrf",
      });
    }
    if (path === "/api/web/v1/device-verification/sign-in") {
      expect(new Headers(init?.headers).get("x-csrf-token")).toBe(
        "device-csrf",
      );
      expect(JSON.parse(String(init?.body))).toEqual({
        userCode: "ABCD-1234",
        email: "pending@example.com",
        password: "secret-123",
      });
      return jsonResponse(
        {
          error: {
            code: "ACCOUNT_NOT_ACTIVATED",
            message: "账号尚未激活",
          },
        },
        403,
      );
    }
    return jsonResponse(
      { error: { code: "INTERNAL_ERROR", message: "未预期的请求" } },
      500,
    );
  });
  vi.stubGlobal("fetch", fetchMock);

  const { router } = renderApp({
    session: null,
    initialEntries: ["/oauth/device/verify?user_code=ABCD-1234"],
  });
  expect(await screen.findByText("MacBook Pro")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("邮箱"), {
    target: { value: "pending@example.com" },
  });
  fireEvent.change(screen.getByLabelText("密码"), {
    target: { value: "secret-123" },
  });
  fireEvent.click(screen.getByRole("button", { name: "登录并授权此设备" }));

  expect(
    await screen.findByRole("heading", { name: "您的账号尚未激活" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "返回登录" })).toHaveAttribute(
    "href",
    "/login",
  );
  expect(router.state.location.pathname).toBe("/account-not-activated");
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
