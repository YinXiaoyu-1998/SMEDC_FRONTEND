import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  WorkflowsPrepareEnterpriseWorkflowChangeBody,
  WorkflowsSaveEnterpriseWorkflowBody,
} from "@/api/generated/contract";
import {
  createWorkflowApi,
  dailyView,
  dailyConfiguration,
  integrationRecord,
  statusPage,
  TIMESTAMP,
  previewResponse,
  defaultStores,
  viewsWithSources,
  type ApiCall,
} from "@/features/workflows/testFixtures";
import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const ENTERPRISE_PATH = "/admin/org-1/workflows/enterprise-1";

function renderDeepLink(
  api: ReturnType<typeof createWorkflowApi>,
  path = ENTERPRISE_PATH,
) {
  api.install();
  return renderApp({
    session: adminSession,
    initialEntries: [path],
  });
}

function bodyOf<T>(call: ApiCall): T {
  return call.body as T;
}

function sectionByHeading(name: string): HTMLElement {
  const heading = screen.getByRole("heading", { name });
  const section = heading.closest("section");
  if (section === null) throw new Error(`找不到${name}区块`);
  return section;
}

const savedNotice = "已保存。";

function prepareCalls(api: ReturnType<typeof createWorkflowApi>) {
  return api.calls
    .filter((call) =>
      call.url.endsWith("/workflows/prepare_enterprise_workflow_change"),
    )
    .map((call) => bodyOf<WorkflowsPrepareEnterpriseWorkflowChangeBody>(call));
}

function saveCalls(api: ReturnType<typeof createWorkflowApi>) {
  return api.calls
    .filter((call) => call.url.endsWith("/workflows/save_enterprise_workflow"))
    .map((call) => bodyOf<WorkflowsSaveEnterpriseWorkflowBody>(call));
}

