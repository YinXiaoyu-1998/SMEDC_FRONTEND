import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { workflowQueryKeys } from "@/features/workflows/api";
import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import { AttendanceIdentity } from "./AttendanceIdentity";

afterEach(() => vi.unstubAllGlobals());

it("explains account linking before selection without submitting the employee form", async () => {
  const submit = vi.fn();
  const fetch = vi.fn(async () =>
    jsonResponse({
      action: "identity",
      version: 0,
      userAccountId: null,
      accounts: [{ userAccountId: "employee-2", displayName: "林晓" }],
      wecom: "unbound",
      robotConfigured: true,
      expiresAt: null,
    }),
  );
  vi.stubGlobal("fetch", fetch);
  renderApp({
    session: adminSession,
    routes: [
      {
        path: "/",
        element: (
          <form onSubmit={submit}>
            <AttendanceIdentity
              client={adminSession}
              enterpriseKey="enterprise-1"
              employeeUid="22222222-2222-4222-8222-222222222222"
              name="林晓"
              hasStore
              disabled={false}
              onBusyChange={vi.fn()}
            />
          </form>
        ),
      },
    ],
  });
  const help = await screen.findByRole("button", {
    name: "为什么要关联企业账号？",
  });
  const link = screen.getByRole("button", { name: "关联企业账号" });
  expect(link).toBeDisabled();
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.mouseEnter(help);
  expect(screen.getByRole("tooltip")).toHaveTextContent(
    /Agent.*网页版打卡.*企业微信打卡无需关联/,
  );
  fireEvent.mouseLeave(help);
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.focus(help);
  expect(help).toHaveAccessibleDescription(
    screen.getByRole("tooltip").textContent!,
  );
  fireEvent.keyDown(help, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.click(help);
  expect(screen.getByRole("tooltip")).toBeVisible();
  fireEvent.blur(help);
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(submit).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("shows the enterprise directory and its sections", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [],
          departments: [],
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "none",
          nextCursor: null,
        });
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  expect(
    await screen.findByRole("heading", { name: "企业资料" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "员工档案" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "身份核对" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "门店目录" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "部门目录" })).toBeInTheDocument();
  await screen.findByText(/当前没有员工档案读取权限/);
  expect(screen.queryByRole("textbox", { name: "姓名" })).toBeNull();
  expect(screen.queryByRole("table")).toBeNull();
  expect(screen.getByRole("button", { name: "新增员工" })).toBeVisible();
});

it("adds a store from the confirmed directory in a dialog", async () => {
  const storeId = "33333333-3333-4333-8333-333333333333";
  const storeName = "新街口店";
  const submit = vi
    .fn<(body: unknown) => Response>()
    .mockReturnValueOnce(
      jsonResponse(
        { error: { code: "INTERNAL_ERROR", message: "Failed" } },
        500,
      ),
    )
    .mockReturnValue(jsonResponse({ storeId, version: "0" }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores:
            submit.mock.calls.length === 2
              ? [
                  {
                    storeId,
                    name: storeName,
                    status: "confirmed",
                    version: "0",
                  },
                ]
              : [],
          departments: [],
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "none",
          nextCursor: null,
        });
      if (url.includes("/manage_store"))
        return submit(JSON.parse(String(init.body)));
      return jsonResponse({});
    }),
  );
  const { router } = renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });

  fireEvent.click(await screen.findByRole("button", { name: "门店目录" }));
  for (const status of ["待确认", "已停用", "历史记录"]) {
    fireEvent.click(screen.getByRole("button", { name: status }));
    expect(screen.queryByRole("button", { name: "新增门店" })).toBeNull();
  }
  fireEvent.click(screen.getByRole("button", { name: "正式门店" }));
  expect(screen.queryByRole("textbox", { name: "新门店名称" })).toBeNull();
  const trigger = screen.getByRole("button", { name: "新增门店" });
  fireEvent.click(trigger);
  const dialog = within(screen.getByRole("dialog", { name: "新增门店" }));
  fireEvent.change(dialog.getByRole("textbox", { name: "新门店名称" }), {
    target: { value: "放弃的草稿" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "取消" }));
  const discard = await screen.findByRole("dialog", {
    name: "放弃未保存的更改？",
  });
  fireEvent.click(within(discard).getByRole("button", { name: "保留草稿" }));
  expect(dialog.getByRole("textbox", { name: "新门店名称" })).toHaveValue(
    "放弃的草稿",
  );
  fireEvent.click(dialog.getByRole("button", { name: "取消" }));
  fireEvent.click(await screen.findByRole("button", { name: "放弃更改" }));
  expect(submit).not.toHaveBeenCalled();
  await waitFor(() => expect(trigger).toHaveFocus());

  fireEvent.click(trigger);
  const reopened = within(screen.getByRole("dialog", { name: "新增门店" }));
  const name = reopened.getByRole("textbox", { name: "新门店名称" });
  const save = reopened.getByRole("button", { name: "保存" });
  expect(name).toHaveValue("");
  expect(save).toBeDisabled();
  fireEvent.change(name, { target: { value: storeName } });
  fireEvent.click(save);
  expect(await reopened.findByRole("alert")).toBeInTheDocument();
  expect(name).toHaveValue(storeName);

  fireEvent.click(save);
  expect(
    await screen.findByRole("row", { name: /新街口店/ }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(submit).toHaveBeenLastCalledWith({
    enterpriseKey: "enterprise-1",
    operation: { kind: "create", name: storeName },
  });
  fireEvent.click(trigger);
  const reopenedInput = screen.getByRole("textbox", { name: "新门店名称" });
  fireEvent.change(reopenedInput, { target: { value: "离开前的草稿" } });
  await act(async () => {
    await router.navigate("/admin/org-1/accounts");
  });
  fireEvent.click(await screen.findByRole("button", { name: "保留草稿" }));
  expect(reopenedInput).toHaveValue("离开前的草稿");
  await act(async () => {
    await router.navigate("/admin/org-1/accounts");
  });
  fireEvent.click(await screen.findByRole("button", { name: "放弃更改" }));
  expect(
    await screen.findByRole("heading", { name: "账号管理" }),
  ).toBeVisible();
});

