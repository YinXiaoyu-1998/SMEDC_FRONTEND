import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  employeeSession,
  inspectingEmployeeSession,
  operationsLeadSession,
  storeProfileReaderSession,
  templateMaintainerSession,
} from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

type FetchFunction = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

// 导航用例只关心入口与高亮：业务接口一律返回空结果，避免真实网络请求。
function stubEmptyApis() {
  const fetchMock = vi.fn<FetchFunction>(async (input) => {
    const url = new URL(String(input), "http://localhost");
    if (url.pathname.endsWith("/store-profiles/context")) {
      return jsonResponse({ enterprises: [], businessDate: "2026-12-26" });
    }
    if (url.pathname.endsWith("/inspections/context")) {
      return jsonResponse({ items: [], nextCursor: null });
    }
    if (url.pathname.endsWith("/permissions/enterprises")) {
      return jsonResponse({ authorizationVersion: "1", enterprises: [] });
    }
    if (url.pathname.endsWith("/permissions/me")) {
      return jsonResponse(
        { error: { code: "BROWSER_ACCESS_DENIED", message: "denied" } },
        403,
      );
    }
    return jsonResponse(
      { error: { code: "INTERNAL_ERROR", message: "unexpected" } },
      500,
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  localStorage.clear();
  stubEmptyApis();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("门店资料导航五态", () => {
  it("只有巡检权限时保留原入口，不显示门店资料", () => {
    renderApp({
      session: inspectingEmployeeSession,
      initialEntries: ["/inspections"],
    });

    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "href",
      "/inspections",
    );
    const sidebar = within(
      screen.getByRole("navigation", { name: "企业经营子导航" }),
    );
    expect(sidebar.getByRole("link", { name: "门店巡检" })).toBeInTheDocument();
    expect(sidebar.queryByRole("link", { name: "门店资料" })).toBeNull();
  });

  it("只有模板管理权时一级入口仍进模板页，不显示门店资料", () => {
    renderApp({
      session: templateMaintainerSession,
      initialEntries: ["/inspections/templates"],
    });

    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "href",
      "/inspections/templates",
    );
    const sidebar = within(
      screen.getByRole("navigation", { name: "企业经营子导航" }),
    );
    expect(sidebar.getByRole("link", { name: "门店巡检" })).toHaveAttribute(
      "href",
      "/inspections/templates",
    );
    expect(sidebar.queryByRole("link", { name: "门店资料" })).toBeNull();
  });

  it("只有门店资料权限时一级入口进资料页，侧栏只有门店资料", async () => {
    const { router } = renderApp({
      session: storeProfileReaderSession,
      initialEntries: ["/ledger"],
    });

    const primary = within(screen.getByRole("navigation", { name: "主导航" }));
    const entry = primary.getByRole("link", { name: "企业经营" });
    expect(entry).toHaveAttribute("href", "/store-profiles");
    fireEvent.click(entry);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/store-profiles");
    });
    expect(entry).toHaveAttribute("aria-current", "page");
    const sidebar = within(
      screen.getByRole("navigation", { name: "企业经营子导航" }),
    );
    expect(sidebar.getByRole("link", { name: "门店资料" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(sidebar.queryByRole("link", { name: "门店巡检" })).toBeNull();
    expect(
      await screen.findByRole("heading", { name: "门店资料" }),
    ).toBeInTheDocument();
  });

  it("两种权限都有时侧栏并列，资料页仍高亮企业经营", async () => {
    const { router } = renderApp({
      session: operationsLeadSession,
      initialEntries: ["/inspections"],
    });

    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "href",
      "/inspections",
    );
    const sidebar = () =>
      within(screen.getByRole("navigation", { name: "企业经营子导航" }));
    expect(sidebar().getByRole("link", { name: "门店巡检" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(sidebar().getByRole("link", { name: "门店资料" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/store-profiles");
    });
    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(sidebar().getByRole("link", { name: "门店资料" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      sidebar().getByRole("link", { name: "门店巡检" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("两种权限都没有时隐藏一级入口，直接访问显示受限提示", async () => {
    const { router } = renderApp({
      session: employeeSession,
      initialEntries: ["/store-profiles"],
    });

    expect(
      screen.queryByRole("link", { name: "企业经营" }),
    ).not.toBeInTheDocument();
    expect(
      await screen.findByText(/当前账号没有可查看的门店资料/),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/store-profiles");
  });

  it("只有门店资料权限的员工从根路径进入资料页", async () => {
    const { router } = renderApp({
      session: storeProfileReaderSession,
      initialEntries: ["/"],
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/store-profiles");
    });
  });

  it("门店资料入口与页面标题使用中英双语", async () => {
    renderApp({
      session: operationsLeadSession,
      initialEntries: ["/store-profiles"],
    });

    expect(
      await screen.findByRole("heading", { name: "门店资料" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "English" }));

    expect(
      screen.getByRole("heading", { name: "Store profiles" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Operations" })).toHaveAttribute(
      "href",
      "/inspections",
    );
    expect(
      screen.getByRole("link", { name: "Store profiles" }),
    ).toHaveAttribute("href", "/store-profiles");
    expect(
      screen.getByRole("link", { name: "Store inspections" }),
    ).toHaveAttribute("href", "/inspections");
  });
});

describe("门店资料深链登录", () => {
  it("未登录访问资料页时保留深链到登录页", async () => {
    const { router } = renderApp({
      session: null,
      initialEntries: ["/store-profiles"],
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/login");
    });
    expect(new URLSearchParams(router.state.location.search).get("next")).toBe(
      "/store-profiles",
    );
  });

  it("登录后回到门店资料深链", async () => {
    let signedIn = false;
    const fetchMock = vi.fn<FetchFunction>(async (input, init) => {
      const url = new URL(String(input), "http://localhost");
      if (url.pathname === "/api/web/v1/session") {
        if ((init?.method ?? "GET") === "POST") {
          signedIn = true;
          return jsonResponse(storeProfileReaderSession);
        }
        return signedIn
          ? jsonResponse(storeProfileReaderSession)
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
      if (url.pathname.endsWith("/inspections/context")) {
        return jsonResponse({ items: [], nextCursor: null });
      }
      return jsonResponse({ items: [], nextCursor: null });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { router } = renderApp({
      session: null,
      initialEntries: ["/login?next=%2Fstore-profiles"],
    });
    fireEvent.change(screen.getByLabelText("邮箱"), {
      target: { value: "lisi@example.com" },
    });
    fireEvent.change(screen.getByLabelText("密码"), {
      target: { value: "secret-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/store-profiles");
    });
    expect(
      await screen.findByRole("heading", { name: "门店资料" }),
    ).toBeInTheDocument();
  });
});
