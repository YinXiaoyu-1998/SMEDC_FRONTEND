import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { workforceQueryBodySchema } from "@/api/generated/contract";
import { employeeSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import type { WorkforceResult } from "./api";

const storeId = "06ba07b2-59bf-49ab-be19-6f50b8443a79";
const departmentId = "23bb5483-6eb4-4d12-86a3-96ba7596f506";
const day = "2026-12-27";
const result: WorkforceResult<"labor_efficiency"> = {
  action: "labor_efficiency",
  rows: [
    {
      storeId,
      day,
      departmentId,
      departmentName: "前厅",
      bucket: "11:00–12:00",
      source: "lecai",
      coverage: "partial",
      warnings: ["incomplete_punches", "unassigned_sales"],
      version: "v3",
      sales: 0,
      orders: null,
      people: 2,
      seconds: 5400,
      plannedSeconds: 7200,
      dueSeconds: null,
      locatedSeconds: 5400,
      completePeople: 1,
      unassignedSeconds: 0,
      unlocatedSeconds: 1800,
      unassignedSales: 27,
      salesDifference: null,
      orderDifference: null,
      missingTimeOrders: 0,
      salesPerHour: null,
      ordersPerHour: null,
      salesPerPerson: null,
      ordersPerPerson: null,
    },
  ],
  totals: {
    sales: 600,
    orders: 3,
    people: 3,
    seconds: 21600,
    salesPerHour: 100,
    ordersPerHour: 0.5,
    salesPerPerson: 200,
    ordersPerPerson: 1,
    coverage: "partial",
    storeDays: 1,
    availableStoreDays: 1,
  },
  warnings: ["incomplete_punches", "unassigned_sales"],
  nextCursor: "1." + "a".repeat(64),
};

afterEach(() => vi.unstubAllGlobals());

it("queries department and hour together, keeps source metrics, and removes them when access is revoked", async () => {
  const queries: unknown[] = [];
  let revoked = false;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith("/workforce/context"))
        return jsonResponse({
          today: day,
          enterprises: [
            {
              enterpriseKey: "example",
              enterpriseName: "示例企业",
              stores: [{ storeId, name: "一号店", businessDate: day }],
              self: null,
            },
          ],
        });
      if (url.endsWith("/directory/list_directory"))
        return jsonResponse({
          enterpriseKey: "example",
          enterpriseName: "示例企业",
          stores: [],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "1" },
          ],
        });
      if (url.endsWith("/workforce/query")) {
        queries.push(
          workforceQueryBodySchema.parse(JSON.parse(String(init?.body))),
        );
        return revoked
          ? jsonResponse(
              {
                error: {
                  code: "WORKFORCE_FORBIDDEN",
                  message: "Access revoked",
                },
              },
              403,
            )
          : jsonResponse(result);
      }
      return jsonResponse({}, 500);
    }),
  );
  renderApp({
    session: employeeSession,
    initialEntries: ["/workforce/efficiency"],
  });
  fireEvent.change(await screen.findByRole("combobox", { name: "时段" }), {
    target: { value: "hour" },
  });
  fireEvent.click(screen.getByRole("checkbox", { name: "按标准部门查看" }));
  fireEvent.click(await screen.findByRole("checkbox", { name: "前厅" }));
  fireEvent.click(screen.getByRole("button", { name: "查询人效" }));
  const table = within(await screen.findByRole("table", { name: "人效结果" }));
  expect(table.getByText("乐才 · 部分覆盖")).toBeVisible();
  const row = within(table.getByRole("row", { name: /一号店/ }));
  expect(row.getByRole("cell", { name: "0" })).toBeVisible();
  expect(row.getAllByRole("cell", { name: "—" }).length).toBeGreaterThan(0);
  const catalogTip = screen.getByText(/请先核对菜品库读取权限和菜品匹配/);
  expect(catalogTip).toHaveTextContent("企业智脑菜品库");
  expect(within(catalogTip).queryByRole("link")).toBeNull();
  fireEvent.click(row.getByText("核对依据"));
  expect(row.getByText("待归属销售额")).toBeVisible();
  expect(row.getByText("27")).toBeVisible();
  expect(
    screen.getByRole("region", { name: "查询范围合计" }),
  ).toHaveTextContent("600");
  expect(queries[0]).toEqual({
    action: "labor_efficiency",
    enterpriseKey: "example",
    storeIds: [storeId],
    startDate: day,
    endDate: day,
    grain: "hour",
    byDepartment: true,
    departmentIds: [departmentId],
  });

  revoked = true;
  fireEvent.click(screen.getByRole("button", { name: "下一页" }));
  await waitFor(() =>
    expect(queries[1]).toMatchObject({ cursor: result.nextCursor }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "当前权限或身份已变更",
  );
  expect(screen.queryByRole("region", { name: "查询范围合计" })).toBeNull();
  expect(screen.queryByRole("table", { name: "人效结果" })).toBeNull();
});
