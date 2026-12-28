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
  sales: 918273,
  orders: 4567,
  people: 2,
  seconds: 5400,
  plannedSeconds: 7200,
  dueSeconds: null,
  locatedSeconds: 5400,
  completePeople: 1,
  unassignedSeconds: 0,
  unlocatedSeconds: 1800,
  unassignedSales: 13579,
  salesDifference: 24680,
  orderDifference: 1123,
  missingTimeOrders: 57,
  salesPerHour: 7654.32,
  ordersPerHour: 321.5,
  salesPerPerson: 9876.54,
  ordersPerPerson: 432.1,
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
      warnings: [
        "unknown_hours",
        "unassigned_sales",
        "missing_business",
        "sales_mismatch",
      ],
      sales: 36127,
      orders: 2468,
      people: null,
      seconds: null,
    },
    {
      ...mixedRow,
      bucket: "12:00–13:00",
      warnings: ["zero_hours", "unverified_order"],
      unknownPeople: 0,
      people: 0,
      seconds: 0,
      sales: 55555,
      orders: 6666,
    },
  ],
  totals: {
    sales: 919999,
    orders: 8888,
    people: 3,
    seconds: 21600,
    unknownPeople: 1,
    salesPerHour: 5555.5,
    ordersPerHour: 444.4,
    salesPerPerson: 3333.3,
    ordersPerPerson: 222.2,
    coverage: "partial",
    storeDays: 1,
    availableStoreDays: 1,
  },
  warnings: [
    "incomplete_punches",
    "unassigned_sales",
    "missing_business",
    "sales_mismatch",
    "unknown_order",
    "period_uncertain",
    "unknown_hours",
    "identity_pending",
  ],
  nextCursor: "1." + "a".repeat(64),
};

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("shows attendance hours only, keeps coverage and warnings, and removes results when access is revoked", async () => {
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
  const view = renderApp({
    session: employeeSession,
    initialEntries: ["/workforce/efficiency"],
  });
  const grainSelect = await screen.findByRole("combobox", {
    name: "统计时段",
  });
  expect(screen.getByRole("heading", { name: "考勤工时统计" })).toBeVisible();
  expect(screen.getByRole("link", { name: "考勤工时统计" })).toBeVisible();
  expect(
    within(grainSelect)
      .getAllByRole("option")
      .map((option) => option.textContent),
  ).toEqual(["按日", "半小时", "按小时"]);
  expect(
    within(grainSelect).queryByRole("option", { name: "餐段" }),
  ).toBeNull();
  fireEvent.change(grainSelect, {
    target: { value: "hour" },
  });
  fireEvent.click(screen.getByRole("checkbox", { name: "按标准部门查看" }));
  fireEvent.click(await screen.findByRole("checkbox", { name: "前厅" }));
  const button = screen.getByRole("button", { name: "查询工时" });
  fireEvent.click(button);
  await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
  expect(button).toBeDisabled();
  fireEvent.click(button);
  fireEvent.submit((button as HTMLButtonElement).form!);
  expect(queries).toHaveLength(1);
  completeFirstQuery();
  const table = within(
    await screen.findByRole("table", { name: "考勤工时结果" }),
  );
  const row = within(table.getByRole("row", { name: /前厅.*已核实小计/ }));
  expect(row.getByText("乐才 · 部分覆盖")).toBeVisible();
  expect(row.getByRole("cell", { name: "1.5（已核实小计）" })).toBeVisible();
  expect(row.getByRole("cell", { name: "2（已核实小计）" })).toBeVisible();
  expect(row.getByText("工时未知 1 人")).toBeVisible();
  const unassigned = within(
    table.getByRole("row", { name: /待归属（合计之外）/ }),
  );
  expect(unassigned.getAllByRole("cell", { name: "—" })).toHaveLength(2);
  const noActivity = within(table.getByRole("row", { name: /12:00–13:00/ }));
  expect(noActivity.getAllByRole("cell", { name: "0" })).toHaveLength(2);
  // Even an older backend can return populated sales fields, including in details.
  expect(view.container).not.toHaveTextContent(/销售额|订单|菜品库|餐段/);
  expect(table.getAllByRole("columnheader")).toHaveLength(4);
  expect(view.container).not.toHaveTextContent(
    /918,?273|919,?999|13,?579|321\.5/,
  );
  expect(screen.getByText("部分员工身份待核对。")).toBeVisible();
  expect(screen.getAllByText("部分打卡区间不完整。").length).toBeGreaterThan(0);
  expect(screen.getAllByText("部分来源工时无法核实。").length).toBeGreaterThan(
    0,
  );
  expect(screen.queryByText("部分数据待核。")).toBeNull();
  fireEvent.click(row.getByText("核对依据"));
  expect(view.container).not.toHaveTextContent(/销售额|订单|菜品库|餐段/);
  expect(row.getByText("计划工时")).toBeVisible();
  expect(row.getByText("应出勤工时")).toBeVisible();
  expect(row.getByText("可定位工时")).toBeVisible();
  expect(row.getByText("待归属工时")).toBeVisible();
  expect(row.getByText("无法定位到时段的工时")).toBeVisible();
  expect(row.getByText("考勤完整人数")).toBeVisible();
  expect(row.getByText("数据版本")).toBeVisible();
  expect(row.getByText("v3")).toBeVisible();
  const totals = screen.getByRole("region", { name: "查询范围合计" });
  expect(totals).toHaveTextContent("实际工时");
  expect(totals).toHaveTextContent("6（已核实小计）");
  expect(totals).toHaveTextContent("出勤人日");
  expect(totals).toHaveTextContent("3（已核实小计）");
  expect(totals).toHaveTextContent("工时未知人日");
  expect(totals).toHaveTextContent("覆盖 1 / 1 个店日 · 部分覆盖");
  expect(totals).toHaveTextContent("合计仅统计所选部门。待归属工时单独列出。");
  expect(totals).not.toHaveTextContent(/销售额|订单/);
  expect(totals.querySelectorAll("dt")).toHaveLength(3);
  expect(
    screen.getByText("— 表示缺失或不可计算。合计按实际工时和出勤人日统计。"),
  ).toBeVisible();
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
  expect(screen.queryByRole("table", { name: "考勤工时结果" })).toBeNull();

  revoked = false;
  fireEvent.change(screen.getByRole("combobox", { name: "统计时段" }), {
    target: { value: "day" },
  });
  fireEvent.click(button);
  await waitFor(() => expect(queries[2]).toMatchObject({ grain: "day" }));
  expect(
    await screen.findByRole("table", { name: "考勤工时结果" }),
  ).toBeVisible();

  fireEvent.click(screen.getByRole("button", { name: "English" }));
  expect(
    screen.getByRole("heading", { name: "Attendance hours" }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "Attendance hours" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Run hours query" })).toBeVisible();
  expect(
    screen.getByRole("table", { name: "Attendance hours results" }),
  ).toBeVisible();
  const englishGrain = screen.getByRole("combobox", {
    name: "Time interval",
  });
  expect(
    within(englishGrain)
      .getAllByRole("option")
      .map((option) => option.textContent),
  ).toEqual(["Daily", "Half hour", "Hourly"]);
  expect(view.container).not.toHaveTextContent(/Sales|Orders|Meal|catalog/i);
});
