import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type {
  WeComDiscovery,
  WeeklyReportConfiguration,
} from "@/features/workflows/model";
import {
  createWorkflowApi,
  dailyView,
  previewResponse,
} from "@/features/workflows/testFixtures";
import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const initialConfiguration: WeeklyReportConfiguration = {
  schemaVersion: 1,
  type: "weekly-business-report",
  storeNames: ["门店A"],
  groups: [],
  notificationPolicy: "action_required",
  cleanupPolicy: "retain_final_report",
  delivery: { enabled: false, recipients: [] },
};

const firstTarget = { chatId: "finance-east", chatType: "group" } as const;
const secondTarget = { chatId: "finance-west", chatType: "group" } as const;
const unavailableTarget = { chatId: "old-board", chatType: "group" } as const;
const personalTarget = { chatId: "assistant", chatType: "single" } as const;
const selectedDelivery = {
  enabled: true,
  botId: "weekly-bot",
  targets: [firstTarget, secondTarget],
};

function discovery(): WeComDiscovery {
  return {
    installationId: "weekly-computer",
    discoveredAt: new Date().toISOString(),
    deviceAlias: "指定电脑 A",
    bots: [
      {
        botId: "weekly-bot",
        displayName: "经营周报",
        targets: [
          { ...firstTarget, displayName: "财务工作群" },
          { ...secondTarget, displayName: "财务工作群" },
          { ...personalTarget, displayName: "运营负责人" },
        ],
      },
      {
        botId: "regional-bot",
        displayName: "区域周报",
        targets: [{ ...firstTarget, displayName: "区域负责人" }],
      },
    ],
  };
}

function openReport(configuration = initialConfiguration) {
  const candidates = discovery();
  const api = createWorkflowApi({
    views: [
      dailyView({
        workflowId: "weekly-report",
        workflowType: "weekly-business-report",
        assignedInstallationId: candidates.installationId,
        configuration,
        wecomDiscovery: candidates,
      }),
    ],
    prepare: async (body) => {
      if (
        body.change.kind !== "configuration" ||
        body.change.configuration.type !== "weekly-business-report" ||
        body.change.configuration.wecomDelivery === undefined
      ) {
        return previewResponse(body);
      }
      const current = api.state.views[0]?.configuration;
      if (current?.type !== "weekly-business-report")
        throw new Error("Missing test workflow");
      const before = current.wecomDelivery;
      const after = body.change.configuration.wecomDelivery;
      if (JSON.stringify(before) === JSON.stringify(after))
        return previewResponse(body);
      const prepared = (await previewResponse(body).json()) as object;
      return jsonResponse({
        ...prepared,
        wecomDeliveryImpact: {
          before: before ?? null,
          after,
          discovery: candidates,
        },
      });
    },
  });
  api.install();
  renderApp({
    session: adminSession,
    initialEntries: [
      "/admin/org-1/workflows/enterprise-1?task=weekly-business-report",
    ],
  });
  return api;
}

async function edit(title: string) {
  fireEvent.click(await screen.findByRole("button", { name: `编辑 ${title}` }));
  return within(screen.getByRole("dialog", { name: `编辑 · ${title}` }));
}

function preparedChanges(api: ReturnType<typeof openReport>) {
  return api.calls.filter(({ url }) =>
    url.endsWith("/workflows/prepare_enterprise_workflow_change"),
  );
}

function savedChanges(api: ReturnType<typeof openReport>) {
  return api.calls.filter(({ url }) =>
    url.endsWith("/workflows/save_enterprise_workflow"),
  );
}

