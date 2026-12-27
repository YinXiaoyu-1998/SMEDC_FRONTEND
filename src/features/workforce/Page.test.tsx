import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  workforceCommandBodySchema,
  workforceQueryBodySchema,
  type WorkforceCommandBody,
  type WorkforceQueryBody,
} from "@/api/generated/contract";
import { employeeSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import type { WorkforceResult } from "./api";

const day = "2026-12-27";
const employeeUid = "d10c23ac-ed82-42b1-9462-aeb7865c13eb";
const movedEmployeeUid = "305404c7-957f-491d-bbc8-8951f7eac075";
const departmentId = "23bb5483-6eb4-4d12-86a3-96ba7596f506";
const storeId = "06ba07b2-59bf-49ab-be19-6f50b8443a79";
const punchId = "ae1b8e68-1bb3-4f8c-a9a3-f2846d6f78b3";
const clock = "2026-12-27T01:10:00Z";
const schedule: WorkforceResult<"schedule"> = {
  action: "schedule",
  day,
  version: 0,
  window: { start: 480, end: 1620, version: "3" },
  employees: [
    { employeeUid, departmentId, name: "孙文", departmentName: "前厅" },
  ],
  draft: null,
  published: null,
  publishedWindow: null,
  templates: [],
  revisions: [],
};
const mine: WorkforceResult<"mine"> = {
  action: "mine",
  day,
  version: 0,
  window: schedule.window,
  entry: null,
  corrections: [],
  storeName: "一号店",
};

function installApi({
  management = true,
  own = true,
  unknownFirstPunch = false,
  attendance,
  previousAttendance,
  initialSchedule = schedule,
}: {
  management?: boolean;
  own?: boolean;
  unknownFirstPunch?: boolean;
  attendance?: WorkforceResult<"attendance">;
  previousAttendance?: WorkforceResult<"attendance">;
  initialSchedule?: WorkforceResult<"schedule">;
} = {}) {
  let current = { ...initialSchedule };
  let currentAttendance = attendance;
  let fallible = unknownFirstPunch;
  const queries: WorkforceQueryBody[] = [];
  const commands: WorkforceCommandBody[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input), "http://localhost").pathname;
      const body: unknown = JSON.parse(String(init?.body ?? "{}"));
      if (path.endsWith("/workforce/context"))
        return jsonResponse({
          today: day,
          enterprises: [
            {
              enterpriseKey: "one",
              enterpriseName: "示例企业",
              stores: management
                ? [{ storeId, name: "一号店", businessDate: day }]
                : [],
              self: own
                ? {
                    employeeUid,
                    name: "孙文",
                    storeId,
                    storeName: "一号店",
                    businessDate: day,
                  }
                : null,
            },
          ],
        });
      if (path.endsWith("/workforce/query")) {
        const query = workforceQueryBodySchema.parse(body);
        queries.push(query);
        if (query.action === "schedule") return jsonResponse(current);
        if (query.action === "mine") return jsonResponse(mine);
        if (query.action === "attendance") {
          if (previousAttendance?.day === query.day)
            return jsonResponse(previousAttendance);
          return currentAttendance
            ? jsonResponse(currentAttendance)
            : jsonResponse(
                {
                  error: { code: "WORKFORCE_FORBIDDEN", message: "No access" },
                },
                403,
              );
        }
      }
      if (path.endsWith("/workforce/command")) {
        const command = workforceCommandBodySchema.parse(body);
        commands.push(command);
        switch (command.action) {
          case "review_punch":
            if (currentAttendance)
              currentAttendance = {
                ...currentAttendance,
                entries: currentAttendance.entries.map((entry) => ({
                  ...entry,
                  punches: entry.punches.map((punch) =>
                    punch.id === command.punchId
                      ? {
                          ...punch,
                          reviewed: command.review.kind === "acknowledge",
                          reason: command.reason,
                        }
                      : punch,
                  ),
                })),
              };
            return jsonResponse({ ok: true });
          case "save_draft":
            current = {
              ...current,
              version: current.version + 1,
              draft: command.shifts,
            };
            return jsonResponse({ ok: true, version: String(current.version) });
          case "publish":
            current = {
              ...current,
              published: current.draft,
              publishedWindow: current.window,
            };
            return jsonResponse({ ok: true, version: String(current.version) });
          case "punch":
            if (fallible) {
              fallible = false;
              throw new TypeError("Connection interrupted");
            }
            return jsonResponse({
              ok: true,
              punch: {
                at: "2026-12-27T16:10:00Z",
                businessDate: day,
                storeName: "一号店",
                status: "unplanned",
              },
            });
        }
      }
      return jsonResponse(
        { error: { code: "INTERNAL_ERROR", message: "Unexpected path" } },
        500,
      );
    }),
  );
  return {
    commands,
    queries,
    setAttendance: (next: typeof currentAttendance) => {
      currentAttendance = next;
    },
  };
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("Workforce public web routes", () => {
  it("lets a regular manager enter overnight shift times, save a draft and publish after confirmation", async () => {
    const { commands } = installApi({ own: false });
    renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/schedule"],
    });
    fireEvent.click(
      await screen.findByRole("button", { name: "孙文 · 添加班段" }),
    );
    const editor = await screen.findByRole("dialog", { name: "添加班段" });
    fireEvent.change(within(editor).getByLabelText("班段开始"), {
      target: { value: "20:00" },
    });
    fireEvent.change(within(editor).getByLabelText("结束日期"), {
      target: { value: "true" },
    });
    fireEvent.change(within(editor).getByLabelText("班段结束"), {
      target: { value: "01:00" },
    });
    fireEvent.click(within(editor).getByRole("button", { name: "应用班段" }));
    expect(screen.getByRole("button", { name: "发布班表" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "保存草稿" }));
    await screen.findByText("草稿待发布");
    expect(commands).toEqual([
      {
        action: "save_draft",
        enterpriseKey: "one",
        storeId,
        day,
        expectedVersion: 0,
        shifts: [
          { employeeUid, rest: false, segments: [{ start: 1200, end: 1500 }] },
        ],
      },
    ]);
    fireEvent.click(screen.getByRole("button", { name: "发布班表" }));
    const confirm = await screen.findByRole("dialog", { name: "发布班表" });
    fireEvent.click(within(confirm).getByRole("button", { name: "发布班表" }));
    await waitFor(() =>
      expect(commands[1]).toEqual({
        action: "publish",
        enterpriseKey: "one",
        storeId,
        day,
        expectedVersion: 1,
        windowVersion: "3",
      }),
    );
  });

  it("keeps a stale store deep link from reading or writing another store", async () => {
    const { queries, commands } = installApi();
    renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/schedule?enterprise=one&store=revoked"],
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "当前权限或身份已变更",
    );
    expect(screen.getByLabelText("门店")).toHaveValue("");
    expect(queries).toEqual([]);
    expect(commands).toEqual([]);
  });

  it("allows explicit removal of an unavailable employee from a saved draft", async () => {
    const activeShift = {
      employeeUid,
      rest: false,
      segments: [{ start: 540, end: 720 }],
    };
    const { commands } = installApi({
      initialSchedule: {
        ...schedule,
        version: 3,
        draft: [activeShift, { ...activeShift, employeeUid: movedEmployeeUid }],
      },
    });
    renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/schedule"],
    });
    const remove = await screen.findByRole("button", {
      name: "移除排班 · " + movedEmployeeUid,
    });
    expect(screen.getByRole("button", { name: "发布班表" })).toBeDisabled();
    expect(commands).toEqual([]);
    fireEvent.click(remove);
    fireEvent.click(screen.getByRole("button", { name: "保存草稿" }));
    await waitFor(() =>
      expect(commands).toEqual([
        {
          action: "save_draft",
          enterpriseKey: "one",
          storeId,
          day,
          expectedVersion: 3,
          shifts: [activeShift],
        },
      ]),
    );
    expect(await screen.findByText("排班草稿已保存")).toBeVisible();
    expect(screen.getByRole("button", { name: "发布班表" })).toBeEnabled();
  });

  it("reuses the original punch request after a network failure for an employee without store management access", async () => {
    const { commands } = installApi({
      management: false,
      unknownFirstPunch: true,
    });
    renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/self"],
    });
    fireEvent.click(await screen.findByRole("button", { name: "打卡" }));
    fireEvent.click(await screen.findByRole("button", { name: "重试原打卡" }));
    expect(await screen.findByText("已打卡")).toBeVisible();
    expect(commands).toHaveLength(2);
    expect(commands[0]).toMatchObject({
      action: "punch",
      enterpriseKey: "one",
    });
    expect(commands[1]).toEqual(commands[0]);
    expect(screen.queryByRole("link", { name: "人事管理" })).toBeNull();
  });
  it.each(["unplanned", "rest", "late"] as const)(
    "lets a manager acknowledge a %s punch with a reason without changing hours or the original time",
    async (issue) => {
      const { commands } = installApi({
        own: false,
        attendance: attendanceWithIssue(issue),
      });
      renderApp({
        session: employeeSession,
        initialEntries: ["/workforce/attendance"],
      });
      const original = await screen.findByText("09:10", { exact: true });
      expect(screen.getByRole("heading", { name: "当日排班" })).toBeVisible();
      if (issue === "unplanned")
        expect(screen.getByText("暂无已发布班段")).toBeVisible();
      const total = screen.getByText(
        issue === "late" ? /5 小时 0 分/ : /^待核$/,
      );
      fireEvent.click(screen.getByRole("button", { name: "核对打卡" }));
      const drawer = await screen.findByRole("dialog", { name: "核对打卡" });
      expect(within(drawer).getByLabelText("核对操作")).toHaveValue(
        "acknowledge",
      );
      expect(
        within(drawer).getByRole("button", { name: "保存" }),
      ).toBeDisabled();
      fireEvent.change(within(drawer).getByLabelText("理由"), {
        target: { value: "已和门店核实" },
      });
      fireEvent.click(within(drawer).getByRole("button", { name: "保存" }));
      await screen.findByText(/网页 · 已核对/);
      expect(original).toHaveTextContent("09:10");
      expect(total).toBeVisible();
      expect(commands[0]).toEqual({
        action: "review_punch",
        enterpriseKey: "one",
        storeId,
        day,
        punchId,
        expectedVersion: 3,
        reason: "已和门店核实",
        review: { kind: "acknowledge" },
      });

      fireEvent.click(screen.getByRole("button", { name: "核对打卡" }));
      const reset = await screen.findByRole("dialog", { name: "核对打卡" });
      expect(within(reset).getByLabelText("核对操作")).toHaveValue("reset");
      fireEvent.change(within(reset).getByLabelText("理由"), {
        target: { value: "撤销原核对" },
      });
      fireEvent.click(within(reset).getByRole("button", { name: "保存" }));
      await waitFor(() =>
        expect(screen.queryByText(/网页 · 已核对/)).toBeNull(),
      );
      expect(commands[1]).toMatchObject({ review: { kind: "reset" }, punchId });
    },
  );

  it("blocks a punch review when the evidence changes and hides the row if access is revoked", async () => {
    const attendance = attendanceWithIssue("late");
    const { commands, setAttendance } = installApi({ own: false, attendance });
    const { queryClient } = renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/attendance"],
    });
    fireEvent.click(await screen.findByRole("button", { name: "核对打卡" }));
    const drawer = await screen.findByRole("dialog", { name: "核对打卡" });
    fireEvent.change(within(drawer).getByLabelText("理由"), {
      target: { value: "等待保存" },
    });
    expect(within(drawer).getByRole("button", { name: "保存" })).toBeEnabled();
    const entry = attendance.entries[0]!;
    setAttendance({
      ...attendance,
      entries: [
        {
          ...entry,
          punches: [
            { ...entry.punches[0]!, reviewed: true, reason: "同事已经核对" },
          ],
        },
      ],
    });
    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: ["workforce"] });
    });
    await waitFor(() =>
      expect(
        within(drawer).getByRole("button", { name: "保存" }),
      ).toBeDisabled(),
    );
    expect(commands).toEqual([]);
    setAttendance(undefined);
    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: ["workforce"] });
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "核对打卡" })).toBeNull(),
    );
    expect(screen.queryByText("09:10", { exact: true })).toBeNull();
  });

  it("assigns an outside punch to the prior business day's published boundary", async () => {
    const late = attendanceWithIssue("late");
    const unplanned = attendanceWithIssue("unplanned");
    const previousDay = "2026-12-26";
    const { commands, queries } = installApi({
      own: false,
      attendance: {
        ...unplanned,
        entries: [
          {
            ...unplanned.entries[0]!,
            punches: [
              {
                ...unplanned.entries[0]!.punches[0]!,
                at: "2026-12-26T17:01:00Z",
                businessDate: null,
              },
            ],
          },
        ],
      },
      previousAttendance: {
        ...late,
        day: previousDay,
        version: 11,
        entries: [
          {
            ...late.entries[0]!,
            segments: [{ ...late.entries[0]!.segments[0]!, end: 1500 }],
          },
        ],
      },
    });
    renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/attendance"],
    });
    fireEvent.click(await screen.findByRole("button", { name: "核对打卡" }));
    const drawer = await screen.findByRole("dialog", { name: "核对打卡" });
    fireEvent.change(within(drawer).getByLabelText("核对操作"), {
      target: { value: "assign" },
    });
    expect(
      queries.map((query) => query.action === "attendance" && query.day),
    ).not.toContain(previousDay);
    fireEvent.change(within(drawer).getByLabelText("关联营业日"), {
      target: { value: previousDay },
    });
    fireEvent.change(await within(drawer).findByLabelText("关联班段边界"), {
      target: { value: "end-1500" },
    });
    fireEvent.change(within(drawer).getByLabelText("理由"), {
      target: { value: "已核对上一营业日收档" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "保存" }));
    await waitFor(() =>
      expect(commands).toEqual([
        {
          action: "review_punch",
          enterpriseKey: "one",
          storeId,
          day: previousDay,
          punchId,
          expectedVersion: 11,
          reason: "已核对上一营业日收档",
          review: { kind: "assign", edge: "end", minute: 1500 },
        },
      ]),
    );
  });

  it("explains a self-approval restriction when the personal identity has changed", async () => {
    const correctionId = "62c733cf-5026-4f90-bd66-2886dc89cb57";
    const { commands } = installApi({
      own: false,
      attendance: {
        ...attendanceWithIssue("late"),
        corrections: [
          {
            ...schedule.employees[0]!,
            id: correctionId,
            day,
            edge: "start",
            minute: 540,
            proposedAt: clock,
            reason: "补录上班卡",
            status: "pending",
            submittedAt: clock,
            submittedBy: "孙文",
            reviewedBy: null,
            reviewedAt: null,
            comment: null,
            evidenceVersion: "1",
            stale: false,
            canApprove: false,
            verifiedMinutes: null,
            projectedMinutes: null,
            segments: [],
            punches: [],
          },
        ],
      },
    });
    renderApp({
      session: employeeSession,
      initialEntries: ["/workforce/attendance?request=" + correctionId],
    });
    const drawer = await screen.findByRole("dialog", { name: "补卡申请" });
    expect(within(drawer).getByText("不能审批本人的考勤。")).toBeVisible();
    expect(within(drawer).getByRole("button", { name: "通过" })).toBeDisabled();
    expect(within(drawer).getByRole("button", { name: "驳回" })).toBeEnabled();
    expect(commands).toEqual([]);
  });
});

function attendanceWithIssue(
  issue: "unplanned" | "rest" | "late",
): WorkforceResult<"attendance"> {
  return {
    action: "attendance",
    day,
    version: 3,
    window: schedule.window,
    corrections: [],
    entries: [
      {
        ...schedule.employees[0]!,
        rest: issue === "rest",
        issues: [issue],
        unresolved: true,
        plannedMinutes: issue === "late" ? 310 : 0,
        verifiedMinutes: issue === "late" ? 300 : null,
        segments:
          issue === "late"
            ? [
                {
                  start: 540,
                  end: 850,
                  issues: ["late"],
                  startAt: clock,
                  endAt: "2026-12-27T06:10:00Z",
                },
              ]
            : [],
        punches: [
          {
            id: punchId,
            source: "web",
            at: clock,
            businessDate: day,
            excluded: false,
            reason: null,
            matched: issue === "late" ? { minute: 540, edge: "start" } : null,
          },
        ],
      },
    ],
  };
}
