import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type {
  WeComDiscovery,
  WeeklyReportConfiguration,
  WorkflowStatus,
  WorkflowView,
} from "@/features/workflows/model";
import {
  capability,
  createWorkflowApi,
  previewResponse,
  statusPage,
  TIMESTAMP,
} from "@/features/workflows/testFixtures";
import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const OWNER_TARGET = { chatId: "binding-owner", chatType: "single" } as const;
const FINANCE_TARGET = {
  chatId: "binding-finance",
  chatType: "group",
} as const;

const serverDiscovery: WeComDiscovery = {
  installationId: "server",
  deviceAlias: "SMEDC",
  discoveredAt: new Date().toISOString(),
  bots: [
    {
      botId: "robot-public-1",
      displayName: "服务端周报机器人",
      targets: [
        { ...FINANCE_TARGET, displayName: "财务工作群" },
        { ...OWNER_TARGET, displayName: "运营负责人" },
      ],
    },
  ],
};

const hostDiscovery: WeComDiscovery = {
  installationId: "weekly-computer",
  deviceAlias: "指定电脑 A",
  discoveredAt: new Date().toISOString(),
  bots: [
    {
      botId: "host-bot",
      displayName: "本机周报机器人",
      targets: [
        { chatId: "host-target", chatType: "group", displayName: "本机群" },
      ],
    },
  ],
};