it("requests employees in pages of ten and resets the cursor when searching", async () => {
  const employees = Array.from({ length: 21 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      employeeUid: `11111111-1111-4111-8111-1111111111${number}`,
      name: `员工 ${number}`,
      departmentId: "22222222-2222-4222-8222-222222222222",
      departmentName: "前厅",
      scope: { ownership: "group", storeId: null, storeName: null },
      status: "active",
      version: "1",
    };
  });
  const list = vi.fn(
    ({
      cursor,
      limit,
      search,
    }: {
      cursor?: string;
      limit: number;
      search?: string;
    }) => {
      const start = employees.findIndex((e) => e.employeeUid === cursor) + 1;
      const filtered = employees.filter(
        (e) => !search || e.name.includes(search),
      );
      const page = filtered.slice(start, start + limit);
      return jsonResponse({
        employees: page,
        access: "all",
        nextCursor:
          start + limit < filtered.length ? page.at(-1)?.employeeUid : null,
      });
    },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_employees"))
        return list(JSON.parse(String(init.body)));
      return jsonResponse({
        enterpriseKey: "enterprise-1",
        enterpriseName: "示例企业",
        stores: [],
        departments: [],
      });
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });

  await screen.findByText("员工 01");
  expect(screen.getAllByRole("row")).toHaveLength(11);
  expect(list).toHaveBeenLastCalledWith({
    enterpriseKey: "enterprise-1",
    status: "active",
    includeIncomplete: true,
    limit: 10,
  });
  fireEvent.click(screen.getByRole("button", { name: "下一页" }));
  await screen.findByText("员工 11");
  expect(screen.getByText("第 2 页")).toBeInTheDocument();
  expect(screen.getAllByRole("row")).toHaveLength(11);
  expect(list).toHaveBeenLastCalledWith(
    expect.objectContaining({ cursor: employees[9]!.employeeUid, limit: 10 }),
  );
  fireEvent.click(screen.getByRole("button", { name: "下一页" }));
  await screen.findByText("员工 21");
  expect(screen.getByRole("button", { name: "下一页" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "上一页" }));
  await screen.findByText("员工 11");
  fireEvent.change(screen.getByRole("textbox", { name: "姓名" }), {
    target: { value: "01" },
  });
  await screen.findByText("员工 01");
  expect(list).toHaveBeenLastCalledWith({
    enterpriseKey: "enterprise-1",
    status: "active",
    includeIncomplete: true,
    search: "01",
    limit: 10,
  });
  expect(screen.queryByRole("navigation", { name: "员工列表分页" })).toBeNull();
});

