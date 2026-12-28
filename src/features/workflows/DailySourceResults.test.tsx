import { fireEvent, screen, within } from "@testing-library/react";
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

it("shows per-source receipts and exposes gaps in the original frozen Lecai dates", async () => {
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
          pending: 1,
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
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const path = String(input);
      if (path.endsWith("/get_workflow_status"))
        return jsonResponse(
          statusPage({
            runs: [run],
            runActionRefs: actions.map(({ actionId, runId }) => ({
              actionId,
              runId,
              state: "confirmed",
              updatedAt: TIMESTAMP,
            })),
            nextRunActionCursor: null,
          }),
        );
      return jsonResponse({ actions });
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
  expect(
    screen.getByRole("link", { name: "查看门店身份核对 · 门店A" }),
  ).toHaveAttribute(
    "href",
    "/admin/org-1/directory?tab=identity&enterprise=enterprise-1&store=" +
      storeId,
  );
});
