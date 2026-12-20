import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { AppProviders } from "@/app/AppProviders";
import { WeeklyDeliveryResults } from "@/features/workflows/WeeklyDeliveryResults";
import type {
  WeComDiscovery,
  WeComHandoff,
  WeeklyReportConfiguration,
  WorkflowRun,
  WorkflowStatus,
} from "@/features/workflows/model";
import {
  integrationRecord,
  statusPage,
  TIMESTAMP,
} from "@/features/workflows/testFixtures";
import { jsonResponse } from "@/test/http";
import { createTestQueryClient } from "@/test/renderApp";

const HOST_DISCOVERY: WeComDiscovery = {
  installationId: "weekly-computer",
  deviceAlias: "指定电脑 A",
  discoveredAt: TIMESTAMP,
  bots: [
    {
      botId: "weekly-bot",
      displayName: "经营周报",
      targets: [
        {
          chatId: "finance-east",
          chatType: "group",
          displayName: "财务工作群",
        },
        { chatId: "owner", chatType: "single", displayName: "运营负责人" },
      ],
    },
  ],
};

const SERVER_DISCOVERY: WeComDiscovery = {
  installationId: "server",
  deviceAlias: "SMEDC",
  discoveredAt: TIMESTAMP,
  bots: [
    {
      botId: "robot-1",
      displayName: "服务端周报机器人",
      targets: [
        {
          chatId: "binding-finance",
          chatType: "group",
          displayName: "财务工作群",
        },
      ],
    },
  ],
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
    delivery: { enabled: false, recipients: [] },
    ...overrides,
  };
}

function runWith(
  handoff: WeComHandoff,
  configuration: WeeklyReportConfiguration,
): WorkflowRun {
  return {
    id: "weekly-run",
    runId: "weekly-run",
    orgId: "org-1",
    workflowId: "weekly",
    installationId: "weekly-computer",
    userAccountId: "employee-1",
    configurationVersion: 1,
    integrationVersion: 1,
    controlVersion: 1,
    assignmentEpoch: 0,
    workflowPackageVersion: "1.2.0",
    startDate: TIMESTAMP,
    endDate: TIMESTAMP,
    mode: "scheduled",
    phase: "finished",
    status: "partial",
    snapshot: {
      workflowType: "weekly-business-report",
      window: { startDate: "2025-12-22", endDate: "2025-12-28" },
      weekStart: "2025-12-22",
      integrationVersion: 1,
      configurationVersion: 1,
      workflowPackageVersion: "1.2.0",
      integration: integrationRecord().configuration,
      configuration,
    },
    summary: null,
    startedAt: TIMESTAMP,
    renewedAt: TIMESTAMP,
    finishedAt: TIMESTAMP,
    retainUntil: TIMESTAMP,
    wecomHandoff: handoff,
  };
}

function renderResults(status: WorkflowStatus) {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/get_workflow_status")) {
        expect(JSON.parse(String(init?.body))).toMatchObject({
          workflowId: "weekly",
          runId: "weekly-run",
        });
        return jsonResponse(status);
      }
      throw new Error(`Unexpected request: ${url}`);
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  render(
    <AppProviders queryClient={createTestQueryClient(null)}>
      <WeeklyDeliveryResults
        client={{ orgId: "org-1", csrfToken: "csrf-1" }}
        workflowId="weekly"
        runId="weekly-run"
      />
    </AppProviders>,
  );
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("reads the handoff outcome and every message, attachment, reason and action for the selected run", async () => {
  const handoff: WeComHandoff = {
    state: "partial",
    artifactHash: "b".repeat(64),
    parts: [
      {
        chatId: "finance-east",
        chatType: "group",
        part: "message",
        state: "confirmed",
        actionId: "action-message",
      },
      {
        chatId: "finance-east",
        chatType: "group",
        part: "attachment",
        state: "failed",
        reason: "企业微信明确拒绝",
        actionId: "action-attachment",
      },
      {
        chatId: "owner",
        chatType: "single",
        part: "attachment",
        state: "unknown",
        actionId: "action-unknown",
      },
    ],
  };
  const configuration = weeklyConfiguration();
  renderResults(
    statusPage({
      workflowId: "weekly",
      workflowType: "weekly-business-report",
      configuration,
      runs: [runWith(handoff, configuration)],
      wecomDiscovery: HOST_DISCOVERY,
    }),
  );
  expect(screen.queryByText("企业微信接管结果")).toBeNull();
  fireEvent.click(screen.getByText("查看本次投递记录"));

  const region = await screen.findByRole("region", {
    name: "企业微信接管结果",
  });
  expect(within(region).getByText("部分成功")).toBeVisible();
  expect(within(region).getByText("b".repeat(64))).toBeVisible();
  expect(within(region).getByText("财务工作群 · 群聊")).toBeVisible();
  expect(within(region).getByText("运营负责人 · 单聊")).toBeVisible();
  expect(within(region).getByText(/企业微信明确拒绝/)).toBeVisible();
  expect(within(region).getByText(/action-attachment/)).toBeVisible();
  expect(within(region).getByText(/结果未知/)).toBeVisible();
  expect(within(region).getAllByText(/HTML 附件/).length).toBeGreaterThan(0);
  expect(within(region).getByText("2025-12-22 – 2025-12-28")).toBeVisible();
});

it("uses the server discovery names for a server-mode run instead of host discovery", async () => {
  const handoff: WeComHandoff = {
    state: "unknown",
    parts: [
      {
        chatId: "binding-finance",
        chatType: "group",
        part: "message",
        state: "pending",
      },
    ],
  };
  const configuration = weeklyConfiguration({
    wecomDelivery: {
      enabled: true,
      mode: "server",
      botId: "robot-1",
      effectiveFrom: "2025-12-22",
      targets: [{ chatId: "binding-finance", chatType: "group" }],
    },
  });
  renderResults(
    statusPage({
      workflowId: "weekly",
      workflowType: "weekly-business-report",
      configuration,
      runs: [runWith(handoff, configuration)],
      wecomDiscovery: HOST_DISCOVERY,
      serverWecomDiscovery: SERVER_DISCOVERY,
      capability: {
        id: "enterprise-workflows-v1",
        version: "1.2.0",
        configurationSchemaVersion: 1,
        minimumLauncherVersion: "0.29.0",
        serverWecom: true,
      },
    }),
  );
  fireEvent.click(screen.getByText("查看本次投递记录"));
  const region = await screen.findByRole("region", {
    name: "企业微信接管结果",
  });
  expect(within(region).getByText("结果未知，先核对")).toBeVisible();
  expect(within(region).getByText("财务工作群 · 群聊")).toBeVisible();
  expect(
    within(region).queryByText(/财务工作群 · 群聊.*finance-east/),
  ).toBeNull();
  expect(within(region).getByText(/待发送/)).toBeVisible();
});
