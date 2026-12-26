import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type {
  WorkflowsWecomNotificationsResponse,
  WorkflowsWecomNotificationsBody,
} from "@/api/generated/contract";
import { adminSession, employeeSession } from "@/test/fixtures";
import { renderApp } from "@/test/renderApp";
import { applyPublication } from "./notificationModel";
import { jsonResponse } from "@/test/http";
import {
  capability,
  createWorkflowApi,
  statusPage,
  TIMESTAMP,
  viewsWithSources,
} from "./testFixtures";

afterEach(() => vi.unstubAllGlobals());

function open(
  kind: "daily" | "review" | "ledger",
  options: {
    employee?: boolean;
    conflict?: boolean;
    old?: boolean;
    noPublication?: boolean;
  } = {},
) {
  const discovery = {
    installationId: "server",
    deviceAlias: "SMEDC",
    discoveredAt: new Date().toISOString(),
    bots: [
      {
        botId: "robot-one",
        displayName: "运营机器人",
        targets: [
          {
            chatId: "north",
            chatType: "group" as const,
            displayName: "北区群",
          },
          {
            chatId: "south",
            chatType: "group" as const,
            displayName: "南区群",
          },
        ],
      },
      {
        botId: "robot-two",
        displayName: "财务机器人",
        targets: [
          {
            chatId: "owner",
            chatType: "single" as const,
            displayName: "负责人",
          },
        ],
      },
    ],
  };
  const views = viewsWithSources();
  for (const view of views) {
    view.assignedInstallationId = "mac-1";
    view.serverWecomDiscovery = discovery;
    view.capability = capability(view.workflowType, { serverWecom: true });
    if (view.configuration?.type === "meituan-review-operations") {
      view.configuration.storeNames = ["门店A", "门店B"];
      view.configuration.draftNotification = {
        enabled: true,
        allowedSender: "notify@example.com",
        recipients: ["history@example.com"],
      };
      view.configuration.publication = {
        enabled: !options.noPublication,
        storeNames: ["门店A"],
      };
    }
  }
  const api = createWorkflowApi({
    views,
    status: statusPage({
      installations: [
        {
          orgId: "org-1",
          workflowId: "wf-daily-1",
          installationId: "mac-1",
          userAccountId: "employee-1",
          version: 1,
          deviceAlias: "指定电脑",
          host: "office.local",
          platform: "darwin",
          launcherVersion: options.old ? "0.34.0" : "0.35.0",
          workflowPackageVersion: "1.3.0",
          state: "enabled",
          hostSnapshot: null,
          readinessChecks: null,
          firstRunVerification: "not_run",
          lastCheckedAt: TIMESTAMP,
          createdAt: TIMESTAMP,
          updatedAt: TIMESTAMP,
        },
      ],
    }),
  });
  const response: WorkflowsWecomNotificationsResponse = {
    version: 0,
    configuration: { enabled: false, rules: [] },
    discovery,
    storeNames: ["门店A", "门店B"],
    receipts: [
      {
        id: "receipt",
        createdAt: TIMESTAMP,
        state: "unknown",
        reason: "VERIFY_IN_CHAT",
        botId: "robot-one",
        chatId: "south",
        part: "pdf",
        attempt: 1,
        label: "门店B · 2026-01-01",
      },
    ],
  };
  const calls: WorkflowsWecomNotificationsBody[] = [];
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).includes("/ledger/context"))
        return jsonResponse(
          { error: { code: "BROWSER_ACCESS_DENIED", message: "denied" } },
          403,
        );
      if (String(input).endsWith("/wecom_notifications")) {
        const body: WorkflowsWecomNotificationsBody = JSON.parse(
          String(init?.body),
        );
        calls.push(body);
        if (body.operation === "save") {
          if (options.conflict && response.version === 0) {
            response.version = 1;
            response.configuration = {
              enabled: true,
              rules: [
                {
                  botId: "robot-two",
                  targets: [{ chatId: "owner", chatType: "single" }],
                  storeNames: ["门店A"],
                },
              ],
            };
            return jsonResponse(
              {
                error: {
                  code: "WORKFLOW_VERSION_CONFLICT",
                  message: "changed",
                },
              },
              409,
            );
          }
          response.version++;
          response.configuration = body.configuration;
        }
        return jsonResponse(response);
      }
      return api.fetchMock(input, init);
    },
  );
  renderApp({
    session: options.employee ? employeeSession : adminSession,
    initialEntries: [
      kind === "ledger"
        ? "/ledger"
        : "/admin/org-1/workflows/enterprise-1?task=" +
          (kind === "review"
            ? "meituan-review-operations"
            : "meituan-daily-ingestion"),
    ],
  });
  return {
    api,
    calls,
    writes: () => calls.filter((c) => c.operation === "save"),
  };
}

async function edit(title: string) {
  const button = await screen.findByRole("button", { name: "编辑 " + title });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  const dialog = within(screen.getByRole("dialog"));
  fireEvent.click(dialog.getByRole("checkbox", { name: "启用企业微信" }));
  return dialog;
}

function choose(group: ReturnType<typeof within>, target: string) {
  fireEvent.change(group.getByRole("combobox", { name: /企业微信机器人/ }), {
    target: { value: "robot-one" },
  });
  fireEvent.click(group.getByRole("checkbox", { name: target + " · 群聊" }));
}
const button = (name: string) =>
  within(screen.getByRole("dialog")).getByRole("button", { name });
