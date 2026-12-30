import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type {
  SalesAttributionsConfirmBody,
  SalesAttributionsPreviewBody,
  SalesAttributionsPreviewResponse,
  SalesAttributionsQueryBody,
  SalesAttributionsQueryResponse,
} from "@/api/generated/contract";
import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";
import { SalesAttribution } from "./SalesAttribution";

type Row = SalesAttributionsQueryResponse["rows"][number];
type Subject = NonNullable<Row["subject"]>;
type Target = NonNullable<Row["target"]>;

const storeA = "11111111-1111-4111-8111-111111111111";
const storeB = "22222222-2222-4222-8222-222222222222";
const deptFront = "33333333-3333-4333-8333-333333333333";
const deptKitchen = "44444444-4444-4444-8444-444444444444";
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

function futureIso() {
  return new Date(Date.now() + 10 * 60_000).toISOString();
}

function standardSubject(id = "001"): Subject {
  return {
    source: "meituan",
    code: id,
    kind: "standard",
    sku: `SKU-${id}`,
    entryId: `entry-${id}`,
  };
}

function storeSubject(storeId = storeA): Subject {
  return {
    source: "meituan",
    code: "001",
    storeId,
    channel: "店内销售",
    kind: "store",
    spec: "标准",
  };
}

function takeawaySubject(storeId = storeA): Subject {
  return {
    source: "meituan",
    code: "001",
    storeId,
    spec: "大份",
    kind: "takeaway",
    channel: "美团外卖",
  };
}

function kitchenSubject(storeId = storeA): Subject {
  return {
    source: "meituan",
    code: "刀削面",
    kind: "kitchen",
    storeId,
    channel: "店内销售",
  };
}

function deptTarget(departmentId: string): Target {
  return { kind: "department", departmentId };
}

const excludedTarget: Target = { kind: "excluded" };

function storeSkuTarget(): Target {
  return {
    kind: "sku",
    scope: "store",
    sku: "SKU-S",
    spu: "SPU-S",
    spec: "串",
  };
}

function enterpriseSkuTarget(): Target {
  return {
    kind: "sku",
    scope: "enterprise",
    sku: "SKU-E",
    spu: "SPU-E",
    entryId: "entry-9",
  };
}

function makeRow(overrides: Partial<Row> = {}): Row {
  return {
    subject: standardSubject(),
    name: "卤蛋",
    storeName: "常营店",
    target: null,
    version: 0,
    skuTarget: null,
    skuVersion: 0,
    departmentId: null,
    basis: "missing_match",
    amount: "128.50",
    effectiveFrom: null,
    effectiveTo: null,
    source: "item_sales",
    kitchen: null,
    reason: null,
    confirmedAt: null,
    actorId: null,
    ...overrides,
  };
}

function directoryResponse(enterpriseKey = "enterprise-1") {
  return {
    enterpriseKey,
    enterpriseName: enterpriseKey === "enterprise-2" ? "第二企业" : "示例企业",
    stores: [
      { storeId: storeA, name: "常营店", status: "confirmed", version: "1" },
      { storeId: storeB, name: "通州店", status: "confirmed", version: "1" },
    ],
    departments: [
      { departmentId: deptFront, name: "前厅", status: "active", version: "1" },
      {
        departmentId: deptKitchen,
        name: "后厨",
        status: "active",
        version: "1",
      },
    ],
  };
}

function makePreview(
  overrides: Partial<SalesAttributionsPreviewResponse> = {},
): SalesAttributionsPreviewResponse {
  return {
    previewRef: "preview-ref-1",
    expectedVersions: [0],
    expiresAt: futureIso(),
    added: 0,
    replaced: 0,
    skipped: 0,
    conflicts: 0,
    rows: [],
    ...overrides,
  };
}

function echoPreview(
  body: SalesAttributionsPreviewBody,
  overrides: Partial<SalesAttributionsPreviewResponse> = {},
): SalesAttributionsPreviewResponse {
  return makePreview({
    expectedVersions: body.changes.map((change) => change.expectedVersion),
    added: body.changes.length,
    rows: body.changes.map((change) => ({
      subject: change.subject,
      slot: change.slot,
      status: "added",
      before: null,
      after: change.target ?? null,
      amount: "128.50",
    })),
    ...overrides,
  });
}

type DirectoryBody = { enterpriseKey?: string; management?: boolean };
type QueryHandler = (
  body: SalesAttributionsQueryBody,
) => Response | Promise<Response>;
type PreviewHandler = (
  body: SalesAttributionsPreviewBody,
) => Response | Promise<Response>;
type ConfirmHandler = (
  body: SalesAttributionsConfirmBody,
) => Response | Promise<Response>;
type DirectoryHandler = (body: DirectoryBody) => Response | Promise<Response>;

function stubSalesFetch(
  options: {
    query?: QueryHandler;
    preview?: PreviewHandler;
    confirm?: ConfirmHandler;
    directory?: DirectoryHandler;
  } = {},
) {
  const calls = {
    query: [] as SalesAttributionsQueryBody[],
    preview: [] as SalesAttributionsPreviewBody[],
    confirm: [] as SalesAttributionsConfirmBody[],
    directory: [] as DirectoryBody[],
  };
  const query: QueryHandler =
    options.query ??
    (() => jsonResponse({ rows: [], canManage: true, nextCursor: null }));
  const preview: PreviewHandler =
    options.preview ?? ((body) => jsonResponse(echoPreview(body)));
  const confirm: ConfirmHandler =
    options.confirm ??
    ((body) =>
      jsonResponse({
        receiptId: "receipt-1",
        requestId: body.requestId,
        applied: body.changes.length,
        skipped: 0,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      }));
  const directory: DirectoryHandler =
    options.directory ?? (() => jsonResponse(directoryResponse()));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const body =
        init?.body === undefined
          ? undefined
          : (JSON.parse(String(init.body)) as unknown);
      if (url.includes("/sales-attributions/query")) {
        const parsed = body as SalesAttributionsQueryBody;
        calls.query.push(parsed);
        return await query(parsed);
      }
      if (url.includes("/sales-attributions/preview")) {
        const parsed = body as SalesAttributionsPreviewBody;
        calls.preview.push(parsed);
        return await preview(parsed);
      }
      if (url.includes("/sales-attributions/confirm")) {
        const parsed = body as SalesAttributionsConfirmBody;
        calls.confirm.push(parsed);
        return await confirm(parsed);
      }
      if (url.includes("/list_directory")) {
        const parsed = (body ?? {}) as DirectoryBody;
        calls.directory.push(parsed);
        return await directory(parsed);
      }
      return jsonResponse({});
    }),
  );
  return calls;
}

function renderAttribution(
  props: {
    enterpriseKey?: string;
    canManage?: boolean;
    onChanged?: () => void;
  } = {},
) {
  const onChanged = props.onChanged ?? vi.fn();
  return renderApp({
    session: adminSession,
    routes: [
      {
        path: "/",
        element: (
          <SalesAttribution
            enterpriseKey={props.enterpriseKey ?? "enterprise-1"}
            canManage={props.canManage ?? true}
            onChanged={onChanged}
          />
        ),
      },
      {
        path: "/other",
        element: (
          <SalesAttribution
            enterpriseKey="enterprise-2"
            canManage
            onChanged={onChanged}
          />
        ),
      },
    ],
  });
}

function rowOf(text: string): HTMLElement {
  const element = screen.getByText(text);
  const row = element.closest("tr");
  if (!(row instanceof HTMLElement)) throw new Error(`row not found: ${text}`);
  return row;
}

async function openEditor(
  rowName: string,
  action = "编辑归属",
  dialog = "编辑部门归属",
) {
  fireEvent.click(within(rowOf(rowName)).getByRole("button", { name: action }));
  return await screen.findByRole("dialog", { name: dialog });
}