it("keeps new employee ID, copy feedback and filters scoped to the selected enterprise", async () => {
  const storeId = "33333333-3333-4333-8333-333333333333";
  const calls: { url: string; init: RequestInit }[] = [];
  const departmentId = "11111111-1111-4111-8111-111111111111";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
            { enterpriseKey: "enterprise-2", enterpriseName: "另一企业" },
          ],
        });
      if (url.includes("/list_directory")) {
        if (JSON.parse(String(init.body)).enterpriseKey === "enterprise-2")
          return jsonResponse({
            enterpriseKey: "enterprise-2",
            enterpriseName: "另一企业",
            stores: [],
            departments: [],
          });
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [
            { storeId, name: "一店", version: "1", status: "confirmed" },
          ],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "1" },
          ],
        });
      }
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "all",
          nextCursor: null,
        });
      if (url.includes("/create_employee"))
        return jsonResponse({
          employeeUid: "22222222-2222-4222-8222-222222222222",
        });
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  expect(await screen.findByText("当前筛选没有结果。")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "新增员工" }));
  const form = screen.getByRole("dialog", { name: "新增员工" });
  fireEvent.change(within(form).getByRole("textbox", { name: "姓名" }), {
    target: { value: "小王" },
  });
  fireEvent.change(within(form).getByRole("combobox", { name: "部门" }), {
    target: { value: departmentId },
  });
  fireEvent.change(within(form).getByRole("combobox", { name: "归属" }), {
    target: { value: "group" },
  });
  fireEvent.click(within(form).getByRole("button", { name: "保存" }));
  await waitFor(() =>
    expect(calls.some((c) => c.url.includes("/create_employee"))).toBe(true),
  );
  const call = calls.find((c) => c.url.includes("/create_employee"))!;
  expect(JSON.parse(String(call.init.body))).toEqual({
    enterpriseKey: "enterprise-1",
    name: "小王",
    departmentId,
    scope: { ownership: "group", storeId: null },
  });
  expect(new Headers(call.init.headers).get("x-csrf-token")).toBe(
    "csrf-token-1",
  );

  const uid = "22222222-2222-4222-8222-222222222222";
  const copy = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error());
  vi.stubGlobal(
    "navigator",
    Object.create(navigator, { clipboard: { value: { writeText: copy } } }),
  );
  fireEvent.click(await screen.findByRole("button", { name: "复制标识" }));
  expect(await screen.findByText("已复制")).toBeVisible();
  expect(copy).toHaveBeenCalledWith(uid);
  fireEvent.click(screen.getByRole("button", { name: "已复制" }));
  expect(await screen.findByText(/请手动复制/)).toBeVisible();
  fireEvent.change(screen.getByRole("textbox", { name: "姓名" }), {
    target: { value: "小王" },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "部门" }), {
    target: { value: departmentId },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "状态" }), {
    target: { value: "departed" },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "门店" }), {
    target: { value: storeId },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "当前业务企业" }), {
    target: { value: "enterprise-2" },
  });
  expect(screen.queryByText(uid)).toBeNull();
  expect(screen.queryByText(/已新增员工/)).toBeNull();
  expect(screen.queryByText(/请手动复制/)).toBeNull();
  expect(screen.getByRole("textbox", { name: "姓名" })).toHaveValue("");
  expect(screen.getByRole("combobox", { name: "部门" })).toHaveValue("");
  await waitFor(() =>
    expect(
      JSON.parse(
        String(
          calls.filter((c) => c.url.includes("/list_employees")).at(-1)?.init
            .body,
        ),
      ),
    ).toEqual({
      enterpriseKey: "enterprise-2",
      status: "active",
      includeIncomplete: true,
      limit: 10,
    }),
  );
});

