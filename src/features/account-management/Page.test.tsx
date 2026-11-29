import { fireEvent, screen, within } from "@testing-library/react";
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

  const submit = await screen.findByRole("button", { name: "开通账号" });
  fireEvent.change(screen.getByRole("textbox", { name: "邮箱" }), {
    target: { value: email },
  });
  expect(submit).toBeDisabled();
  fireEvent.change(screen.getByRole("combobox", { name: "功能角色" }), {
    target: { value: "admin" },
  });
  expect(
    screen.getByText("管理员也可以为本组织开通账号。"),
  ).toBeInTheDocument();
  expect(submit).toBeDisabled();
  fireEvent.change(screen.getByRole("combobox", { name: "账号密级" }), {
    target: { value: "0" },
  });
  fireEvent.click(submit);

  expect(
    await screen.findByText("账号已创建，邮件发送失败。"),
  ).toBeInTheDocument();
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
  const email = "review+account@example.com";
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input) !== endpoint) return jsonResponse({}, 404);
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body));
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

  const submit = await screen.findByRole("button", { name: "开通账号" });
  const emailField = screen.getByRole("textbox", { name: "邮箱" });
  fireEvent.change(emailField, { target: { value: email } });
  fireEvent.change(screen.getByRole("combobox", { name: "功能角色" }), {
    target: { value: "employee" },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "账号密级" }), {
    target: { value: "3" },
  });
  fireEvent.click(submit);

  const confirm = await screen.findByRole("checkbox", { name: /我已核对账号/ });
  expect(emailField).toHaveValue(email);
  expect(submit).toBeDisabled();
  fireEvent.click(confirm);
  fireEvent.click(submit);

  expect(
    await screen.findByText("账号已创建，邮件已提交发送。"),
  ).toBeInTheDocument();
});
