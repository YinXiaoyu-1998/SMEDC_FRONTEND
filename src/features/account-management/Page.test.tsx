import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import type { Account } from "./api";

const endpoint = "/api/web/v1/orgs/org-1/accounts";
const historicalAccounts: readonly Account[] = [
  {
    userAccountId: "legacy",
    displayName: "运维开通",
    email: "legacy@example.com",
    role: "employee",
    clearance: 3,
    disabled: false,
    setupStatus: "missing",
    deliveryStatus: null,
    canResend: false,
  },
  {
    userAccountId: "disabled",
    displayName: "已离职同事",
    email: "former@example.com",
    role: "admin",
    clearance: 2,
    disabled: true,
    setupStatus: "disabled",
    deliveryStatus: null,
    canResend: false,
  },
];

afterEach(() => vi.unstubAllGlobals());

it("从管理导航查看组织账号，包括缺少登录身份及停用的历史账号", async () => {
  vi.stubGlobal("fetch", (input: RequestInfo | URL) =>
    Promise.resolve(
      String(input) === endpoint
        ? jsonResponse({
            authorizationVersion: "1",
            invitationsEnabled: true,
            accounts: historicalAccounts,
          })
        : jsonResponse({}, 404),
    ),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/workflows/enterprise-1"],
  });

  const navigation = screen.getByRole("navigation", { name: "管理设置" });
  const links = within(navigation).getAllByRole("link");
  const accountLink = within(navigation).getByRole("link", {
    name: "账号管理",
  });
  expect(links[links.indexOf(accountLink) - 1]).toHaveTextContent("自动任务");
  fireEvent.click(accountLink);

  expect(
    await screen.findByRole("heading", { name: "账号管理" }),
  ).toBeInTheDocument();
  const legacy = await screen.findByRole("row", { name: /运维开通/ });
  expect(legacy).toHaveTextContent("缺少登录身份");
  expect(legacy).toHaveTextContent("—");
  expect(screen.getByRole("row", { name: /已离职同事/ })).toHaveTextContent(
    "已停用",
  );
  expect(
    screen.queryByRole("button", { name: "刷新名单" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "重试加载" }),
  ).not.toBeInTheDocument();
});

it("明确选择角色与密级后开通账号，并在邮件发送失败时仍显示新账号", async () => {
  const email = "new+manager@example.com";
  let accounts = [...historicalAccounts];
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input) !== endpoint) return jsonResponse({}, 404);
      if (init?.method === "POST") {
        expect(JSON.parse(String(init.body))).toEqual({
          email,
          role: "admin",
          clearance: 0,
          expectedVersion: "1",
        });
        accounts = [
          ...accounts,
          {
            userAccountId: "invited",
            displayName: email,
            email,
            role: "admin",
            clearance: 0,
            disabled: false,
            setupStatus: "pending",
            deliveryStatus: "failed",
            canResend: true,
          },
        ];
        return jsonResponse({
          userAccountId: "invited",
          deliveryStatus: "failed",
        });
      }
      return jsonResponse({
        authorizationVersion: "1",
        invitationsEnabled: true,
        accounts,
      });
    },
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/accounts"],
  });

  expect(
    screen.queryByRole("textbox", { name: "邮箱" }),
  ).not.toBeInTheDocument();
  fireEvent.click(await screen.findByRole("button", { name: "开通账号" }));
  const drawer = within(
    await screen.findByRole("dialog", { name: "开通新账号" }),
  );
  const submit = drawer.getByRole("button", { name: "开通账号" });
  const emailField = drawer.getByRole("textbox", { name: "邮箱" });
  const roleField = drawer.getByRole("combobox", { name: "功能角色" });
  const clearanceField = drawer.getByRole("combobox", { name: "账号密级" });
  expect(emailField).toBeRequired();
  expect(roleField).toBeRequired();
  expect(clearanceField).toBeRequired();

  fireEvent.change(emailField, { target: { value: email } });
  expect(submit).toBeDisabled();
  fireEvent.change(roleField, { target: { value: "admin" } });
  expect(
    drawer.getByText("管理员也可以为本组织开通账号。"),
  ).toBeInTheDocument();
  expect(submit).toBeDisabled();
  fireEvent.change(clearanceField, { target: { value: "0" } });
  fireEvent.click(submit);

  expect(
    await screen.findByText("账号已创建，邮件发送失败。"),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("dialog", { name: "开通新账号" }),
  ).not.toBeInTheDocument();
  const row = screen.getByRole("row", { name: /new\+manager@example\.com/ });
  expect(row).toHaveTextContent("待设密");
  expect(row).toHaveTextContent("发送失败");
});

