import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { capability, listResponse } from "@/features/workflows/testFixtures";
import { adminSession, employeeSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const base = "/admin/org-1/integrations";
const first = { enterpriseKey: "first", enterpriseName: "云杉餐饮" };
const second = { enterpriseKey: "second", enterpriseName: "海棠食堂" };

function mockDirectory(enterprises = [first], enabled = true) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/workforce/"))
        return jsonResponse(
          { error: { code: "NOT_FOUND", message: "Unavailable" } },
          404,
        );
      if (url.endsWith("/permissions/enterprises")) {
        calls.push("enterprises");
        return jsonResponse({ authorizationVersion: "1", enterprises });
      }
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        enterpriseKey: string;
        operation?: { kind: string };
      };
      if (url.endsWith("/workflows/list_enterprise_workflows")) {
        calls.push("capability:" + body.enterpriseKey);
        return jsonResponse({
          ...listResponse([], true),
          capability: capability("weekly-business-report", {
            serverWecom: enabled,
          }),
        });
      }
      if (url.endsWith("/workflows/wecom_robots")) {
        calls.push(body.operation?.kind + ":" + body.enterpriseKey);
        const robots =
          body.enterpriseKey === "second"
            ? []
            : [
                {
                  id: "robot",
                  version: 1,
                  state: "online",
                  displayName: "企业机器人",
                  targets: [
                    {
                      id: "chat",
                      chatType: "single",
                      displayName: "营运负责人",
                      state: "bound",
                      textVerified: true,
                      fileVerified: true,
                      storeNames: ["历史字段不展示"],
                    },
                  ],
                },
              ];
        return jsonResponse({ robots });
      }
      calls.push(url);
      throw new Error("Unexpected request");
    }),
  );
  return calls;
}
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("opens the only enterprise with no stores or workflows, without reading store data", async () => {
  const calls = mockDirectory();
  const { router } = renderApp({
    session: adminSession,
    initialEntries: [base],
  });
  expect(
    await screen.findByRole("article", { name: "企业机器人" }),
  ).toBeVisible();
  expect(router.state.location.pathname).toBe(base + "/first");
  expect(screen.getByRole("link", { name: "第三方接入" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "自动任务" })).not.toHaveAttribute(
    "aria-current",
  );
  expect(screen.queryByText("历史字段不展示")).toBeNull();
  expect(screen.queryByText("门店范围")).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "生成绑定码 企业机器人" }),
  );
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.queryByRole("checkbox")).toBeNull();
  fireEvent.change(dialog.getByLabelText("会话备注"), {
    target: { value: "店长会议" },
  });
  expect(dialog.getByRole("button", { name: "生成绑定码" })).toBeEnabled();
  expect(calls).toEqual(["enterprises", "capability:first", "list:first"]);
});

it("switches business enterprises in place and shows each independent connection list", async () => {
  const calls = mockDirectory([first, second]);
  const { router } = renderApp({
    session: adminSession,
    initialEntries: [base],
  });
  const select = await screen.findByRole("combobox", { name: "业务企业" });
  expect(calls).toEqual(["enterprises"]);
  fireEvent.change(select, { target: { value: "first" } });
  expect(
    await screen.findByRole("article", { name: "企业机器人" }),
  ).toBeVisible();
  fireEvent.change(select, { target: { value: "second" } });
  expect(await screen.findByText("尚未连接企业微信机器人。")).toBeVisible();
  expect(screen.queryByRole("article", { name: "企业机器人" })).toBeNull();
  expect(screen.getByRole("button", { name: "连接机器人" })).toBeEnabled();
  expect(router.state.location.pathname).toBe(base + "/second");
  expect(calls).toEqual([
    "enterprises",
    "capability:first",
    "list:first",
    "capability:second",
    "list:second",
  ]);
});

it("keeps the direct English page read-only when the server capability is absent", async () => {
  localStorage.setItem("smedc-locale", "en");
  const calls = mockDirectory([first], false);
  renderApp({ session: adminSession, initialEntries: [base + "/first"] });
  expect(
    await screen.findByText(/WeCom bot connections are not available/),
  ).toBeVisible();
  expect(
    screen.getByRole("heading", { name: "Third-party integrations" }),
  ).toBeVisible();
  expect(screen.queryByRole("button", { name: "Connect bot" })).toBeNull();
  expect(calls).toEqual(["enterprises", "capability:first"]);
});

it("never selects another enterprise for a stale deep link", async () => {
  const calls = mockDirectory();
  renderApp({ session: adminSession, initialEntries: [base + "/unknown"] });
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "当前账号无法管理这家业务企业",
  );
  expect(calls).toEqual(["enterprises"]);
});

it.each([
  employeeSession,
  { ...adminSession, canManageSettings: false },
  { ...adminSession, identity: { ...adminSession.identity, orgId: "other" } },
])("requires an administrator of this organization", async (session) => {
  const calls = mockDirectory();
  renderApp({ session, initialEntries: [base + "/first"] });
  expect(await screen.findByText("403")).toBeVisible();
  expect(calls).toEqual([]);
});
