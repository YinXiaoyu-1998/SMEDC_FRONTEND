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
        body.change.kind === "authorization" &&
        body.change.grant.some(({ kind }) => kind === "wecom")
      ) {
        const prepared = (await previewResponse(body).json()) as object;
        return jsonResponse({
          ...prepared,
          wecomDeliveryImpact: {
            before: configuration.wecomDelivery ?? null,
            after: configuration.wecomDelivery ?? null,
            discovery: {
              ...candidates,
              bots: candidates.bots.map((bot) => ({
                ...bot,
                targets: bot.targets.map((target) =>
                  target.chatId === secondTarget.chatId
                    ? { ...target, displayName: "财务运营组" }
                    : target,
                ),
              })),
            },
            revokedAuthorizationIds: [],
          },
        });
      }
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
          revokedAuthorizationIds: before?.enabled
            ? ["existing-wecom-grant"]
            : [],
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

async function confirm(dialog: ReturnType<typeof within>) {
  fireEvent.click(await dialog.findByRole("button", { name: "确认本次变更" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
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
  expect(wecom.getByRole("button", { name: "核对本次变更" })).toBeDisabled();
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
  expect(wecom.getByRole("button", { name: "核对本次变更" })).toBeDisabled();
  fireEvent.click(wecom.getByRole("checkbox", { name: /启用企业微信/ }));
  fireEvent.click(wecom.getByRole("button", { name: "核对本次变更" }));
  expect(
    await wecom.findByText(
      "财务工作群 · 群聊 · finance-east 财务工作群 · 群聊 · finance-west",
    ),
  ).toBeVisible();
  expect(savedChanges(api)).toHaveLength(0);
  expect(preparedChanges(api)[0]?.body).toMatchObject({
    change: {
      configuration: {
        wecomDelivery: selectedDelivery,
        delivery: { enabled: true },
      },
    },
  });
  await confirm(wecom);

  const mail = await edit("驾驶舱邮件交付");
  fireEvent.click(mail.getByRole("checkbox", { name: /启用邮件/ }));
  fireEvent.click(mail.getByRole("button", { name: "核对本次变更" }));
  await confirm(mail);
  expect(api.state.views[0]?.configuration).toMatchObject({
    delivery: {
      enabled: false,
      allowedSender: "weekly@example.com",
      recipients: ["lead@example.com"],
    },
    wecomDelivery: selectedDelivery,
  });

  const disableWeCom = await edit("驾驶舱企业微信交付");
  fireEvent.click(disableWeCom.getByRole("checkbox", { name: /启用企业微信/ }));
  fireEvent.click(disableWeCom.getByRole("button", { name: "核对本次变更" }));
  expect(await disableWeCom.findByText("existing-wecom-grant")).toBeVisible();
  await confirm(disableWeCom);
  expect(api.state.views[0]?.configuration).toMatchObject({
    delivery: { enabled: false },
    wecomDelivery: { enabled: false, targets: [] },
  });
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
  expect(dialog.getByRole("button", { name: "核对本次变更" })).toBeEnabled();

  fireEvent.change(dialog.getByRole("combobox", { name: /企业微信机器人/ }), {
    target: { value: "regional-bot" },
  });
  expect(
    dialog.queryByRole("checkbox", { name: /财务工作群|old-board|old-inbox/ }),
  ).toBeNull();
  const target = dialog.getByRole("checkbox", { name: "区域负责人 · 群聊" });
  expect(target).not.toBeChecked();
  expect(dialog.getByRole("button", { name: "核对本次变更" })).toBeDisabled();
  fireEvent.click(target);
  fireEvent.click(dialog.getByRole("button", { name: "核对本次变更" }));
  expect(
    await dialog.findByText("区域负责人 · 群聊", { selector: "dd" }),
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
  fireEvent.click(dialog.getByRole("button", { name: "取消" }));
  expect(savedChanges(api)).toHaveLength(0);
});

it("grants standing authorization for chosen configured conversations after a separate review", async () => {
  const api = openReport({
    ...initialConfiguration,
    wecomDelivery: selectedDelivery,
  });
  const section = screen.findByRole("heading", { name: "授权记录" });
  const heading = await section;
  const records = heading.closest("section");
  if (records === null) throw new Error("Missing authorizations section");
  fireEvent.click(within(records).getByRole("button", { name: "添加" }));
  const dialog = within(
    screen.getByRole("dialog", { name: "添加 · 授权记录" }),
  );
  fireEvent.change(dialog.getByRole("combobox", { name: /授权动作/ }), {
    target: { value: "wecom" },
  });
  fireEvent.click(dialog.getByRole("checkbox", { name: "门店A" }));
  expect(
    dialog.queryByRole("checkbox", { name: "运营负责人 · 单聊" }),
  ).toBeNull();
  fireEvent.click(
    await dialog.findByRole("checkbox", {
      name: "财务工作群 · 群聊 · finance-west",
    }),
  );
  fireEvent.click(dialog.getByRole("button", { name: "保存" }));
  expect(
    await dialog.findByText("财务运营组 · 群聊", { selector: "li span" }),
  ).toBeVisible();
  expect(savedChanges(api)).toHaveLength(0);
  expect(dialog.queryByText(/单独保存持续授权/)).toBeNull();
  expect(preparedChanges(api)[0]?.body).toMatchObject({
    change: {
      kind: "authorization",
      grant: [
        {
          kind: "wecom",
          botId: "weekly-bot",
          targets: [secondTarget],
          storeNames: ["门店A"],
        },
      ],
    },
  });
  await confirm(dialog);
  expect(
    within(records).getByText("财务工作群 · 群聊 · finance-west"),
  ).toBeVisible();
});