it("waits for the saved employee before allowing the record to reopen", async () => {
  const record = {
    employeeUid: "22222222-2222-4222-8222-222222222222",
    name: "原名",
    departmentId: "11111111-1111-4111-8111-111111111111",
    departmentName: "前厅",
    scope: { ownership: "group", storeId: null, storeName: null },
    status: "active",
    version: "1",
  };
  let resumeList: (() => void) | undefined;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [],
          departments: [
            {
              departmentId: record.departmentId,
              name: "前厅",
              status: "active",
              version: "1",
            },
          ],
        });
      if (url.includes("/update_employee")) {
        record.name = "新名字";
        record.version = "2";
        return jsonResponse({
          employeeUid: record.employeeUid,
          version: record.version,
        });
      }
      if (url.includes("/list_employees")) {
        if (record.version === "2") {
          await new Promise<void>((resolve) => {
            resumeList = resolve;
          });
        }
        return jsonResponse({
          employees: [record],
          access: "all",
          nextCursor: null,
        });
      }
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  fireEvent.click(await screen.findByRole("button", { name: "编辑" }));
  const form = screen.getByRole("dialog", { name: "编辑员工" });
  fireEvent.change(within(form).getByRole("textbox", { name: "姓名" }), {
    target: { value: "新名字" },
  });
  fireEvent.click(within(form).getByRole("button", { name: "保存" }));
  await waitFor(() => expect(resumeList).toBeDefined());
  expect(screen.getByRole("button", { name: "编辑" })).toBeDisabled();
  resumeList?.();
  const updated = await screen.findByRole("row", { name: /新名字/ });
  const edit = within(updated).getByRole("button", { name: "编辑" });
  await waitFor(() => expect(edit).toBeEnabled());
  fireEvent.click(edit);
  const reopened = screen.getByRole("dialog", { name: "编辑员工" });
  expect(within(reopened).getByRole("textbox", { name: "姓名" })).toHaveValue(
    "新名字",
  );
});

it("retains an employee draft after a version conflict and requires comparison", async () => {
  const departmentId = "11111111-1111-4111-8111-111111111111";
  const uid = "22222222-2222-4222-8222-222222222222";
  let version = "1";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "1" },
          ],
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [
            {
              employeeUid: uid,
              name: version === "1" ? "原名" : "他人修改",
              departmentId,
              departmentName: "前厅",
              scope: { ownership: "group", storeId: null, storeName: null },
              status: "active",
              version,
            },
          ],
          access: "all",
          nextCursor: null,
        });
      if (url.includes("/update_employee")) {
        version = "2";
        return jsonResponse(
          { error: { code: "DIRECTORY_CONFLICT", message: "conflict" } },
          409,
        );
      }
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  fireEvent.click(await screen.findByRole("button", { name: "编辑" }));
  const form = screen.getByRole("dialog", { name: "编辑员工" });
  fireEvent.change(within(form).getByRole("textbox", { name: "姓名" }), {
    target: { value: "我的草稿" },
  });
  fireEvent.click(within(form).getByRole("button", { name: "保存" }));
  expect(await screen.findByText(/数据已变化，草稿保留/)).toBeInTheDocument();
  expect(within(form).getByRole("textbox", { name: "姓名" })).toHaveValue(
    "我的草稿",
  );
  expect(within(form).getByRole("button", { name: "保存" })).toBeDisabled();
  expect(await within(form).findByText(/他人修改/)).toBeInTheDocument();
  fireEvent.click(
    within(form).getByRole("button", { name: "已比较，使用最新版本继续" }),
  );
  expect(within(form).getByRole("button", { name: "保存" })).toBeEnabled();
});

it("asks before marking an employee departed and does not submit when cancelled", async () => {
  const departmentId = "11111111-1111-4111-8111-111111111111";
  const uid = "22222222-2222-4222-8222-222222222222";
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      calls.push(url);
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "1" },
          ],
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [
            {
              employeeUid: uid,
              name: "小王",
              departmentId,
              departmentName: "前厅",
              scope: { ownership: "group", storeId: null, storeName: null },
              status: "active",
              version: "1",
            },
          ],
          access: "all",
          nextCursor: null,
        });
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  fireEvent.click(await screen.findByRole("button", { name: "编辑" }));
  const form = screen.getByRole("dialog", { name: "编辑员工" });
  fireEvent.change(within(form).getByRole("combobox", { name: "状态" }), {
    target: { value: "departed" },
  });
  fireEvent.click(within(form).getByRole("button", { name: "保存" }));
  const dialog = await screen.findByRole("dialog", { name: /小王/ });
  expect(dialog).toHaveTextContent("示例企业");
  expect(dialog).toHaveTextContent("企业智脑登录账号和访问权限不会因此改变");
  const cancel = within(dialog).getByRole("button", { name: "取消" });
  expect(cancel).toHaveFocus();
  fireEvent.click(cancel);
  expect(within(form).getByRole("combobox", { name: "状态" })).toHaveValue(
    "departed",
  );
  expect(calls.some((url) => url.includes("/update_employee"))).toBe(false);
});

