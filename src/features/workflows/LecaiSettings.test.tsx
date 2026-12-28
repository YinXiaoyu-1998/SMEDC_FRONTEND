import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import {
  earliestLecaiStartDay,
  groupSuggestions,
  flattenSuggestions,
  prepareLecaiDraft,
  shanghaiLecaiDay,
} from "./lecaiConfiguration";
import { listWorkflowPage } from "./api";
import type { LecaiConfiguration, LecaiDiscovery } from "./model";
import {
  createWorkflowApi,
  dailyConfiguration,
  dailyView,
  defaultStores,
  previewResponse,
  type WorkflowApiOptions,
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
  departmentStatus = "active",
  prepare,
}: {
  source?: LecaiConfiguration;
  observed?: LecaiDiscovery | null;
  departmentStatus?: "active" | "retired";
  prepare?: WorkflowApiOptions["prepare"];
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
    ...(prepare ? { prepare } : {}),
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
            {
              departmentId,
              name: "前厅",
              status: departmentStatus,
              version: "0",
            },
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
  const startInput = dialog.getByLabelText(/开始使用日/);
  expect(startInput).toHaveValue(earliestLecaiStartDay());
  expect(startInput).toHaveAttribute("min", earliestLecaiStartDay());
  fireEvent.change(startInput, { target: { value: "1900-01-01" } });
  expect(dialog.getByRole("button", { name: "预览影响" })).toBeDisabled();
  const fromDay = shanghaiLecaiDay();
  const untilDay = new Date(Date.parse(fromDay) + 5 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  fireEvent.change(startInput, { target: { value: fromDay } });
  fireEvent.change(dialog.getByLabelText(/最后使用日/), {
    target: { value: untilDay },
  });
  fireEvent.click(dialog.getByRole("button", { name: "添加部门建议" }));
  fireEvent.click(
    dialog.getByRole("checkbox", { name: "示例餐饮 / 门店A / 服务组" }),
  );
  fireEvent.change(dialog.getByLabelText(/企业智脑标准部门/), {
    target: { value: departmentId },
  });
  expect(dialog.getByText("员工部门建议（可选）")).toBeVisible();
  expect(dialog.queryByRole("combobox", { name: "来源平台" })).toBeNull();
  expect(dialog.queryByRole("textbox", { name: "美团出品部门" })).toBeNull();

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
  expect(review).toHaveTextContent(untilDay);
  expect(review).toHaveTextContent("员工部门建议（可选）");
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
        fromDay,
        untilDay,
      },
    ],
    departments: [{ path: departmentPath, departmentId }],
  };
  const saved = api.state.views[0]?.configuration;
  expect(saved).toMatchObject({ lecai });
  expect(
    saved?.type === "meituan-daily-ingestion"
      ? saved.lecai?.departments
      : undefined,
  ).toEqual([{ path: departmentPath, departmentId }]);
  expect(saved).not.toHaveProperty("lecai.accountRef");
  for (const ending of [
    "/list_enterprise_workflows",
    "/prepare_enterprise_workflow_change",
    "/save_enterprise_workflow",
  ]) {
    expect(
      api.calls.find(({ url }) => url.endsWith(ending))?.body,
    ).toMatchObject({ lecaiAware: true });
  }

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

