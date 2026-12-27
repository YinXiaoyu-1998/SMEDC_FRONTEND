import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ShelfLifeListResponse,
  ShelfLifeSaveBody,
  ShelfLifeSaveResponse,
} from "@/api/generated/contract";
import type { Session } from "@/api/session";
import { adminSession, employeeSession } from "@/test/fixtures";
import { renderApp } from "@/test/renderApp";

interface MockResult {
  readonly status?: number;
  readonly body?: unknown;
}

interface RecordedCall {
  readonly url: URL;
  readonly method: string;
  readonly body: unknown;
  readonly headers: Headers;
}

interface MockOptions {
  readonly list?: (
    params: URLSearchParams,
    call: RecordedCall,
  ) => MockResult | Promise<MockResult>;
  readonly save?: (
    body: ShelfLifeSaveBody | undefined,
    call: RecordedCall,
  ) => MockResult | Promise<MockResult>;
}

const defaultItems = [
  { itemName: "鸡蛋", shelfLife: "30天" },
  { itemName: "牛奶", shelfLife: "7天" },
];

const savedResponse: ShelfLifeSaveResponse = {
  inserted: 0,
  updated: 1,
  deleted: 0,
  unchanged: 0,
  updatedRows: 3,
  affectedPartitions: 2,
};

function listResponse(
  overrides: Partial<ShelfLifeListResponse> = {},
): ShelfLifeListResponse {
  return {
    items: defaultItems,
    nextCursor: null,
    canManage: true,
    ...overrides,
  };
}

function toResponse(result: MockResult): Response {
  return new Response(
    result.body === undefined ? null : JSON.stringify(result.body),
    {
      status: result.status ?? 200,
      headers: { "content-type": "application/json" },
    },
  );
}

function installFetch(options: MockOptions) {
  const calls: RecordedCall[] = [];
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const url = new URL(
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url,
        "http://localhost",
      );
      const method = (init?.method ?? "GET").toUpperCase();
      const rawBody = typeof init?.body === "string" ? init.body : undefined;
      const body: unknown =
        rawBody === undefined ? undefined : (JSON.parse(rawBody) as unknown);
      const call: RecordedCall = {
        url,
        method,
        body,
        headers: new Headers(init?.headers),
      };
      calls.push(call);

      if (method === "GET" && url.pathname === "/api/web/v1/shelf-life") {
        const handler =
          options.list ??
          ((params: URLSearchParams): MockResult => {
            const q = params.get("q") ?? "";
            return {
              body: listResponse({
                items:
                  q === ""
                    ? defaultItems
                    : defaultItems.filter((item) => item.itemName.includes(q)),
              }),
            };
          });
        return toResponse(await handler(url.searchParams, call));
      }
      if (method === "POST" && url.pathname === "/api/web/v1/shelf-life") {
        const handler =
          options.save ?? ((): MockResult => ({ body: savedResponse }));
        return toResponse(
          await handler(body as ShelfLifeSaveBody | undefined, call),
        );
      }
      return toResponse({
        status: 500,
        body: { error: { code: "INTERNAL_ERROR", message: "unmocked" } },
      });
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  return { calls, fetchMock };
}

function listCalls(calls: readonly RecordedCall[]) {
  return calls.filter(
    (call) =>
      call.method === "GET" && call.url.pathname === "/api/web/v1/shelf-life",
  );
}

function saveCalls(calls: readonly RecordedCall[]) {
  return calls.filter(
    (call) =>
      call.method === "POST" && call.url.pathname === "/api/web/v1/shelf-life",
  );
}

function renderShelfLife(
  options: MockOptions = {},
  session: Session = adminSession,
  initialEntries: readonly string[] = ["/shelf-life"],
) {
  const harness = installFetch(options);
  const view = renderApp({ session, initialEntries });
  return { ...harness, ...view };
}

async function waitForEditableRow() {
  return screen.findByLabelText("鸡蛋 的保质期");
}

