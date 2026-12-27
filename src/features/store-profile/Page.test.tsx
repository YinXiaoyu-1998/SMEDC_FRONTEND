import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Session } from "@/api/session";
import {
  employeeSession,
  storeProfileEditorSession,
  storeProfileReaderSession,
} from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

import type { StoreProfileItem } from "./api";

type FetchFunction = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

const STORE_A = "7f31ac52-b329-4647-8e7e-c103ac448a03";
const STORE_B = "a7a346a1-262a-4e55-8921-4bdea4713120";
const QUERY_PATH = "/api/web/v1/orgs/org-1/store-profiles/query";

interface MockState {
  items: StoreProfileItem[];
  version: string;
  conflictOnce: boolean;
  forbidden: boolean;
  enterpriseKeys: string[];
}

function filledStore(): StoreProfileItem {
  return {
    storeId: STORE_A,
    officialName: "一号店",
    historical: false,
    attachmentCount: 1,
    buildingAreaEffectiveFrom: "2025-01-01",
    usableAreaEffectiveFrom: "2025-01-01",
    areaHistory: [
      {
        id: "a1",
        metric: "buildingAreaM2",
        areaM2: "120.50",
        effectiveFrom: "2025-01-01",
      },
    ],
    profile: {
      buildingAreaM2: "120.50",
      usableAreaM2: "98.00",
      floorCount: 2,
      province: "广东省",
      city: "深圳市",
      district: "南山区",
      streetAddress: "科技园路 1 号",
      buildingName: "示例广场",
      floorLabel: "B1",
      unitLabel: "B1-08",
      entranceNote: null,
      latitude: null,
      longitude: null,
      coordinateSystem: null,
    },
    currentRent: {
      voidedAt: null,
      id: "rent-2",
      rentPerSqmDay: "0.0000",
      effectiveFrom: "2025-07-01",
      note: "免租期",
    },
    rentHistory: [
      {
        voidedAt: null,
        id: "rent-1",
        rentPerSqmDay: "3.5000",
        effectiveFrom: "2025-01-01",
        note: null,
      },
      {
        voidedAt: null,
        id: "rent-2",
        rentPerSqmDay: "0.0000",
        effectiveFrom: "2025-07-01",
        note: "免租期",
      },
    ],
    attachments: [
      {
        id: "att-1",
        kind: "floor_plan",
        title: "1F 平面图",
        originalFileName: "plan.pdf",
        contentType: "application/pdf",
        byteSize: 2048,
        checksumSha256: "a".repeat(64),
        createdAt: "2026-12-20T02:00:00.000Z",
      },
    ],
    canWrite: true,
    version: "3",
  };
}

function unfilledStore(): StoreProfileItem {
  return {
    storeId: STORE_B,
    officialName: "二号店",
    historical: false,
    attachmentCount: 0,
    buildingAreaEffectiveFrom: null,
    usableAreaEffectiveFrom: null,
    areaHistory: [],
    profile: null,
    currentRent: null,
    rentHistory: [],
    attachments: [],
    canWrite: false,
    version: null,
  };
}

function createState(): MockState {
  return {
    items: [filledStore(), unfilledStore()],
    version: "3",
    conflictOnce: false,
    forbidden: false,
    enterpriseKeys: ["ent-1"],
  };
}

type Handler = (
  state: MockState,
  request: { pathname: string; searchParams: URLSearchParams; body: unknown },
) => Response | Promise<Response>;

