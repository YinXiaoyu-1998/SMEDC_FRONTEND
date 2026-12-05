import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { AppProviders } from "@/app/AppProviders";
import type { ActionIdentity } from "@/features/workflows/api";
import { WeeklyDeliveryResults } from "@/features/workflows/WeeklyDeliveryResults";
import { statusPage, TIMESTAMP } from "@/features/workflows/testFixtures";
import { jsonResponse } from "@/test/http";
import { createTestQueryClient } from "@/test/renderApp";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("reads successful, failed and unresolved delivery items independently for the requested run", async () => {
  const identity: Extract<ActionIdentity, { kind: "wecom" }> = {
    kind: "wecom",
    botId: "weekly-bot",
    target: { chatId: "finance", chatType: "group" },
    part: "message",
    deliveryVersion: 1,
    storeNames: ["门店A"],
    window: { startDate: "2025-12-22", endDate: "2025-12-28" },
  };
  const hash = "a".repeat(64);
  const actions = [
    { actionId: "message", state: "confirmed", identity },
    {
      actionId: "attachment",
      state: "failed",
      identity: { ...identity, part: "attachment" },
    },
    {
      actionId: "pending",
      state: "unknown",
      identity: {
        ...identity,
        target: { chatId: "owner", chatType: "single" },
        part: "attachment",
      },
    },
  ].map((action) => ({
    ...action,
    runId: "weekly-run",
    identityHash: hash,
    artifactHash: hash,
    correlationMarker: action.actionId,
    receipt: null,
  }));
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const body = JSON.parse(String(init?.body)) as object;
      if (url.endsWith("/get_workflow_status")) {
        expect(body).toMatchObject({
          workflowId: "weekly",
          runId: "weekly-run",
        });
        return jsonResponse(
          statusPage({
            runActionRefs: actions.map(({ actionId, state, runId }) => ({
              actionId,
              state: state as "confirmed" | "failed" | "unknown",
              runId,
              updatedAt: TIMESTAMP,
            })),
            nextRunActionCursor: null,
            wecomDiscovery: {
              installationId: "weekly-host",
              deviceAlias: "指定电脑",
              discoveredAt: TIMESTAMP,
              bots: [
                {
                  botId: "weekly-bot",
                  displayName: "经营周报",
                  targets: [
                    { ...identity.target, displayName: "财务工作群" },
                    {
                      chatId: "owner",
                      chatType: "single",
                      displayName: "经营负责人",
                    },
                  ],
                },
              ],
            },
          }),
        );
      }
      expect(url).toMatch(/\/record_workflow_action$/);
      expect(body).toMatchObject({
        workflowId: "weekly",
        operation: {
          kind: "get",
          actionIds: ["message", "attachment", "pending"],
        },
      });
      return jsonResponse({ actions });
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  render(
    <AppProviders queryClient={createTestQueryClient(null)}>
      <WeeklyDeliveryResults
        client={{ orgId: "org-1", csrfToken: "fixture" }}
        workflowId="weekly"
        runId="weekly-run"
      />
    </AppProviders>,
  );
  expect(fetchMock).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("查看本次投递记录"));

  const status = await screen.findByText("发送企业微信驾驶舱 · 已确认");
  const successCard = status.parentElement;
  if (successCard === null) throw new Error("Missing delivery result");
  expect(within(successCard).getByText("报告期消息")).toBeVisible();
  expect(within(successCard).getByText("财务工作群 · 群聊")).toBeVisible();

  const failedCard =
    screen.getByText("发送企业微信驾驶舱 · 失败").parentElement;
  if (failedCard === null) throw new Error("Missing failed delivery result");
  expect(within(failedCard).getByText("HTML 附件")).toBeVisible();

  const unknownCard =
    screen.getByText(/发送企业微信驾驶舱 · 结果未知/).parentElement;
  if (unknownCard === null)
    throw new Error("Missing unresolved delivery result");
  expect(within(unknownCard).getByText("经营负责人 · 单聊")).toBeVisible();
  expect(within(unknownCard).getByText("HTML 附件")).toBeVisible();
});