it("bulk_scope_and_stale_preview", async () => {
  const subject = storeSubject(storeB);
  const initialRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: "通州店",
    basis: "missing_department",
    kitchen: "面档",
    amount: "88.00",
    version: 0,
  });
  let conflicted = false;
  const latestRow = makeRow({
    ...initialRow,
    target: deptTarget(deptFront),
    version: 1,
  });
  let previewCount = 0;
  let confirmCount = 0;
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows:
          body.storeIds && !body.storeIds.includes(storeB)
            ? []
            : body.view === "products" && conflicted && body.subjects
              ? [latestRow]
              : body.view === "pending" && !conflicted
                ? [initialRow]
                : [],
        canManage: true,
        nextCursor: null,
      }),
    preview: (body) => {
      previewCount += 1;
      return jsonResponse(
        echoPreview(body, {
          previewRef: `preview-${previewCount}`,
          added: 1,
          rows: [
            {
              subject,
              slot: "department",
              status: "added",
              before: null,
              after: deptTarget(deptKitchen),
              amount: "88.00",
            },
          ],
        }),
      );
    },
    confirm: (body) => {
      confirmCount += 1;
      if (confirmCount === 1) {
        conflicted = true;
        return jsonResponse(
          { error: { code: "DIRECTORY_CONFLICT", message: "conflict" } },
          409,
        );
      }
      return jsonResponse({
        receiptId: "receipt-2",
        requestId: body.requestId,
        applied: 1,
        skipped: 0,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      });
    },
  });
  const onChanged = vi.fn();
  renderAttribution({ onChanged });
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  expect(calls.query[0]).toMatchObject({
    enterpriseKey: "enterprise-1",
    view: "pending",
  });
  fireEvent.click(screen.getByRole("checkbox", { name: "常营店" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "通州店" }));
  await waitFor(() =>
    expect(
      calls.query.some(
        (call) =>
          JSON.stringify(call.storeIds) === JSON.stringify([storeA, storeB]),
      ),
    ).toBe(true),
  );
  fireEvent.click(screen.getByRole("checkbox", { name: "常营店" }));
  const selectedId = storeB;
  await waitFor(() =>
    expect(calls.query.at(-1)?.storeIds).toEqual([selectedId]),
  );
  const dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "出品核定" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(1));
  const submittedStoreIds = calls.preview[0]?.storeIds;
  expect(submittedStoreIds).toEqual([selectedId]);
  expect(calls.preview[0]?.changes).toEqual([
    {
      subject,
      operation: "set",
      slot: "department",
      target: { kind: "department", departmentId: deptKitchen },
      reason: "出品核定",
      expectedVersion: 0,
    },
  ]);
  expect(calls.preview[0]?.from).toBeUndefined();
  expect(calls.preview[0]?.to).toBeUndefined();
  expect(await within(dialog).findByText(/新增 1/)).toBeInTheDocument();
  expect(within(dialog).getByText(/88\.00/)).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole("button", { name: "确认保存" }));
  await waitFor(() => expect(calls.confirm).toHaveLength(1));
  expect(calls.confirm[0]).toMatchObject({
    enterpriseKey: "enterprise-1",
    storeIds: [selectedId],
    previewRef: "preview-1",
    expectedVersions: [0],
    changes: calls.preview[0]?.changes,
  });
  expect(calls.confirm[0]?.requestId).toMatch(uuidPattern);
  const conflictTitle = await screen.findByText("版本冲突，草稿已保留");
  const conflictPanel = conflictTitle.closest("section");
  expect(conflictPanel).not.toBeNull();
  expect(conflictPanel).toHaveTextContent("前厅");
  expect(conflictPanel).toHaveTextContent("后厨");
  expect(
    within(dialog).getByRole("combobox", { name: "目标部门" }),
  ).toHaveValue(deptKitchen);
  fireEvent.click(
    within(conflictPanel!).getByRole("button", {
      name: "用我的改动重新提交",
    }),
  );
  await waitFor(() => expect(calls.preview).toHaveLength(2));
  expect(calls.preview[1]).toMatchObject({
    storeIds: [selectedId],
    changes: [
      {
        subject,
        operation: "set",
        slot: "department",
        target: { kind: "department", departmentId: deptKitchen },
        reason: "出品核定",
        expectedVersion: 1,
      },
    ],
  });
  await waitFor(() =>
    expect(
      within(dialog).getByRole("button", { name: "确认保存" }),
    ).toBeEnabled(),
  );
  fireEvent.click(within(dialog).getByRole("button", { name: "确认保存" }));
  await waitFor(() => expect(calls.confirm).toHaveLength(2));
  expect(calls.confirm[1]).toMatchObject({
    storeIds: [selectedId],
    previewRef: "preview-2",
    expectedVersions: [1],
    changes: [
      {
        subject,
        operation: "set",
        slot: "department",
        target: { kind: "department", departmentId: deptKitchen },
        reason: "出品核定",
        expectedVersion: 1,
      },
    ],
  });
  expect(calls.confirm[1]?.requestId).toMatch(uuidPattern);
  expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
  expect(onChanged).toHaveBeenCalledTimes(1);
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "编辑部门归属" })).toBeNull(),
  );
});