function installFetch(
  state: MockState,
  overrides: Readonly<Record<string, Handler>> = {},
) {
  const fetchMock = vi.fn<FetchFunction>(async (input, init) => {
    const url = new URL(String(input), "http://localhost");
    const method = init?.method ?? "GET";
    const request = {
      pathname: url.pathname,
      searchParams: url.searchParams,
      body:
        init?.body === undefined
          ? undefined
          : typeof init.body === "string"
            ? (JSON.parse(init.body) as unknown)
            : init.body,
    };
    const route = `${method} ${url.pathname.replace("/api/web/v1/orgs/org-1/store-profiles/", "")}`;
    const override = overrides[route];
    if (override !== undefined) return override(state, request);

    if (url.pathname.endsWith("/store-profiles/context")) {
      return jsonResponse({
        businessDate: "2030-12-12",
        enterprises: state.enterpriseKeys.map((enterpriseKey) => ({
          enterpriseKey,
          enterpriseName: enterpriseKey === "ent-1" ? "示例餐饮" : "第二餐饮",
        })),
      });
    }
    if (url.pathname === QUERY_PATH) {
      if (state.forbidden) {
        return jsonResponse(
          { error: { code: "BROWSER_ACCESS_DENIED", message: "denied" } },
          403,
        );
      }
      const body = request.body as {
        storeIds?: string[];
        enterpriseKey: string;
        search?: string;
        status?: string;
        asOf: string;
        view: string;
      };
      const all =
        body.enterpriseKey === "ent-2"
          ? []
          : state.items.filter(
              (i) =>
                body.view === "detail" ||
                body.status === "all" ||
                i.historical === (body.status === "historical"),
            );
      const items = all
        .filter(
          (i) =>
            (!body.storeIds || body.storeIds.includes(i.storeId)) &&
            (!body.search ||
              i.officialName.includes(body.search) ||
              i.storeId.includes(body.search)),
        )
        .map((i) =>
          body.view === "detail"
            ? i
            : { ...i, areaHistory: [], rentHistory: [], attachments: [] },
        );
      return jsonResponse({
        view: body.view,
        businessDate: "2030-12-12",
        asOf: body.asOf,
        readableCount: all.length,
        writableCount: all.filter((i) => i.canWrite).length,
        matchedCount: items.length,
        items,
        nextCursor: null,
      });
    }
    if (url.pathname.endsWith("/store-profiles/save")) {
      if (state.conflictOnce) {
        state.conflictOnce = false;
        state.version = "4";
        state.items = state.items.map((item) =>
          item.storeId === STORE_A
            ? {
                ...item,
                version: "4",
                profile: { ...item.profile!, city: "广州市" },
              }
            : item,
        );
        return jsonResponse(
          {
            error: {
              code: "STORE_PROFILE_CONFLICT",
              message: "stale version",
            },
          },
          409,
        );
      }
      const { expectedVersion, storeId, enterpriseKey, ...profile } =
        request.body as import("./api").StoreProfilesSaveBody;
      expect(enterpriseKey).toBe("ent-1");
      state.version = String(Number(expectedVersion) + 1);
      state.items = state.items.map((i) =>
        i.storeId === storeId
          ? {
              ...i,
              version: state.version,
              profile: { ...i.profile!, ...profile },
            }
          : i,
      );
      return jsonResponse({ version: state.version, storeId, profile });
    }
    if (url.pathname.endsWith("/store-profiles/area/save")) {
      const { expectedVersion, storeId, records } =
        request.body as import("./api").StoreProfilesAreaSaveBody;
      state.version = String(Number(expectedVersion) + 1);
      const saved = records.map((row, id) => ({
        ...row,
        id: row.id ?? "new-" + id,
      }));
      state.items = state.items.map((i) =>
        i.storeId === storeId
          ? {
              ...i,
              version: state.version,
              areaHistory: [
                ...i.areaHistory.filter(
                  (row) => !saved.some((entry) => entry.id === row.id),
                ),
                ...saved,
              ],
            }
          : i,
      );
      return jsonResponse({ version: state.version, storeId, records: saved });
    }
    if (url.pathname.endsWith("/store-profiles/rent/void")) {
      const { expectedVersion, storeId, id } =
        request.body as import("./api").StoreProfilesRentVoidBody;
      state.version = String(Number(expectedVersion) + 1);
      const record = {
        ...state.items[0]!.rentHistory.find((r) => r.id === id)!,
        voidedAt: "2030-12-12T00:00:00Z",
      };
      state.items = state.items.map((i) =>
        i.storeId === storeId
          ? {
              ...i,
              version: state.version,
              rentHistory: i.rentHistory.map((row) =>
                row.id === id ? record : row,
              ),
              currentRent: i.rentHistory[0]!,
            }
          : i,
      );
      return jsonResponse({ version: state.version, storeId, record });
    }
    if (url.pathname.endsWith("/store-profiles/rent/save")) {
      const body = request.body as {
        id?: string;
        rentPerSqmDay: string;
        effectiveFrom: string;
        note: string | null;
        expectedVersion: string | null;
      };
      state.version = String(Number(body.expectedVersion ?? "0") + 1);
      const record = {
        voidedAt: null,
        id: body.id ?? "rent-new",
        rentPerSqmDay: body.rentPerSqmDay,
        effectiveFrom: body.effectiveFrom,
        note: body.note,
      };
      state.items = state.items.map((item) =>
        item.storeId === STORE_A
          ? {
              ...item,
              version: state.version,
              rentHistory: body.id
                ? item.rentHistory.map((entry) =>
                    entry.id === body.id ? record : entry,
                  )
                : [...item.rentHistory, record],
            }
          : item,
      );
      return jsonResponse({
        storeId: STORE_A,
        version: state.version,
        record,
      });
    }
    if (url.pathname.endsWith("/attachments/archive")) {
      const body = request.body as {
        attachmentId: string;
        expectedVersion: string | null;
        confirm: boolean;
      };
      state.version = String(Number(body.expectedVersion ?? "0") + 1);
      state.items = state.items.map((item) =>
        item.storeId === STORE_A
          ? {
              ...item,
              version: state.version,
              attachments: item.attachments.filter(
                (attachment) => attachment.id !== body.attachmentId,
              ),
            }
          : item,
      );
      return jsonResponse({
        storeId: STORE_A,
        version: state.version,
        attachmentId: body.attachmentId,
        archivedAt: "2026-12-25T10:00:00.000Z",
      });
    }
    if (url.pathname.endsWith("/attachments/download-url")) {
      return jsonResponse({
        attachmentId: "att-1",
        downloadUrl: "https://storage.example.com/plan.pdf?signature=1",
        expiresAt: "2026-12-25T10:10:00.000Z",
      });
    }
    if (url.pathname.endsWith("/attachments/content")) {
      return new Response(new Uint8Array([0x25, 0x50, 0x44, 0x46]), {
        headers: { "content-type": "application/pdf" },
      });
    }
    if (url.pathname.endsWith("/attachments/upload")) {
      state.version = String(Number(state.version) + 1);
      const attachment = {
        id: "att-2",
        kind: "floor_plan" as const,
        title: "2F 平面图",
        originalFileName: "plan2.png",
        contentType: "image/png" as const,
        byteSize: 1024,
        checksumSha256: "b".repeat(64),
        createdAt: "2026-12-25T10:00:00.000Z",
      };
      state.items = state.items.map((item) =>
        item.storeId === STORE_A
          ? {
              ...item,
              version: state.version,
              attachments: [...item.attachments, attachment],
            }
          : item,
      );
      return jsonResponse({
        storeId: STORE_A,
        version: state.version,
        attachment,
      });
    }
    return jsonResponse(
      { error: { code: "INTERNAL_ERROR", message: `未模拟的接口 ${route}` } },
      500,
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderPage(
  options: {
    state?: MockState;
    session?: Session;
    overrides?: Readonly<Record<string, Handler>>;
  } = {},
) {
  const state = options.state ?? createState();
  const fetchMock = installFetch(state, options.overrides);
  const view = renderApp({
    session: options.session ?? storeProfileEditorSession,
    initialEntries: ["/store-profiles"],
  });
  return { ...view, state, fetchMock };
}

function bodyOf(
  fetchMock: ReturnType<typeof installFetch>,
  method: string,
  suffix: string,
): unknown[] {
  return fetchMock.mock.calls
    .filter(([input, init]) => {
      const url = new URL(String(input), "http://localhost");
      return (
        (init?.method ?? "GET") === method && url.pathname.endsWith(suffix)
      );
    })
    .map(([, init]) =>
      typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
    );
}

async function openStore(name: string) {
  const row = await screen.findByRole("row", { name: new RegExp(name) });
  fireEvent.click(within(row).getByRole("button"));
  const panel = await screen.findByRole("dialog", { name });
  await within(panel).findByText(/门店 UUID|Store UUID/);
  return panel;
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  // 先卸载组件再还原全局：抽屉卸载时回收 Blob URL 仍要用到测试注入的 URL 桩。
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("门店资料列表", () => {
  it("仅有资料权限时使用独立企业候选，不依赖巡检或管理员", async () => {
    const { fetchMock } = renderPage();
    await screen.findByRole("row", { name: /一号店/ });
    expect(bodyOf(fetchMock, "POST", "/store-profiles/context")).toEqual([{}]);
    expect(
      fetchMock.mock.calls.some(([url]) =>
        String(url).includes("/inspections/"),
      ),
    ).toBe(false);
  });

  it("显示面积、层数、租金 0 与单位、平面图张数，并给出范围摘要", async () => {
    renderPage();

    const row = await screen.findByRole("row", { name: /一号店/ });
    expect(within(row).getByText("120.50 ㎡")).toBeInTheDocument();
    expect(within(row).getByText("98.00 ㎡")).toBeInTheDocument();
    expect(within(row).getByText("2")).toBeInTheDocument();
    // 0 就是 0：不显示「自有」，也不估算月租总额
    expect(within(row).getByText(/0 元\/㎡\/日/)).toBeInTheDocument();
    expect(within(row).queryByText(/自有/)).toBeNull();
    expect(within(row).queryByText(/月租/)).toBeNull();
    expect(within(row).getByText("2025-07-01 起")).toBeInTheDocument();
    expect(within(row).getByText("1 张")).toBeInTheDocument();
    expect(within(row).getByText("广东省深圳市南山区")).toBeInTheDocument();
    expect(screen.getAllByText("可读 2 · 可修改 1")).toHaveLength(1);
  });

  it("未填写的只读门店显示尚未填写和查看，不伪装成空企业", async () => {
    renderPage();

    const row = await screen.findByRole("row", { name: /二号店/ });
    expect(within(row).getByText("尚未填写")).toBeInTheDocument();
    expect(
      within(row).getByRole("button", { name: "查看 二号店" }),
    ).toHaveTextContent("查看");
    expect(within(row).getAllByText("—").length).toBeGreaterThan(0);
  });

  it("搜索无结果与空企业分别表达，清除筛选恢复结果", async () => {
    const state = createState();
    state.enterpriseKeys = ["ent-1", "ent-2"];
    renderPage({ state });
    // 多企业时与巡检页一致：先显式选择企业，不自动替用户决定范围。
    const enterpriseSelect = await screen.findByLabelText("业务企业");
    await waitFor(() => expect(enterpriseSelect).toBeEnabled());
    fireEvent.change(enterpriseSelect, { target: { value: "ent-1" } });
    await screen.findByRole("row", { name: /一号店/ });

    fireEvent.change(screen.getByLabelText("搜索门店"), {
      target: { value: "不存在的门店" },
    });
    expect(await screen.findByText("没有符合条件的门店。")).toBeInTheDocument();
    expect(screen.queryByText(/当前账号没有可查看的门店资料/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(
      await screen.findByRole("row", { name: /一号店/ }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("业务企业"), {
      target: { value: "ent-2" },
    });
    expect(
      await screen.findByText("该业务企业下暂无可读门店。"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/当前账号没有可查看的门店资料/)).toBeNull();
  });

  it("接口 403 时显示受限提示而不是空列表", async () => {
    const state = createState();
    state.forbidden = true;
    renderPage({ state });

    expect(
      await screen.findByText(/当前账号没有可查看的门店资料/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /一号店/ })).toBeNull();
  });

  it("会话缺能力时直接显示受限提示，不发查询", async () => {
    const { fetchMock } = renderPage({ session: employeeSession });

    expect(
      await screen.findByText(/当前账号没有可查看的门店资料/),
    ).toBeInTheDocument();
    expect(bodyOf(fetchMock, "POST", "/store-profiles/query")).toHaveLength(0);
  });

  it("切换企业时清空搜索与已选门店", async () => {
    const state = createState();
    state.enterpriseKeys = ["ent-1", "ent-2"];
    renderPage({ state });
    const enterpriseSelect = await screen.findByLabelText("业务企业");
    await waitFor(() => expect(enterpriseSelect).toBeEnabled());
    fireEvent.change(enterpriseSelect, { target: { value: "ent-1" } });
    await screen.findByRole("row", { name: /一号店/ });
    fireEvent.change(screen.getByLabelText("搜索门店"), {
      target: { value: "一号" },
    });
    expect(screen.queryByRole("row", { name: /二号店/ })).toBeNull();
    const drawer = await openStore("一号店");
    fireEvent.change(within(drawer).getByLabelText("层数"), {
      target: { value: "4" },
    });

    fireEvent.change(screen.getByLabelText("业务企业"), {
      target: { value: "ent-2" },
    });
    const discard = await screen.findByRole("dialog", {
      name: "放弃未保存的更改？",
    });
    fireEvent.click(within(discard).getByRole("button", { name: "放弃更改" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "一号店" })).toBeNull(),
    );
    expect(screen.getByLabelText("搜索门店")).toHaveValue("");
    expect(
      await screen.findByText("该业务企业下暂无可读门店。"),
    ).toBeInTheDocument();
  });
});

describe("门店资料抽屉", () => {
  it("只读门店不渲染输入框和保存按钮", async () => {
    renderPage();
    const drawer = await openStore("二号店");

    expect(within(drawer).getByText("只读")).toBeInTheDocument();
    expect(
      within(drawer).queryByLabelText("建筑面积（㎡）"),
    ).not.toBeInTheDocument();
    expect(
      within(drawer).queryByRole("button", { name: "保存资料" }),
    ).toBeNull();
    expect(
      within(drawer).queryByRole("button", { name: "新增租金变更" }),
    ).toBeNull();
    expect(
      within(drawer).queryByRole("button", { name: "上传平面图" }),
    ).toBeNull();
    expect(within(drawer).getByText(STORE_B)).toBeInTheDocument();
  });

  it("可修改门店保存资料时带期望版本，成功后提示并刷新列表", async () => {
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    expect(within(drawer).getByText("可修改")).toBeInTheDocument();
    const area = within(drawer).getByLabelText("层数");
    expect(area).toHaveValue("2");
    expect(
      within(drawer).getByRole("button", { name: "保存资料" }),
    ).toBeDisabled();

    fireEvent.change(area, { target: { value: "4" } });
    const save = within(drawer).getByRole("button", { name: "保存资料" });
    expect(save).toBeEnabled();
    fireEvent.click(save);

    const confirm = await screen.findByRole("dialog", { name: "保存资料" });
    expect(within(confirm).getByText("层数")).toBeInTheDocument();
    fireEvent.click(within(confirm).getByRole("button", { name: "确认变更" }));

    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/store-profiles/save")).toEqual([
        expect.objectContaining({
          enterpriseKey: "ent-1",
          storeId: STORE_A,
          expectedVersion: "3",
          floorCount: 4,
        }),
      ]),
    );
    expect(await within(drawer).findByText("资料已保存。")).toBeInTheDocument();
    expect(within(drawer).getByLabelText("层数")).toHaveValue("4");
  });

  it("面积校验失败时就地提示，保存不可用", async () => {
    renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(
      within(drawer).getByRole("button", { name: "新增面积变更" }),
    );
    fireEvent.change(within(drawer).getByLabelText("建筑面积（㎡）"), {
      target: { value: "-1" },
    });
    expect(
      await within(drawer).findByText(
        "请输入不小于 0 的建筑面积，最多两位小数。",
      ),
    ).toBeInTheDocument();
    expect(
      within(drawer).getByRole("button", { name: "保存面积变更" }),
    ).toBeDisabled();
  });

  it("坐标三元组必须一起填写", async () => {
    renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(within(drawer).getByText("坐标（可选）"));
    fireEvent.change(within(drawer).getByLabelText("纬度"), {
      target: { value: "22.5" },
    });
    expect(
      await within(drawer).findAllByText(
        "纬度、经度与坐标系需一起填写或一起留空。",
      ),
    ).not.toHaveLength(0);
    expect(
      within(drawer).getByRole("button", { name: "保存资料" }),
    ).toBeDisabled();
  });

  it("版本冲突并列服务器值与草稿，可重新载入或重新应用", async () => {
    const state = createState();
    state.conflictOnce = true;
    const { fetchMock } = renderPage({ state });
    const drawer = await openStore("一号店");

    fireEvent.change(within(drawer).getByLabelText("层数"), {
      target: { value: "4" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "保存资料" }));
    const confirm = await screen.findByRole("dialog", { name: "保存资料" });
    fireEvent.click(within(confirm).getByRole("button", { name: "确认变更" }));

    const conflict = await within(drawer).findByRole("alert", {
      name: "版本冲突",
    });
    expect(within(conflict).getByText("广州市")).toBeInTheDocument();
    expect(within(conflict).getByText("深圳市")).toBeInTheDocument();
    expect(within(conflict).getByText("4")).toBeInTheDocument();

    // 重新应用：以最新快照为基线，带上新的 expectedVersion
    fireEvent.click(
      within(conflict).getByRole("button", {
        name: "用我的改动重新提交",
      }),
    );
    const reapply = await screen.findByRole("dialog", { name: "保存资料" });
    fireEvent.click(within(reapply).getByRole("button", { name: "确认变更" }));
    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/store-profiles/save")).toEqual([
        expect.objectContaining({ expectedVersion: "3" }),
        expect.objectContaining({
          expectedVersion: "4",
          city: "广州市",
          floorCount: 4,
        }),
      ]),
    );
  });

  it("冲突后重新载入放弃草稿", async () => {
    const state = createState();
    state.conflictOnce = true;
    renderPage({ state });
    const drawer = await openStore("一号店");

    fireEvent.change(within(drawer).getByLabelText("层数"), {
      target: { value: "4" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "保存资料" }));
    const confirm = await screen.findByRole("dialog", { name: "保存资料" });
    fireEvent.click(within(confirm).getByRole("button", { name: "确认变更" }));
    const conflict = await within(drawer).findByRole("alert", {
      name: "版本冲突",
    });
    fireEvent.click(within(conflict).getByRole("button", { name: "重新加载" }));

    await waitFor(() =>
      expect(within(drawer).getByLabelText("层数")).toHaveValue("2"),
    );
    expect(
      within(drawer).getByRole("button", { name: "保存资料" }),
    ).toBeDisabled();
  });

  it("有未保存改动时关闭抽屉先确认，保留草稿不丢", async () => {
    renderPage();
    const drawer = await openStore("一号店");
    fireEvent.change(within(drawer).getByLabelText("层数"), {
      target: { value: "4" },
    });

    fireEvent.click(within(drawer).getByRole("button", { name: "取消" }));
    const discard = await screen.findByRole("dialog", {
      name: "放弃未保存的更改？",
    });
    fireEvent.click(within(discard).getByRole("button", { name: "保留草稿" }));
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "放弃未保存的更改？" }),
      ).not.toBeInTheDocument(),
    );
    expect(within(drawer).getByLabelText("层数")).toHaveValue("4");

    fireEvent.click(within(drawer).getByRole("button", { name: "取消" }));
    const again = await screen.findByRole("dialog", {
      name: "放弃未保存的更改？",
    });
    fireEvent.click(within(again).getByRole("button", { name: "放弃更改" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "一号店" })).toBeNull(),
    );
  });
});