async function save(dialog: ReturnType<typeof within>) {
  fireEvent.click(dialog.getByRole("button", { name: "保存" }));
  await waitFor(() => {
    const current = screen.queryByRole("dialog");
    if (current === null) return;
    // 企业微信交付变更会先给出受影响报告期、连接与目标预览。
    expect(
      within(current).getByRole("button", { name: "确认本次变更" }),
    ).toBeInTheDocument();
  });
  if (screen.queryByRole("dialog") !== null) {
    fireEvent.click(screen.getByRole("button", { name: "确认本次变更" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  }
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("reads legacy email-only settings and saves each delivery channel independently", async () => {
  const api = openReport({
    ...initialConfiguration,
    delivery: {
      enabled: true,
      allowedSender: "weekly@example.com",
      recipients: ["lead@example.com"],
    },
  });
  expect(await screen.findByText("weekly@example.com")).toBeInTheDocument();

  const wecom = await edit("驾驶舱企业微信交付");
  fireEvent.click(wecom.getByRole("checkbox", { name: /启用企业微信/ }));
  expect(wecom.getByRole("button", { name: "保存" })).toBeDisabled();
  await wecom.findByText("指定电脑 A");

  const count = api.calls.filter(({ url }) =>
    url.endsWith("/get_enterprise_workflow"),
  ).length;
  fireEvent.click(wecom.getByRole("button", { name: "刷新候选" }));
  await waitFor(() =>
    expect(
      api.calls.filter(({ url }) => url.endsWith("/get_enterprise_workflow")),
    ).toHaveLength(count + 1),
  );
  fireEvent.change(wecom.getByRole("combobox", { name: /企业微信机器人/ }), {
    target: { value: "weekly-bot" },
  });
  fireEvent.click(
    wecom.getByRole("checkbox", { name: "财务工作群 · 群聊 · finance-east" }),
  );
  fireEvent.click(
    wecom.getByRole("checkbox", { name: "财务工作群 · 群聊 · finance-west" }),
  );
  expect(
    wecom.getByRole("checkbox", { name: "运营负责人 · 单聊" }),
  ).not.toBeChecked();

  fireEvent.click(wecom.getByRole("checkbox", { name: /启用企业微信/ }));
  expect(wecom.getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.click(wecom.getByRole("checkbox", { name: /启用企业微信/ }));
  await save(wecom);
  expect(savedChanges(api)).toHaveLength(1);
  expect(
    screen.getByText(
      /财务工作群 · 群聊 · finance-east.*财务工作群 · 群聊 · finance-west/,
    ),
  ).toBeVisible();
  expect(preparedChanges(api)[0]?.body).toMatchObject({
    change: {
      configuration: {
        wecomDelivery: selectedDelivery,
        delivery: { enabled: true },
      },
    },
  });

  const mail = await edit("驾驶舱邮件交付");
  fireEvent.change(mail.getByRole("textbox", { name: "收件人（每行一个）" }), {
    target: { value: "finance@example.com" },
  });
  await save(mail);
  expect(savedChanges(api)).toHaveLength(2);
  expect(api.state.views[0]?.configuration).toMatchObject({
    delivery: {
      enabled: true,
      allowedSender: "weekly@example.com",
      recipients: ["finance@example.com"],
    },
    wecomDelivery: selectedDelivery,
  });

  const disableWeCom = await edit("驾驶舱企业微信交付");
  fireEvent.click(disableWeCom.getByRole("checkbox", { name: /启用企业微信/ }));
  await save(disableWeCom);
  expect(savedChanges(api)).toHaveLength(3);
  expect(api.state.views[0]?.configuration).toMatchObject({
    delivery: { enabled: true },
    wecomDelivery: { enabled: false, targets: [] },
  });

  const disableMail = await edit("驾驶舱邮件交付");
  fireEvent.click(disableMail.getByRole("checkbox", { name: /启用邮件/ }));
  await save(disableMail);
  expect(savedChanges(api)).toHaveLength(4);
  expect(api.state.views[0]?.configuration).toMatchObject({
    delivery: { enabled: false },
    wecomDelivery: { enabled: false, targets: [] },
  });
  expect(
    screen.getByText("邮件和企业微信都关闭时，驾驶舱仍会生成并保存在本机。"),
  ).toBeVisible();
});

it("keeps unavailable selections visible for removal and requires explicit reselection after changing bots", async () => {
  const api = openReport({
    ...initialConfiguration,
    wecomDelivery: {
      ...selectedDelivery,
      targets: [
        firstTarget,
        unavailableTarget,
        { chatId: "old-inbox", chatType: "single" },
      ],
    },
  });
  const dialog = await edit("驾驶舱企业微信交付");
  await dialog.findByText("指定电脑 A");
  const unavailable = dialog.getByRole("checkbox", {
    name: /old-board.*当前不可用/,
  });
  expect(unavailable).toBeChecked();
  fireEvent.click(unavailable);
  expect(
    dialog.getByRole("checkbox", { name: /old-inbox.*当前不可用/ }),
  ).toBeChecked();
  expect(dialog.getByRole("button", { name: "保存" })).toBeEnabled();

  fireEvent.change(dialog.getByRole("combobox", { name: /企业微信机器人/ }), {
    target: { value: "regional-bot" },
  });
  expect(
    dialog.queryByRole("checkbox", { name: /财务工作群|old-board|old-inbox/ }),
  ).toBeNull();
  const target = dialog.getByRole("checkbox", { name: "区域负责人 · 群聊" });
  expect(target).not.toBeChecked();
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.click(target);
  await save(dialog);
  expect(
    await screen.findByText("区域负责人 · 群聊", { selector: "dd" }),
  ).toBeVisible();
  expect(preparedChanges(api)[0]?.body).toMatchObject({
    change: {
      configuration: {
        wecomDelivery: {
          enabled: true,
          botId: "regional-bot",
          targets: [firstTarget],
        },
      },
    },
  });
  expect(savedChanges(api)).toHaveLength(1);
});