async function confirm() {
  fireEvent.click(button("核对本次变更"));
  fireEvent.click(await screen.findByRole("button", { name: "确认本次变更" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
}

it("入库只配置整轮收件会话，换机器人清空旧目标，确认前不提交", async () => {
  const { api } = open("daily");
  const dialog = await edit("入库结果企业微信通知");
  expect(dialog.queryByText("门店A")).toBeNull();
  expect(dialog.queryByText("添加投递规则")).toBeNull();
  choose(dialog, "北区群");
  fireEvent.change(dialog.getByRole("combobox"), {
    target: { value: "robot-two" },
  });
  expect(button("核对本次变更")).toBeDisabled();
  fireEvent.click(dialog.getByRole("checkbox", { name: "负责人 · 单聊" }));
  fireEvent.click(button("核对本次变更"));
  fireEvent.click(await screen.findByRole("button", { name: "取消" }));
  expect(
    api.calls.some((c) => c.url.endsWith("/save_enterprise_workflow")),
  ).toBe(false);
  choose(await edit("入库结果企业微信通知"), "南区群");
  await confirm();
  expect(api.state.views[0]?.configuration).toMatchObject({
    wecomNotification: {
      enabled: true,
      botId: "robot-one",
      targets: [{ chatId: "south", chatType: "group" }],
    },
  });
});

it("新稿只选白名单门店，支持同一门店分发给两个群且邮箱保持关闭", async () => {
  const { api } = open("review");
  const dialog = await edit("新稿企业微信通知");
  expect(dialog.queryByText("门店B")).toBeNull();
  for (const [index, target] of ["北区群", "南区群"].entries()) {
    if (index) fireEvent.click(button("添加投递规则"));
    const group = within(
      dialog.getByRole("region", { name: "投递规则 " + (index + 1) }),
    );
    fireEvent.click(group.getByRole("checkbox", { name: "门店A" }));
    choose(group, target);
  }
  await confirm();
  expect(api.state.views[1]?.configuration).toMatchObject({
    draftNotification: {
      enabled: false,
      allowedSender: "notify@example.com",
      recipients: ["history@example.com"],
    },
    wecomNotification: {
      enabled: true,
      rules: [
        { storeNames: ["门店A"], targets: [{ chatId: "north" }] },
        { storeNames: ["门店A"], targets: [{ chatId: "south" }] },
      ],
    },
  });
});
it("旧版客户端不允许开启通知", async () => {
  open("daily", { old: true });
  await screen.findByText(/1\.3\.0.*0\.35\.0/);
  expect(
    screen.getByRole("button", { name: "编辑 入库结果企业微信通知" }),
  ).toBeDisabled();
});
it("自动回复关闭时不能启用新稿企微", async () => {
  open("review", { noPublication: true });
  await screen.findByText("请先启用自动回复并选择白名单门店。");
  expect(
    screen.getByRole("button", { name: "编辑 新稿企业微信通知" }),
  ).toBeDisabled();
});
it("无下载权限的管理员可配置台账，版本冲突核对后才覆盖，展示未知回执", async () => {
  const { writes } = open("ledger", { conflict: true });
  await screen.findByText("当前账号没有读取台账的权限。");
  const dialog = await edit("企业微信自动投递");
  fireEvent.click(dialog.getByRole("checkbox", { name: "门店B" }));
  choose(dialog, "北区群");
  fireEvent.click(button("核对本次变更"));
  fireEvent.click(await screen.findByRole("button", { name: "确认本次变更" }));
  await screen.findByText("服务端最新配置");
  expect(dialog.getByText("财务机器人", { selector: "span" })).toBeVisible();
  expect(writes()).toHaveLength(1);
  fireEvent.click(button("确认本次变更"));
  await screen.findByText("已保存。");
  expect(writes()[1]).toMatchObject({
    expectedVersion: 1,
    enterpriseKey: "enterprise-1",
    configuration: {
      enabled: true,
      rules: [{ storeNames: ["门店B"], targets: [{ chatId: "north" }] }],
    },
  });
  fireEvent.click(screen.getByText("最近的企业微信投递记录"));
  expect(screen.getByText("结果未知，请先核对原会话")).toBeVisible();
  expect(screen.getByText(/台账 PDF · 门店B/)).toBeVisible();
});
it("员工不可读取台账企微配置", async () => {
  const { calls } = open("ledger", { employee: true });
  await screen.findByRole("heading", { name: "无访问权限" });
  expect(screen.queryByText("企业微信自动投递")).toBeNull();
  expect(calls).toEqual([]);
});

it("收窄白名单时同步收窄投递范围，关闭后重新开启自动回复不扩发", () => {
  const base = viewsWithSources()[1]?.configuration;
  if (base?.type !== "meituan-review-operations")
    throw new Error("Missing review fixture");
  const route = {
    botId: "robot-one",
    targets: [{ chatId: "north", chatType: "group" as const }],
  };
  const updated = applyPublication(
    {
      ...base,
      storeNames: ["门店A", "门店B"],
      publication: { enabled: true, storeNames: ["门店A", "门店B"] },
      wecomNotification: {
        enabled: true,
        rules: [
          { ...route, storeNames: ["门店A", "门店B"] },
          { ...route, storeNames: ["门店B"] },
        ],
      },
    },
    { enabled: true, storeNames: ["门店A"] },
  );
  expect(updated.wecomNotification).toEqual({
    enabled: true,
    rules: [{ ...route, storeNames: ["门店A"] }],
  });
  const disabled = applyPublication(updated, {
    enabled: false,
    storeNames: ["门店A"],
  });
  expect(disabled.wecomNotification?.enabled).toBe(false);
  expect(
    applyPublication(disabled, {
      enabled: true,
      storeNames: ["门店A", "门店B"],
    }).wecomNotification,
  ).toEqual(disabled.wecomNotification);
});