function saveButton() {
  return screen.getByRole("button", { name: "保存修改" });
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("保质期管理", () => {
  it("员工只读：可搜索和翻页，没有编辑或保存入口", async () => {
    renderShelfLife(
      { list: () => ({ body: listResponse({ canManage: false }) }) },
      employeeSession,
    );

    expect(await screen.findByText("30天")).toBeInTheDocument();
    expect(screen.getByText("7天")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "新增一行" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "保存修改" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("当前账号只能查看保质期。")).toBeInTheDocument();
    // 搜索框是唯一可输入的控件
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
  });

  it("空目录保留新增入口，隐藏搜索、分页和无效保存操作", async () => {
    renderShelfLife({ list: () => ({ body: listResponse({ items: [] }) }) });
    expect(await screen.findByText("当前组织还没有保质期记录。")).toBeVisible();
    expect(screen.queryByRole("search")).toBeNull();
    expect(screen.queryByRole("button", { name: "下一页" })).toBeNull();
    expect(screen.queryByRole("button", { name: "保存修改" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "新增一行" }));
    expect(screen.getByLabelText("新增第 1 行品名")).toHaveFocus();
    expect(saveButton()).toBeDisabled();
  });

  it("管理员行内修改保质期并统一保存", async () => {
    const { calls } = renderShelfLife();
    const input = await waitForEditableRow();

    fireEvent.change(input, { target: { value: "45天" } });
    expect(saveButton()).toBeEnabled();
    fireEvent.click(saveButton());

    await waitFor(() => expect(saveCalls(calls)).toHaveLength(1));
    expect(saveCalls(calls)[0]?.body).toEqual({
      changes: [{ itemName: "鸡蛋", expected: "30天", shelfLife: "45天" }],
    });
    expect(saveCalls(calls)[0]?.headers.get("x-csrf-token")).toBe(
      "csrf-token-1",
    );

    expect(
      await screen.findByText("已保存：新增 0、修改 1、删除 0、未变 0。"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "已更新最近 30 天的 3 条进货记录，2 份台账 PDF 已加入生成队列。",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "保存修改" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "关闭提示" }));
    expect(screen.queryByText("保存成功")).toBeNull();
  });

  it("加号连续新增多行后与其他修改一起保存", async () => {
    const { calls } = renderShelfLife();
    await waitForEditableRow();

    fireEvent.click(screen.getByRole("button", { name: "新增一行" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "新增一行" }));

    const firstName = screen.getByLabelText("新增第 1 行品名");
    const firstValue = screen.getByLabelText("新增第 1 行保质期");
    const secondName = screen.getByLabelText("新增第 2 行品名");
    const secondValue = screen.getByLabelText("新增第 2 行保质期");
    fireEvent.change(firstName, { target: { value: "豆腐" } });
    fireEvent.change(firstValue, { target: { value: "3天" } });
    fireEvent.change(secondName, { target: { value: "豆浆" } });
    fireEvent.change(secondValue, { target: { value: "1天" } });

    fireEvent.click(saveButton());
    await waitFor(() => expect(saveCalls(calls)).toHaveLength(1));
    expect(saveCalls(calls)[0]?.body).toEqual({
      changes: [
        { itemName: "豆腐", expected: null, shelfLife: "3天" },
        { itemName: "豆浆", expected: null, shelfLife: "1天" },
      ],
    });
  });

  it("删除已有行需再次确认，并提示 30 天历史与台账重做", async () => {
    const { calls } = renderShelfLife();
    await waitForEditableRow();

    fireEvent.click(screen.getByRole("button", { name: "删除 · 鸡蛋" }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(/最近 30 天（北京时间，含今天）/),
    ).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "标记删除" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("待删除")).toBeInTheDocument();
    expect(screen.queryByLabelText("鸡蛋 的保质期")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "撤销删除 · 鸡蛋" }),
    ).toBeInTheDocument();

    fireEvent.click(saveButton());
    await waitFor(() => expect(saveCalls(calls)).toHaveLength(1));
    expect(saveCalls(calls)[0]?.body).toEqual({
      changes: [{ itemName: "鸡蛋", expected: "30天", shelfLife: null }],
    });
  });

  it("取消会二次确认并放弃草稿", async () => {
    renderShelfLife();
    const input = await waitForEditableRow();
    fireEvent.change(input, { target: { value: "45天" } });
    expect(screen.getByLabelText("鸡蛋 的保质期")).toHaveValue("45天");

    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "放弃修改" }));

    await waitFor(() =>
      expect(screen.getByLabelText("鸡蛋 的保质期")).toHaveValue("30天"),
    );
    expect(screen.queryByRole("button", { name: "保存修改" })).toBeNull();
  });

  it("搜索和翻页保留草稿，保存时一次提交跨页修改", async () => {
    const { calls } = renderShelfLife({
      list: (params) => {
        const cursor = params.get("cursor");
        if (cursor === "cursor-2") {
          return {
            body: listResponse({
              items: [{ itemName: "牛奶", shelfLife: "7天" }],
              nextCursor: null,
            }),
          };
        }
        return {
          body: listResponse({
            items: [{ itemName: "鸡蛋", shelfLife: "30天" }],
            nextCursor: "cursor-2",
          }),
        };
      },
      save: () => ({ body: savedResponse }),
    });
    await waitForEditableRow();
    fireEvent.change(screen.getByLabelText("鸡蛋 的保质期"), {
      target: { value: "45天" },
    });

    fireEvent.click(screen.getByRole("button", { name: "下一页" }));
    const milk = await screen.findByLabelText("牛奶 的保质期");
    expect(listCalls(calls).at(-1)?.url.searchParams.get("cursor")).toBe(
      "cursor-2",
    );
    fireEvent.change(milk, { target: { value: "10天" } });

    // 搜索会重置游标，但草稿继续保留
    fireEvent.change(screen.getByLabelText("品名"), {
      target: { value: "牛" },
    });
    fireEvent.click(screen.getByRole("button", { name: "搜索" }));

    await waitFor(() =>
      expect(listCalls(calls).at(-1)?.url.searchParams.get("q")).toBe("牛"),
    );
    expect(listCalls(calls).at(-1)?.url.searchParams.get("cursor")).toBeNull();
    expect(await screen.findByText("鸡蛋：30天 → 45天")).toBeInTheDocument();

    fireEvent.click(saveButton());
    await waitFor(() => expect(saveCalls(calls)).toHaveLength(1));
    expect(saveCalls(calls)[0]?.body).toEqual({
      changes: [
        { itemName: "鸡蛋", expected: "30天", shelfLife: "45天" },
        { itemName: "牛奶", expected: "7天", shelfLife: "10天" },
      ],
    });
  });

  it("未保存离开会拦截导航，可继续编辑或放弃修改", async () => {
    const { router } = renderShelfLife();
    const input = await waitForEditableRow();
    fireEvent.change(input, { target: { value: "45天" } });

    const sidebar = () =>
      within(screen.getByRole("navigation", { name: "供应链子导航" }));
    fireEvent.click(sidebar().getByRole("link", { name: "台账下载中心" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("放弃未保存的修改？")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "继续编辑" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(router.state.location.pathname).toBe("/shelf-life");
    expect(screen.getByLabelText("鸡蛋 的保质期")).toHaveValue("45天");

    fireEvent.click(sidebar().getByRole("link", { name: "台账下载中心" }));
    const again = await screen.findByRole("dialog");
    fireEvent.click(within(again).getByRole("button", { name: "放弃修改" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/ledger"));
  });

  it("版本冲突保留草稿并并列显示服务器值与草稿", async () => {
    let serverValue = "60天";
    const { calls } = renderShelfLife({
      list: (params) => {
        const q = params.get("q") ?? "";
        const items =
          q === ""
            ? [
                { itemName: "鸡蛋", shelfLife: serverValue },
                { itemName: "牛奶", shelfLife: "7天" },
              ]
            : [{ itemName: "鸡蛋", shelfLife: serverValue }];
        return { body: listResponse({ items }) };
      },
      save: (): MockResult => ({
        status: 409,
        body: {
          error: {
            code: "SHELF_LIFE_CONFLICT",
            message: "expected mismatch",
          },
        },
      }),
    });
    const input = await waitForEditableRow();
    fireEvent.change(input, { target: { value: "45天" } });
    fireEvent.click(saveButton());

    const panel = await screen.findByRole("alert");
    expect(within(panel).getByText("版本冲突")).toBeInTheDocument();
    expect(within(panel).getByText("60天")).toBeInTheDocument();
    expect(within(panel).getByText("改为 45天")).toBeInTheDocument();
    expect(screen.getByLabelText("鸡蛋 的保质期")).toHaveValue("45天");
    expect(saveButton()).toBeDisabled();
    expect(
      listCalls(calls).some(
        (call) => call.url.searchParams.get("q") === "鸡蛋",
      ),
    ).toBe(true);

    // 重新加载只放弃冲突项，列表回到服务器值
    serverValue = "60天";
    fireEvent.click(within(panel).getByRole("button", { name: "重新加载" }));

    await waitFor(() =>
      expect(screen.getByLabelText("鸡蛋 的保质期")).toHaveValue("60天"),
    );
    expect(screen.queryByText("版本冲突")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "保存修改" })).toBeNull();
  });

  it("冲突后可用草稿重新提交，expected 改为服务器最新值", async () => {
    let attempt = 0;
    const { calls } = renderShelfLife({
      list: (params) => {
        const q = params.get("q") ?? "";
        const items =
          q === ""
            ? [
                { itemName: "鸡蛋", shelfLife: "60天" },
                { itemName: "牛奶", shelfLife: "7天" },
              ]
            : [{ itemName: "鸡蛋", shelfLife: "60天" }];
        return { body: listResponse({ items }) };
      },
      save: (): MockResult => {
        attempt += 1;
        if (attempt === 1) {
          return {
            status: 409,
            body: {
              error: {
                code: "SHELF_LIFE_CONFLICT",
                message: "expected mismatch",
              },
            },
          };
        }
        return { body: savedResponse };
      },
    });
    const input = await waitForEditableRow();
    fireEvent.change(input, { target: { value: "45天" } });
    fireEvent.click(saveButton());

    const panel = await screen.findByRole("alert");
    fireEvent.click(
      within(panel).getByRole("button", { name: "用我的改动重新提交" }),
    );

    await waitFor(() => expect(saveCalls(calls)).toHaveLength(2));
    expect(saveCalls(calls)[1]?.body).toEqual({
      changes: [{ itemName: "鸡蛋", expected: "60天", shelfLife: "45天" }],
    });
    expect(
      await screen.findByText("已保存：新增 0、修改 1、删除 0、未变 0。"),
    ).toBeInTheDocument();
  });

  it("保存超时后先只读核对，核对失败可重试且不重复写入", async () => {
    let offline = true;
    const { calls } = renderShelfLife({
      list: (params) => {
        if (params.has("q") && offline) throw new TypeError("offline");
        return { body: listResponse() };
      },
      save: () => {
        throw new TypeError("timeout");
      },
    });
    fireEvent.change(await waitForEditableRow(), { target: { value: "45天" } });
    fireEvent.click(saveButton());
    const retry = await screen.findByRole("button", { name: "重新核对" });
    expect(saveButton()).toBeDisabled();
    offline = false;
    fireEvent.click(retry);
    const review = await screen.findByRole("alert");
    expect(within(review).getByText("保存结果待核对")).toBeVisible();
    expect(within(review).getByText("30天")).toBeVisible();
    expect(within(review).getByText("改为 45天")).toBeVisible();
    expect(saveCalls(calls)).toHaveLength(1);
  });

  it("保存无回执但服务器已与草稿一致时不提供重复写入", async () => {
    let value = "30天";
    const { calls } = renderShelfLife({
      list: () => ({
        body: listResponse({ items: [{ itemName: "鸡蛋", shelfLife: value }] }),
      }),
      save: () => {
        value = "45天";
        throw new TypeError("timeout");
      },
    });
    fireEvent.change(await waitForEditableRow(), { target: { value: "45天" } });
    fireEvent.click(saveButton());
    const accept = await screen.findByRole("button", { name: "采用服务器值" });
    expect(screen.getByText(/无需重复保存/)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "用我的改动重新提交" }),
    ).toBeNull();
    fireEvent.click(accept);
    expect(await waitForEditableRow()).toHaveValue("45天");
    expect(saveCalls(calls)).toHaveLength(1);
  });

  it("保存被拒绝时保留草稿并显示权限提示", async () => {
    const { calls } = renderShelfLife({
      save: () => ({
        status: 403,
        body: {
          error: { code: "BROWSER_ACCESS_DENIED", message: "denied" },
        },
      }),
    });
    const input = await waitForEditableRow();
    fireEvent.change(input, { target: { value: "45天" } });
    fireEvent.click(saveButton());

    expect(
      await screen.findByText(
        "当前账号没有修改保质期的权限，草稿仍保留在此页。",
      ),
    ).toBeInTheDocument();
    expect(saveCalls(calls)).toHaveLength(1);
    expect(screen.getByLabelText("鸡蛋 的保质期")).toHaveValue("45天");
    expect(
      screen.queryByRole("heading", { name: "无访问权限" }),
    ).not.toBeInTheDocument();
  });

  it("列表读取失败时可重试，不伪装成空列表", async () => {
    let attempt = 0;
    renderShelfLife({
      list: () => {
        attempt += 1;
        if (attempt === 1) {
          return {
            status: 500,
            body: {
              error: { code: "INTERNAL_ERROR", message: "boom" },
            },
          };
        }
        return { body: listResponse({ items: defaultItems }) };
      },
    });

    expect(await screen.findByText("无法读取保质期数据。")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));

    expect(await screen.findByLabelText("鸡蛋 的保质期")).toHaveValue("30天");
  });

  it("没有匹配结果时提示清空搜索", async () => {
    renderShelfLife({
      list: (params) =>
        params.get("q") === "不存在"
          ? { body: listResponse({ items: [] }) }
          : { body: listResponse() },
    });
    await waitForEditableRow();
    fireEvent.change(screen.getByLabelText("品名"), {
      target: { value: "不存在" },
    });
    fireEvent.click(screen.getByRole("button", { name: "搜索" }));

    expect(
      await screen.findByText("没有匹配该品名的记录，可清空搜索查看全部。"),
    ).toBeInTheDocument();
  });

  it("校验未通过时保存不可用，并标出字段", async () => {
    renderShelfLife();
    const input = await waitForEditableRow();
    fireEvent.change(input, { target: { value: " " } });

    expect(
      screen.getByText("请填写保质期；如需清空请删除该行"),
    ).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });

  it("英文界面使用 Shelf life 文案，Esc 关闭删除确认", async () => {
    renderShelfLife();
    await waitForEditableRow();
    fireEvent.click(screen.getByRole("button", { name: "English" }));

    expect(
      screen.getByRole("heading", { name: "Shelf life" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Shelf life for 鸡蛋")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Shelf life for 鸡蛋"), {
      target: { value: "45天" },
    });
    expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Undo change · 鸡蛋" }));

    fireEvent.click(screen.getByRole("button", { name: "Delete · 鸡蛋" }));
    await screen.findByRole("dialog");
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByLabelText("Shelf life for 鸡蛋")).toHaveValue("30天");
  });
});