it("重发等待设密的账号邮件后刷新状态，历史账号仍没有重发入口", async () => {
  let deliveryStatus = "failed";
  const invited = {
    userAccountId: "invited",
    displayName: "受邀同事",
    email: "invited@example.com",
    role: "employee",
    clearance: 1,
    disabled: false,
    setupStatus: "pending",
    canResend: true,
  };
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (
        String(input) === `${endpoint}/invited/resend` &&
        init?.method === "POST"
      ) {
        deliveryStatus = "unknown";
        return jsonResponse({ userAccountId: "invited", deliveryStatus });
      }
      if (String(input) !== endpoint) return jsonResponse({}, 404);
      return jsonResponse({
        authorizationVersion: "1",
        invitationsEnabled: true,
        accounts: [...historicalAccounts, { ...invited, deliveryStatus }],
      });
    },
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/accounts"],
  });

  const invitedRow = await screen.findByRole("row", { name: /受邀同事/ });
  const legacyRow = screen.getByRole("row", { name: /运维开通/ });
  expect(
    within(legacyRow).queryByRole("button", { name: "重发邮件" }),
  ).toBeNull();
  fireEvent.click(within(invitedRow).getByRole("button", { name: "重发邮件" }));

  expect(
    await within(invitedRow).findByText("发送结果待确认"),
  ).toBeInTheDocument();
});

it("权限版本冲突后保留开户草稿并要求确认最新名单", async () => {
  let authorizationVersion = "1";
  let failNextList = false;
  const writeAttempts: string[] = [];
  const email = "review+account@example.com";
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input) !== endpoint) return jsonResponse({}, 404);
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body));
        writeAttempts.push(body.expectedVersion);
        if (body.expectedVersion === "1") {
          authorizationVersion = "2";
          failNextList = true;
          return jsonResponse(
            {
              error: {
                code: "AUTHORIZATION_VERSION_CONFLICT",
                message: "Conflict",
              },
            },
            409,
          );
        }
        return jsonResponse({
          userAccountId: "invited",
          deliveryStatus: "submitted",
        });
      }
      if (failNextList) {
        failNextList = false;
        return jsonResponse({}, 503);
      }
      return jsonResponse({
        authorizationVersion,
        invitationsEnabled: true,
        accounts: historicalAccounts,
      });
    },
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/accounts"],
  });

  fireEvent.click(await screen.findByRole("button", { name: "开通账号" }));
  const drawer = within(
    await screen.findByRole("dialog", { name: "开通新账号" }),
  );
  const submit = drawer.getByRole("button", { name: "开通账号" });
  const emailField = drawer.getByRole("textbox", { name: "邮箱" });
  fireEvent.change(emailField, { target: { value: email } });
  fireEvent.change(drawer.getByRole("combobox", { name: "功能角色" }), {
    target: { value: "employee" },
  });
  fireEvent.change(drawer.getByRole("combobox", { name: "账号密级" }), {
    target: { value: "3" },
  });
  fireEvent.click(submit);

  const review = await drawer.findByRole("region", { name: "核对账号变更" });
  const before = within(review).getByRole("group", { name: "提交时" });
  const after = within(review).getByRole("group", { name: "最新名单" });
  expect(before).toHaveTextContent(/组织权限版本1/);
  expect(after).toHaveTextContent("暂时无法读取最新名单。");
  expect(emailField).toHaveValue(email);
  fireEvent.click(drawer.getByRole("button", { name: "重试加载" }));
  await within(after).findByText("此邮箱在名单中没有账号");
  expect(after).toHaveTextContent(/组织权限版本2/);
  const confirm = within(review).getByRole("checkbox", {
    name: /我已核对账号/,
  });
  const proceed = within(review).getByRole("button", { name: "确认开通账号" });
  expect(emailField).toHaveValue(email);
  expect(submit).toBeDisabled();
  expect(proceed).toBeDisabled();
  expect(writeAttempts).toEqual(["1"]);
  fireEvent.click(confirm);
  fireEvent.click(proceed);

  expect(
    await screen.findByText("账号已创建，邮件已提交发送。"),
  ).toBeInTheDocument();
  expect(writeAttempts).toEqual(["1", "2"]);
});

