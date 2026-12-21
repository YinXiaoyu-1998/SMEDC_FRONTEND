import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ConfigurationSection } from "@/features/workflows/ConfigurationSection";
import { WeeklyUpdates } from "@/features/workflows/WeeklyUpdates";
import { supportsMenuInstallation } from "./menuDatasets";
import { sourceAccountReferences } from "./sourceRecordEdits";
import {
  applyDailyScope,
  dailyScopeOf,
  supportsMenuDatasets,
} from "@/features/workflows/menuDatasets";
import {
  dailyConfiguration,
  dailyView,
} from "@/features/workflows/testFixtures";
import type { WorkflowBundle } from "@/features/workflows/api";
import type {
  SubmitWorkflowEdit,
  WorkflowEdit,
} from "@/features/workflows/recordEdits";
import type { DailyIngestionConfiguration } from "@/features/workflows/model";
import { renderWithText } from "@/test/renderWithText";

function daily(
  overrides: Partial<DailyIngestionConfiguration> = {},
): DailyIngestionConfiguration {
  return {
    ...dailyConfiguration(),
    ...overrides,
  };
}

const capability = {
  id: "enterprise-workflows-v1",
  version: "1.2.0",
  configurationSchemaVersion: 1,
  minimumLauncherVersion: "0.32.0",
};

function renderSection(
  config: DailyIngestionConfiguration,
  supported: boolean,
  submitted: WorkflowEdit[] = [],
) {
  const submitEdit: SubmitWorkflowEdit = async (edit) => {
    submitted.push(edit);
    return { status: "saved" };
  };
  const view = dailyView({
    capability: supported ? capability : { ...capability, version: "1.1.0" },
    configuration: config,
  });
  const bundle: WorkflowBundle = {
    views: { "meituan-daily-ingestion": view },
    integration: view.integration,
    needsConfiguration: false,
  };
  renderWithText(
    <ConfigurationSection
      configuration={config}
      configured
      accounts={[]}
      erpAccounts={[
        {
          product: "meituan_erp",
          accountRef: "erp-main",
          displayName: "管家账号",
          sourceEnterpriseName: "示例企业",
        },
        {
          product: "meituan_erp",
          accountRef: "erp-other",
          displayName: "管家账号",
          sourceEnterpriseName: "示例企业",
        },
      ]}
      menuDatasetsSupported={supported}
      stores={[
        { name: "门店A", retired: false },
        { name: "门店B", retired: false },
      ]}
      disabled={false}
      submitEdit={submitEdit}
    />,
  );
  return { submitted, bundle };
}

function openDailyScope() {
  fireEvent.click(screen.getByRole("button", { name: "编辑 采集范围" }));
}