const INSTALLATION: WorkflowStatus["installations"][number] = {
  orgId: "org-1",
  workflowId: "weekly-report",
  installationId: "weekly-computer",
  userAccountId: "employee-1",
  version: 1,
  deviceAlias: "指定电脑 A",
  host: "weekly-computer.local",
  platform: "darwin",
  launcherVersion: "0.34.0",
  workflowPackageVersion: "1.2.0",
  state: "enabled",
  hostSnapshot: null,
  readinessChecks: null,
  firstRunVerification: "not_run",
  lastCheckedAt: TIMESTAMP,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

function weeklyConfiguration(
  overrides: Partial<WeeklyReportConfiguration> = {},
): WeeklyReportConfiguration {
  return {
    schemaVersion: 1,
    type: "weekly-business-report",
    storeNames: ["门店A"],
    groups: [],
    notificationPolicy: "action_required",
    cleanupPolicy: "retain_final_report",
    delivery: {
      enabled: true,
      allowedSender: "weekly@example.com",
      recipients: ["lead@example.com"],
    },
    ...overrides,
  };
}

function openServerReport(
  configuration: WeeklyReportConfiguration,
  options: {
    readonly installation?: WorkflowStatus["installations"][number];
    readonly capabilityServerWecom?: boolean;
    readonly noServerBots?: boolean;
  } = {},
) {
  const capabilityBody = capability("weekly-business-report", {
    serverWecom: options.capabilityServerWecom ?? true,
  });
  const view: WorkflowView = {
    capability: capabilityBody,
    workflowId: "weekly-report",
    enterpriseKey: "enterprise-1",
    workflowType: "weekly-business-report",
    version: 2,
    controlVersion: 1,
    controlState: "paused",
    assignmentEpoch: 0,
    assignedInstallationId: "weekly-computer",
    lease: { runId: null, expiresAt: null },
    configuration,
    integration: {
      orgId: "org-1",
      enterpriseKey: "enterprise-1",
      version: 1,
      schemaVersion: 1,
      configuration: {
        schemaVersion: 1,
        timezone: "Asia/Shanghai",
        sourceAccounts: [],
        storeMappings: [],
        exclusions: [],
      },
      orderScopeRequired: false,
      updatedBy: "admin",
      createdAt: TIMESTAMP,
      updatedAt: TIMESTAMP,
    },
    wecomDiscovery: hostDiscovery,
    serverWecomDiscovery: options.noServerBots
      ? { ...serverDiscovery, bots: [] }
      : serverDiscovery,
  };
  const status = statusPage({
    capability: capabilityBody,
    workflowId: "weekly-report",
    workflowType: "weekly-business-report",
    assignedInstallationId: "weekly-computer",
    configuration,
    installations: [options.installation ?? INSTALLATION],
    wecomDiscovery: hostDiscovery,
    serverWecomDiscovery: options.noServerBots
      ? { ...serverDiscovery, bots: [] }
      : serverDiscovery,
  });

  const api = createWorkflowApi({
    views: [view],
    status,
    prepare: async (body) => {
      if (
        body.change.kind !== "configuration" ||
        body.change.configuration.type !== "weekly-business-report"
      )
        return previewResponse(body);
      const before =
        api.state.views[0]?.configuration?.type === "weekly-business-report"
          ? (api.state.views[0].configuration.wecomDelivery ?? null)
          : null;
      const after = body.change.configuration.wecomDelivery ?? null;
      if (JSON.stringify(before) === JSON.stringify(after))
        return previewResponse(body);
      const prepared = (await previewResponse(body).json()) as object;
      return jsonResponse({
        ...prepared,
        wecomDeliveryImpact: {
          before,
          after,
          discovery: after?.mode === "server" ? serverDiscovery : hostDiscovery,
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

async function openWecomDialog() {
  fireEvent.click(
    await screen.findByRole("button", { name: "编辑 驾驶舱企业微信交付" }),
  );
  return within(
    screen.getByRole("dialog", { name: "编辑 · 驾驶舱企业微信交付" }),
  );
}

async function confirmImpactAndClose() {
  const review = await screen.findByRole("region", {
    name: "企业微信交付预览",
  });
  fireEvent.click(
    within(review.closest("form") ?? review).getByRole("button", {
      name: "确认本次变更",
    }),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("switches the weekly cockpit to server delivery with an effective Monday after showing the impact preview", async () => {
  const configuration = weeklyConfiguration({
    wecomDelivery: {
      enabled: true,
      botId: "host-bot",
      targets: [{ chatId: "host-target", chatType: "group" }],
    },
  });
  const api = openServerReport(configuration);
  expect(
    await screen.findByRole("link", { name: "前往第三方接入" }),
  ).toHaveAttribute("href", "/admin/org-1/integrations/enterprise-1");
  expect(screen.queryByRole("heading", { name: "企业微信连接" })).toBeNull();
  expect(
    api.calls.some(({ url }) => url.endsWith("/workflows/wecom_robots")),
  ).toBe(false);
  const dialog = await openWecomDialog();

  expect(
    dialog.getByRole("combobox", { name: "企业微信发送方式" }),
  ).toHaveValue("host");
  fireEvent.change(dialog.getByRole("combobox", { name: "企业微信发送方式" }), {
    target: { value: "server" },
  });
  expect(
    dialog.getByRole("combobox", { name: "企业微信发送方式" }),
  ).toHaveValue("server");
  expect(dialog.queryByRole("checkbox", { name: /本机群/ })).toBeNull();
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();

  fireEvent.change(dialog.getByRole("combobox", { name: "企业微信机器人" }), {
    target: { value: "robot-public-1" },
  });
  fireEvent.click(dialog.getByRole("checkbox", { name: "财务工作群 · 群聊" }));
  fireEvent.click(dialog.getByRole("checkbox", { name: "运营负责人 · 单聊" }));
  expect(dialog.getByLabelText("生效报告期（周一）")).toHaveAttribute(
    "step",
    "7",
  );
  fireEvent.change(dialog.getByLabelText("生效报告期（周一）"), {
    target: { value: "2026-01-06" },
  });
  expect(
    dialog.getByText("生效报告期必须是周一，使用 YYYY-MM-DD 日期。"),
  ).toBeVisible();
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();

  fireEvent.change(dialog.getByLabelText("生效报告期（周一）"), {
    target: { value: "2026-01-05" },
  });
  expect(dialog.getByRole("button", { name: "保存" })).toBeEnabled();
  fireEvent.click(dialog.getByRole("button", { name: "保存" }));

  const review = await screen.findByRole("region", {
    name: "企业微信交付预览",
  });
  expect(within(review).getByText("企业智脑服务端发送")).toBeVisible();
  expect(within(review).getByText("2026-01-05")).toBeVisible();
  expect(within(review).getByText(/财务工作群 · 群聊/)).toBeVisible();
  expect(within(review).getByText(/运营负责人 · 单聊/)).toBeVisible();
  expect(within(review).getByText("门店A")).toBeVisible();
  expect(within(review).getByText("企业微信")).toBeVisible();
  expect(
    api.calls.some(({ url }) =>
      url.endsWith("/workflows/save_enterprise_workflow"),
    ),
  ).toBe(false);

  await confirmImpactAndClose();

  const saved = api.state.views[0]?.configuration;
  expect(saved).toMatchObject({
    delivery: {
      enabled: true,
      allowedSender: "weekly@example.com",
      recipients: ["lead@example.com"],
    },
    wecomDelivery: {
      enabled: true,
      mode: "server",
      botId: "robot-public-1",
      effectiveFrom: "2026-01-05",
      targets: [FINANCE_TARGET, OWNER_TARGET],
    },
  });
  expect(await screen.findByText("企业智脑服务端发送")).toBeVisible();
  expect(screen.getByText("2026-01-05")).toBeVisible();
  const saveCall = api.calls.find(({ url }) =>
    url.endsWith("/workflows/save_enterprise_workflow"),
  );
  expect(saveCall).toBeDefined();
});

it("keeps an unavailable saved server target visible for removal and still allows editing unrelated mail", async () => {
  const invalidConfiguration = weeklyConfiguration({
    wecomDelivery: {
      enabled: true,
      mode: "server",
      botId: "robot-public-1",
      effectiveFrom: "2026-01-05",
      targets: [
        FINANCE_TARGET,
        { chatId: "retired-binding", chatType: "group" },
      ],
    },
  });
  const api = openServerReport(invalidConfiguration);
  const dialog = await openWecomDialog();

  const unavailable = dialog.getByRole("checkbox", {
    name: /retired-binding.*当前不可用/,
  });
  expect(unavailable).toBeChecked();
  expect(dialog.getByText(/已保存的选项中有当前不可用的项/)).toBeVisible();
  expect(
    dialog.getByRole("checkbox", { name: "财务工作群 · 群聊" }),
  ).toBeChecked();
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();

  fireEvent.click(unavailable);
  expect(dialog.getByRole("button", { name: "保存" })).toBeEnabled();
  fireEvent.click(dialog.getByRole("button", { name: "保存" }));
  await confirmImpactAndClose();

  expect(api.state.views[0]?.configuration).toMatchObject({
    wecomDelivery: {
      enabled: true,
      mode: "server",
      targets: [FINANCE_TARGET],
      effectiveFrom: "2026-01-05",
    },
  });

  const mail = await (async () => {
    fireEvent.click(
      await screen.findByRole("button", { name: "编辑 驾驶舱邮件交付" }),
    );
    return within(
      screen.getByRole("dialog", { name: "编辑 · 驾驶舱邮件交付" }),
    );
  })();
  fireEvent.change(mail.getByLabelText("收件人（每行一个）"), {
    target: { value: "finance@example.com" },
  });
  fireEvent.click(mail.getByRole("button", { name: "保存" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(api.state.views[0]?.configuration).toMatchObject({
    delivery: { enabled: true, recipients: ["finance@example.com"] },
    wecomDelivery: { enabled: true, mode: "server" },
  });
});

it("blocks server delivery when the assigned launcher is older than 0.34.0", async () => {
  openServerReport(weeklyConfiguration(), {
    installation: { ...INSTALLATION, launcherVersion: "0.33.0" },
  });
  const dialog = await openWecomDialog();
  fireEvent.click(dialog.getByRole("checkbox", { name: /启用企业微信/ }));
  fireEvent.change(dialog.getByRole("combobox", { name: "企业微信发送方式" }), {
    target: { value: "server" },
  });
  await waitFor(() =>
    expect(
      dialog.getAllByText(/当前执行电脑的任务包或客户端版本不足/).length,
    ).toBeGreaterThan(0),
  );
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();
});

it.each(["disable", "host"])(
  "keeps an explicit delivery mode for server to %s changes",
  async (change) => {
    const api = openServerReport(
      weeklyConfiguration({
        wecomDelivery: {
          enabled: true,
          mode: "server",
          botId: "robot-public-1",
          effectiveFrom: "2026-01-05",
          targets: [FINANCE_TARGET],
        },
      }),
    );
    const dialog = await openWecomDialog();
    if (change === "host") {
      fireEvent.change(
        dialog.getByRole("combobox", { name: "企业微信发送方式" }),
        { target: { value: "host" } },
      );
      fireEvent.change(
        dialog.getByRole("combobox", { name: "企业微信机器人" }),
        { target: { value: "host-bot" } },
      );
      fireEvent.click(dialog.getByRole("checkbox", { name: "本机群 · 群聊" }));
    } else
      fireEvent.click(dialog.getByRole("checkbox", { name: /启用企业微信/ }));
    fireEvent.click(dialog.getByRole("button", { name: "保存" }));
    await confirmImpactAndClose();
    const saved = api.state.views[0]?.configuration;
    expect(
      saved?.type === "weekly-business-report" && saved.wecomDelivery,
    ).toEqual(
      change === "host"
        ? {
            mode: "host",
            enabled: true,
            botId: "host-bot",
            targets: [{ chatId: "host-target", chatType: "group" }],
          }
        : { mode: "server", enabled: false, targets: [] },
    );
  },
);
it("hides server management and activation without an explicit capability", async () => {
  openServerReport(weeklyConfiguration(), { capabilityServerWecom: false });
  const dialog = await openWecomDialog();
  fireEvent.click(dialog.getByRole("checkbox", { name: /启用企业微信/ }));
  expect(
    dialog.queryByRole("option", { name: "企业智脑服务端发送" }),
  ).toBeNull();
  expect(document.getElementById("wecom-connections")).toBeNull();
  expect(
    document.querySelector('a[href="/admin/org-1/integrations/enterprise-1"]'),
  ).toBeNull();
});

it("links directly to this enterprise from empty server candidates", async () => {
  openServerReport(weeklyConfiguration(), { noServerBots: true });
  const dialog = await openWecomDialog();
  fireEvent.click(dialog.getByRole("checkbox", { name: /启用企业微信/ }));
  fireEvent.change(dialog.getByRole("combobox", { name: "企业微信发送方式" }), {
    target: { value: "server" },
  });
  expect(await dialog.findByText(/暂无可选会话/)).toBeVisible();
  expect(dialog.getByRole("link", { name: "前往第三方接入" })).toHaveAttribute(
    "href",
    "/admin/org-1/integrations/enterprise-1",
  );
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();
});