it("preserves unread paths and disables with a retired department suggestion", async () => {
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
    departments: [{ path: departmentPath, departmentId }],
  };
  const api = installWorkflow({ source, departmentStatus: "retired" });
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

it("selects departments across three stores, preserves hidden checks and round-trips one rule per path", async () => {
  const catalog = discovery();
  const paths = catalog.stores.slice(0, 3).map((row) => row.path + "/烧烤部");
  paths.forEach((path, index) => {
    catalog.stores[index]!.departments.push(path);
  });
  const api = installWorkflow({ observed: catalog });
  const dialog = await edit();
  fireEvent.click(dialog.getByRole("checkbox", { name: "启用乐才考勤同步" }));
  fireEvent.click(dialog.getByRole("checkbox", { name: "同步 门店A" }));
  const add = dialog.getByRole("button", { name: "添加部门建议" });
  fireEvent.click(add);
  const first = within(dialog.getByRole("group", { name: "部门建议 1" }));
  const search = first.getByRole("searchbox");
  const filter = (value: string) =>
    fireEvent.change(search, { target: { value } });
  filter("烧烤");
  fireEvent.click(first.getByRole("button", { name: "选中搜索结果（3）" }));
  expect(first.getByText("已选 3 个乐才部门")).toBeVisible();
  filter("门店A");
  const box = first.getByRole("checkbox", { name: /门店A .*烧烤部/ });
  fireEvent.click(box);
  expect(first.getByText("已选 2 个乐才部门")).toBeVisible();
  fireEvent.click(box);
  filter("没有这个门店");
  expect(first.getByRole("status")).toHaveTextContent("没有匹配");
  expect(dialog.getByRole("button", { name: "预览影响" })).toBeDisabled();
  fireEvent.change(first.getByRole("combobox"), {
    target: { value: departmentId },
  });
  fireEvent.click(add);
  const second = within(dialog.getByRole("group", { name: "部门建议 2" }));
  expect(
    second.getByRole("checkbox", { name: /门店A .*烧烤部/ }),
  ).toBeDisabled();
  fireEvent.click(second.getByRole("button", { name: "移除建议" }));
  const confirm = await openReview(dialog);
  const review = screen.getByRole("dialog");
  for (const path of paths)
    expect(review).toHaveTextContent(path.split("/").join(" / "));
  fireEvent.click(confirm);
  await screen.findByText("已保存。");
  const saved = api.state.views[0]?.configuration;
  const rules =
    saved?.type === "meituan-daily-ingestion"
      ? saved.lecai?.departments
      : undefined;
  expect(rules).toHaveLength(3);
  expect(rules).toEqual(
    expect.arrayContaining(paths.map((path) => ({ path, departmentId }))),
  );
  const again = await edit();
  expect(again.getByText("已选 3 个乐才部门")).toBeVisible();
  expect(again.getByRole("button", { name: "预览影响" })).toBeDisabled();
  fireEvent.click(again.getByText("已选 3 个乐才部门"));
  const savedChoice = await again.findByRole("checkbox", {
    name: "示例餐饮 / 一号店外卖组 / 烧烤部",
  });
  expect(savedChoice).toBeChecked();
  fireEvent.click(savedChoice);
  expect(again.getByText("已选 2 个乐才部门")).toBeVisible();
  fireEvent.click(await openReview(again));
  await waitFor(() => {
    const updated = api.state.views[0]?.configuration;
    if (updated?.type !== "meituan-daily-ingestion")
      throw Error("Expected daily workflow");
    expect(updated.lecai?.departments).toHaveLength(2);
    expect(updated.lecai?.departments.map((row) => row.path)).not.toContain(
      paths[1],
    );
  });
});

it("preserves interleaved historical suggestions when grouping by department", () => {
  const previous = [
    { path: "A", departmentId },
    { path: "B", departmentId: "other" },
    { path: "C", departmentId },
  ];
  const grouped = groupSuggestions(previous);
  expect(grouped.map((group) => group.paths)).toEqual([["A", "C"], ["B"]]);
  expect(flattenSuggestions(grouped, previous)).toEqual(previous);
});

it("defaults to seven completed Shanghai dates through yesterday", () => {
  expect(earliestLecaiStartDay(new Date("2027-01-05T16:00:00Z"))).toBe(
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

it("shows the effective start date returned by the server before saving", async () => {
  const effectiveStart = shanghaiLecaiDay();
  installWorkflow({
    observed: discovery(),
    prepare: (body) => {
      const change = body.change;
      if (
        change.kind !== "configuration" ||
        change.configuration.type !== "meituan-daily-ingestion" ||
        !change.configuration.lecai
      )
        return undefined;
      return previewResponse({
        ...body,
        change: {
          ...change,
          configuration: {
            ...change.configuration,
            lecai: {
              ...change.configuration.lecai,
              stores: change.configuration.lecai.stores.map((store) => ({
                ...store,
                fromDay: effectiveStart,
              })),
            },
          },
        },
      });
    },
  });
  const dialog = await edit();
  fireEvent.click(dialog.getByRole("checkbox", { name: "启用乐才考勤同步" }));
  fireEvent.click(dialog.getByRole("checkbox", { name: "同步 门店A" }));
  await openReview(dialog);
  expect(dialog.getByText(effectiveStart)).toBeVisible();
  expect(dialog.queryByText(earliestLecaiStartDay())).toBeNull();
});

it("retries an older list route only when request validation rejects the extra field", async () => {
  const api = createWorkflowApi();
  const requests: unknown[] = [];
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      requests.push(body);
      if (body.lecaiAware)
        return jsonResponse(
          {
            error: {
              code: "WEB_API_INVALID_REQUEST",
              message: "请求参数无效：body",
            },
          },
          400,
        );
      return api.fetchMock(input, init);
    },
  );
  const body = { enterpriseKey: "enterprise-1", limit: 100 };
  const page = await listWorkflowPage(
    { orgId: "org-1", csrfToken: "csrf" },
    body,
  );
  expect(page.workflows).toHaveLength(1);
  expect(requests).toEqual([{ ...body, lecaiAware: true }, body]);
});