describe("菜单经营分析数据源选择", () => {
  it("服务端能力不足时禁用新增项并保留原六项", () => {
    renderSection(daily(), false);
    openDailyScope();
    expect(screen.getByRole("checkbox", { name: "营业数据" })).toBeEnabled();
    for (const name of [
      "品项销售明细",
      "团购核销明细",
      "门店菜品库",
      "门店成本卡",
      "总部菜品库",
      "集团成本卡",
    ]) {
      expect(screen.getByRole("checkbox", { name })).toBeDisabled();
    }
    expect(
      screen.getAllByText(/当前服务端尚未提供新增数据源/).length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole("group", { name: "每日更新" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "每周更新" })).toBeInTheDocument();
  });

  it("门店成本卡周更只需门店映射，单独选择不会要求总部账号", async () => {
    const { submitted, bundle } = renderSection(daily(), true);
    openDailyScope();
    const store = screen.getByRole("checkbox", { name: "门店成本卡" });
    expect(store).not.toBeChecked();
    fireEvent.click(store);
    fireEvent.click(screen.getByRole("button", { name: "保存" }));
    await waitFor(() => expect(submitted).toHaveLength(1));
    const change = submitted[0]!.change(bundle);
    if (change.kind !== "configuration")
      throw new Error("expected configuration");
    expect(change.configuration).toMatchObject({
      datasets: ["business", "store_cost_cards"],
      menuVersion: 1,
    });
    expect(change.configuration).not.toHaveProperty("hqAccountRef");
  });

  it("新选项默认不勾选，按日周分组，总部项要求 ERP 账号并保存兼容字段", async () => {
    const config = daily();
    const { submitted, bundle } = renderSection(config, true);
    openDailyScope();
    expect(
      screen.getByRole("checkbox", { name: "品项销售明细" }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "集团成本卡" }),
    ).not.toBeChecked();
    fireEvent.click(screen.getByRole("checkbox", { name: "品项销售明细" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "集团成本卡" }));
    expect(
      screen.getByRole("option", { name: "管家账号 · erp-main" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "管家账号 · erp-other" }),
    ).toBeInTheDocument();
    const save = screen.getByRole("button", { name: "保存" });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText("总部 ERP 来源账号"), {
      target: { value: "erp-main" },
    });
    expect(save).toBeEnabled();
    fireEvent.click(save);
    await waitFor(() => expect(submitted).toHaveLength(1));
    const change = submitted[0]!.change(bundle);
    expect(change.kind).toBe("configuration");
    if (change.kind !== "configuration") return;
    expect(change.configuration).toMatchObject({
      datasets: ["business", "item_sales", "cost_cards"],
      menuVersion: 1,
      hqAccountRef: "erp-main",
    });
  });

  it("旧配置保存不新增字段且保留未知字段；关闭新项时保留 menuVersion", async () => {
    const oldConfig = { ...daily(), futureField: "keep" };
    const first = renderSection(oldConfig, true);
    openDailyScope();
    fireEvent.click(screen.getByRole("checkbox", { name: "门店B" }));
    fireEvent.click(screen.getByRole("button", { name: "保存" }));
    await waitFor(() => expect(first.submitted).toHaveLength(1));
    const firstChange = first.submitted[0]!.change(first.bundle);
    if (firstChange.kind !== "configuration")
      throw new Error("expected configuration");
    expect(firstChange.configuration).not.toHaveProperty("menuVersion");
    expect(firstChange.configuration).not.toHaveProperty("hqAccountRef");
    expect(firstChange.configuration).toHaveProperty("futureField", "keep");
    cleanup();

    const menuConfig = daily({
      datasets: ["business", "item_sales", "cost_cards"],
      menuVersion: 1,
      hqAccountRef: "erp-main",
    });
    const second = renderSection(menuConfig, true);
    openDailyScope();
    fireEvent.click(screen.getByRole("checkbox", { name: "品项销售明细" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "集团成本卡" }));
    fireEvent.click(screen.getByRole("button", { name: "保存" }));
    await waitFor(() => expect(second.submitted).toHaveLength(1));
    const secondChange = second.submitted[0]!.change(second.bundle);
    if (secondChange.kind !== "configuration")
      throw new Error("expected configuration");
    expect(secondChange.configuration).not.toHaveProperty("hqAccountRef");
    expect(secondChange.configuration).toMatchObject({
      datasets: ["business"],
      menuVersion: 1,
    });
  });

  it("能力版本比较与配置辅助函数按契约", () => {
    expect(supportsMenuDatasets(capability)).toBe(true);
    expect(supportsMenuDatasets({ ...capability, version: "1.10.0" })).toBe(
      true,
    );
    expect(supportsMenuDatasets({ ...capability, version: "1.1.9" })).toBe(
      false,
    );
    expect(supportsMenuDatasets({ ...capability, id: "other" })).toBe(false);
    const next = applyDailyScope(daily(), {
      storeNames: ["门店A"],
      datasets: ["business", "item_sales"],
    });
    expect(next.menuVersion).toBe(1);
    expect(dailyScopeOf(next)).toEqual({
      storeNames: ["门店A"],
      datasets: ["business", "item_sales"],
    });
  });

  it("周更资料显示适用范围、来源账号与检查状态", () => {
    renderWithText(
      <WeeklyUpdates
        client={{ orgId: "org-1", csrfToken: "synthetic" }}
        workflowId="wf-daily-1"
        accounts={[
          {
            product: "meituan_erp",
            accountRef: "erp-main",
            displayName: "管家账号",
            sourceEnterpriseName: "示例企业",
          },
        ]}
        updates={[
          {
            dataset: "store_dish_catalog",
            accountRef: "erp-main",
            storeName: "门店A",
            weekStart: "2026-12-14",
            status: "confirmed",
            checkedAt: "2026-12-15T01:00:00.000Z",
          },
          {
            dataset: "cost_cards",
            accountRef: "erp-main",
            weekStart: "2026-12-14",
            status: "failed",
            lastConfirmedAt: "2026-12-08T01:00:00.000Z",
          },
          {
            dataset: "dish_catalog",
            accountRef: "erp-main",
            weekStart: "2026-12-14",
            status: "due",
          },
        ]}
      />,
    );
    expect(screen.getByText("门店菜品库")).toBeInTheDocument();
    expect(screen.getAllByText(/集团总部/)).toHaveLength(2);
    expect(screen.getAllByText(/本周已完成/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/待补做/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/需处理/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/最近检查时间/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/管家账号 · erp-main/)).toHaveLength(3);
    expect(screen.getByText(/上次成功时间/)).toHaveTextContent("2026/12/8");
  });

  it("总部账号单独引用", () => {
    const accountRef = "hq";
    const configuration = daily({
      datasets: ["dish_catalog"],
      hqAccountRef: accountRef,
      menuVersion: 1,
    });
    const view = dailyView({ configuration });
    const bundle = {
      views: { "meituan-daily-ingestion": view },
      integration: view.integration,
      needsConfiguration: false,
    };
    expect(
      sourceAccountReferences(bundle, {
        product: "meituan_erp",
        accountRef,
        displayName: "HQ",
        sourceEnterpriseName: "Enterprise",
      }),
    ).toMatchObject([{ list: "hqAccountRef" }]);
  });

  it.each([
    ["1.0.19", "0.34.0", false],
    ["1.1.0", "0.31.9", false],
    ["1.1.0", "0.32.0", true],
    ["1.1.14", "0.32.0", true],
    ["1.2.0", "0.33.9", false],
    ["1.2.0", "0.34.0", true],
    ["1.3.0", "0.34.0", false],
    ["1.3.0", "0.35.0", true],
    ["1.3.14", "0.34.1", false],
    ["1.10.0", "0.33.0", false],
    ["2.0.0", "0.40.0", true],
    ["1.2.0-rc.1", "0.34.0", false],
    ["1.3", "0.34.0", false],
    ["1.3.14", "0.34.0-beta", false],
  ])(
    "菜单数据源任务包 %s 与客户端 %s 兼容性为 %s",
    (workflowPackageVersion, launcherVersion, expected) => {
      expect(
        supportsMenuInstallation({ workflowPackageVersion, launcherVersion }),
      ).toBe(expected);
    },
  );

  it("服务端预发布版本不开放菜单数据源", () => {
    expect(supportsMenuDatasets({ ...capability, version: "1.2.0-rc.1" })).toBe(
      false,
    );
  });
});
