import { expect, it } from "vitest";
import {
  workflowsPrepareEnterpriseWorkflowChangeResponseSchema,
  workflowsGetWorkflowStatusResponseSchema,
  workflowsGetEnterpriseWorkflowResponseSchema,
} from "@/api/generated/contract";

import type {
  WeComDiscovery,
  WeeklyReportConfiguration,
  WorkflowChangeRequest,
  WorkflowRun,
} from "@/features/workflows/model";
import {
  capability,
  dailyView,
  integrationRecord,
  statusPage,
  TIMESTAMP,
} from "@/features/workflows/testFixtures";
import {
  isMondayDate,
  serverWeComInstallationCompatible,
} from "@/features/workflows/wecomProtocol";

const discovery: WeComDiscovery = {
  installationId: "server",
  deviceAlias: "SMEDC",
  discoveredAt: TIMESTAMP,
  bots: [
    {
      botId: "robot-1",
      displayName: "服务端周报机器人",
      targets: [
        { chatId: "binding-1", chatType: "group", displayName: "财务工作群" },
      ],
    },
  ],
};

function weekly(): WeeklyReportConfiguration {
  return {
    schemaVersion: 1,
    type: "weekly-business-report",
    storeNames: ["门店A"],
    groups: [],
    notificationPolicy: "action_required",
    cleanupPolicy: "retain_final_report",
    delivery: { enabled: false, recipients: [] },
    wecomDelivery: {
      enabled: true,
      mode: "server",
      botId: "robot-1",
      effectiveFrom: "2026-01-05",
      targets: [{ chatId: "binding-1", chatType: "group" }],
    },
  };
}

function run(): WorkflowRun {
  return {
    id: "run-1",
    runId: "run-1",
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
      window: { startDate: "2025-12-29", endDate: "2026-01-04" },
      weekStart: "2025-12-29",
      integrationVersion: 1,
      configurationVersion: 1,
      workflowPackageVersion: "1.2.0",
      integration: integrationRecord().configuration,
      configuration: weekly(),
    },
    summary: null,
    startedAt: TIMESTAMP,
    renewedAt: TIMESTAMP,
    finishedAt: TIMESTAMP,
    retainUntil: TIMESTAMP,
    wecomHandoff: {
      state: "partial",
      artifactHash: "a".repeat(64),
      parts: [
        {
          chatId: "binding-1",
          chatType: "group",
          part: "attachment",
          state: "failed",
          reason: "拒绝",
          actionId: "action-1",
        },
      ],
    },
  };
}

it("retains the server wecom detail fields after validating the generated response shape", () => {
  const view = dailyView({
    workflowType: "weekly-business-report",
    workflowId: "weekly",
    capability: capability("weekly-business-report", { serverWecom: true }),
    configuration: weekly(),
    serverWecomDiscovery: discovery,
  });
  const parsed = workflowsGetEnterpriseWorkflowResponseSchema.parse(
    JSON.parse(JSON.stringify(view)),
  );
  expect(parsed.capability.serverWecom).toBe(true);
  expect(parsed.configuration).toMatchObject({
    wecomDelivery: {
      mode: "server",
      effectiveFrom: "2026-01-05",
      botId: "robot-1",
    },
  });
  expect(parsed.serverWecomDiscovery).toEqual(discovery);
});

it("retains per-run handoff and server discovery while parsing status", () => {
  const configuration = weekly();
  const raw = statusPage({
    workflowId: "weekly",
    workflowType: "weekly-business-report",
    capability: capability("weekly-business-report", { serverWecom: true }),
    configuration,
    runs: [run()],
    serverWecomDiscovery: discovery,
  });
  const parsed = workflowsGetWorkflowStatusResponseSchema.parse(
    JSON.parse(JSON.stringify(raw)),
  );
  expect(parsed.capability.serverWecom).toBe(true);
  expect(parsed.serverWecomDiscovery).toEqual(discovery);
  expect(parsed.runs[0]?.wecomHandoff).toMatchObject({
    state: "partial",
    parts: [{ chatId: "binding-1", part: "attachment", state: "failed" }],
  });
  expect(parsed.runs[0]?.snapshot.configuration).toMatchObject({
    wecomDelivery: { mode: "server", effectiveFrom: "2026-01-05" },
  });
});

it("retains the delivery impact preview fields and accepts server-mode delivery", () => {
  const configuration = weekly();
  const request: WorkflowChangeRequest = {
    enterpriseKey: "enterprise-1",
    workflowType: "weekly-business-report",
    expectedVersion: 1,
    expectedIntegrationVersion: 1,
    expectedControlVersion: 1,
    change: { kind: "configuration", configuration },
  };
  const response = {
    ...request,
    previewId: "preview-1",
    confirmationDigest: "a".repeat(64),
    expiresAt: TIMESTAMP,
    wecomDeliveryImpact: {
      before: null,
      after: configuration.wecomDelivery ?? null,
      discovery,
    },
  };
  const parsed =
    workflowsPrepareEnterpriseWorkflowChangeResponseSchema.parse(response);
  expect(parsed.wecomDeliveryImpact?.after).toMatchObject({
    mode: "server",
    effectiveFrom: "2026-01-05",
  });
  expect(parsed.wecomDeliveryImpact?.discovery).toEqual(discovery);
});

it("accepts only Monday dates and validates the server package and launcher floors", () => {
  expect(isMondayDate("2026-01-05")).toBe(true);
  expect(isMondayDate("2026-01-06")).toBe(false);
  expect(isMondayDate("2026-02-30")).toBe(false);
  expect(isMondayDate("")).toBe(false);
  expect(
    serverWeComInstallationCompatible({
      workflowPackageVersion: "1.2.0",
      launcherVersion: "0.34.0",
    }),
  ).toBe(true);
  expect(
    serverWeComInstallationCompatible({
      workflowPackageVersion: "1.1.0",
      launcherVersion: "0.34.0",
    }),
  ).toBe(false);
  expect(
    serverWeComInstallationCompatible({
      workflowPackageVersion: "1.2.0",
      launcherVersion: "0.33.0",
    }),
  ).toBe(false);
});

it("requires the new launcher even for weekly delivery on package 1.3", () => {
  expect(
    serverWeComInstallationCompatible({
      workflowPackageVersion: "1.3.0",
      launcherVersion: "0.34.0",
    }),
  ).toBe(false);
  expect(
    serverWeComInstallationCompatible({
      workflowPackageVersion: "1.3.0",
      launcherVersion: "0.35.0",
    }),
  ).toBe(true);
});