describe("租金分区", () => {
  it("当前租金 0 显示 0 与单位，历史按生效日倒序", async () => {
    renderPage();
    const drawer = await openStore("一号店");

    const rent = within(drawer).getByText("当前租金").closest("div")!;
    expect(within(rent).getByText(/0 元\/㎡\/日/)).toBeInTheDocument();
    expect(within(rent).queryByText(/自有/)).toBeNull();
    expect(within(rent).getByText("2025-07-01 起")).toBeInTheDocument();
    // 历史按生效日倒序：最新一条在前
    const dates = within(rent.closest("section")!)
      .getAllByText(/^2025-\d\d-\d\d$/)
      .map((node) => node.textContent);
    expect(dates).toEqual(["2025-07-01", "2025-01-01"]);
    expect(within(drawer).getByText("免租期")).toBeInTheDocument();
  });

  it("新增租金变更提交生效日、单价与备注", async () => {
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(
      within(drawer).getByRole("button", { name: "新增租金变更" }),
    );
    fireEvent.change(within(drawer).getByLabelText("单价（元/㎡/日）"), {
      target: { value: "4.25" },
    });
    fireEvent.change(within(drawer).getByLabelText("备注"), {
      target: { value: "续租" },
    });
    fireEvent.click(
      within(drawer).getByRole("button", { name: "保存租金变更" }),
    );

    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/store-profiles/rent/save")).toEqual([
        expect.objectContaining({
          storeId: STORE_A,
          expectedVersion: "3",
          rentPerSqmDay: "4.25",
          note: "续租",
        }),
      ]),
    );
    expect(
      await within(drawer).findByText("租金变更已保存。"),
    ).toBeInTheDocument();
  });

  it("更正历史记录带上记录 id", async () => {
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(
      within(drawer).getByRole("button", { name: "更正 2025-01-01" }),
    );
    fireEvent.change(within(drawer).getByLabelText("单价（元/㎡/日）"), {
      target: { value: "3.8" },
    });
    fireEvent.click(
      within(drawer).getByRole("button", { name: "保存租金变更" }),
    );

    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/store-profiles/rent/save")).toEqual([
        expect.objectContaining({ id: "rent-1", rentPerSqmDay: "3.8" }),
      ]),
    );
  });
});

