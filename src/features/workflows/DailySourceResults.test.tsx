import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import { DailySourceResults } from "./DailySourceResults";
import type { WorkflowRun } from "./model";
import {
  dailyConfiguration,
  integrationRecord,
  statusPage,
  TIMESTAMP,
} from "./testFixtures";

const storeId = "06ba07b2-59bf-49ab-be19-6f50b8443a79";
const day = "2026-12-27";
const window = { startDate: day, endDate: day };

afterEach(() => vi.unstubAllGlobals());

it("shows authorized Lecai results, uses deduplicated counts, and clears stale attendance after revocation", async () => {
  const run: WorkflowRun = {
    id: "daily-run",
    runId: "daily-run",
    orgId: "org-1",
    workflowId: "wf-daily-1",
    installationId: "host",
    userAccountId: "employee-1",
    configurationVersion: 2,
    integrationVersion: 3,
    controlVersion: 1,
    assignmentEpoch: 0,
    workflowPackageVersion: "1.4.0",
    startDate: TIMESTAMP,
    endDate: TIMESTAMP,
    mode: "scheduled",
    phase: "done",
    status: "partial",
    snapshot: {
      workflowType: "meituan-daily-ingestion",
      window,
      lecaiWindow: { startDate: "2026-12-21", endDate: day },
      configurationVersion: 2,
      integrationVersion: 3,
      workflowPackageVersion: "1.4.0",
      integration: integrationRecord().configuration,
      configuration: {
        ...dailyConfiguration(),
        lecai: {
          companyRef: "sample-company",
          accountRef: "sample-account",
          stores: [
            {
              storeId,
              storeName: "门店A",
              paths: ["示例集团/一号店"],
              fromDay: "2026-12-26",
            },
          ],
          departments: [],
        },
      },
    },
    summary: null,
    startedAt: TIMESTAMP,
    renewedAt: TIMESTAMP,
    finishedAt: TIMESTAMP,
    retainUntil: TIMESTAMP,
    attendanceCounts: { created: 1, linked: 2, pending: 1, incomplete: 1 },
  };
  const hash = "a".repeat(64);
  const receiptId = "41b41d15-99c1-4550-844d-25552df4d617";
  const actionFields = {
    runId: run.id,
    identityHash: hash,
    artifactHash: null,
    correlationMarker: null,
  };
  const actions = [
    {
      ...actionFields,
      actionId: "lecai",
      state: "confirmed",
      identity: {
        kind: "attendance",
        companyRef: "sample-company",
        storeNames: ["门店A"],
        window,
        sourceHash: hash,
      },
      receipt: {
        actionId: "lecai",
        state: "confirmed",
        evidence: "service_status",
        receiptId,
        verifiedAt: TIMESTAMP,
        attendance: {
          action: "import_external_attendance",
          receiptId,
          created: 1,
          linked: 2,
          pending: 7,
          days: [{ storeId, day, version: 3, changed: false, rows: 3 }],
        },
      },
    },
    {
      ...actionFields,
      actionId: "meituan",
      state: "confirmed",
      identity: {
        kind: "upload",
        dataset: "business",
        storeNames: ["门店A"],
        window,
        sourceHash: hash,
        metadataHash: hash,
      },
      receipt: null,
    },
  ];
  let revoked = false;
  const requestBodies: unknown[] = [];
  const safeRun = {
    ...run,
    snapshot: { ...run.snapshot, configuration: dailyConfiguration() },
  };
  delete safeRun.snapshot.lecaiWindow;
  delete safeRun.attendanceCounts;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = String(input);
      requestBodies.push(JSON.parse(String(init?.body)));
      if (path.endsWith("/get_workflow_status"))
        return jsonResponse(
          statusPage({
            runs: [revoked ? safeRun : run],
            runActionRefs: (revoked ? actions.slice(1) : actions).map(
              ({ actionId, runId }) => ({
                actionId,
                runId,
                state: "confirmed",
                updatedAt: TIMESTAMP,
              }),
            ),
            nextRunActionCursor: null,
          }),
        );
      return jsonResponse({ actions: revoked ? actions.slice(1) : actions });
    }),
  );
  renderApp({
    session: adminSession,
    routes: [
      {
        path: "/",
        element: (
          <DailySourceResults
            client={{ orgId: "org-1", csrfToken: "csrf-token-1" }}
            run={run}
            workflowId={run.workflowId}
            enterpriseKey="enterprise-1"
          />
        ),
      },
    ],
  });
  fireEvent.click(screen.getByText("数据来源结果"));
  expect(await screen.findByText(/入库已确认/)).toBeVisible();
  const coverage = within(screen.getByRole("table", { name: "乐才考勤" }));
  expect(
    coverage.getByRole("row", { name: /2026-12-27.*无变化/ }),
  ).toBeVisible();
  expect(
    coverage.getByRole("row", { name: /2026-12-26.*本轮无已确认数据/ }),
  ).toBeVisible();
  expect(coverage.queryByRole("row", { name: /2026-12-25/ })).toBeNull();
  expect(screen.getByText("待核身份").parentElement).toHaveTextContent("1");
  expect(screen.getByText("待补全档案").parentElement).toHaveTextContent("1");
  expect(requestBodies).toHaveLength(2);
  for (const body of requestBodies)
    expect(body).toMatchObject({ lecaiAware: true });
  expect(
    screen.getByRole("link", { name: "查看门店身份核对 · 门店A" }),
  ).toHaveAttribute(
    "href",
    "/admin/org-1/directory?tab=identity&enterprise=enterprise-1&store=" +
      storeId,
  );
  revoked = true;
  fireEvent.click(screen.getByRole("button", { name: "刷新回执" }));
  await waitFor(() => expect(requestBodies).toHaveLength(4));
  expect(await screen.findByText(/入库已确认/)).toBeVisible();
  expect(screen.queryByRole("table", { name: "乐才考勤" })).toBeNull();
  expect(screen.queryByText("待补全档案")).toBeNull();
  expect(screen.queryByText(/乐才复查窗口/)).toBeNull();
  expect(screen.queryByRole("link", { name: /查看门店身份核对/ })).toBeNull();
});