it("shows progress only on the pending directory row action", async () => {
  const storeId = "33333333-3333-4333-8333-333333333333";
  let finish!: (response: Response) => void;
  const pending = new Promise<Response>((resolve) => {
    finish = resolve;
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [
            { storeId, name: "待确认店", status: "pending", version: "1" },
          ],
          departments: [],
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "none",
          nextCursor: null,
        });
      if (url.includes("/manage_store")) return pending;
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  fireEvent.click(await screen.findByRole("button", { name: "门店目录" }));
  fireEvent.click(screen.getByRole("button", { name: "待确认" }));
  const row = await screen.findByRole("row", { name: /待确认店/ });
  fireEvent.click(within(row).getByRole("button", { name: "保留历史" }));
  const historical = await screen.findByRole("dialog", {
    name: /待确认店.*历史记录/,
  });
  expect(historical).toHaveTextContent("之后无法再确认为正式门店");
  fireEvent.click(within(historical).getByRole("button", { name: "取消" }));
  fireEvent.click(within(row).getByRole("button", { name: "确认" }));
  expect(screen.getByRole("combobox", { name: "当前业务企业" })).toBeDisabled();
  const action = within(row).getByRole("button", { name: "确认" });
  expect(action).toHaveAttribute("aria-busy", "true");
  expect(within(action).getByTestId("button-spinner")).toBeInTheDocument();
  expect(within(row).getByRole("button", { name: "保留历史" })).toBeDisabled();
  finish(jsonResponse({ storeId, version: "2" }));
  await waitFor(() => expect(action).not.toHaveAttribute("aria-busy", "true"));
});

it("requires assignment changes to be saved separately from marking departure", async () => {
  const first = "11111111-1111-4111-8111-111111111111";
  const second = "44444444-4444-4444-8444-444444444444";
  const uid = "22222222-2222-4222-8222-222222222222";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [],
          departments: [
            {
              departmentId: first,
              name: "前厅",
              status: "active",
              version: "1",
            },
            {
              departmentId: second,
              name: "后厨",
              status: "active",
              version: "1",
            },
          ],
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [
            {
              employeeUid: uid,
              name: "小王",
              departmentId: first,
              departmentName: "前厅",
              scope: { ownership: "group", storeId: null, storeName: null },
              status: "active",
              version: "1",
            },
          ],
          access: "all",
          nextCursor: null,
        });
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  fireEvent.click(await screen.findByRole("button", { name: "编辑" }));
  const form = screen.getByRole("dialog", { name: "编辑员工" });
  fireEvent.change(within(form).getByRole("combobox", { name: "部门" }), {
    target: { value: second },
  });
  fireEvent.change(within(form).getByRole("combobox", { name: "状态" }), {
    target: { value: "departed" },
  });
  expect(within(form).getByRole("button", { name: "保存" })).toBeDisabled();
  expect(within(form).getByText(/离职时保留原归属/)).toBeInTheDocument();
});

type DirectoryDepartment = {
  departmentId: string;
  name: string;
  status: "active" | "retired";
  version: string;
};

const frontDeskId = "11111111-1111-4111-8111-111111111111";
const kitchenId = "22222222-2222-4222-8222-222222222222";

function stubDepartmentDirectory(
  departments: DirectoryDepartment[],
  manageDepartment?: (body: unknown) => Response | Promise<Response>,
  checkName: (body: {
    name: string;
    enterpriseKey: string;
    excludeDepartmentId?: string;
  }) => Response | Promise<Response> = () => jsonResponse({ duplicate: false }),
) {
  const calls: { url: string; body: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
          ],
        });
      if (url.includes("/list_directory"))
        return jsonResponse({
          enterpriseKey: "enterprise-1",
          enterpriseName: "示例企业",
          stores: [],
          departments,
        });
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "none",
          nextCursor: null,
        });
      if (url.includes("/check_department_name")) {
        return checkName(JSON.parse(String(init.body)));
      }
      if (url.includes("/manage_department")) {
        const body =
          init.body === undefined ? null : JSON.parse(String(init.body));
        calls.push({ url, body });
        return manageDepartment
          ? manageDepartment(body)
          : jsonResponse({
              departmentId: "33333333-3333-4333-8333-333333333333",
              version: "2",
            });
      }
      return jsonResponse({});
    }),
  );
  return calls;
}

async function openDepartments() {
  fireEvent.click(await screen.findByRole("button", { name: "部门目录" }));
}