it("confirms department and SKU separately with their own versions and conversion", async () => {
  const subject = takeawaySubject(storeA);
  const takeawayRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: "常营店",
    target: deptTarget(deptFront),
    version: 2,
    skuTarget: null,
    skuVersion: 3,
    departmentId: deptFront,
    basis: "manual",
    source: "meituan",
    amount: "56.00",
    effectiveFrom: "2026-12-01",
    reason: "人工确认",
    confirmedAt: "2026-12-29T08:00:00.000Z",
    actorId: "admin-1",
  });
  const skuRows = [
    makeRow({
      subject: standardSubject("S"),
      name: "羊肉串（门店）",
      storeName: "常营店",
      target: storeSkuTarget(),
      targetVersion: "b".repeat(64),
      version: 1,
      skuTarget: null,
      skuVersion: 0,
      amount: "10.00",
    }),
    makeRow({
      subject: standardSubject("E"),
      name: "羊肉串（总部）",
      storeName: null,
      target: enterpriseSkuTarget(),
      targetVersion: "c".repeat(64),
      version: 1,
      skuTarget: null,
      skuVersion: 0,
      amount: null,
    }),
  ];
  let previewCount = 0;
  const calls = stubSalesFetch({
    query: (body) => {
      if (body.view === "takeaway")
        return jsonResponse({
          rows: [takeawayRow],
          canManage: true,
          nextCursor: null,
        });
      if (body.view === "skus")
        return jsonResponse({
          rows: skuRows,
          canManage: true,
          nextCursor: null,
        });
      return jsonResponse({ rows: [], canManage: true, nextCursor: null });
    },
    preview: (body) => {
      previewCount += 1;
      return jsonResponse(
        echoPreview(body, { previewRef: `preview-${previewCount}` }),
      );
    },
  });
  const onChanged = vi.fn();
  renderAttribution({ onChanged });
  fireEvent.click(screen.getByRole("button", { name: "外卖商品" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  await waitFor(() => expect(calls.query.at(-1)?.view).toBe("takeaway"));
  fireEvent.click(screen.getByRole("checkbox", { name: "常营店" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "通州店" }));
  await waitFor(() =>
    expect(calls.query.at(-1)?.storeIds).toEqual([storeA, storeB]),
  );
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  const departmentDialog = await openEditor("卤蛋", "部门归属");
  expect(
    within(departmentDialog).getByRole("combobox", { name: "目标部门" }),
  ).toHaveValue(deptFront);
  fireEvent.change(
    within(departmentDialog).getByRole("combobox", { name: "目标部门" }),
    { target: { value: deptKitchen } },
  );
  fireEvent.change(
    within(departmentDialog).getByRole("textbox", { name: "变更原因" }),
    { target: { value: "调整部门" } },
  );
  fireEvent.click(
    within(departmentDialog).getByRole("button", { name: "预览变更" }),
  );
  await waitFor(() => expect(calls.preview).toHaveLength(1));
  expect(calls.preview[0]).toMatchObject({
    storeIds: [storeA, storeB],
    changes: [
      {
        subject,
        operation: "set",
        slot: "department",
        target: { kind: "department", departmentId: deptKitchen },
        reason: "调整部门",
        expectedVersion: 2,
      },
    ],
  });
  fireEvent.click(
    within(departmentDialog).getByRole("button", { name: "确认保存" }),
  );
  await waitFor(() => expect(calls.confirm).toHaveLength(1));
  expect(calls.confirm[0]).toMatchObject({
    storeIds: [storeA, storeB],
    expectedVersions: [2],
    previewRef: "preview-1",
    changes: calls.preview[0]?.changes,
  });
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "编辑部门归属" })).toBeNull(),
  );
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  const skuDialog = await openEditor("卤蛋", "SKU 关联", "编辑 SKU 关联");
  expect(within(skuDialog).getByLabelText("生效开始日期")).toHaveValue("");
  await waitFor(() =>
    expect(
      calls.query.some(
        (call) =>
          call.view === "skus" &&
          call.includeDetails === true &&
          JSON.stringify(call.storeIds) === JSON.stringify([storeA]),
      ),
    ).toBe(true),
  );
  const skuSearch = within(skuDialog).getByRole("searchbox", {
    name: "搜索 SKU",
  });
  fireEvent.change(skuSearch, { target: { value: "羊肉" } });
  fireEvent.click(within(skuDialog).getByRole("button", { name: "查询 SKU" }));
  await waitFor(() =>
    expect(
      calls.query.some(
        (call) =>
          call.view === "skus" &&
          call.search === "羊肉" &&
          JSON.stringify(call.storeIds) === JSON.stringify([storeA]),
      ),
    ).toBe(true),
  );
  const options = await within(skuDialog).findByRole("group", {
    name: "选择 SKU",
  });
  expect(within(options).getByText("羊肉串（门店）")).toBeInTheDocument();
  expect(within(options).getByText("羊肉串（总部）")).toBeInTheDocument();
  fireEvent.click(
    within(options).getByRole("radio", { name: /羊肉串（总部）/ }),
  );
  fireEvent.change(within(skuDialog).getByLabelText("换算分子"), {
    target: { value: "10" },
  });
  fireEvent.change(
    within(skuDialog).getByRole("textbox", { name: "变更原因" }),
    { target: { value: "外卖换算" } },
  );
  fireEvent.click(within(skuDialog).getByRole("button", { name: "预览变更" }));
  expect(
    await within(skuDialog).findByText("请同时填写换算分子和换算分母"),
  ).toBeInTheDocument();
  expect(calls.preview).toHaveLength(1);
  fireEvent.change(within(skuDialog).getByLabelText("换算分母"), {
    target: { value: "1" },
  });
  fireEvent.click(within(skuDialog).getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(2));
  expect(calls.preview[1]).toMatchObject({
    storeIds: [storeA, storeB],
    changes: [
      {
        subject,
        operation: "set",
        slot: "sku",
        target: {
          kind: "sku",
          scope: "enterprise",
          sku: "SKU-E",
          spu: "SPU-E",
          entryId: "entry-9",
          conversion: { numerator: 10, denominator: 1 },
        },
        reason: "外卖换算",
        expectedVersion: 3,
        targetVersion: "c".repeat(64),
      },
    ],
  });
  fireEvent.click(within(skuDialog).getByRole("button", { name: "确认保存" }));
  await waitFor(() => expect(calls.confirm).toHaveLength(2));
  expect(calls.confirm[1]).toMatchObject({
    storeIds: [storeA, storeB],
    previewRef: "preview-2",
    expectedVersions: [3],
    changes: calls.preview[1]?.changes,
  });
  expect(calls.confirm[0]?.changes[0]?.slot).toBe("department");
  expect(calls.confirm[1]?.changes[0]?.slot).toBe("sku");
  expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
  expect(onChanged).toHaveBeenCalledTimes(2);
});

it.each(["before-preview", "before-confirm"] as const)(
  "keeps the chosen SKU identity across searches and blocks a swap %s",
  async (when) => {
    const takeaway = makeRow({
      subject: takeawaySubject(),
      name: "外卖卤蛋",
      sourceVersion: "a".repeat(64),
      skuVersion: 3,
    });
    const target = storeSkuTarget();
    const original = {
      target,
      targetVersion: "b".repeat(64),
      name: "门店卤蛋",
      unit: "枚",
      spec: "单枚",
    };
    const replacement = {
      ...original,
      targetVersion: "c".repeat(64),
      name: "门店牛排",
      unit: "块",
      spec: "200 克",
    };
    let replaced = false;
    const calls = stubSalesFetch({
      query: (body) =>
        jsonResponse({
          rows:
            body.view === "takeaway"
              ? [takeaway]
              : body.view === "skus"
                ? [makeRow(replaced ? replacement : original)]
                : [],
          canManage: true,
          nextCursor:
            body.view === "skus" && !body.cursor && !body.search
              ? "next"
              : null,
        }),
      preview: (body) => {
        if (
          !replaced ||
          body.changes[0]?.targetVersion === replacement.targetVersion
        )
          return jsonResponse(echoPreview(body));
        return jsonResponse(
          echoPreview(body, {
            added: 0,
            conflicts: 1,
            rows: [
              {
                subject: takeaway.subject!,
                slot: "sku",
                status: "conflict",
                before: null,
                after: null,
                amount: null,
                currentTarget: replacement,
              },
            ],
          }),
        );
      },
      confirm: (body) =>
        body.changes[0]?.targetVersion === original.targetVersion
          ? jsonResponse(
              {
                error: {
                  code: "DIRECTORY_CONFLICT",
                  message: "Target changed",
                },
              },
              409,
            )
          : jsonResponse({
              receiptId: "receipt-1",
              requestId: body.requestId,
              applied: 1,
              skipped: 0,
              confirmedAt: "2026-12-30T06:00:00.000Z",
            }),
    });
    renderAttribution();
    fireEvent.click(screen.getByRole("button", { name: "外卖商品" }));
    await screen.findByText("外卖卤蛋");
    const dialog = within(
      await openEditor("外卖卤蛋", "SKU 关联", "编辑 SKU 关联"),
    );
    fireEvent.click(await dialog.findByRole("radio", { name: /门店卤蛋.*枚/ }));
    fireEvent.change(dialog.getByRole("textbox", { name: "变更原因" }), {
      target: { value: "核对关联" },
    });
    if (when === "before-preview") {
      replaced = true;
      fireEvent.click(dialog.getByRole("button", { name: "下一页" }));
      expect(
        await dialog.findByRole("radio", { name: /门店牛排/ }),
      ).not.toBeChecked();
      fireEvent.change(dialog.getByRole("searchbox", { name: "搜索 SKU" }), {
        target: { value: "新搜索" },
      });
      fireEvent.click(dialog.getByRole("button", { name: "查询 SKU" }));
      expect(
        await dialog.findByRole("radio", { name: /门店牛排/ }),
      ).not.toBeChecked();
    }
    fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
    await waitFor(() =>
      expect(calls.preview[0]?.changes[0]).toMatchObject({
        sourceVersion: takeaway.sourceVersion,
        targetVersion: original.targetVersion,
        expectedVersion: 3,
      }),
    );
    if (when === "before-confirm") {
      const confirm = await dialog.findByRole("button", { name: "确认保存" });
      replaced = true;
      fireEvent.click(confirm);
    }
    expect(
      await dialog.findByText(/原选目标.*门店卤蛋.*单位 枚.*规格 单枚/),
    ).toBeInTheDocument();
    expect(
      dialog.getByText(/当前候选.*门店牛排.*单位 块.*规格 200 克/),
    ).toBeInTheDocument();
    expect(dialog.getByRole("button", { name: "确认保存" })).toBeDisabled();
    expect(calls.confirm).toHaveLength(when === "before-preview" ? 0 : 1);
    fireEvent.click(await dialog.findByRole("radio", { name: /门店牛排/ }));
    fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
    await waitFor(() =>
      expect(calls.preview.at(-1)?.changes[0]?.targetVersion).toBe(
        replacement.targetVersion,
      ),
    );
    fireEvent.click(await dialog.findByRole("button", { name: "确认保存" }));
    expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
    expect(calls.confirm.at(-1)?.changes).toEqual(
      calls.preview.at(-1)?.changes,
    );
  },
);

