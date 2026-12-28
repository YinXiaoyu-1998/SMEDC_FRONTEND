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
const mixedRow = {
  storeId,
  day,
  departmentId,
  departmentName: "前厅",
  bucket: "11:00–12:00",
  source: "lecai",
  coverage: "partial",
  warnings: ["incomplete_punches", "unknown_hours"],
  unknownPeople: 1,
  unassigned: false,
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
} satisfies WorkforceResult<"labor_efficiency">["rows"][number];
const result: WorkforceResult<"labor_efficiency"> = {
  action: "labor_efficiency",
  rows: [
    mixedRow,
    {
      ...mixedRow,
      departmentId: null,
      departmentName: null,
      unassigned: true,
      warnings: ["unknown_hours", "unassigned_sales"],
      sales: 27,
      people: null,
      seconds: null,
    },
    {
      ...mixedRow,
      bucket: "12:00–13:00",
      warnings: ["zero_hours"],
      unknownPeople: 0,
      people: 0,
      seconds: 0,
    },
  ],
  totals: {
    sales: 600,
    orders: 3,
    people: 3,
    seconds: 21600,
    unknownPeople: 1,
    salesPerHour: null,
    ordersPerHour: null,
    salesPerPerson: null,
    ordersPerPerson: null,
    coverage: "partial",
    storeDays: 1,
    availableStoreDays: 1,
  },
  warnings: ["incomplete_punches", "unassigned_sales", "unknown_hours"],
  nextCursor: "1." + "a".repeat(64),
};

afterEach(() => vi.unstubAllGlobals());

it("queries department and hour together, keeps source metrics, and removes them when access is revoked", async () => {
  const queries: unknown[] = [];
  let revoked = false;
  let completeFirstQuery = () => {};
  const firstQuery = new Promise<void>((resolve) => {
    completeFirstQuery = resolve;
  });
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
        if (queries.length === 1) await firstQuery;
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
  const button = screen.getByRole("button", { name: "查询人效" });
  fireEvent.click(button);
  await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
  expect(button).toBeDisabled();
  fireEvent.click(button);
  fireEvent.submit((button as HTMLButtonElement).form!);
  expect(queries).toHaveLength(1);
  completeFirstQuery();
  const table = within(await screen.findByRole("table", { name: "人效结果" }));
  const row = within(table.getByRole("row", { name: /前厅.*已核实小计/ }));
  expect(row.getByText("乐才 · 部分覆盖")).toBeVisible();
  expect(row.getByRole("cell", { name: "1.5（已核实小计）" })).toBeVisible();
  expect(row.getByText("工时未知 1 人")).toBeVisible();
  const unassigned = within(
    table.getByRole("row", { name: /待归属（合计之外）/ }),
  );
  expect(unassigned.getByRole("cell", { name: "27" })).toBeVisible();
  expect(unassigned.getAllByRole("cell", { name: "—" })).toHaveLength(7);
  const noActivity = within(table.getByRole("row", { name: /12:00–13:00/ }));
  expect(noActivity.getAllByRole("cell", { name: "0" })).toHaveLength(3);
  expect(row.getByRole("cell", { name: "0" })).toBeVisible();
  expect(row.getAllByRole("cell", { name: "—" }).length).toBeGreaterThan(0);
  const catalogTip = screen.getByText(/请先核对菜品库读取权限和菜品匹配/);
  expect(catalogTip).toHaveTextContent("企业智脑菜品库");
  expect(within(catalogTip).queryByRole("link")).toBeNull();
  fireEvent.click(row.getByText("核对依据"));
  expect(row.getByText("待归属销售额")).toBeVisible();
  expect(row.getByText("27")).toBeVisible();
  const totals = screen.getByRole("region", { name: "查询范围合计" });
  expect(totals).toHaveTextContent("600");
  expect(totals).toHaveTextContent("6（已核实小计）");
  expect(totals).toHaveTextContent("工时未知人日");
  expect(totals).not.toHaveTextContent("27");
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

  revoked = false;
  fireEvent.change(screen.getByRole("combobox", { name: "时段" }), {
    target: { value: "day" },
  });
  fireEvent.click(button);
  await waitFor(() => expect(queries[2]).toMatchObject({ grain: "day" }));
  expect(await screen.findByRole("table", { name: "人效结果" })).toBeVisible();
});
