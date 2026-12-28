import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import { newestLecaiStartDay, prepareLecaiDraft } from "./lecaiConfiguration";
import type { LecaiConfiguration, LecaiDiscovery } from "./model";
import {
  createWorkflowApi,
  dailyConfiguration,
  dailyView,
  defaultStores,
} from "./testFixtures";

const storeId = "06ba07b2-59bf-49ab-be19-6f50b8443a79";
const otherStoreId = "14dbdd1b-af5e-42b9-8541-dc3d1b13568e";
const departmentId = "23bb5483-6eb4-4d12-86a3-96ba7596f506";
const installationId = "private-installation-id";
const companyRef = "private-company-ref";
const legacyAccount = "private-legacy-account";
const company = "示例餐饮";
const frontPath = company + "/门店A";
const expressPath = company + "/一号店外卖组";
const departmentPath = frontPath + "/服务组";

afterEach(() => vi.unstubAllGlobals());

function discovery(): LecaiDiscovery {
  return {
    companyRef,
    companyName: company,
    installationId,
    deviceAlias: "总部运行电脑",
    operatorName: "陈主管",
    discoveredAt: new Date().toISOString(),
    stores: [
      {
        code: "private-code-A",
        path: frontPath,
        departments: [departmentPath],
      },
      { code: "private-code-X", path: expressPath, departments: [] },
      {
        code: "private-code-east",
        path: company + "/东区/门店B",
        departments: [],
      },
      {
        code: "private-code-west",
        path: company + "/西区/门店B",
        departments: [],
      },
    ],
  };
}

function installWorkflow({
  source,
  observed = null,
}: {
  source?: LecaiConfiguration;
  observed?: LecaiDiscovery | null;
} = {}) {
  const original = dailyView();
  let reported = observed;
  const api = createWorkflowApi({
    views: [
      dailyView({
        assignedInstallationId: installationId,
        capability: { ...original.capability, lecai: true },
        configuration: {
          ...dailyConfiguration(),
          ...(source ? { lecai: source } : {}),
        },
      }),
    ],
    stores: defaultStores.map((store) => ({
      ...store,
      storeId: store.name === "门店A" ? storeId : otherStoreId,
    })),
  });
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/directory/list_directory"))
        return jsonResponse({
          enterpriseKey: original.enterpriseKey,
          enterpriseName: "示例企业",
          stores: [
            { storeId, name: "门店A", status: "confirmed", version: "0" },
          ],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "0" },
          ],
        });
      if (url.endsWith("/workflows/get_enterprise_workflow"))
        return jsonResponse({
          ...api.state.views[0],
          lecaiDiscovery: reported,
        });
      return api.fetchMock(input, init);
    },
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/workflows/enterprise-1"],
  });
  return {
    ...api,
    report: (discovered: LecaiDiscovery) => {
      reported = discovered;
    },
  };
}