it("renders the five views with scoped search, pagination and department summaries", async () => {
  const pendingRow = makeRow({
    subject: storeSubject(storeA),
    name: "待归属卤蛋",
    storeName: "常营店",
    basis: "not_configured",
    source: "web",
    kitchen: "面档",
    amount: "12.00",
  });
  const productRow = makeRow({
    subject: standardSubject(),
    name: "商品卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 2,
    departmentId: deptFront,
    source: "dish_catalog",
    effectiveFrom: "2026-12-01",
    amount: "66.00",
  });
  const kitchenRow = makeRow({
    subject: kitchenSubject(storeA),
    name: "刀削面档口",
    storeName: "常营店",
    target: deptTarget(deptKitchen),
    version: 1,
    source: "item_sales",
    kitchen: "刀削面",
    amount: "100.00",
    departments: [
      { departmentId: deptFront, products: 5, amount: "60.00" },
      { departmentId: deptKitchen, products: 2, amount: "40.00" },
    ],
  });
  const takeawayRow = makeRow({
    subject: takeawaySubject(storeA),
    name: "外卖卤蛋",
    storeName: "常营店",
    target: deptTarget(deptFront),
    version: 1,
    skuTarget: storeSkuTarget(),
    skuVersion: 1,
    source: "meituan",
    amount: "20.00",
  });
  const historyRow = makeRow({
    subject: standardSubject(),
    name: "历史卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    previousTarget: excludedTarget,
    version: 3,
    slot: "department",
    operation: "set",
    reason: "历史原因",
    actorId: "admin-1",
    confirmedAt: "2026-12-29T08:00:00.000Z",
    effectiveFrom: "2026-12-01",
    amount: "30.00",
  });
  const rowsByView: Record<string, Row[]> = {
    pending: [pendingRow],
    products: [productRow],
    kitchens: [kitchenRow],
    takeaway: [takeawayRow],
    history: [historyRow],
  };
  const calls = stubSalesFetch({
    query: (body) => {
      if (body.search === "面")
        return jsonResponse({
          rows: [productRow],
          canManage: true,
          nextCursor: null,
        });
      if (body.cursor === "cursor-2")
        return jsonResponse({
          rows: [pendingRow],
          canManage: true,
          nextCursor: null,
        });
      return jsonResponse({
        rows: rowsByView[body.view] ?? [],
        canManage: true,
        nextCursor: body.view === "pending" ? "cursor-2" : null,
      });
    },
  });
  renderAttribution();
  expect(await screen.findByText("待归属卤蛋")).toBeInTheDocument();
  expect(screen.getByText("未设置归属")).toBeInTheDocument();
  expect(screen.getByText("店内销售")).toBeInTheDocument();
  for (const [tab, expected, script] of [
    ["菜品归属", "商品卤蛋", "products"],
    ["出品部门", "刀削面档口", "kitchens"],
    ["外卖商品", "外卖卤蛋", "takeaway"],
    ["变更记录", "历史卤蛋", "history"],
  ] as const) {
    fireEvent.click(screen.getByRole("button", { name: tab }));
    expect(await screen.findByText(expected)).toBeInTheDocument();
    await waitFor(() => expect(calls.query.at(-1)?.view).toBe(script));
  }
  expect(
    screen.getByRole("columnheader", { name: "直接品项金额" }),
  ).toBeInTheDocument();
  expect(screen.getByText("历史原因")).toBeInTheDocument();
  expect(screen.getByText("admin-1")).toBeInTheDocument();
  expect(screen.getByText("不参与部门产出")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "外卖商品" }));
  expect(await screen.findByText("外卖卤蛋")).toBeInTheDocument();
  expect(screen.getByText(/SKU-S/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "出品部门" }));
  expect(await screen.findByText("刀削面档口")).toBeInTheDocument();
  expect(screen.getAllByText("前厅").length).toBeGreaterThan(0);
  expect(screen.getByText(/60\.00/)).toBeInTheDocument();
  expect(screen.getByText("60.0%")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "待归属" }));
  expect(await screen.findByText("待归属卤蛋")).toBeInTheDocument();
  const search = screen.getByRole("searchbox", { name: "搜索" });
  fireEvent.change(search, { target: { value: "面" } });
  fireEvent.click(screen.getByRole("button", { name: "搜索" }));
  await waitFor(() => expect(calls.query.at(-1)?.search).toBe("面"));
  expect(await screen.findByText("商品卤蛋")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "清除条件" }));
  await waitFor(() => expect(calls.query.at(-1)?.search).toBeUndefined());
  expect(await screen.findByText("待归属卤蛋")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "下一页" }));
  await waitFor(() => expect(calls.query.at(-1)?.cursor).toBe("cursor-2"));
  expect(await screen.findByText("待归属卤蛋")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "上一页" }));
  await waitFor(() => expect(calls.query.at(-1)?.cursor).toBeUndefined());
  expect(await screen.findByText("待归属卤蛋")).toBeInTheDocument();
});