describe("平面图分区", () => {
  it("在线查看走流式接口 inline，并在新窗口打开", async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => "blob:plan");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      "URL",
      class extends URL {
        static createObjectURL = createObjectURL;
        static revokeObjectURL = revokeObjectURL;
      },
    );
    const openWindow = vi.fn<
      (
        url?: string | URL,
        target?: string,
        features?: string,
      ) => {
        closed: boolean;
      }
    >(() => ({ closed: false, location: { replace: vi.fn() } }));
    vi.stubGlobal("open", openWindow);
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(
      within(drawer).getByRole("button", { name: "在线查看 1F 平面图" }),
    );

    await waitFor(() => expect(openWindow).toHaveBeenCalledOnce());
    expect(openWindow.mock.calls[0]?.[0]).toBe("about:blank");
    const contentCall = fetchMock.mock.calls.find(([input]) =>
      String(input).includes("/attachments/content"),
    );
    expect(String(contentCall?.[0])).toContain("disposition=inline");
    expect(contentCall?.[1]?.method).toBe("POST");
    expect(createObjectURL.mock.calls[0]?.[0].type).toBe("application/pdf");
  });

  it("下载走当次授权的同源字节流", async () => {
    vi.stubGlobal(
      "URL",
      class extends URL {
        static createObjectURL = vi.fn(() => "blob:download");
        static revokeObjectURL = vi.fn();
      },
    );
    const clickAnchor = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(
      within(drawer).getByRole("button", { name: "下载 1F 平面图" }),
    );

    await waitFor(() => expect(clickAnchor).toHaveBeenCalledOnce());
    expect(bodyOf(fetchMock, "POST", "/attachments/download-url")).toHaveLength(
      0,
    );
    expect(bodyOf(fetchMock, "POST", "/attachments/content")).toHaveLength(1);
  });

  it("归档先确认对象与影响，提交带 confirm", async () => {
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    fireEvent.click(
      within(drawer).getByRole("button", { name: "归档 1F 平面图" }),
    );
    const confirm = await screen.findByRole("dialog", { name: "归档平面图" });
    expect(within(confirm).getByText(/1F 平面图/)).toBeInTheDocument();
    fireEvent.click(within(confirm).getByRole("button", { name: "取消" }));
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "归档平面图" }),
      ).not.toBeInTheDocument(),
    );
    expect(bodyOf(fetchMock, "POST", "/attachments/archive")).toHaveLength(0);

    fireEvent.click(
      within(drawer).getByRole("button", { name: "归档 1F 平面图" }),
    );
    const again = await screen.findByRole("dialog", { name: "归档平面图" });
    fireEvent.click(within(again).getByRole("button", { name: "归档" }));

    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/attachments/archive")).toEqual([
        expect.objectContaining({
          attachmentId: "att-1",
          expectedVersion: "3",
          confirm: true,
        }),
      ]),
    );
    expect(
      await within(drawer).findByText("平面图已归档。"),
    ).toBeInTheDocument();
  });

  it("上传平面图后列表出现新文件", async () => {
    const { fetchMock } = renderPage();
    const drawer = await openStore("一号店");

    const input = within(drawer).getByLabelText("选择文件");
    const file = new File([new Uint8Array([1, 2, 3])], "plan2.png", {
      type: "image/png",
    });
    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.change(within(drawer).getByLabelText("标题（可选）"), {
      target: { value: "2F 平面图" },
    });
    fireEvent.click(within(drawer).getByRole("button", { name: "上传平面图" }));

    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/attachments/upload")).toHaveLength(1),
    );
    const uploaded = bodyOf(fetchMock, "POST", "/attachments/upload")[0];
    expect(uploaded).toBeInstanceOf(FormData);
    expect((uploaded as FormData).get("expectedVersion")).toBe("3");
    expect((uploaded as FormData).get("kind")).toBe("floor_plan");
    expect((uploaded as FormData).get("title")).toBe("2F 平面图");
    expect(
      await within(drawer).findByText("平面图上传完成。"),
    ).toBeInTheDocument();
    expect(await within(drawer).findByText("plan2.png")).toBeInTheDocument();
  });
});