async function openIngestionScope() {
  fireEvent.click(await screen.findByRole("button", { name: "编辑 采集范围" }));
  return within(screen.getByRole("dialog", { name: "编辑 · 采集范围" }));
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("自动任务页", () => {
  it("深链首次加载时读取指定企业并渲染业务设置", async () => {
    const api = createWorkflowApi();
    renderDeepLink(api);

    expect(
      await screen.findByRole("heading", { name: "任务业务设置" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "保存业务设置后，请在执行电脑上的智能体中安装任务并完成准备检查。",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "每日数据采集入库" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(sectionByHeading("采集范围")).getByText("门店A"),
    ).toBeInTheDocument();
    expect(
      within(sectionByHeading("任务业务设置")).queryByRole("checkbox"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "任务运行情况" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "保存任务设置" }),
    ).not.toBeInTheDocument();

    const listCall = api.calls.find((call) =>
      call.url.endsWith("/workflows/list_enterprise_workflows"),
    );
    expect(listCall).toBeDefined();
    if (listCall === undefined) return;
    expect(bodyOf<{ enterpriseKey: string }>(listCall)).toMatchObject({
      enterpriseKey: "enterprise-1",
    });
  });

  it("摘要显示最近一次运行，历史记录可展开，读取页面的时间不展示", async () => {
    const run = {
      id: "run-2",
      runId: "run-2",
      orgId: "org-1",
      workflowId: "wf-daily-1",
      installationId: "mac-1",
      userAccountId: "admin",
      configurationVersion: 2,
      integrationVersion: 3,
      controlVersion: 1,
      assignmentEpoch: 1,
      workflowPackageVersion: "1.0.0",
      startDate: TIMESTAMP,
      endDate: TIMESTAMP,
      mode: "scheduled",
      phase: "finished",
      status: "succeeded" as const,
      snapshot: {
        workflowType: "meituan-daily-ingestion" as const,
        configurationVersion: 2,
        integrationVersion: 3,
        workflowPackageVersion: "1.0.0",
        configuration: dailyConfiguration(),
        integration: integrationRecord().configuration,
        executionDate: "2026-01-02",
        weekStart: "2025-12-29",
        window: { startDate: "2026-01-01", endDate: "2026-01-01" },
      },
      summary: null,
      startedAt: TIMESTAMP,
      renewedAt: TIMESTAMP,
      finishedAt: TIMESTAMP,
      retainUntil: TIMESTAMP,
    };
    const api = createWorkflowApi({
      status: statusPage({
        runs: [
          run,
          {
            ...run,
            id: "run-1",
            runId: "run-1",
            status: "failed",
            startedAt: "2025-12-31T00:00:00.000Z",
            startDate: "2025-12-31T00:00:00.000Z",
            endDate: "2025-12-31T00:00:00.000Z",
            snapshot: {
              ...run.snapshot,
              executionDate: undefined,
              weekStart: undefined,
              window: { startDate: "2025-12-31", endDate: "2025-12-31" },
            },
          },
        ],
        possibleMissedWindow: true,
      }),
    });
    renderDeepLink(api);
    const panel = within(
      await screen.findByRole("region", { name: "任务运行情况" }),
    );
    expect(await panel.findByText("已确认成功")).toBeVisible();
    expect(panel.getByText(/开始于.*业务日期 2026-01-01$/)).toBeVisible();
    expect(panel.getByText(/执行日期 2026-01-02/)).toBeVisible();
    expect(panel.getByText(/周起始日 2025-12-29/)).toBeVisible();
    expect(panel.getByText(/任务可能漏跑/)).toBeVisible();
    expect(panel.queryByText(/状态读取时间/)).not.toBeInTheDocument();
    expect(panel.queryByText("查看待核对事项")).not.toBeInTheDocument();
    expect(panel.getByText("失败")).not.toBeVisible();
    fireEvent.click(panel.getByText("更早的运行记录"));
    expect(panel.getByText("失败")).toBeVisible();
  });

  it("没有业务企业时只显示登记引导", async () => {
    const api = createWorkflowApi({ enterprises: [] });
    api.install();
    renderApp({
      session: adminSession,
      initialEntries: ["/admin/org-1/workflows"],
    });

    expect(
      await screen.findByText("请先在权限设置登记业务企业，再设置自动任务。"),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "业务企业" })).getByRole(
        "link",
        {
          name: "权限设置",
        },
      ),
    ).toHaveAttribute("href", "/admin/org-1/permissions");
    expect(
      screen.queryByRole("combobox", { name: "业务企业" }),
    ).not.toBeInTheDocument();
  });

  it("已有门店时直接设置任务，不要求重复登记", async () => {
    renderDeepLink(createWorkflowApi({ views: [], needsConfiguration: true }));
    expect(await screen.findByText(/选择要配置的任务/)).toBeVisible();
    expect(screen.queryByRole("heading", { name: "执行控制" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "任务运行情况" })).toBeNull();
    expect(screen.queryByText(/先新增、确认或恢复门店/)).toBeNull();
  });
  it("没有在营门店时给出企业资料入口", async () => {
    renderDeepLink(
      createWorkflowApi({ views: [], needsConfiguration: true, stores: [] }),
    );
    expect(
      await screen.findByRole("link", { name: "前往企业资料" }),
    ).toHaveAttribute("href", "/admin/org-1/directory");
    expect(screen.queryByText(/选择要配置的任务/)).toBeNull();
  });

  it("请求失败时显示映射后的错误并可重试", async () => {
    const api = createWorkflowApi({
      listFailure: { status: 500, code: "INTERNAL_ERROR" },
    });
    renderDeepLink(api);

    expect(
      await screen.findByText("服务器暂时无法处理该操作，请稍后重试"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "重试" })).toBeInTheDocument();
  });

  it("权限被拒绝时显示 403 页面", async () => {
    const api = createWorkflowApi({
      listFailure: { status: 403, code: "BROWSER_ACCESS_DENIED" },
    });
    renderDeepLink(api);

    expect(
      await screen.findByRole("heading", { name: "无访问权限" }),
    ).toBeInTheDocument();
  });

  it("任务范围仅在弹窗修改和保存，取消及无改动不提交", async () => {
    const api = createWorkflowApi();
    renderDeepLink(api);
    let editor = await openIngestionScope();
    expect(editor.getByRole("button", { name: "保存" })).toBeDisabled();
    fireEvent.click(editor.getByRole("checkbox", { name: "门店A" }));
    expect(editor.getByText("请至少选择一家处理门店。")).toBeInTheDocument();
    expect(editor.getByRole("button", { name: "保存" })).toBeDisabled();
    fireEvent.click(editor.getByRole("checkbox", { name: "门店B" }));
    fireEvent.click(editor.getByRole("button", { name: "取消" }));
    expect(prepareCalls(api)).toHaveLength(0);

    editor = await openIngestionScope();
    expect(editor.getByRole("checkbox", { name: "门店A" })).toBeChecked();
    expect(editor.getByRole("checkbox", { name: "门店B" })).not.toBeChecked();
    fireEvent.click(editor.getByRole("checkbox", { name: "门店B" }));
    fireEvent.click(editor.getByRole("button", { name: "保存" }));
    await screen.findByText(savedNotice);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(prepareCalls(api)).toMatchObject([
      {
        expectedVersion: 2,
        change: {
          kind: "configuration",
          configuration: {
            storeNames: ["门店A", "门店B"],
            datasets: ["business"],
          },
        },
      },
    ]);
    expect(saveCalls(api)).toMatchObject([
      { previewId: "preview-1", expectedVersion: 2 },
    ]);
  });

  it("套餐销售统计可独立勾选并保存到每日采集范围", async () => {
    const api = createWorkflowApi();
    renderDeepLink(api);
    const editor = await openIngestionScope();
    const combo = editor.getByRole("checkbox", { name: "套餐销售统计" });
    expect(combo).not.toBeChecked();
    fireEvent.click(combo);
    fireEvent.click(editor.getByRole("button", { name: "保存" }));
    await screen.findByText(savedNotice);
    expect(prepareCalls(api)).toMatchObject([
      {
        change: {
          kind: "configuration",
          configuration: {
            datasets: ["business", "combo_sales"],
            storeNames: ["门店A"],
          },
        },
      },
    ]);
    expect(saveCalls(api)).toHaveLength(1);
  });

  it("准备期间防止重复提交，保存失败时保留表单填写值", async () => {
    let release: (() => void) | undefined;
    const api = createWorkflowApi({
      prepare: (request) =>
        new Promise((resolve) => {
          release = () => resolve(previewResponse(request));
        }),
      save: () =>
        jsonResponse(
          { error: { code: "INTERNAL_ERROR", message: "server error" } },
          500,
        ),
    });
    renderDeepLink(api);
    const editor = await openIngestionScope();
    fireEvent.click(editor.getByRole("checkbox", { name: "门店B" }));
    const save = editor.getByRole("button", { name: "保存" });
    fireEvent.click(save);
    fireEvent.click(save);
    expect(save).toBeDisabled();
    expect(prepareCalls(api)).toHaveLength(1);
    release!();

    expect(await editor.findByRole("alert")).toHaveTextContent(
      "服务器暂时无法处理该操作",
    );
    expect(editor.getByRole("checkbox", { name: "门店B" })).toBeChecked();
    expect(save).toBeEnabled();
  });

  it("切换英文后使用英文文案而业务名称保持原样", async () => {
    const api = createWorkflowApi();
    renderDeepLink(api);

    await screen.findByRole("heading", { name: "任务业务设置" });
    fireEvent.click(screen.getByRole("button", { name: "English" }));

    expect(
      await screen.findByRole("heading", { name: "Task settings" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Daily data ingestion" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Edit Ingestion scope" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "示例企业" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["1.0.19", "0.30.0", true],
    ["1.2.0", "0.34.0", false],
    ["1.3.14", "0.34.0", true],
    ["1.3.0", "0.35.0", false],
  ])("周更回执与兼容提示 %s / %s", async (pkg, client, warn) => {
    const view = dailyView({
      capability: {
        id: "enterprise-workflows-v1",
        version: "1.2.0",
        configurationSchemaVersion: 1,
        minimumLauncherVersion: "0.29.0",
      },
      assignedInstallationId: "mac",
      configuration: {
        ...dailyConfiguration(),
        datasets: ["store_dish_catalog", "cost_cards"],
        menuVersion: 1,
        hqAccountRef: "erp-main",
      },
    });
    const api = createWorkflowApi({
      views: [view],
      status: statusPage({
        ...view,
        weeklyUpdates: [
          {
            dataset: "store_dish_catalog",
            storeName: "门店A",
            accountRef: "erp-main",
            weekStart: "2026-12-14",
            status: "pending",
            actionId: "check-1",
          },
          {
            dataset: "cost_cards",
            accountRef: "erp-main",
            weekStart: "2026-12-14",
            status: "failed",
            actionId: "check-2",
          },
        ],
        installations: [
          {
            orgId: "org-1",
            workflowId: view.workflowId,
            installationId: "mac",
            userAccountId: "admin",
            version: 1,
            deviceAlias: "执行电脑",
            host: "codex",
            platform: "macos",
            launcherVersion: client,
            workflowPackageVersion: pkg,
            state: "enabled",
            hostSnapshot: null,
            readinessChecks: [
              {
                capability: "email_identity",
                status: "needs_login",
                checkedAt: TIMESTAMP,
                nextStep: "旧版要求登录邮箱",
              },
              {
                capability: "sent_mail_lookup",
                status: "unsupported",
                checkedAt: TIMESTAMP,
                nextStep: "旧版要求连接邮箱",
              },
            ],
            firstRunVerification: "not_run",
            lastCheckedAt: null,
            createdAt: TIMESTAMP,
            updatedAt: TIMESTAMP,
          },
        ],
      }),
    });
    renderDeepLink(api);
    const updates = within(
      await screen.findByRole("region", { name: "每周资料更新" }),
    );
    expect(updates.getByText(/核对原动作回执/)).toBeVisible();
    expect(updates.getByText(/check-2/)).toBeVisible();
    fireEvent.click(screen.getByText("电脑设置与检查记录"));
    expect(screen.queryByText(/旧版要求/)).toBeNull();
    expect(screen.getAllByText(/此项为历史检查/)).toHaveLength(2);
    const checkWarning = (pattern: RegExp) => {
      if (warn) expect(screen.getByText(pattern)).toBeVisible();
      else expect(screen.queryByText(pattern)).toBeNull();
    };
    checkWarning(/客户端或工作流版本不兼容/);
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    checkWarning(/client or workflow version is incompatible/i);
    expect(updates.getByText(/Group headquarters/)).toBeVisible();
    expect(updates.getByText(/门店A/)).toBeVisible();
    expect(updates.getByText("Awaiting confirmation")).toBeVisible();
    expect(screen.queryByText(/may have missed/)).toBeNull();
  });
  it("只有一个企业时直接进入深链并替换选择页历史", async () => {
    const api = createWorkflowApi();
    api.install();
    const { router } = renderApp({
      session: adminSession,
      initialEntries: ["/admin/org-1/workflows"],
    });

    expect(
      await screen.findByRole("heading", { name: "任务业务设置" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ENTERPRISE_PATH);
    expect(router.state.historyAction).toBe("REPLACE");
    expect(
      screen.queryByRole("combobox", { name: "业务企业" }),
    ).not.toBeInTheDocument();

    expect(
      api.calls
        .filter((call) =>
          call.url.endsWith("/workflows/list_enterprise_workflows"),
        )
        .map((call) => call.body),
    ).toEqual([
      { enterpriseKey: "enterprise-1", limit: 100, lecaiAware: true },
    ]);
  });

  it("有多个企业时选择后直接进入对应设置", async () => {
    const api = createWorkflowApi({
      enterprises: [
        { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
        { enterpriseKey: "enterprise-2", enterpriseName: "第二企业" },
      ],
    });
    api.install();
    const { router } = renderApp({
      session: adminSession,
      initialEntries: ["/admin/org-1/workflows"],
    });

    const select = await screen.findByRole("combobox", { name: "业务企业" });
    expect(select).toHaveValue("");
    expect(
      screen.queryByRole("button", { name: "自动任务" }),
    ).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/admin/org-1/workflows");
    fireEvent.change(select, { target: { value: "enterprise-1" } });
    expect(
      await screen.findByRole("heading", { name: "任务业务设置" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ENTERPRISE_PATH);
    expect(router.state.historyAction).toBe("PUSH");
  });

  it("来源账号在弹窗内直接新增，收起后显示完整字段", async () => {
    const api = createWorkflowApi({ views: viewsWithSources() });
    renderDeepLink(api);
    expect(
      await screen.findByRole("heading", { name: "美团管家来源设置" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "保存来源设置" }),
    ).not.toBeInTheDocument();
    const accounts = within(sectionByHeading("来源账号"));
    expect(accounts.getByText("erp-main")).toBeInTheDocument();
    expect(accounts.queryByRole("textbox")).not.toBeInTheDocument();
    fireEvent.click(accounts.getByRole("button", { name: "添加" }));

    const editor = within(screen.getByRole("dialog"));
    for (const [label, value] of [
      ["账号标记（用于区分来源账号）", "erp-east"],
      ["账号显示名称", "华东管家账号"],
      ["来源企业名称", "华东企业"],
      ["来源集团名称", "集团名称"],
    ] as const) {
      fireEvent.change(editor.getByRole("textbox", { name: label }), {
        target: { value },
      });
    }
    fireEvent.click(editor.getByRole("button", { name: "保存" }));
    await screen.findByText(savedNotice);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const row = within(
      accounts
        .getByRole("button", { name: /编辑 华东管家账号/ })
        .closest("li")!,
    );
    for (const value of [
      "美团管家",
      "erp-east",
      "华东管家账号",
      "华东企业",
      "集团名称",
    ]) {
      expect(row.getByText(value)).toBeInTheDocument();
    }
    expect(row.queryByRole("textbox")).not.toBeInTheDocument();
    expect(prepareCalls(api)[0]?.change).toMatchObject({
      kind: "integration",
      configuration: {
        sourceAccounts: expect.arrayContaining([
          expect.objectContaining({ accountRef: "erp-main" }),
          expect.objectContaining({ accountRef: "erp-east" }),
          expect.objectContaining({ accountRef: "reviews-main" }),
        ]),
      },
    });
    expect(saveCalls(api)).toHaveLength(1);
  });

  it.each(["prepare", "save"] as const)(
    "来源保存冲突（%s）按条重试并保留其他人的记录",
    async (conflictAt) => {
      const views = viewsWithSources();
      const initial = views[0]!.integration;
      const latest = {
        ...initial,
        version: initial.version + 1,
        configuration: {
          ...initial.configuration,
          sourceAccounts: initial.configuration.sourceAccounts
            .map((account) => ({
              ...account,
              displayName:
                account.product === "meituan_erp"
                  ? "同一账号的服务端新值"
                  : "经营宝的新值",
            }))
            .concat({
              product: "meituan_erp",
              accountRef: "another-erp",
              displayName: "另一个管理员新增",
              sourceEnterpriseName: "示例企业",
            }),
        },
      };
      const conflict = () => {
        api.state.views = views.map((view) => ({
          ...view,
          integration: latest,
        }));
        return jsonResponse(
          { error: { code: "WORKFLOW_VERSION_CONFLICT", message: "conflict" } },
          409,
        );
      };
      const api = createWorkflowApi({
        views,
        prepare: (body) =>
          body.expectedIntegrationVersion === initial.version &&
          conflictAt === "prepare"
            ? conflict()
            : undefined,
        save: (body) =>
          body.expectedIntegrationVersion === initial.version &&
          conflictAt === "save"
            ? conflict()
            : undefined,
      });
      renderDeepLink(api);
      fireEvent.click(
        await screen.findByRole("button", { name: "编辑 管家账号 / erp-main" }),
      );
      const editor = within(screen.getByRole("dialog"));
      fireEvent.change(editor.getByRole("textbox", { name: "账号显示名称" }), {
        target: { value: "本地修改" },
      });
      fireEvent.click(editor.getByRole("button", { name: "保存" }));

      expect(
        await editor.findByText("同一账号的服务端新值"),
      ).toBeInTheDocument();
      expect(editor.getByText("本地修改")).toBeInTheDocument();
      expect(prepareCalls(api)).toHaveLength(1);
      expect(saveCalls(api)).toHaveLength(conflictAt === "prepare" ? 0 : 1);
      fireEvent.click(editor.getByRole("button", { name: "确认本次变更" }));
      await screen.findByText(savedNotice);

      const retry = prepareCalls(api).at(-1)!;
      expect(retry.expectedIntegrationVersion).toBe(latest.version);
      expect(retry.change).toEqual({
        kind: "integration",
        configuration: {
          ...latest.configuration,
          sourceAccounts: latest.configuration.sourceAccounts.map((account) =>
            account.accountRef === "erp-main"
              ? { ...account, displayName: "本地修改" }
              : account,
          ),
        },
      });
    },
  );

  it("移除来源对应先确认目标，受影响任务在同一弹窗核对", async () => {
    const api = createWorkflowApi({
      views: viewsWithSources(),
      prepare: (request) =>
        previewResponse(request, [
          { workflowType: "meituan-daily-ingestion", storeNames: ["门店A"] },
        ]),
    });
    renderDeepLink(api);
    const remove = await screen.findByRole("button", {
      name: /移除 管家来源门店 \/ 美团管家/,
    });
    fireEvent.click(remove);
    let editor = within(screen.getByRole("dialog"));
    expect(editor.getByText("管家来源门店")).toBeInTheDocument();
    fireEvent.click(editor.getByRole("button", { name: "取消" }));
    expect(prepareCalls(api)).toHaveLength(0);
    fireEvent.click(remove);

    editor = within(screen.getByRole("dialog"));
    fireEvent.click(editor.getByRole("button", { name: "确认移除" }));
    await editor.findByText("变更影响");
    expect(saveCalls(api)).toHaveLength(0);
    fireEvent.click(editor.getByRole("button", { name: "确认本次变更" }));
    await screen.findByText(savedNotice);
    expect(
      screen.queryByText("管家来源门店", { exact: true }),
    ).not.toBeInTheDocument();
    const integration = api.state.views[0]!.integration.configuration;
    expect(
      integration.storeMappings.map((mapping) => mapping.source.product),
    ).toEqual(["meituan_reviews"]);
  });

  it("浏览器刷新恢复驾驶舱标签页并显示已保存的任务范围", async () => {
    const api = createWorkflowApi({ views: viewsWithSources() });
    const { router, unmount } = renderDeepLink(api);
    await screen.findByRole("heading", { name: "美团管家来源设置" });

    expect(
      screen.queryByRole("button", { name: "读取最新状态" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "评价处理" }));
    expect(
      within(sectionByHeading("经营宝来源设置")).getByText("点评来源门店"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("管家来源门店", { exact: true }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "企业全景驾驶舱（自然周）" }),
    );
    const { pathname, search } = router.state.location;
    expect(search).toBe("?task=weekly-business-report");
    unmount();

    renderDeepLink(api, pathname + search);
    await screen.findByRole("heading", { name: "任务业务设置" });
    expect(
      screen.getByRole("button", { name: "企业全景驾驶舱（自然周）" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.queryByRole("heading", { name: /来源设置/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "驾驶舱企业微信交付" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/邮件/)).toBeNull();
    expect(
      within(sectionByHeading("驾驶舱范围")).getByText("门店A"),
    ).toBeInTheDocument();
  });

  it("缩小驾驶舱范围时指出依赖的分组并阻止整条设置提交", async () => {
    const views = viewsWithSources().map((view) => {
      const configuration = view.configuration;
      if (configuration?.type !== "weekly-business-report") return view;
      return {
        ...view,
        configuration: {
          ...configuration,
          storeNames: ["门店A", "门店B"],
          groups: [{ name: "东区", storeNames: ["门店A", "门店B"] }],
        },
      };
    });
    const api = createWorkflowApi({ views });
    renderDeepLink(api);
    fireEvent.click(
      await screen.findByRole("button", { name: "企业全景驾驶舱（自然周）" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "编辑 驾驶舱范围" }));
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.click(dialog.getByRole("checkbox", { name: "门店B" }));
    expect(dialog.getByText(/请先从这些分组移除.*东区/)).toBeInTheDocument();
    expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();
    expect(prepareCalls(api)).toHaveLength(0);

    fireEvent.click(dialog.getByRole("button", { name: "取消" }));
    fireEvent.click(screen.getByRole("button", { name: "评价处理" }));
    expect(
      screen.queryByRole("heading", { name: "可选门店分组" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("heading", { name: "任务业务设置" }),
    ).toHaveLength(1);
  });

  it("仅显示可切换状态，在核对时填写原因，取消后不提交", async () => {
    const api = createWorkflowApi();
    renderDeepLink(api);
    await screen.findByRole("heading", { name: "任务业务设置" });
    expect(screen.queryByRole("button", { name: "暂停任务" })).toBeNull();
    expect(screen.queryByLabelText("原因")).toBeNull();
    const activate = screen.getByRole("button", { name: "允许执行" });
    fireEvent.click(activate);
    const dialog = within(
      await screen.findByRole("dialog", { name: "核对本次变更" }),
    );
    expect(dialog.getByRole("button", { name: "确认本次变更" })).toBeDisabled();
    fireEvent.click(dialog.getByRole("button", { name: "取消" }));
    expect(
      api.calls.some((call) =>
        call.url.endsWith("prepare_enterprise_workflow_change"),
      ),
    ).toBe(false);
    fireEvent.click(activate);
    fireEvent.change(screen.getByLabelText("原因"), {
      target: { value: "按计划开启" },
    });
    fireEvent.click(screen.getByRole("button", { name: "确认本次变更" }));

    expect(await screen.findByText("已保存。")).toBeInTheDocument();
    expect(await screen.findByText("执行状态: 允许执行")).toBeInTheDocument();

    const prepareCall = api.calls.find((call) =>
      call.url.endsWith("/workflows/prepare_enterprise_workflow_change"),
    );
    if (prepareCall === undefined) return;
    expect(
      bodyOf<WorkflowsPrepareEnterpriseWorkflowChangeBody>(prepareCall).change,
    ).toMatchObject({
      kind: "control",
      state: "active",
      reason: "按计划开启",
    });
  });

  it("旧任务修改采集范围和自动回复时关闭邮件，保留历史地址且仅可查看", async () => {
    const views = viewsWithSources();
    const review = views.find(
      (view) => view.workflowType === "meituan-review-operations",
    )?.configuration;
    if (review?.type !== "meituan-review-operations")
      throw new Error("Missing review fixture");
    review.draftNotification = {
      enabled: true,
      allowedSender: "reviews@example.com",
      recipients: ["lead@example.com"],
    };
    const stores = ["门店A", "门店B", "门店C", "门店D"].map((name) => ({
      ...defaultStores[0]!,
      name,
    }));
    const api = createWorkflowApi({ views, stores });
    const path =
      ENTERPRISE_PATH + "?task=meituan-review-operations&mailEnabled=true";
    const { unmount } = renderDeepLink(api, path);

    async function edit(title: string) {
      fireEvent.click(
        await screen.findByRole("button", { name: `编辑 ${title}` }),
      );
      return within(screen.getByRole("dialog", { name: `编辑 · ${title}` }));
    }
    async function save(form: ReturnType<typeof within>, count: number) {
      fireEvent.click(form.getByRole("button", { name: "保存" }));
      await screen.findByText(savedNotice);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(saveCalls(api)).toHaveLength(count);
    }

    const collection = await edit("评价处理范围");
    for (const name of ["门店B", "门店C", "门店D"]) {
      fireEvent.click(collection.getByRole("checkbox", { name }));
    }
    await save(collection, 1);

    const publication = await edit("自动回复设置");
    expect(publication.getByText(/所有采集门店的评价都会入库/)).toBeVisible();
    fireEvent.click(
      publication.getByRole("checkbox", { name: "启用自动回复" }),
    );
    expect(publication.getByRole("button", { name: "保存" })).toBeDisabled();
    for (const name of ["门店A", "门店B"]) {
      fireEvent.click(publication.getByRole("checkbox", { name }));
    }
    await save(publication, 2);

    expect(screen.queryByRole("button", { name: /编辑 .*邮件/ })).toBeNull();
    fireEvent.click(screen.getByText("查看历史邮件地址（只读）"));
    expect(screen.getByText("reviews@example.com")).toBeVisible();
    expect(screen.getByText("lead@example.com")).toBeVisible();
    expect(screen.queryByRole("textbox", { name: /发件人|收件人/ })).toBeNull();
    expect(prepareCalls(api)[1]?.change).toMatchObject({
      kind: "configuration",
      configuration: {
        storeNames: ["门店A", "门店B", "门店C", "门店D"],
        channels: ["dianping"],
        publication: { enabled: true, storeNames: ["门店A", "门店B"] },
        draftNotification: {
          enabled: false,
          allowedSender: "reviews@example.com",
          recipients: ["lead@example.com"],
        },
      },
    });

    unmount();
    renderDeepLink(api, path);
    fireEvent.click(await screen.findByText("查看历史邮件地址（只读）"));
    expect(screen.getByText("lead@example.com")).toBeVisible();
    const reloaded = await edit("自动回复设置");
    expect(
      reloaded.getByRole("checkbox", { name: "启用自动回复" }),
    ).toBeChecked();
    for (const name of ["门店A", "门店B"]) {
      expect(reloaded.getByRole("checkbox", { name })).toBeChecked();
    }
    for (const name of ["门店C", "门店D"]) {
      expect(reloaded.getByRole("checkbox", { name })).not.toBeChecked();
      fireEvent.click(reloaded.getByRole("checkbox", { name }));
    }
    await save(reloaded, 3);
    expect(prepareCalls(api)[2]?.change).toMatchObject({
      configuration: {
        publication: {
          enabled: true,
          storeNames: ["门店A", "门店B", "门店C", "门店D"],
        },
      },
    });

    const disablePublication = await edit("自动回复设置");
    fireEvent.click(
      disablePublication.getByRole("checkbox", { name: "启用自动回复" }),
    );
    await save(disablePublication, 4);
    expect(prepareCalls(api)[3]?.change).toMatchObject({
      configuration: {
        storeNames: ["门店A", "门店B", "门店C", "门店D"],
        publication: { enabled: false },
        draftNotification: { enabled: false, recipients: ["lead@example.com"] },
      },
    });
  });

  it.each(["preview", "server"])(
    "旧邮件预览或禁发错误均保留草稿并阻止提交（%s）",
    async (failure) => {
      const api = createWorkflowApi({
        views: viewsWithSources(),
        prepare: (body) => {
          if (failure === "server")
            return jsonResponse(
              {
                error: { code: "WORKFLOW_EMAIL_DISABLED", message: "disabled" },
              },
              400,
            );
          const change = body.change;
          if (
            change.kind !== "configuration" ||
            change.configuration.type !== "weekly-business-report"
          )
            throw new Error("Missing report fixture");
          return previewResponse({
            ...body,
            change: {
              ...change,
              configuration: {
                ...change.configuration,
                delivery: {
                  enabled: true,
                  allowedSender: "report@example.com",
                  recipients: ["lead@example.com"],
                },
              },
            },
          });
        },
      });
      renderDeepLink(api, ENTERPRISE_PATH + "?task=weekly-business-report");
      fireEvent.click(
        await screen.findByRole("button", { name: "编辑 驾驶舱范围" }),
      );
      const dialog = within(screen.getByRole("dialog"));
      fireEvent.click(dialog.getByRole("checkbox", { name: "门店B" }));
      fireEvent.click(dialog.getByRole("button", { name: "保存" }));
      expect(await dialog.findByRole("alert")).toHaveTextContent(
        "自动任务暂不支持邮件通知，请使用企业微信",
      );
      expect(dialog.getByRole("checkbox", { name: "门店B" })).toBeChecked();
      expect(saveCalls(api)).toHaveLength(0);
    },
  );

  it("业务设置版本冲突时保留草稿并在明确确认后保存", async () => {
    const api = createWorkflowApi({
      prepare: (request) => {
        if (request.expectedVersion !== 2) return undefined;
        api.state.views = [
          dailyView({
            version: 3,
            configuration: dailyConfiguration(["门店B"]),
          }),
        ];
        return jsonResponse(
          { error: { code: "WORKFLOW_VERSION_CONFLICT", message: "conflict" } },
          409,
        );
      },
    });
    renderDeepLink(api);
    const editor = await openIngestionScope();
    fireEvent.click(editor.getByRole("checkbox", { name: "门店B" }));
    fireEvent.click(editor.getByRole("button", { name: "保存" }));

    expect(
      await editor.findByRole("heading", { name: "服务端最新配置" }),
    ).toBeVisible();
    expect(editor.getByRole("heading", { name: "当前页面草稿" })).toBeVisible();
    expect(saveCalls(api)).toHaveLength(0);
    fireEvent.click(editor.getByRole("button", { name: "确认本次变更" }));

    await screen.findByText(savedNotice);
    expect(saveCalls(api)).toMatchObject([{ expectedVersion: 3 }]);
    expect(api.state.views[0]?.configuration?.storeNames).toEqual([
      "门店A",
      "门店B",
    ]);
  });
});