it("shows preview conflicts, skips them explicitly and reports partial success", async () => {
  const subjectA = standardSubject("A");
  const subjectB = standardSubject("B");
  const subjectC = standardSubject("C");
  const rowA = makeRow({
    subject: subjectA,
    name: "菜A",
    storeName: null,
    version: 0,
  });
  const rowB = makeRow({
    subject: subjectB,
    name: "菜B",
    storeName: null,
    version: 0,
  });
  const rowC = makeRow({
    subject: subjectC,
    name: "菜C",
    storeName: null,
    version: 0,
  });
  let previewCount = 0;
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "products" ? [rowA, rowB, rowC] : [],
        canManage: true,
        nextCursor: null,
      }),
    preview: (body) => {
      previewCount += 1;
      if (previewCount === 1)
        return jsonResponse(
          makePreview({
            previewRef: "preview-conflict",
            expectedVersions: body.changes.map(
              (change) => change.expectedVersion,
            ),
            added: 1,
            skipped: 1,
            conflicts: 1,
            rows: [
              {
                subject: subjectA,
                slot: "department",
                status: "added",
                before: null,
                after: deptTarget(deptKitchen),
                amount: "10.00",
              },
              {
                subject: subjectB,
                slot: "department",
                status: "conflict",
                before: deptTarget(deptFront),
                after: null,
                amount: null,
              },
              {
                subject: subjectC,
                slot: "department",
                status: "skipped",
                before: deptTarget(deptKitchen),
                after: deptTarget(deptKitchen),
                amount: "30.00",
              },
            ],
          }),
        );
      return jsonResponse(
        makePreview({
          previewRef: "preview-clean",
          expectedVersions: body.changes.map(
            (change) => change.expectedVersion,
          ),
          added: 1,
          skipped: 1,
          rows: [
            {
              subject: subjectA,
              slot: "department",
              status: "added",
              before: null,
              after: deptTarget(deptKitchen),
              amount: "10.00",
            },
            {
              subject: subjectC,
              slot: "department",
              status: "skipped",
              before: deptTarget(deptKitchen),
              after: deptTarget(deptKitchen),
              amount: "30.00",
            },
          ],
        }),
      );
    },
    confirm: (body) =>
      jsonResponse({
        receiptId: "receipt-partial",
        requestId: body.requestId,
        applied: 1,
        skipped: 1,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      }),
  });
  const onChanged = vi.fn();
  renderAttribution({ onChanged });
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  expect(await screen.findByText("菜A")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("checkbox", { name: "选择行 菜A" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "选择行 菜B" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "选择行 菜C" }));
  expect(screen.getByText("已选 3 项")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "批量设置部门" }));
  const dialog = await screen.findByRole("dialog", {
    name: "批量设置部门归属",
  });
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "统一核定" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(1));
  expect(calls.preview[0]?.changes.map((change) => change.subject)).toEqual([
    subjectA,
    subjectB,
    subjectC,
  ]);
  expect(await within(dialog).findByText(/新增 1/)).toBeInTheDocument();
  expect(within(dialog).getByText(/冲突 1/)).toBeInTheDocument();
  expect(
    within(dialog).getByRole("button", { name: "确认保存" }),
  ).toBeDisabled();
  fireEvent.click(
    within(dialog).getByRole("button", {
      name: "跳过冲突项并重新预览",
    }),
  );
  await waitFor(() => expect(calls.preview).toHaveLength(2));
  expect(calls.preview[1]?.changes.map((change) => change.subject)).toEqual([
    subjectA,
    subjectC,
  ]);
  expect(await within(dialog).findByText(/冲突 0/)).toBeInTheDocument();
  fireEvent.change(within(dialog).getByLabelText("变更原因"), {
    target: { value: "重新核定" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(3));
  expect(calls.preview[2]?.changes.map((c) => c.subject)).toEqual([
    subjectA,
    subjectC,
  ]);
  const confirm = await within(dialog).findByRole("button", {
    name: "确认保存",
  });
  await waitFor(() => expect(confirm).toBeEnabled());
  fireEvent.click(confirm);
  await waitFor(() => expect(calls.confirm).toHaveLength(1));
  expect(calls.confirm[0]?.changes.map((change) => change.subject)).toEqual([
    subjectA,
    subjectC,
  ]);
  expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
  expect(screen.getByText(/跳过 1 项/)).toBeInTheDocument();
  expect(onChanged).toHaveBeenCalledTimes(1);
});

it("requires a fresh preview when the preview has expired", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 5,
  });
  let previewCount = 0;
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: true,
        nextCursor: null,
      }),
    preview: (body) => {
      previewCount += 1;
      return jsonResponse(
        echoPreview(body, {
          previewRef: `preview-${previewCount}`,
          expiresAt:
            previewCount === 1 ? "2000-01-01T00:00:00.000Z" : futureIso(),
        }),
      );
    },
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  const dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "调整" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  expect(
    await within(dialog).findByText("预览已过期，请重新预览后再确认。"),
  ).toBeInTheDocument();
  const again = within(dialog).getByRole("button", { name: "重新预览" });
  expect(again).toBeEnabled();
  fireEvent.click(again);
  await waitFor(() => expect(calls.preview).toHaveLength(2));
  await waitFor(() =>
    expect(
      within(dialog).getByRole("button", { name: "确认保存" }),
    ).toBeEnabled(),
  );
  expect(calls.confirm).toHaveLength(0);
});

it("ends or explicitly clears an existing attribution with its slot version", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 4,
    effectiveFrom: "2026-12-01",
  });
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: true,
        nextCursor: null,
      }),
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  let dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "操作" }), {
    target: { value: "end" },
  });
  fireEvent.change(within(dialog).getByLabelText("生效开始日期"), {
    target: { value: "2026-12-31" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "停止适用" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(1));
  expect(calls.preview[0]?.changes).toEqual([
    {
      subject,
      operation: "end",
      slot: "department",
      effectiveFrom: "2026-12-31",
      reason: "停止适用",
      expectedVersion: 4,
    },
  ]);
  fireEvent.click(within(dialog).getByRole("button", { name: "确认保存" }));
  await waitFor(() => expect(calls.confirm).toHaveLength(1));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "操作" }), {
    target: { value: "revoke" },
  });
  fireEvent.change(within(dialog).getByLabelText("撤销范围"), {
    target: { value: "clearAll" },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "撤销错误归属" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(2));
  expect(calls.preview[1]?.changes).toEqual([
    {
      subject,
      operation: "revoke",
      clearAll: true,
      slot: "department",
      reason: "撤销错误归属",
      expectedVersion: 4,
    },
  ]);
});

it("recovers a lost response by querying the receipt with requestId", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 1,
  });
  let confirmCount = 0;
  const calls = stubSalesFetch({
    query: (body) => {
      if (body.view === "receipt")
        return jsonResponse({
          rows: [],
          canManage: true,
          nextCursor: null,
          receipt: {
            receiptId: "receipt-found",
            requestId: body.requestId,
            applied: 1,
            skipped: 0,
            confirmedAt: "2026-12-30T06:00:00.000Z",
          },
        });
      return jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: true,
        nextCursor: null,
      });
    },
    confirm: (body) => {
      confirmCount += 1;
      if (confirmCount === 1)
        return jsonResponse(
          { error: { code: "INTERNAL_ERROR", message: "lost" } },
          500,
        );
      return jsonResponse({
        receiptId: "receipt-retry",
        requestId: body.requestId,
        applied: 1,
        skipped: 0,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      });
    },
  });
  const onChanged = vi.fn();
  const { router } = renderAttribution({ onChanged });
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  const dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "调整" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await within(dialog).findByRole("button", { name: "确认保存" });
  fireEvent.click(within(dialog).getByRole("button", { name: "确认保存" }));
  expect(
    await within(dialog).findByText("保存结果未知，请先查询回执。"),
  ).toBeInTheDocument();
  const confirmRequestId = calls.confirm[0]?.requestId;
  expect(confirmRequestId).toMatch(uuidPattern);
  expect(
    within(dialog).getByText(new RegExp(confirmRequestId!)),
  ).toBeInTheDocument();
  expect(
    within(dialog).getByRole("button", { name: "确认保存" }),
  ).toBeDisabled();
  fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
  fireEvent.click(await screen.findByRole("button", { name: "放弃修改" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await act(async () => {
    await router.navigate("/other");
  });
  expect(screen.queryByText(new RegExp(confirmRequestId!))).toBeNull();
  await act(async () => {
    await router.navigate("/");
  });
  expect(
    await screen.findByText(new RegExp(confirmRequestId!)),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "查询回执" }));
  await waitFor(() =>
    expect(
      calls.query.some(
        (call) =>
          call.view === "receipt" && call.requestId === confirmRequestId,
      ),
    ).toBe(true),
  );
  const receiptQuery = calls.query.find((call) => call.view === "receipt");
  expect(receiptQuery).toEqual({
    enterpriseKey: "enterprise-1",
    view: "receipt",
    includeDetails: true,
    requestId: confirmRequestId,
  });
  expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
  expect(screen.getByText(/receipt-found/)).toBeInTheDocument();
  expect(onChanged).toHaveBeenCalledTimes(1);
  expect(calls.confirm).toHaveLength(1);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("reuses the requestId after a receipt lookup reports not found", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 1,
  });
  let confirmCount = 0;
  const calls = stubSalesFetch({
    query: (body) => {
      if (body.view === "receipt")
        return jsonResponse({
          rows: [],
          canManage: true,
          nextCursor: null,
          receipt: null,
        });
      return jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: true,
        nextCursor: null,
      });
    },
    confirm: (body) => {
      confirmCount += 1;
      if (confirmCount === 1)
        return jsonResponse(
          { error: { code: "INTERNAL_ERROR", message: "unknown" } },
          503,
        );
      return jsonResponse({
        receiptId: "receipt-retry",
        requestId: body.requestId,
        applied: 1,
        skipped: 0,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      });
    },
  });
  const onChanged = vi.fn();
  renderAttribution({ onChanged });
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  const dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "调整" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  await within(dialog).findByRole("button", { name: "确认保存" });
  fireEvent.click(within(dialog).getByRole("button", { name: "确认保存" }));
  await within(dialog).findByText("保存结果未知，请先查询回执。");
  fireEvent.click(within(dialog).getByRole("button", { name: "查询回执" }));
  expect(
    await within(dialog).findByText("未找到该请求的回执，可以重新提交。"),
  ).toBeInTheDocument();
  const retry = within(dialog).getByRole("button", { name: "确认保存" });
  await waitFor(() => expect(retry).toBeEnabled());
  fireEvent.click(retry);
  await waitFor(() => expect(calls.confirm).toHaveLength(2));
  expect(calls.confirm[1]?.requestId).toBe(calls.confirm[0]?.requestId);
  expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
  expect(onChanged).toHaveBeenCalledTimes(1);
});