async function openDepartmentCreate() {
  await openDepartments();
  fireEvent.click(await screen.findByRole("button", { name: "新增部门" }));
  return screen.getByRole("textbox", { name: "新部门名称" });
}

it("blocks creating a department whose name duplicates an existing one", async () => {
  const check = vi.fn(() => jsonResponse({ duplicate: true }));
  const calls = stubDepartmentDirectory(
    [
      {
        departmentId: frontDeskId,
        name: "Ａ组",
        status: "active",
        version: "1",
      },
    ],
    undefined,
    check,
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  await openDepartments();
  await screen.findByRole("row", { name: /Ａ组/ });
  fireEvent.click(screen.getByRole("button", { name: "新增部门" }));
  const input = screen.getByRole("textbox", { name: "新部门名称" });
  fireEvent.change(input, { target: { value: "Ａ组" } });
  expect(screen.getByText("该部门名称已存在")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();

  fireEvent.change(input, { target: { value: "A组" } });
  expect(await screen.findByText("该部门名称已存在")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  expect(check).toHaveBeenCalledWith({
    enterpriseKey: "enterprise-1",
    name: "A组",
  });
  expect(calls).toHaveLength(0);
});

it("blocks creating a department whose name has leading or trailing whitespace", async () => {
  const calls = stubDepartmentDirectory([
    {
      departmentId: frontDeskId,
      name: "前厅",
      status: "active",
      version: "1",
    },
  ]);
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  const input = await openDepartmentCreate();
  fireEvent.change(input, { target: { value: " 后厨 " } });
  expect(screen.getByText("部门名称不能以空白开头或结尾")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  expect(calls).toHaveLength(0);
});

it("blocks creating a department with a blank name", async () => {
  const calls = stubDepartmentDirectory([]);
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  const input = await openDepartmentCreate();
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.change(input, { target: { value: "   " } });
  expect(screen.getByText("请输入部门名称")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  expect(calls).toHaveLength(0);
});

it("shows a duplicate-name error beside the name field when the server rejects a create", async () => {
  const calls = stubDepartmentDirectory(
    [
      {
        departmentId: frontDeskId,
        name: "前厅",
        status: "active",
        version: "1",
      },
    ],
    () =>
      jsonResponse(
        { error: { code: "DIRECTORY_DUPLICATE_NAME", message: "duplicate" } },
        409,
      ),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  const input = await openDepartmentCreate();
  fireEvent.change(input, { target: { value: "后厨" } });
  const button = screen.getByRole("button", { name: "保存" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  expect(await screen.findByText("该部门名称已存在")).toBeInTheDocument();
  expect(input).toHaveValue("后厨");
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  expect(screen.queryByText(/数据已变化，草稿保留/)).not.toBeInTheDocument();
  expect(calls).toHaveLength(1);
});

it("keeps a new draft submittable when an older request reports a duplicate", async () => {
  let respond!: (response: Response) => void;
  const pending = new Promise<Response>((resolve) => {
    respond = resolve;
  });
  const calls = stubDepartmentDirectory([], () => pending);
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  const input = await openDepartmentCreate();
  const button = screen.getByRole("button", { name: "保存" });
  fireEvent.change(input, { target: { value: "前厅" } });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await waitFor(() => expect(calls).toHaveLength(1));
  fireEvent.change(input, { target: { value: "后厨" } });
  respond(
    jsonResponse(
      { error: { code: "DIRECTORY_DUPLICATE_NAME", message: "duplicate" } },
      409,
    ),
  );
  await waitFor(() => expect(button).toBeEnabled());
  expect(input).toHaveValue("后厨");
  expect(screen.queryByText("该部门名称已存在")).not.toBeInTheDocument();
});

it("shows a duplicate-name error beside the name field when the server rejects a rename", async () => {
  stubDepartmentDirectory(
    [
      {
        departmentId: frontDeskId,
        name: "前厅",
        status: "active",
        version: "1",
      },
      {
        departmentId: kitchenId,
        name: "后厨",
        status: "active",
        version: "1",
      },
    ],
    () =>
      jsonResponse(
        { error: { code: "DIRECTORY_DUPLICATE_NAME", message: "duplicate" } },
        409,
      ),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  await openDepartments();
  const row = await screen.findByRole("row", { name: /前厅/ });
  fireEvent.click(within(row).getByRole("button", { name: "改名" }));
  const form = screen.getByRole("dialog", { name: "修改名称" });
  fireEvent.change(within(form).getByRole("textbox", { name: "新名称" }), {
    target: { value: "后厨" },
  });
  const save = within(form).getByRole("button", { name: "保存" });
  await waitFor(() => expect(save).toBeEnabled());
  fireEvent.click(save);
  expect(await within(form).findByText("该部门名称已存在")).toBeInTheDocument();
  expect(within(form).getByRole("textbox", { name: "新名称" })).toHaveValue(
    "后厨",
  );
  expect(screen.queryByText(/数据已变化，草稿保留/)).not.toBeInTheDocument();
});

it("checks rename duplicates against other departments but not itself", async () => {
  const check = vi.fn((body: { name: string }) =>
    jsonResponse({ duplicate: body.name === "kitchen" }),
  );
  const calls = stubDepartmentDirectory(
    [
      {
        departmentId: frontDeskId,
        name: "Front Desk",
        status: "active",
        version: "1",
      },
      {
        departmentId: kitchenId,
        name: "Kitchen",
        status: "retired",
        version: "1",
      },
    ],
    undefined,
    check,
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  await openDepartments();
  const row = await screen.findByRole("row", { name: /Front Desk/ });
  fireEvent.click(within(row).getByRole("button", { name: "改名" }));
  const form = screen.getByRole("dialog", { name: "修改名称" });
  const input = within(form).getByRole("textbox", { name: "新名称" });
  fireEvent.change(input, { target: { value: "  Kitchen" } });
  expect(
    within(form).getByText("部门名称不能以空白开头或结尾"),
  ).toBeInTheDocument();
  expect(within(form).getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.change(input, { target: { value: "kitchen" } });
  expect(await within(form).findByText("该部门名称已存在")).toBeInTheDocument();
  expect(within(form).getByRole("button", { name: "保存" })).toBeDisabled();
  expect(calls).toHaveLength(0);
  fireEvent.change(input, { target: { value: "front desk" } });
  expect(within(form).queryByText("该部门名称已存在")).not.toBeInTheDocument();
  await waitFor(() =>
    expect(within(form).getByRole("button", { name: "保存" })).toBeEnabled(),
  );
  expect(check).toHaveBeenLastCalledWith({
    enterpriseKey: "enterprise-1",
    name: "front desk",
    excludeDepartmentId: frontDeskId,
  });
  fireEvent.click(within(form).getByRole("button", { name: "保存" }));
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(calls[0]!.body).toEqual({
    enterpriseKey: "enterprise-1",
    operation: {
      kind: "rename",
      departmentId: frontDeskId,
      expectedVersion: "1",
      name: "front desk",
    },
  });
});

it("keeps submission disabled while the database check is unavailable and can retry", async () => {
  const check = vi
    .fn()
    .mockReturnValueOnce(
      jsonResponse(
        { error: { code: "INTERNAL_ERROR", message: "Unavailable" } },
        500,
      ),
    )
    .mockReturnValue(jsonResponse({ duplicate: false }));
  const calls = stubDepartmentDirectory([], undefined, check);
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  const input = await openDepartmentCreate();
  fireEvent.change(input, { target: { value: "新部门" } });
  const button = screen.getByRole("button", { name: "保存" });
  expect(button).toBeDisabled();
  const retry = await screen.findByRole("button", { name: "重试检查" });
  expect(button).toBeDisabled();
  fireEvent.click(retry);
  await waitFor(() => expect(button).toBeEnabled());
  expect(calls).toHaveLength(0);
  fireEvent.click(button);
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "新增部门" })).toBeNull(),
  );
  expect(calls).toHaveLength(1);
});

it("adds dish and kitchen attribution beside departments and resets scope when switching enterprises", async () => {
  const storeId = "33333333-3333-4333-8333-333333333333";
  const departmentId = "11111111-1111-4111-8111-111111111111";
  const calls: { url: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const body =
        init.body === undefined
          ? {}
          : (JSON.parse(String(init.body)) as Record<string, unknown>);
      calls.push({ url, body });
      if (url.includes("/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [
            { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
            { enterpriseKey: "enterprise-2", enterpriseName: "第二企业" },
          ],
        });
      if (url.includes("/list_directory")) {
        const key = String(body.enterpriseKey ?? "enterprise-1");
        return jsonResponse({
          enterpriseKey: key,
          enterpriseName: key === "enterprise-2" ? "第二企业" : "示例企业",
          stores: [
            { storeId, name: "常营店", status: "confirmed", version: "1" },
          ],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "1" },
          ],
        });
      }
      if (url.includes("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "none",
          nextCursor: null,
        });
      if (url.includes("/sales-attributions/query")) {
        const key = String(body.enterpriseKey ?? "enterprise-1");
        return jsonResponse({
          rows:
            body.view === "pending"
              ? [
                  {
                    subject: {
                      source: "meituan",
                      code: "001",
                      storeId,
                      channel: "店内销售",
                      kind: "store",
                      spec: "标准",
                    },
                    name:
                      key === "enterprise-2" ? "企业二待归属" : "企业一待归属",
                    storeName: "常营店",
                    target: null,
                    version: 0,
                    skuTarget: null,
                    skuVersion: 0,
                    departmentId: null,
                    basis: "missing_relation",
                    amount: "10.00",
                    effectiveFrom: null,
                    effectiveTo: null,
                    source: "item_sales",
                    kitchen: "面档",
                    reason: null,
                    confirmedAt: null,
                    actorId: null,
                  },
                ]
              : [],
          canManage: true,
          nextCursor: null,
        });
      }
      return jsonResponse({});
    }),
  );
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  await screen.findByRole("heading", { name: "企业资料" });
  expect(screen.getByRole("button", { name: "部门目录" })).toBeInTheDocument();
  fireEvent.click(
    await screen.findByRole("button", { name: "菜品与出品归属" }),
  );
  expect(await screen.findByText("企业一待归属")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("searchbox", { name: "搜索" }), {
    target: { value: "面" },
  });
  fireEvent.click(screen.getByRole("button", { name: "搜索" }));
  await waitFor(() =>
    expect(
      calls.some(
        (call) =>
          call.url.includes("/sales-attributions/query") &&
          call.body.enterpriseKey === "enterprise-1" &&
          call.body.search === "面",
      ),
    ).toBe(true),
  );
  fireEvent.change(screen.getByRole("combobox", { name: "当前业务企业" }), {
    target: { value: "enterprise-2" },
  });
  expect(await screen.findByText("企业二待归属")).toBeInTheDocument();
  await waitFor(() =>
    expect(
      calls.some(
        (call) =>
          call.url.includes("/sales-attributions/query") &&
          call.body.enterpriseKey === "enterprise-2" &&
          call.body.search === undefined,
      ),
    ).toBe(true),
  );
  expect(screen.getByRole("searchbox", { name: "搜索" })).toHaveValue("");
  expect(screen.getByRole("button", { name: "待归属" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("confirms the named department and freezes its version until submission", async () => {
  const department = {
    departmentId: frontDeskId,
    name: "前厅",
    status: "active" as const,
    version: "4",
  };
  const calls = stubDepartmentDirectory([department]);
  const { queryClient } = renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  await openDepartments();
  const retire = await screen.findByRole("button", { name: "停用" });
  retire.focus();
  fireEvent.click(retire);
  const review = await screen.findByRole("dialog", { name: /停用.*前厅/ });
  await act(async () => {
    queryClient.setQueryData(workflowQueryKeys.enterprises("org-1"), {
      authorizationVersion: "2",
      enterprises: [
        { enterpriseKey: "a", enterpriseName: "排在前面的新企业" },
        { enterpriseKey: "enterprise-1", enterpriseName: "示例企业" },
      ],
    });
  });
  await screen.findByText("排在前面的新企业");
  expect(review).toHaveTextContent("示例企业");
  expect(
    within(review).getByRole("button", { name: "停用部门" }),
  ).toBeEnabled();
  expect(within(review).getByRole("button", { name: "取消" })).toHaveFocus();
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(retire).toHaveFocus());
  expect(calls).toHaveLength(0);
  fireEvent.click(retire);
  const confirmation = await screen.findByRole("dialog", {
    name: /停用.*前厅/,
  });
  const confirm = within(confirmation).getByRole("button", {
    name: "停用部门",
  });
  fireEvent.click(confirm);
  fireEvent.click(confirm);
  expect(await screen.findByText(/已停用.*前厅/)).toBeVisible();
  expect(calls.map((c) => c.body)).toEqual([
    {
      enterpriseKey: "enterprise-1",
      operation: {
        kind: "retire",
        departmentId: frontDeskId,
        expectedVersion: "4",
      },
    },
  ]);
});