describe("双语", () => {
  it("切换英文后列表与抽屉文案同步", async () => {
    const state = createState();
    state.items = state.items.map((item) =>
      item.storeId === STORE_A ? { ...item, canWrite: false } : item,
    );
    renderPage({ state, session: storeProfileReaderSession });
    await screen.findByRole("row", { name: /一号店/ });

    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(
      screen.getByRole("heading", { name: "Store profiles" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Search stores")).toBeInTheDocument();
    expect(screen.getAllByText("2 readable · 0 editable")).toHaveLength(1);

    const drawer = await openStore("一号店");
    expect(within(drawer).getByText("Read only")).toBeInTheDocument();
    expect(
      within(drawer).queryByRole("button", { name: "Save profile" }),
    ).toBeNull();
    const rent = within(drawer).getByText("Current rent").closest("div")!;
    expect(within(rent).getByText(/0 CNY\/㎡\/day/)).toBeInTheDocument();
  });
});

describe("摘要、详情与授权边界", () => {
  it("第 51 家店直接按服务端搜索，选定日期传入详情，历史店只读", async () => {
    const state = createState();
    const target = { ...unfilledStore(), officialName: "第五十一店" };
    const { fetchMock } = renderPage({
      state,
      overrides: {
        "POST query": (_state, req) => {
          const body = req.body as import("./api").StoreProfilesQueryBody;
          const historical =
            body.status === "historical" || body.view === "detail";
          const items = historical
            ? [{ ...target, historical: true }]
            : body.search
              ? [target]
              : [filledStore()];
          return jsonResponse({
            businessDate: "2030-12-12",
            view: body.view,
            asOf: body.asOf,
            readableCount: 51,
            writableCount: 9,
            matchedCount: body.search ? 1 : 51,
            items,
            nextCursor: body.search || body.view === "detail" ? null : "cursor",
          });
        },
      },
    });
    expect(
      await screen.findByText(/可读 51 · 可修改 9 · 匹配 51 家/),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("搜索门店"), {
      target: { value: "五十一" },
    });
    await screen.findByRole("row", { name: /第五十一店/ });
    fireEvent.change(screen.getByLabelText("门店状态"), {
      target: { value: "historical" },
    });
    fireEvent.change(screen.getByLabelText("查询日期（上海）"), {
      target: { value: "2025-01-01" },
    });
    const drawer = await openStore("第五十一店");
    expect(
      within(drawer).getByText(/历史或已停用门店仅可查看/),
    ).toBeInTheDocument();
    expect(within(drawer).queryByText("新增面积变更")).toBeNull();
    const queries = bodyOf(fetchMock, "POST", "/store-profiles/query");
    expect(queries.at(-2)).toEqual({
      enterpriseKey: "ent-1",
      view: "summary",
      status: "historical",
      search: "五十一",
      asOf: "2025-01-01",
      limit: 50,
    });
    expect(queries.at(-1)).toEqual({
      enterpriseKey: "ent-1",
      view: "detail",
      storeIds: [STORE_B],
      asOf: "2025-01-01",
      limit: 50,
      includeBusinessDay: true,
    });
  });
  it("详情取完全部续页，使用详情新版本", async () => {
    const { fetchMock } = renderPage({
      overrides: {
        "POST query": (_state, req) => {
          const body = req.body as import("./api").StoreProfilesQueryBody;
          const item = filledStore();
          if (body.view === "detail") {
            item.version = "5";
            item.rentHistory = body.cursor
              ? [item.rentHistory[0]!]
              : [item.rentHistory[1]!];
            if (body.cursor) {
              item.attachments = [];
              item.areaHistory = [];
            }
          }
          return jsonResponse({
            businessDate: "2030-12-12",
            view: body.view,
            asOf: body.asOf,
            readableCount: 1,
            writableCount: 1,
            matchedCount: 1,
            items: [item],
            nextCursor:
              body.view === "detail" && !body.cursor ? "second" : null,
          });
        },
      },
    });
    const drawer = await openStore("一号店");
    expect(
      within(drawer).getByRole("button", { name: "更正 2025-01-01" }),
    ).toBeEnabled();
    expect(
      within(drawer).getByRole("button", { name: "更正 2025-07-01" }),
    ).toBeEnabled();
    expect(
      bodyOf(fetchMock, "POST", "/store-profiles/query").at(-1),
    ).toMatchObject({ cursor: "second", view: "detail" });
  });
  it("撤权后清空抽屉与列表，放弃过期响应", async () => {
    let resolveSummary: (value: Response) => void = () => undefined;
    let summaries = 0;
    renderPage({
      overrides: {
        "POST query": (_state, req) => {
          const body = req.body as import("./api").StoreProfilesQueryBody;
          if (body.view === "detail" && summaries > 1)
            return jsonResponse(
              { error: { code: "STORE_PROFILE_NOT_FOUND", message: "gone" } },
              404,
            );
          if (body.view === "summary" && ++summaries > 1)
            return new Promise<Response>((resolve) => {
              resolveSummary = resolve;
            });
          return jsonResponse({
            businessDate: "2030-12-12",
            view: body.view,
            asOf: body.asOf,
            readableCount: 1,
            writableCount: 1,
            matchedCount: 1,
            items: [filledStore()],
            nextCursor: null,
          });
        },
      },
    });
    const drawer = await openStore("一号店");
    fireEvent.click(within(drawer).getByRole("button", { name: "刷新资料" }));
    await screen.findByText(/当前账号没有可查看的门店资料/);
    resolveSummary(
      jsonResponse({
        businessDate: "2030-12-12",
        view: "summary",
        asOf: "2030-12-12",
        readableCount: 1,
        writableCount: 1,
        matchedCount: 1,
        items: [filledStore()],
        nextCursor: null,
      }),
    );
    await waitFor(() => expect(screen.queryByText("一号店")).toBeNull());
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("独立草稿与业务日期", () => {
  it("面积新增可只改使用面积，业务日来自服务端，更正只提交原记录与明确清空", async () => {
    const { fetchMock } = renderPage();
    const drawer = within(await openStore("一号店"));
    fireEvent.click(drawer.getByRole("button", { name: "新增面积变更" }));
    expect(drawer.getByLabelText("面积生效日期")).toHaveValue("2030-12-12");
    fireEvent.change(drawer.getByLabelText("使用面积（㎡）"), {
      target: { value: "150" },
    });
    expect(drawer.getByText(/使用面积大于建筑面积/)).toBeInTheDocument();
    fireEvent.click(drawer.getByRole("button", { name: "保存面积变更" }));
    await drawer.findByText("面积变更已保存。");
    const edit = await drawer.findByRole("button", {
      name: "更正面积 建筑面积（㎡） 2025-01-01",
    });
    await waitFor(() => expect(edit).toBeEnabled());
    fireEvent.click(edit);
    fireEvent.click(
      drawer.getByRole("checkbox", { name: "建筑面积（㎡） · 设为未知" }),
    );
    fireEvent.click(drawer.getByRole("button", { name: "保存面积变更" }));
    await waitFor(() =>
      expect(bodyOf(fetchMock, "POST", "/area/save")).toEqual([
        expect.objectContaining({
          expectedVersion: "3",
          records: [
            {
              metric: "usableAreaM2",
              areaM2: "150",
              effectiveFrom: "2030-12-12",
            },
          ],
        }),
        expect.objectContaining({
          expectedVersion: "4",
          records: [
            {
              id: "a1",
              metric: "buildingAreaM2",
              areaM2: null,
              effectiveFrom: "2025-01-01",
            },
          ],
        }),
      ]),
    );
  });
  it("租金作废确认给出原值及替代值，保留历史，允许同日录入", async () => {
    const { fetchMock } = renderPage();
    const drawer = within(await openStore("一号店"));
    fireEvent.click(drawer.getByRole("button", { name: "作废 2025-07-01" }));
    const confirm = within(
      await screen.findByRole("dialog", { name: "作废租金记录" }),
    );
    expect(confirm.getByText(/2025-07-01 · 0 元/)).toBeInTheDocument();
    expect(confirm.getByText(/3.5 元/)).toBeInTheDocument();
    fireEvent.click(confirm.getByRole("button", { name: "作废" }));
    await drawer.findByText(/已作废 · /);
    expect(
      drawer.queryByRole("button", { name: "更正 2025-07-01" }),
    ).toBeNull();
    expect(bodyOf(fetchMock, "POST", "/rent/void")).toEqual([
      {
        enterpriseKey: "ent-1",
        storeId: STORE_A,
        id: "rent-2",
        expectedVersion: "3",
        confirm: true,
      },
    ]);
    const add = drawer.getByRole("button", { name: "新增租金变更" });
    await waitFor(() => expect(add).toBeEnabled());
    fireEvent.click(add);
    expect(drawer.getByLabelText("生效日期")).toHaveValue("2030-12-12");
    fireEvent.change(drawer.getByLabelText("生效日期"), {
      target: { value: "2025-07-01" },
    });
    fireEvent.change(drawer.getByLabelText("单价（元/㎡/日）"), {
      target: { value: "0" },
    });
    fireEvent.click(drawer.getByRole("button", { name: "保存租金变更" }));
    await drawer.findByText("租金变更已保存。");
    expect(bodyOf(fetchMock, "POST", "/rent/save")[0]).toMatchObject({
      expectedVersion: "4",
      effectiveFrom: "2025-07-01",
      rentPerSqmDay: "0",
    });
  });
  it("同时更正同一租金需要明确重提，地址草稿不能被刷新覆盖或取得新版本", async () => {
    const { fetchMock } = renderPage({
      overrides: {
        "POST rent/save": (state, req) => {
          const item = state.items[0]!;
          const body = req.body as import("./api").StoreProfilesRentSaveBody;
          if (body.expectedVersion === "3") {
            item.version = "4";
            item.rentHistory[0]!.rentPerSqmDay = "9.50";
            return jsonResponse(
              { error: { code: "STORE_PROFILE_CONFLICT", message: "changed" } },
              409,
            );
          }
          item.version = "5";
          item.rentHistory[0]!.rentPerSqmDay = body.rentPerSqmDay;
          return jsonResponse({
            version: "5",
            storeId: STORE_A,
            record: item.rentHistory[0],
          });
        },
      },
    });
    const drawer = within(await openStore("一号店"));
    fireEvent.change(drawer.getByLabelText("街道门牌"), {
      target: { value: "保留我的地址" },
    });
    fireEvent.click(drawer.getByRole("button", { name: "更正 2025-01-01" }));
    fireEvent.change(drawer.getByLabelText("单价（元/㎡/日）"), {
      target: { value: "3.8" },
    });
    fireEvent.click(drawer.getByRole("button", { name: "保存租金变更" }));
    const conflict = within(
      await drawer.findByRole("alert", { name: "租金版本冲突" }),
    );
    expect(conflict.getByText(/9.5 元/)).toBeInTheDocument();
    expect(conflict.getByText(/3.8 元/)).toBeInTheDocument();
    expect(drawer.getByRole("button", { name: "保存租金变更" })).toBeDisabled();
    expect(drawer.getByLabelText("街道门牌")).toHaveValue("保留我的地址");
    fireEvent.click(
      conflict.getByRole("button", { name: "用我的改动重新提交" }),
    );
    await drawer.findByText("租金变更已保存。");
    expect(bodyOf(fetchMock, "POST", "/rent/save")).toEqual([
      expect.objectContaining({ expectedVersion: "3" }),
      expect.objectContaining({ expectedVersion: "4" }),
    ]);
    expect(drawer.getByRole("button", { name: "保存资料" })).toBeDisabled();
    expect(drawer.getByLabelText("街道门牌")).toHaveValue("保留我的地址");
  });
  it("重复生效日单独提示，不误导用户刷新版本", async () => {
    renderPage({
      overrides: {
        "POST rent/save": () =>
          jsonResponse(
            { error: { code: "STORE_PROFILE_DATE_CONFLICT", message: "date" } },
            409,
          ),
      },
    });
    const drawer = within(await openStore("一号店"));
    fireEvent.click(drawer.getByRole("button", { name: "新增租金变更" }));
    fireEvent.change(drawer.getByLabelText("单价（元/㎡/日）"), {
      target: { value: "0" },
    });
    fireEvent.click(drawer.getByRole("button", { name: "保存租金变更" }));
    await drawer.findByText(/该生效日已有记录/);
    expect(drawer.queryByText("版本冲突")).toBeNull();
  });
  it("空门店可先传平面图，省略首次版本字段", async () => {
    const state = createState();
    state.items = [{ ...unfilledStore(), storeId: STORE_A, canWrite: true }];
    const { fetchMock } = renderPage({ state });
    const drawer = within(await openStore("二号店"));
    fireEvent.change(drawer.getByLabelText("选择文件"), {
      target: {
        files: [new File(["image"], "一楼.png", { type: "image/png" })],
      },
    });
    fireEvent.click(drawer.getByRole("button", { name: "上传平面图" }));
    await drawer.findByText("平面图上传完成。");
    const input = bodyOf(
      fetchMock,
      "POST",
      "/attachments/upload",
    )[0] as FormData;
    expect(input.has("expectedVersion")).toBe(false);
  });
});

it("previews the complete overnight business window and affected publications before saving it", async () => {
  const state = createState();
  state.items[0]!.businessDay = {
    startTime: "00:00",
    endTime: "00:00",
    endDay: "next_day",
    effectiveFrom: null,
    version: null,
  };
  state.items[0]!.businessDayHistory = [];
  const rule = {
    startTime: "08:00",
    endTime: "03:00",
    endDay: "next_day" as const,
    effectiveFrom: "2030-12-12",
    version: "4",
  };
  const expected = {
    storeId: STORE_A,
    enterpriseKey: "ent-1",
    expectedVersion: "3",
    effectiveFrom: rule.effectiveFrom,
    startTime: rule.startTime,
    endTime: rule.endTime,
    endDay: rule.endDay,
  };
  const { fetchMock } = renderPage({
    state,
    overrides: {
      "POST business-day/preview": (_state, request) => {
        expect(request.body).toEqual(expected);
        return jsonResponse({
          storeId: STORE_A,
          version: "3",
          window: {
            businessDate: rule.effectiveFrom,
            startsAt: "2030-12-12T00:00:00Z",
            endsAt: "2030-12-12T19:00:00Z",
            rule,
          },
          affectedPublishedDates: ["2030-12-14"],
        });
      },
      "POST business-day/save": (target, request) => {
        expect(request.body).toEqual(expected);
        Object.assign(target.items[0]!, {
          version: "4",
          businessDay: rule,
          businessDayHistory: [rule],
        });
        return jsonResponse({
          storeId: STORE_A,
          version: "4",
          rule,
          affectedPublishedDates: ["2030-12-14"],
        });
      },
    },
  });
  const drawer = await openStore("一号店");
  expect(within(drawer).getByText(/默认上海自然日/)).toBeVisible();
  fireEvent.click(within(drawer).getByRole("button", { name: "设置营业时间" }));
  expect(within(drawer).getByLabelText("营业日生效日期")).toHaveValue(
    "2030-12-12",
  );
  fireEvent.change(within(drawer).getByLabelText("开始时刻"), {
    target: { value: "08:00" },
  });
  fireEvent.change(within(drawer).getByLabelText("结束时刻"), {
    target: { value: "03:00" },
  });
  fireEvent.click(within(drawer).getByRole("button", { name: "预览影响" }));
  const review = await screen.findByRole("dialog", { name: "预览影响" });
  expect(within(review).getByText("2030-12-14")).toBeVisible();
  expect(within(review).getByText(/08:00.*03:00/)).toBeVisible();
  expect(bodyOf(fetchMock, "POST", "/business-day/save")).toEqual([]);
  fireEvent.click(within(review).getByRole("button", { name: "保存" }));
  await within(drawer).findByText("营业日设置已保存");
  expect(bodyOf(fetchMock, "POST", "/business-day/save")).toEqual([expected]);
});