it("renders read-only and access-restricted states without pretending they are empty", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 1,
  });
  stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: true,
        nextCursor: null,
      }),
  });
  const first = renderAttribution({ canManage: false });
  expect(
    await screen.findByText("当前账号没有维护权限，只能查看归属资料。"),
  ).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "编辑归属" })).toBeNull();
  expect(
    within(screen.getByRole("table")).queryAllByRole("checkbox"),
  ).toHaveLength(0);
  first.unmount();
  vi.unstubAllGlobals();
  const calls = stubSalesFetch({
    query: () =>
      jsonResponse(
        { error: { code: "DIRECTORY_ACCESS_DENIED", message: "denied" } },
        403,
      ),
  });
  renderAttribution();
  expect(
    await screen.findByText("当前账号无权查看该企业的菜品与出品归属。"),
  ).toBeInTheDocument();
  expect(screen.queryByText("当前筛选没有结果。")).toBeNull();
  expect(calls.query.length).toBeGreaterThan(0);
});

it("applies server canManage=false and renders English labels", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 1,
  });
  localStorage.setItem("smedc-locale", "en");
  stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: false,
        nextCursor: null,
      }),
  });
  renderAttribution();
  expect(screen.getByRole("button", { name: "Pending" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: "Dish attribution" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  expect(
    await screen.findByText(
      "This account has read-only access to attribution.",
    ),
  ).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit attribution" })).toBeNull();
});

it("cancels without submitting and guards duplicate preview and confirm clicks", async () => {
  const subject = standardSubject();
  const productRow = makeRow({
    subject,
    name: "卤蛋",
    storeName: null,
    target: deptTarget(deptFront),
    version: 2,
  });
  let resolvePreview!: (value: Response) => void;
  let resolveConfirm!: (value: Response) => void;
  let previewCount = 0;
  let confirmCount = 0;
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "products" ? [productRow] : [],
        canManage: true,
        nextCursor: null,
      }),
    preview: (body) => {
      previewCount += 1;
      if (previewCount === 1)
        return new Promise<Response>((resolve) => {
          resolvePreview = resolve;
        });
      return jsonResponse(
        echoPreview(body, { previewRef: `preview-${previewCount}` }),
      );
    },
    confirm: () => {
      confirmCount += 1;
      return new Promise<Response>((resolve) => {
        resolveConfirm = resolve;
      });
    },
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  let dialog = await openEditor("卤蛋");
  fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(calls.preview).toHaveLength(0);
  expect(calls.confirm).toHaveLength(0);
  dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
  const discard = await screen.findByRole("dialog", {
    name: "放弃未保存的归属修改？",
  });
  fireEvent.click(within(discard).getByRole("button", { name: "继续编辑" }));
  expect(
    within(dialog).getByRole("combobox", { name: "目标部门" }),
  ).toHaveValue(deptKitchen);
  fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
  const discardAgain = await screen.findByRole("dialog", {
    name: "放弃未保存的归属修改？",
  });
  fireEvent.click(
    within(discardAgain).getByRole("button", { name: "放弃修改" }),
  );
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(calls.preview).toHaveLength(0);
  expect(calls.confirm).toHaveLength(0);
  dialog = await openEditor("卤蛋");
  fireEvent.change(within(dialog).getByRole("combobox", { name: "目标部门" }), {
    target: { value: deptKitchen },
  });
  fireEvent.change(within(dialog).getByRole("textbox", { name: "变更原因" }), {
    target: { value: "调整" },
  });
  const previewButton = within(dialog).getByRole("button", {
    name: "预览变更",
  });
  fireEvent.click(previewButton);
  fireEvent.click(previewButton);
  await waitFor(() => expect(calls.preview).toHaveLength(1));
  const previewBody = { ...calls.preview[0]! };
  await act(async () => {
    resolvePreview(
      jsonResponse(echoPreview(previewBody, { previewRef: "preview-1" })),
    );
  });
  const confirmButton = await within(dialog).findByRole("button", {
    name: "确认保存",
  });
  fireEvent.click(confirmButton);
  fireEvent.click(confirmButton);
  await waitFor(() => expect(calls.confirm).toHaveLength(1));
  expect(confirmButton).toHaveAttribute("aria-busy", "true");
  expect(confirmButton).toHaveTextContent("确认保存");
  const confirmBody = { ...calls.confirm[0]! };
  await act(async () => {
    resolveConfirm(
      jsonResponse({
        receiptId: "receipt-1",
        requestId: confirmBody.requestId,
        applied: 1,
        skipped: 0,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      }),
    );
  });
  expect(await screen.findByText(/已应用 1 项/)).toBeInTheDocument();
  expect(calls.confirm).toHaveLength(1);
  expect(confirmCount).toBe(1);
});

it("validates the 31 store-day window and required drawer fields", async () => {
  const pendingRow = makeRow({
    subject: storeSubject(storeA),
    name: "卤蛋",
    storeName: "常营店",
    basis: "not_configured",
    kitchen: "面档",
    amount: "88.00",
  });
  const calls = stubSalesFetch({
    query: () =>
      jsonResponse({
        rows: [pendingRow],
        canManage: true,
        nextCursor: null,
      }),
  });
  renderAttribution();
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("checkbox", { name: "常营店" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "通州店" }));
  await waitFor(() => expect(calls.query.length).toBeGreaterThanOrEqual(3));
  fireEvent.change(screen.getByLabelText("开始日期"), {
    target: { value: "2026-12-01" },
  });
  fireEvent.change(screen.getByLabelText("结束日期"), {
    target: { value: "2026-12-16" },
  });
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("32 店日");
  expect(alert).toHaveTextContent("31 店日");
  expect(calls.query.some((call) => call.from === "2026-12-01")).toBe(false);
  fireEvent.change(screen.getByLabelText("结束日期"), {
    target: { value: "2026-12-15" },
  });
  await waitFor(() =>
    expect(
      calls.query.some(
        (call) => call.from === "2026-12-01" && call.to === "2026-12-15",
      ),
    ).toBe(true),
  );
  const last = calls.query.at(-1);
  expect(last?.storeIds).toEqual([storeA, storeB]);
  expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  const dialog = await openEditor("卤蛋");
  fireEvent.click(within(dialog).getByRole("button", { name: "预览变更" }));
  expect(
    (await within(dialog).findAllByText("请选择部门")).length,
  ).toBeGreaterThan(0);
  expect(await within(dialog).findByText("请填写变更原因")).toBeInTheDocument();
  expect(calls.preview).toHaveLength(0);
});