async function edit() {
  const button = await screen.findByRole("button", { name: "编辑 乐才考勤" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  return within(screen.getByRole("dialog", { name: "编辑 · 乐才考勤" }));
}

async function openReview(dialog: ReturnType<typeof within>) {
  fireEvent.click(dialog.getByRole("button", { name: "预览影响" }));
  return dialog.findByRole("button", { name: "确认本次变更" });
}

it("refreshes the assigned host discovery, maps Lecai stores, and previews business names only", async () => {
  const api = installWorkflow();
  const editButton = await screen.findByRole("button", {
    name: "编辑 乐才考勤",
  });
  expect(editButton).toBeDisabled();
  expect(
    screen.getByRole("button", { name: "复制给智能体的指令" }),
  ).toBeVisible();
  expect(screen.getByText("等待指定电脑读取乐才门店。")).toBeVisible();

  const refresh = screen.getByRole("button", { name: "刷新乐才门店" });
  await waitFor(() => expect(refresh).toBeEnabled());
  api.report(discovery());
  fireEvent.click(refresh);
  expect(await screen.findByText("陈主管")).toBeVisible();
  expect(screen.getByText("总部运行电脑")).toBeVisible();
  const dialog = await edit();
  const activation = dialog.getByRole("checkbox", { name: "启用乐才考勤同步" });
  expect(activation).not.toBeChecked();
  fireEvent.click(activation);

  const front = dialog.getByRole("checkbox", { name: "同步 门店A" });
  const express = dialog.getByRole("checkbox", { name: "同步 一号店外卖组" });
  const frontTarget = dialog.getByRole("combobox", {
    name: "门店A · 企业智脑门店",
  });
  const expressTarget = dialog.getByRole("combobox", {
    name: "一号店外卖组 · 企业智脑门店",
  });
  expect(front).not.toBeChecked();
  expect(express).not.toBeChecked();
  expect(frontTarget).toHaveValue(storeId);
  expect(expressTarget).toHaveValue("");
  expect(express).toBeDisabled();
  expect(
    dialog.getByRole("checkbox", { name: "同步 示例餐饮 / 东区 / 门店B" }),
  ).toBeInTheDocument();
  expect(
    dialog.getByRole("checkbox", { name: "同步 示例餐饮 / 西区 / 门店B" }),
  ).toBeInTheDocument();
  fireEvent.click(front);
  fireEvent.change(expressTarget, { target: { value: storeId } });
  fireEvent.click(express);
  fireEvent.click(dialog.getByText("更多设置"));
  expect(dialog.getByLabelText(/开始使用日/)).toHaveValue(
    newestLecaiStartDay(),
  );
  fireEvent.change(dialog.getByLabelText(/开始使用日/), {
    target: { value: "2026-12-28" },
  });
  fireEvent.change(dialog.getByLabelText(/最后使用日/), {
    target: { value: "2027-01-02" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "添加映射" }));
  fireEvent.change(dialog.getByLabelText(/乐才部门/), {
    target: { value: departmentPath },
  });
  fireEvent.change(dialog.getByLabelText(/企业智脑标准部门/), {
    target: { value: departmentId },
  });
  fireEvent.click(dialog.getByRole("button", { name: "添加映射" }));
  const provider = dialog
    .getAllByRole("combobox", { name: "来源平台" })
    .at(-1)!;
  fireEvent.change(provider, { target: { value: "meituan" } });
  fireEvent.change(dialog.getByLabelText(/美团出品部门/), {
    target: { value: "外卖档口" },
  });
  const standards = dialog.getAllByLabelText(/企业智脑标准部门/);
  fireEvent.change(standards.at(-1)!, { target: { value: departmentId } });

  const confirm = await openReview(dialog);
  const review = screen.getByRole("dialog");
  for (const id of [
    companyRef,
    legacyAccount,
    storeId,
    installationId,
    "private-code-A",
    departmentId,
  ]) {
    expect(review.textContent).not.toContain(id);
  }
  expect(review).toHaveTextContent(company);
  expect(review).toHaveTextContent("2027-01-02");
  expect(
    api.calls.some(({ url }) => url.endsWith("/save_enterprise_workflow")),
  ).toBe(false);
  fireEvent.click(confirm);
  await screen.findByText("已保存。");

  const lecai: LecaiConfiguration = {
    companyRef,
    companyName: company,
    stores: [
      {
        storeId,
        storeName: "门店A",
        paths: [frontPath, expressPath],
        orgCodes: ["private-code-A", "private-code-X"],
        fromDay: "2026-12-28",
        untilDay: "2027-01-02",
      },
    ],
    departments: [
      { provider: "lecai", path: departmentPath, departmentId },
      { provider: "meituan", path: "外卖档口", departmentId },
    ],
  };
  const saved = api.state.views[0]?.configuration;
  expect(saved).toMatchObject({ lecai });
  expect(saved).not.toHaveProperty("lecai.accountRef");

  fireEvent.click(screen.getByRole("button", { name: "编辑 采集范围" }));
  const meituan = within(
    screen.getByRole("dialog", { name: "编辑 · 采集范围" }),
  );
  fireEvent.click(meituan.getByRole("checkbox", { name: "菜品销售" }));
  fireEvent.click(meituan.getByRole("button", { name: "保存" }));
  await waitFor(() =>
    expect(api.state.views[0]?.configuration).toMatchObject({
      datasets: ["business", "dishes"],
      lecai,
    }),
  );
});

it("preserves unread legacy paths and permits removal and disabling without a new directory", async () => {
  const source: LecaiConfiguration = {
    companyRef,
    accountRef: legacyAccount,
    companyName: company,
    stores: [
      {
        storeId,
        storeName: "门店A",
        fromDay: "2026-12-25",
        paths: [frontPath, expressPath],
      },
      {
        storeId: otherStoreId,
        storeName: "门店B",
        fromDay: "2026-12-25",
        paths: [company + "/另一区域"],
      },
    ],
    departments: [],
  };
  const api = installWorkflow({ source });
  const dialog = await edit();
  fireEvent.click(
    dialog.getByRole("checkbox", { name: "同步 已保存的乐才门店 2" }),
  );
  const confirm = await openReview(dialog);
  const review = screen.getByRole("dialog");
  expect(review.textContent).not.toContain(companyRef);
  expect(review.textContent).not.toContain(legacyAccount);
  fireEvent.click(confirm);
  await screen.findByText("已保存。");
  expect(api.state.views[0]?.configuration).toMatchObject({
    lecai: {
      ...source,
      stores: [{ ...source.stores[0], paths: [frontPath] }, source.stores[1]],
    },
  });

  const reopen = await edit();
  fireEvent.click(reopen.getByRole("checkbox", { name: "启用乐才考勤同步" }));
  fireEvent.click(await openReview(reopen));
  await waitFor(() =>
    expect(api.state.views[0]?.configuration).toMatchObject({
      lecai: { ...source, stores: [] },
    }),
  );
});

it("defaults to seven completed Shanghai dates through yesterday", () => {
  expect(newestLecaiStartDay(new Date("2027-01-05T16:00:00Z"))).toBe(
    "2026-12-30",
  );
});

it("upgrades a fully observed legacy group without altering saved codes or losing unread paths", () => {
  const source: LecaiConfiguration = {
    companyRef,
    accountRef: legacyAccount,
    stores: [
      {
        storeId,
        storeName: "门店A",
        fromDay: "2026-12-25",
        paths: [frontPath],
      },
      {
        storeId: otherStoreId,
        storeName: "门店B",
        fromDay: "2026-12-25",
        paths: [expressPath, company + "/旧门店"],
        orgCodes: ["original-express-code", "original-old-code"],
      },
    ],
    departments: [],
  };
  const saved = prepareLecaiDraft(source, source, discovery());
  expect(saved).toMatchObject({
    ...source,
    companyName: company,
    stores: [
      { ...source.stores[0], orgCodes: ["private-code-A"] },
      source.stores[1],
    ],
  });
});
