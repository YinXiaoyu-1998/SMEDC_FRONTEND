import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  adminSession,
  employeeSession,
  inspectingEmployeeSession,
  inspectionLeadSession,
  inspectionViewerSession,
  templateMaintainerSession,
} from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

type FetchFunction = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

function fillCredentials(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("邮箱"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("密码"), {
    target: { value: password },
  });
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("巡检导航与路由", () => {
  it("有看卷权限的员工看到企业经营入口", () => {
    renderApp({
      session: inspectionViewerSession,
      initialEntries: ["/ledger"],
    });

    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "href",
      "/inspections",
    );
    expect(
      screen.queryByRole("link", { name: "巡检模板" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "管理设置" }),
    ).not.toBeInTheDocument();
  });

  it("可填写的员工同样只看到企业经营入口", () => {
    renderApp({
      session: inspectingEmployeeSession,
      initialEntries: ["/ledger"],
    });

    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "href",
      "/inspections",
    );
    expect(
      screen.queryByRole("link", { name: "巡检模板" }),
    ).not.toBeInTheDocument();
  });

  it("有巡检能力的员工访问根路径时进入巡检", async () => {
    const { router } = renderApp({
      session: inspectionViewerSession,
      initialEntries: ["/"],
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/inspections");
    });
    expect(
      screen.getByRole("heading", { name: "门店巡检" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByRole("navigation", { name: "企业经营子导航" }),
    ).toBeInTheDocument();
  });

  it("仅模板维护账号从统一巡检入口进入模板页", async () => {
    const { router } = renderApp({
      session: templateMaintainerSession,
      initialEntries: ["/ledger"],
    });

    const primary = within(screen.getByRole("navigation", { name: "主导航" }));
    const entry = primary.getByRole("link", { name: "企业经营" });
    expect(entry).toHaveAttribute("href", "/inspections/templates");
    expect(primary.queryByRole("link", { name: "巡检模板" })).toBeNull();
    expect(primary.queryByRole("link", { name: "管理设置" })).toBeNull();
    fireEvent.click(entry);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/inspections/templates");
    });
    expect(entry).toHaveAttribute("aria-current", "page");
    const sidebar = within(
      screen.getByRole("navigation", { name: "企业经营子导航" }),
    );
    expect(sidebar.getByRole("link", { name: "门店巡检" })).toHaveAttribute(
      "href",
      "/inspections/templates",
    );
    expect(sidebar.getByRole("link", { name: "门店巡检" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const sections = within(
      screen.getByRole("navigation", { name: "巡检子导航" }),
    );
    expect(sections.getByRole("link", { name: "巡检模板" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(sections.queryByRole("link", { name: "巡检副本" })).toBeNull();
  });

  it("同时有两项权限时，巡检子页签切换并高亮当前页", async () => {
    const { router } = renderApp({
      session: inspectionLeadSession,
      initialEntries: ["/inspections"],
    });
    const primary = within(screen.getByRole("navigation", { name: "主导航" }));
    expect(primary.queryByRole("link", { name: "巡检模板" })).toBeNull();
    const sections = () =>
      within(screen.getByRole("navigation", { name: "巡检子导航" }));
    expect(sections().getByRole("link", { name: "巡检副本" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(sections().getByRole("link", { name: "巡检模板" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/inspections/templates");
    });
    expect(primary.getByRole("link", { name: "企业经营" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      within(
        screen.getByRole("navigation", { name: "企业经营子导航" }),
      ).getByRole("link", { name: "门店巡检" }),
    ).toHaveAttribute("aria-current", "page");
    expect(sections().getByRole("link", { name: "巡检模板" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      sections().getByRole("link", { name: "巡检副本" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("仅模板维护账号访问根路径时进入巡检模板", async () => {
    const { router } = renderApp({
      session: templateMaintainerSession,
      initialEntries: ["/"],
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/inspections/templates");
    });
    expect(
      screen.getByRole("heading", { name: "巡检模板" }),
    ).toBeInTheDocument();
  });

  it("旧账号没有巡检字段时保持原有导航与首页", async () => {
    const employeeView = renderApp({
      session: employeeSession,
      initialEntries: ["/"],
    });

    await waitFor(() => {
      expect(employeeView.router.state.location.pathname).toBe("/ledger");
    });
    expect(
      screen.queryByRole("link", { name: "企业经营" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "巡检模板" }),
    ).not.toBeInTheDocument();
    employeeView.unmount();

    const adminView = renderApp({
      session: adminSession,
      initialEntries: ["/"],
    });

    await waitFor(() => {
      expect(adminView.router.state.location.pathname).toBe(
        "/admin/org-1/permissions",
      );
    });
    expect(
      screen.queryByRole("link", { name: "企业经营" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "巡检模板" }),
    ).not.toBeInTheDocument();
  });

  it("企业经营入口使用中英双语标签", () => {
    renderApp({
      session: inspectionLeadSession,
      initialEntries: ["/inspections"],
    });

    expect(
      screen.getByRole("heading", { name: "门店巡检" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "English" }));

    expect(
      screen.getByRole("heading", { name: "Store inspections" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Operations" })).toHaveAttribute(
      "href",
      "/inspections",
    );
    expect(
      screen.getByRole("link", { name: "Store inspections" }),
    ).toHaveAttribute("href", "/inspections");
    expect(
      screen.getByRole("link", { name: "Inspection templates" }),
    ).toHaveAttribute("href", "/inspections/templates");
  });
});

describe("巡检深链登录", () => {
  it.each([
    {
      session: adminSession,
      path: "/inspections?date=2026-12-27",
      reason: "无权查看巡检卷",
      alternate: null,
    },
    {
      session: {
        ...employeeSession,
        canFillInspections: true,
        canReadInspections: false,
      },
      path: "/inspections",
      reason: "无权查看巡检卷",
      alternate: null,
    },
    {
      session: templateMaintainerSession,
      path: "/inspections",
      reason: "无权查看巡检卷",
      alternate: "巡检模板",
    },
    {
      session: inspectionViewerSession,
      path: "/inspections/templates",
      reason: "没有模板维护权限",
      alternate: "巡检副本",
    },
    {
      session: employeeSession,
      path: "/inspections/templates",
      reason: "没有模板维护权限",
      alternate: null,
    },
  ])(
    "直接访问 $path 缺少对应权限时给出说明和去向，不发起业务请求（$alternate）",
    ({ session, path, reason, alternate }) => {
      const request = vi.fn();
      vi.stubGlobal("fetch", request);
      renderApp({ session, initialEntries: [path] });
      const notice = within(screen.getByRole("region", { name: "无访问权限" }));
      expect(notice.getByText(new RegExp(reason))).toBeVisible();
      expect(notice.getByRole("link", { name: "返回首页" })).toHaveAttribute(
        "href",
        "/",
      );
      const tabs = screen.queryByRole("navigation", { name: "巡检子导航" });
      if (alternate)
        expect(
          within(tabs!).getByRole("link", { name: alternate }),
        ).toBeVisible();
      else expect(tabs).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "English" }));
      expect(
        screen.getByRole("region", { name: "No access" }),
      ).toHaveTextContent(/This account can’t/);
      expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute(
        "href",
        "/",
      );
      expect(
        request.mock.calls.filter(
          ([input]) => !String(input).endsWith("/workforce/context"),
        ),
      ).toEqual([]);
    },
  );

  it("未登录访问巡检深链时保留查询参数到登录页", async () => {
    const { router } = renderApp({
      session: null,
      initialEntries: ["/inspections?date=2026-11-23"],
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/login");
    });

    expect(new URLSearchParams(router.state.location.search).get("next")).toBe(
      "/inspections?date=2026-11-23",
    );
  });

  it("未登录访问巡检模板深链时保留到登录页", async () => {
    const { router } = renderApp({
      session: null,
      initialEntries: ["/inspections/templates"],
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/login");
    });
    expect(new URLSearchParams(router.state.location.search).get("next")).toBe(
      "/inspections/templates",
    );
  });

  it("登录后回到巡检模板深链", async () => {
    let signedIn = false;
    const fetchMock = vi.fn<FetchFunction>(async (_input, init) => {
      if ((init?.method ?? "GET") === "POST") {
        signedIn = true;
        return jsonResponse(templateMaintainerSession);
      }
      return signedIn
        ? jsonResponse(templateMaintainerSession)
        : jsonResponse(
            {
              error: {
                code: "BROWSER_SIGN_IN_REQUIRED",
                message: "请先登录",
              },
            },
            401,
          );
    });
    vi.stubGlobal("fetch", fetchMock);

    const { router } = renderApp({
      session: null,
      initialEntries: ["/login?next=%2Finspections%2Ftemplates"],
    });
    fillCredentials("zhangsan@example.com", "secret-123");

    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/inspections/templates");
    });
    expect(
      await screen.findByRole("heading", { name: "巡检模板" }),
    ).toBeInTheDocument();
  });

  it("登录后回到巡检深链而不是默认首页", async () => {
    let signedIn = false;
    const fetchMock = vi.fn<FetchFunction>(async (_input, init) => {
      if ((init?.method ?? "GET") === "POST") {
        signedIn = true;
        return jsonResponse(inspectingEmployeeSession);
      }
      return signedIn
        ? jsonResponse(inspectingEmployeeSession)
        : jsonResponse(
            {
              error: {
                code: "BROWSER_SIGN_IN_REQUIRED",
                message: "请先登录",
              },
            },
            401,
          );
    });
    vi.stubGlobal("fetch", fetchMock);

    const { router } = renderApp({
      session: null,
      initialEntries: ["/login?next=%2Finspections%3Fdate%3D2026-11-23"],
    });
    fillCredentials("zhangsan@example.com", "secret-123");

    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/inspections");
    });
    expect(router.state.location.search).toBe("?date=2026-11-23");
  });
});