it("revokes only the scheduled SKU interval without reusing the department period", async () => {
  const row = makeRow({
    subject: takeawaySubject(),
    target: deptTarget(deptKitchen),
    effectiveFrom: "2026-03-01",
    departmentPeriod: {
      scheduled: false,
      effectiveFrom: "2026-03-01",
      effectiveTo: null,
      target: deptTarget(deptKitchen),
    },
    skuVersion: 5,
    skuPeriod: {
      version: 4,
      scheduled: true,
      effectiveFrom: "2027-03-01",
      effectiveTo: "2027-03-31",
      target: storeSkuTarget(),
    },
  });
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: body.view === "takeaway" ? [row] : [],
        canManage: true,
        nextCursor: null,
      }),
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "外卖商品" }));
  await screen.findByText("卤蛋");
  const dialog = within(await openEditor("卤蛋", "SKU 关联", "编辑 SKU 关联"));
  expect(dialog.getByLabelText("生效开始日期")).toHaveValue("");
  expect(
    dialog.getByText(/待生效.*SKU SKU-S.*2027-03-01 – 2027-03-31/),
  ).toBeInTheDocument();
  fireEvent.change(dialog.getByLabelText("变更范围"), {
    target: { value: "correct" },
  });
  expect(dialog.getByLabelText("修订版本")).toHaveValue("4");
  expect(dialog.getByLabelText("生效开始日期")).toHaveValue("2027-03-01");
  fireEvent.change(dialog.getByLabelText("操作"), {
    target: { value: "revoke" },
  });
  fireEvent.change(dialog.getByLabelText("变更原因"), {
    target: { value: "计划有误" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  await waitFor(() => expect(calls.preview).toHaveLength(1));
  expect(calls.preview[0]?.changes).toEqual([
    {
      subject: row.subject,
      operation: "revoke",
      slot: "sku",
      expectedVersion: 5,
      sourcePeriod: {
        version: 4,
        effectiveFrom: "2027-03-01",
        effectiveTo: "2027-03-31",
      },
      reason: "计划有误",
      effectiveFrom: "2027-03-01",
      effectiveTo: "2027-03-31",
    },
  ]);
});

it("selects the still-effective January revision after revoking February", async () => {
  const legacy = {
    version: 0,
    target: deptTarget(deptFront),
    effectiveFrom: null,
    effectiveTo: null,
    scheduled: false,
    segments: [
      { effectiveFrom: null, effectiveTo: "2026-12-31" },
      { effectiveFrom: "2027-03-01", effectiveTo: null },
    ],
  };
  const january = {
    version: 1,
    target: deptTarget(deptKitchen),
    effectiveFrom: "2027-01-01",
    effectiveTo: "2027-01-31",
    scheduled: true,
    segments: [{ effectiveFrom: "2027-01-01", effectiveTo: "2027-01-31" }],
  };
  const february = {
    version: 2,
    target: excludedTarget,
    effectiveFrom: "2027-02-01",
    effectiveTo: "2027-02-28",
    scheduled: true,
    segments: [{ effectiveFrom: "2027-02-01", effectiveTo: "2027-02-28" }],
  };
  const revisions = [legacy, january, february];
  let current = revisions;
  let version = 2;
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows:
          body.view === "products"
            ? [
                makeRow({
                  version,
                  target: legacy.target,
                  departmentPeriod: {
                    version: legacy.version,
                    effectiveFrom: null,
                    effectiveTo: null,
                    target: legacy.target,
                    scheduled: false,
                  },
                  departmentPeriods: current,
                }),
              ]
            : [],
        canManage: true,
        nextCursor: null,
      }),
    preview: (body) => {
      const selected = current.find(
        (period) => period.version === body.changes[0]?.sourcePeriod?.version,
      );
      if (!selected) throw new Error("missing selected revision");
      return jsonResponse(
        echoPreview(body, {
          rows: [
            {
              subject: body.changes[0]!.subject,
              slot: "department",
              status: "replaced",
              before: selected.target,
              after: legacy.target,
              amount: "8",
              segments: selected.segments.map((segment) => ({
                ...segment,
                before: selected.target,
                after: legacy.target,
              })),
            },
          ],
        }),
      );
    },
    confirm: (body) => {
      version += 1;
      current = current.filter(
        (period) => period.version !== body.changes[0]?.sourcePeriod?.version,
      );
      return jsonResponse({
        receiptId: "receipt-1",
        requestId: body.requestId,
        applied: 1,
        skipped: 0,
        confirmedAt: "2026-12-30T06:00:00.000Z",
      });
    },
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  await screen.findByText("卤蛋");
  for (const period of [february, january]) {
    const expectedVersion = version;
    const dialog = within(await openEditor("卤蛋"));
    expect(
      dialog.getByText(/待生效.*后厨.*2027-01-01 – 2027-01-31/),
    ).toBeInTheDocument();
    fireEvent.change(dialog.getByLabelText("操作"), {
      target: { value: "revoke" },
    });
    const revision = dialog.getByLabelText("修订版本");
    expect(
      within(revision).queryByRole("option", { name: /原目录归属/ }),
    ).toBeNull();
    if (period.version === january.version)
      expect(
        within(revision).queryByRole("option", { name: /2027-02-01/ }),
      ).toBeNull();
    fireEvent.change(revision, { target: { value: String(period.version) } });
    fireEvent.change(dialog.getByLabelText("变更原因"), {
      target: { value: "调整排期" },
    });
    fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
    const confirm = await dialog.findByRole("button", { name: "确认保存" });
    expect(calls.preview.at(-1)?.changes[0]).toMatchObject({
      expectedVersion,
      sourcePeriod: {
        version: period.version,
        effectiveFrom: period.effectiveFrom,
        effectiveTo: period.effectiveTo,
      },
      effectiveFrom: period.effectiveFrom,
      effectiveTo: period.effectiveTo,
    });
    expect(
      dialog.getByText(
        new RegExp(`${period.effectiveFrom} – ${period.effectiveTo}.*→ 前厅`),
      ),
    ).toBeInTheDocument();
    fireEvent.click(confirm);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await screen.findByText("卤蛋")).toBeInTheDocument();
  }
  expect(current.map((period) => period.version)).toEqual([0]);
  expect(calls.confirm).toHaveLength(2);
});

