import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import { createWorkflowApi, dailyView, defaultStores } from "./testFixtures";

const storeId = "06ba07b2-59bf-49ab-be19-6f50b8443a79";
const departmentId = "23bb5483-6eb4-4d12-86a3-96ba7596f506";

afterEach(() => vi.unstubAllGlobals());

it("previews a Lecai scope and preserves it when editing the Meituan datasets", async () => {
  const original = dailyView();
  const api = createWorkflowApi({
    views: [dailyView({ capability: { ...original.capability, lecai: true } })],
    stores: defaultStores.map((store) => ({
      ...store,
      storeId:
        store.name === "门店A"
          ? storeId
          : "14dbdd1b-af5e-42b9-8541-dc3d1b13568e",
    })),
  });
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith("/directory/list_directory"))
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
      return api.fetchMock(input, init);
    },
  );

  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/workflows/enterprise-1"],
  });
  fireEvent.click(await screen.findByRole("button", { name: "编辑 乐才考勤" }));
  const dialog = within(
    screen.getByRole("dialog", { name: "编辑 · 乐才考勤" }),
  );
  fireEvent.change(dialog.getByLabelText(/乐才来源企业引用/), {
    target: { value: "lecai-stable-company" },
  });
  fireEvent.change(dialog.getByLabelText(/乐才账号引用/), {
    target: { value: "lecai-local-profile" },
  });
  expect(dialog.getByRole("checkbox", { name: "门店A" })).not.toBeChecked();
  expect(dialog.getByRole("checkbox", { name: "门店B" })).not.toBeChecked();
  fireEvent.click(dialog.getByRole("checkbox", { name: "门店A" }));
  fireEvent.change(dialog.getByLabelText(/乐才门店组织路径/), {
    target: { value: "示例集团/一号店\n示例集团/一号店外卖组" },
  });
  fireEvent.change(dialog.getByLabelText(/^生效营业日/), {
    target: { value: "2026-12-28" },
  });
  fireEvent.click(await dialog.findByRole("button", { name: "添加映射" }));
  fireEvent.change(dialog.getByLabelText(/来源部门/), {
    target: { value: "示例集团/一号店/服务组" },
  });
  fireEvent.change(dialog.getByLabelText(/SMEDC 标准部门/), {
    target: { value: departmentId },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览影响" }));
  const confirm = await dialog.findByRole("button", { name: "确认本次变更" });
  expect(
    api.calls.some(({ url }) => url.endsWith("/save_enterprise_workflow")),
  ).toBe(false);
  fireEvent.click(confirm);
  await screen.findByText("已保存。");
  const lecai = {
    companyRef: "lecai-stable-company",
    accountRef: "lecai-local-profile",
    stores: [
      {
        storeId,
        storeName: "门店A",
        paths: ["示例集团/一号店", "示例集团/一号店外卖组"],
        fromDay: "2026-12-28",
      },
    ],
    departments: [
      { provider: "lecai", path: "示例集团/一号店/服务组", departmentId },
    ],
  };
  expect(api.state.views[0]?.configuration).toMatchObject({ lecai });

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