it("重发冲突后对比同一账号的新旧状态并使用当前版本重新确认", async () => {
  const invited = {
    userAccountId: "invited",
    displayName: "受邀同事",
    email: "invited@example.com",
    role: "employee",
    clearance: 1,
    disabled: false,
    setupStatus: "pending",
    canResend: true,
  };
  const writeAttempts: string[] = [];
  let authorizationVersion = "1";
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (
        String(input) === `${endpoint}/invited/resend` &&
        init?.method === "POST"
      ) {
        const body = JSON.parse(String(init.body));
        writeAttempts.push(body.expectedVersion);
        if (body.expectedVersion === "1") {
          authorizationVersion = "2";
          return jsonResponse(
            {
              error: {
                code: "AUTHORIZATION_VERSION_CONFLICT",
                message: "Conflict",
              },
            },
            409,
          );
        }
        return jsonResponse({
          userAccountId: "invited",
          deliveryStatus: "submitted",
        });
      }
      if (String(input) !== endpoint) return jsonResponse({}, 404);
      return jsonResponse({
        authorizationVersion,
        invitationsEnabled: true,
        accounts: [
          {
            ...invited,
            deliveryStatus: authorizationVersion === "1" ? "failed" : "unknown",
          },
        ],
      });
    },
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/accounts"],
  });

  const row = await screen.findByRole("row", { name: /受邀同事/ });
  const resend = within(row).getByRole("button", { name: "重发邮件" });
  fireEvent.click(resend);
  const review = await screen.findByRole("region", { name: "核对账号变更" });
  const before = within(review).getByRole("group", { name: "提交时" });
  const after = within(review).getByRole("group", { name: "最新名单" });
  expect(before).toHaveTextContent("invited@example.com");
  expect(before).toHaveTextContent("发送失败");
  expect(after).toHaveTextContent("发送结果待确认");
  expect(resend).toBeDisabled();
  expect(writeAttempts).toEqual(["1"]);
  const proceed = within(review).getByRole("button", { name: "确认重发邮件" });
  expect(proceed).toBeDisabled();
  fireEvent.click(
    within(review).getByRole("checkbox", { name: /我已核对账号/ }),
  );
  fireEvent.click(proceed);

  expect(await screen.findByText("邮件已提交发送。")).toBeInTheDocument();
  expect(writeAttempts).toEqual(["1", "2"]);
});

it("开户草稿关闭前需确认，可保留或放弃，并阻止未确认的页面导航", async () => {
  vi.stubGlobal("fetch", (input: RequestInfo | URL) =>
    Promise.resolve(
      String(input) === endpoint
        ? jsonResponse({
            authorizationVersion: "1",
            invitationsEnabled: true,
            accounts: historicalAccounts,
          })
        : jsonResponse({}, 404),
    ),
  );
  const { router } = renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/accounts"],
  });

  const trigger = await screen.findByRole("button", { name: "开通账号" });
  fireEvent.click(trigger);
  const drawer = within(
    await screen.findByRole("dialog", { name: "开通新账号" }),
  );
  const emailField = drawer.getByRole("textbox", { name: "邮箱" });
  fireEvent.change(emailField, { target: { value: "draft@example.com" } });

  fireEvent.click(drawer.getByRole("button", { name: "取消" }));
  const discard = await screen.findByRole("dialog", {
    name: "放弃未保存的更改？",
  });
  fireEvent.click(within(discard).getByRole("button", { name: "保留草稿" }));
  expect(emailField).toHaveValue("draft@example.com");
  expect(
    screen.queryByRole("dialog", { name: "放弃未保存的更改？" }),
  ).not.toBeInTheDocument();

  fireEvent.keyDown(document, { key: "Escape" });
  const discardFromEscape = await screen.findByRole("dialog", {
    name: "放弃未保存的更改？",
  });
  fireEvent.click(
    within(discardFromEscape).getByRole("button", { name: "保留草稿" }),
  );
  expect(emailField).toHaveValue("draft@example.com");

  fireEvent.click(drawer.getByRole("button", { name: "关闭编辑面板" }));
  fireEvent.click(await screen.findByRole("button", { name: "放弃更改" }));
  await waitFor(() =>
    expect(
      screen.queryByRole("dialog", { name: "开通新账号" }),
    ).not.toBeInTheDocument(),
  );
  await waitFor(() => expect(trigger).toHaveFocus());

  fireEvent.click(trigger);
  const reopened = within(
    await screen.findByRole("dialog", { name: "开通新账号" }),
  );
  expect(reopened.getByRole("textbox", { name: "邮箱" })).toHaveValue("");
  fireEvent.change(reopened.getByRole("textbox", { name: "邮箱" }), {
    target: { value: "leave@example.com" },
  });

  await act(async () => {
    await router.navigate("/admin/org-1/permissions");
  });
  const blocked = await screen.findByRole("dialog", {
    name: "放弃未保存的更改？",
  });
  fireEvent.click(within(blocked).getByRole("button", { name: "保留草稿" }));
  expect(router.state.location.pathname).toBe("/admin/org-1/accounts");

  await act(async () => {
    await router.navigate("/admin/org-1/permissions");
  });
  fireEvent.click(await screen.findByRole("button", { name: "放弃更改" }));
  await waitFor(() =>
    expect(router.state.location.pathname).toBe("/admin/org-1/permissions"),
  );
});