it("requires an explicit all-dates clear or dated end for a version-zero assignment", async () => {
  const target = deptTarget(deptFront);
  const period = {
    version: 0,
    effectiveFrom: null,
    effectiveTo: null,
    target,
    scheduled: false,
    segments: [{ effectiveFrom: null, effectiveTo: null }],
  };
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows:
          body.view === "products"
            ? [makeRow({ target, departmentPeriods: [period] })]
            : [],
        canManage: true,
        nextCursor: null,
      }),
    preview: (body) =>
      jsonResponse(
        echoPreview(body, {
          rows: [
            {
              subject: body.changes[0]!.subject,
              slot: "department",
              status: "replaced",
              before: target,
              after: null,
              amount: null,
              segments: [
                {
                  before: target,
                  after: null,
                  effectiveFrom: null,
                  effectiveTo: null,
                },
              ],
            },
          ],
        }),
      ),
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  await screen.findByText("卤蛋");
  const dialog = within(await openEditor("卤蛋"));
  fireEvent.change(dialog.getByLabelText("操作"), { target: { value: "end" } });
  expect(dialog.getByLabelText("生效开始日期")).toHaveValue("");
  fireEvent.change(dialog.getByLabelText("生效开始日期"), {
    target: { value: "2027-01-01" },
  });
  fireEvent.change(dialog.getByLabelText("变更原因"), {
    target: { value: "调整默认" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  await dialog.findByRole("button", { name: "确认保存" });
  expect(calls.preview[0]?.changes[0]).toEqual({
    subject: standardSubject(),
    operation: "end",
    slot: "department",
    effectiveFrom: "2027-01-01",
    expectedVersion: 0,
    reason: "调整默认",
  });
  fireEvent.change(dialog.getByLabelText("操作"), {
    target: { value: "revoke" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  expect(calls.preview).toHaveLength(1);
  fireEvent.change(dialog.getByLabelText("撤销范围"), {
    target: { value: "clearAll" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  expect(await dialog.findByText(/全期.*前厅 →/)).toBeInTheDocument();
  expect(calls.preview[1]?.changes[0]).toEqual({
    subject: standardSubject(),
    operation: "revoke",
    slot: "department",
    expectedVersion: 0,
    clearAll: true,
    reason: "调整默认",
  });
});

it("drops the editor and preview when read access is revoked", async () => {
  let denied = false;
  const calls = stubSalesFetch({
    query: () =>
      denied
        ? jsonResponse(
            { error: { code: "DIRECTORY_ACCESS_DENIED", message: "denied" } },
            403,
          )
        : jsonResponse({
            rows: [makeRow({ subject: storeSubject() })],
            canManage: true,
            nextCursor: null,
          }),
  });
  const { queryClient } = renderAttribution();
  await screen.findByText("卤蛋");
  const dialog = within(await openEditor("卤蛋"));
  fireEvent.change(dialog.getByLabelText("目标部门"), {
    target: { value: deptKitchen },
  });
  fireEvent.change(dialog.getByLabelText("变更原因"), {
    target: { value: "有权时编辑" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  await dialog.findByRole("button", { name: "确认保存" });
  denied = true;
  await act(async () => {
    await queryClient.invalidateQueries({ queryKey: ["sales-attributions"] });
  });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.queryByText("卤蛋")).toBeNull();
  expect(calls.confirm).toHaveLength(0);
});

it("filters before paging and restarts from page one after a write", async () => {
  const calls = stubSalesFetch({
    query: (body) =>
      jsonResponse({
        rows: [
          makeRow({
            subject: storeSubject(),
            name: body.cursor ? "第二页菜" : "第一页菜",
          }),
        ],
        canManage: true,
        nextCursor: body.cursor ? null : "next",
      }),
  });
  const onChanged = vi.fn();
  renderAttribution({ onChanged });
  await screen.findByText("第一页菜");
  fireEvent.change(screen.getByLabelText(/最低影响金额/), {
    target: { value: "17.30" },
  });
  fireEvent.click(screen.getByRole("button", { name: "搜索" }));
  await screen.findByText("第一页菜");
  fireEvent.click(screen.getByRole("button", { name: "下一页" }));
  await screen.findByText("第二页菜");
  expect(calls.query.at(-1)).toMatchObject({
    cursor: "next",
    minAbsAmount: "17.30",
  });
  const dialog = within(await openEditor("第二页菜"));
  fireEvent.change(dialog.getByLabelText("目标部门"), {
    target: { value: deptKitchen },
  });
  fireEvent.change(dialog.getByLabelText("变更原因"), {
    target: { value: "核对通过" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  fireEvent.click(await dialog.findByRole("button", { name: "确认保存" }));
  await screen.findByText("第一页菜");
  expect(calls.query.at(-1)?.cursor).toBeUndefined();
  expect(calls.query.at(-1)?.minAbsAmount).toBe("17.30");
  expect(onChanged).toHaveBeenCalledTimes(1);
});

it("undoes only an active interval and shows the fallback and deduplicated estimate", async () => {
  const period = {
    version: 2,
    effectiveFrom: "2026-12-21",
    effectiveTo: "2027-01-31",
  };
  const segments = [
    { effectiveFrom: "2026-12-21", effectiveTo: "2026-12-31" },
    { effectiveFrom: "2027-01-16", effectiveTo: "2027-01-31" },
  ];
  const row = makeRow({
    subject: storeSubject(),
    target: deptTarget(deptKitchen),
    version: 3,
    sourceVersion: "a".repeat(64),
    unit: "份",
    departmentPeriod: {
      ...period,
      scheduled: false,
      target: deptTarget(deptKitchen),
    },
    departmentPeriods: [
      {
        ...period,
        scheduled: false,
        target: deptTarget(deptKitchen),
        segments,
      },
    ],
  });
  const calls = stubSalesFetch({
    query: () =>
      jsonResponse({ rows: [row], canManage: true, nextCursor: null }),
    preview: (body) =>
      jsonResponse(
        echoPreview(body, {
          rows: [
            {
              subject: row.subject!,
              slot: "department",
              status: "replaced",
              name: "卤蛋",
              unit: "份",
              before: row.target,
              after: deptTarget(deptFront),
              amount: "168",
              directAmount: "8",
              inheritedAmount: "160",
              segments: segments.map((segment) => ({
                ...segment,
                before: row.target,
                after: deptTarget(deptFront),
              })),
            },
          ],
        }),
      ),
  });
  renderAttribution();
  fireEvent.click(screen.getByRole("button", { name: "菜品归属" }));
  await screen.findByText("卤蛋");
  const dialog = within(await openEditor("卤蛋"));
  fireEvent.change(dialog.getByLabelText("操作"), {
    target: { value: "revoke" },
  });
  expect(dialog.getByLabelText("撤销范围")).toHaveValue("correct");
  fireEvent.change(dialog.getByLabelText("变更原因"), {
    target: { value: "撤销本段" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  expect(
    await dialog.findByText(/2026-12-21 – 2026-12-31 · 后厨 → 前厅/),
  ).toBeInTheDocument();
  expect(
    dialog.getByText(/2027-01-16 – 2027-01-31 · 后厨 → 前厅/),
  ).toBeInTheDocument();
  expect(dialog.getByText(/直接 8 元 · 继承 160 元/)).toBeInTheDocument();
  expect(calls.preview[0]?.changes[0]).toMatchObject({
    expectedVersion: 3,
    sourceVersion: row.sourceVersion,
    sourcePeriod: period,
    effectiveFrom: period.effectiveFrom,
    effectiveTo: period.effectiveTo,
  });
  expect(calls.confirm).toHaveLength(0);
});

it("shows the pending share separately and uses the fresh product label on a source conflict", async () => {
  const row = makeRow({
    subject: storeSubject(),
    amount: "8",
    assignedAmount: "160",
    sourceVersion: "a".repeat(64),
    pendingPeriods: [
      { day: "2026-12-22", basis: "not_configured", amount: "8" },
    ],
  });
  const calls = stubSalesFetch({
    query: () =>
      jsonResponse({ rows: [row], canManage: true, nextCursor: null }),
    preview: (body) =>
      jsonResponse(
        echoPreview(body, {
          conflicts: 1,
          added: 0,
          rows: [
            {
              subject: row.subject!,
              slot: "department",
              status: "conflict",
              name: "牛排",
              unit: "盘",
              spec: "大份",
              sourceVersion: "b".repeat(64),
              before: null,
              after: deptTarget(deptFront),
              amount: null,
            },
          ],
        }),
      ),
  });
  renderAttribution();
  expect(await screen.findByText("已归属 160 元")).toBeInTheDocument();
  expect(
    screen.getByText(/2026-12-22 · 未设置归属 · 8 元/),
  ).toBeInTheDocument();
  const dialog = within(await openEditor("卤蛋"));
  fireEvent.change(dialog.getByLabelText("目标部门"), {
    target: { value: deptFront },
  });
  fireEvent.change(dialog.getByLabelText("变更原因"), {
    target: { value: "归档" },
  });
  fireEvent.click(dialog.getByRole("button", { name: "预览变更" }));
  expect(await dialog.findByText(/牛排.*盘.*大份/)).toBeInTheDocument();
  expect(dialog.getByText(/商品来源已变化/)).toBeInTheDocument();
  expect(calls.preview[0]?.changes[0]?.sourceVersion).toBe(row.sourceVersion);
  expect(calls.confirm).toHaveLength(0);
});
