import {
  type Row,
  type Subject,
  type Target,
  type View,
  type Slot,
  type Operation,
  type AttributionChange,
  type Translator,
  type EditorEntry,
  type EditorState,
  type SkuChoice,
  type Period,
  EXCLUDED_CHOICE,
  subjectKey,
  rowIdentity,
  inclusiveDays,
  isIsoDate,
  editorEntryFor,
  selectedPeriod,
  fieldSnapshot,
  changesFor,
  validateEditor,
} from "./salesAttributionModel";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { isUnconfirmedWrite, WebApiError } from "@/api/client";
import { formatShanghai } from "@/features/workforce/text";
import { useSession } from "@/api/session";
import type {
  DirectoryListDirectoryResponse,
  SalesAttributionsConfirmBody,
  SalesAttributionsConfirmResponse,
  SalesAttributionsPreviewBody,
  SalesAttributionsPreviewResponse,
  SalesAttributionsQueryBody,
} from "@/api/generated/contract";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import type { ConflictField } from "@/ui/ConflictPanel";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { DataTable, type DataTableColumn } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { InlineError } from "@/ui/InlineError";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { StatusBadge, type StatusTone } from "@/ui/StatusBadge";
import { useDrawerExit } from "@/ui/useDrawerExit";
import {
  directoryApi,
  salesAttributionQueryKey,
  type DirectoryApiClient,
} from "./api";
import styles from "./Page.module.css";

export interface SalesAttributionProps {
  readonly enterpriseKey: string;
  readonly canManage: boolean;
  readonly onChanged: () => void;
}

type Receipt = SalesAttributionsConfirmResponse;
type DirectoryStore = DirectoryListDirectoryResponse["stores"][number];
type Scope = {
  readonly storeIds?: string[];
  readonly from?: string;
  readonly to?: string;
};
const VIEWS: readonly View[] = [
  "pending",
  "products",
  "kitchens",
  "takeaway",
  "history",
];
const PAGE_SIZE = 20;
const MAX_STORE_DAYS = 31;
function hasExpired(expiresAt: string) {
  return !(Date.parse(expiresAt) > Date.now());
}

function operationLabel(operation: Operation, L: Translator): string {
  if (operation === "end")
    return L(["从指定日期终止", "End on a specified date"]);
  if (operation === "revoke") return L(["撤销归属", "Revoke attribution"]);
  return L(["设置归属", "Set attribution"]);
}

function slotLabel(slot: Slot, L: Translator): string {
  return slot === "sku" ? "SKU" : L(["部门", "Department"]);
}

function isAccessDenied(error: unknown): boolean {
  return (
    error instanceof WebApiError &&
    (error.status === 403 ||
      error.code === "BROWSER_ACCESS_DENIED" ||
      error.code === "DIRECTORY_ACCESS_DENIED")
  );
}

interface PreparedState {
  readonly preview: SalesAttributionsPreviewResponse;
  readonly changes: AttributionChange[];
  readonly scope: Scope;
  readonly requestId: string;
}

interface ConflictState {
  readonly latestRows: Row[];
  readonly fields: ConflictField[];
}

interface ReceiptCheck {
  readonly requestId: string;
  readonly status: "idle" | "loading" | "not-found" | "error";
  readonly error?: unknown;
}

type PendingKind = "preview" | "confirm" | "receipt" | null;

function previewRowTone(
  status: "added" | "replaced" | "skipped" | "conflict",
): StatusTone {
  if (status === "added") return "success";
  if (status === "replaced") return "info";
  if (status === "skipped") return "neutral";
  return "danger";
}

export function SalesAttribution(props: SalesAttributionProps) {
  const account = useSession().data?.identity;
  return (
    <AttributionWorkspace
      key={JSON.stringify([
        account?.orgId,
        account?.userAccountId,
        props.enterpriseKey,
      ])}
      {...props}
    />
  );
}

function AttributionWorkspace({
  enterpriseKey,
  canManage,
  onChanged,
}: SalesAttributionProps) {
  const { locale } = useText();
  const L: Translator = (pair) => (locale === "en" ? pair[1] : pair[0]);
  const session = useSession().data;
  const orgId = session?.identity.orgId ?? "";
  const client = useMemo<DirectoryApiClient>(
    () => ({ orgId, csrfToken: session?.csrfToken ?? "" }),
    [orgId, session?.csrfToken],
  );
  const queryClient = useQueryClient();
  const [view, setView] = useState<View>("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [minimum, setMinimum] = useState("");
  const [storeIds, setStoreIds] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [cursors, setCursors] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [prepared, setPrepared] = useState<PreparedState | null>(null);
  const [previewExpired, setPreviewExpired] = useState(false);
  const [conflict, setConflict] = useState<ConflictState | null>(null);
  // Only the unresolved request number survives a tab or enterprise switch.
  const receiptKey = [
    "sales-attribution-request",
    orgId,
    session?.identity.userAccountId,
    enterpriseKey,
  ] as const;
  const { data: unresolvedId } = useQuery<string | null>({
    queryKey: receiptKey,
    queryFn: skipToken,
    gcTime: Infinity,
  });
  const [check, setReceiptCheck] = useState<ReceiptCheck | null>(null);
  const receiptCheck: ReceiptCheck | null =
    check ??
    (unresolvedId ? { requestId: unresolvedId, status: "idle" } : null);
  const [pendingKind, setPendingKind] = useState<PendingKind>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [successReceipt, setSuccessReceipt] = useState<Receipt | null>(null);
  const drawerTrigger = useRef<HTMLButtonElement | null>(null);
  const viewTabRefs = useRef<Partial<Record<View, HTMLButtonElement | null>>>(
    {},
  );
  const activeRef = useRef(true);
  const operationSeq = useRef(0);
  const busyRef = useRef(false);
  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  const directoryQuery = useQuery({
    queryKey: ["directory", orgId, enterpriseKey],
    queryFn: ({ signal }) =>
      directoryApi.directory(
        client,
        { enterpriseKey, management: true },
        signal,
      ),
    enabled: !!session && !!enterpriseKey,
    retry: false,
  });
  const allStores: DirectoryStore[] = directoryQuery.data?.stores ?? [];
  const confirmedStores = allStores.filter(
    (store) => store.status === "confirmed",
  );
  const allDepartments = directoryQuery.data?.departments ?? [];
  const activeDepartments = allDepartments.filter(
    (department) => department.status === "active",
  );
  const activeStoreIds = storeIds.filter((id) =>
    confirmedStores.some((store) => store.storeId === id),
  );
  const effectiveStoreCount =
    activeStoreIds.length > 0 ? activeStoreIds.length : confirmedStores.length;
  const hasFrom = fromDate !== "";
  const hasTo = toDate !== "";
  let scopeError: string | null = null;
  let scopePending = false;
  let windowDays: number | null = null;
  if (
    activeStoreIds.length !== storeIds.length ||
    storeIds.length > MAX_STORE_DAYS
  ) {
    scopeError = L([
      "请重新选择门店，每次最多 31 家。",
      "Select up to 31 available stores.",
    ]);
  } else if (hasFrom !== hasTo) {
    scopeError = L([
      "请同时选择开始日期和结束日期。",
      "Choose both a start date and an end date.",
    ]);
  } else if (hasFrom && hasTo) {
    if (!isIsoDate(fromDate) || !isIsoDate(toDate)) {
      scopeError = L(["日期格式无效。", "Enter valid dates."]);
    } else if (fromDate > toDate) {
      scopeError = L([
        "结束日期不能早于开始日期。",
        "The end date cannot be earlier than the start date.",
      ]);
    } else if (directoryQuery.isPending) {
      scopePending = true;
    } else {
      windowDays = inclusiveDays(fromDate, toDate);
      const total = (windowDays ?? 0) * effectiveStoreCount;
      if (windowDays !== null && total > MAX_STORE_DAYS) {
        scopeError = L([
          `当前范围 ${windowDays} 天 × ${effectiveStoreCount} 家门店 = ${total} 店日，超过每次 ${MAX_STORE_DAYS} 店日上限。请缩短日期范围或减少门店。`,
          `The current range is ${windowDays} days × ${effectiveStoreCount} stores = ${total} store-days, above the ${MAX_STORE_DAYS} store-day limit. Shorten the date range or select fewer stores.`,
        ]);
      }
    }
  }
  const scopeBlocked = scopeError !== null || scopePending;
  const scope: Scope = {
    ...(activeStoreIds.length > 0 ? { storeIds: [...activeStoreIds] } : {}),
    ...(hasFrom && hasTo && !scopeBlocked
      ? { from: fromDate, to: toDate }
      : {}),
  };
  const cursor = cursors.at(-1);
  const queryBody: SalesAttributionsQueryBody = {
    enterpriseKey,
    view,
    includeDetails: true,
    ...scope,
    ...(search !== "" ? { search } : {}),
    ...(minimum ? { minAbsAmount: minimum } : {}),
    limit: PAGE_SIZE,
    ...(cursor ? { cursor } : {}),
  };
  const listQuery = useQuery({
    queryKey: [
      ...salesAttributionQueryKey(orgId, enterpriseKey),
      session?.identity.userAccountId,
      view,
      search,
      minimum,
      activeStoreIds.join(","),
      hasFrom && hasTo && !scopeBlocked ? `${fromDate}/${toDate}` : "",
      cursor ?? "",
    ],
    queryFn: ({ signal }) =>
      directoryApi.salesAttributionQuery(client, queryBody, signal),
    enabled: !!session && !!enterpriseKey && !scopeBlocked,
    retry: false,
    gcTime: 0,
  });
  const rows = listQuery.isError ? [] : (listQuery.data?.rows ?? []);
  const serverCanManage = listQuery.data?.canManage === true;
  const accessLost =
    !canManage ||
    (listQuery.isSuccess && !serverCanManage) ||
    isAccessDenied(listQuery.error) ||
    isAccessDenied(directoryQuery.error);
  const canEdit =
    !accessLost && serverCanManage && listQuery.isSuccess && !scopeBlocked;
  if (
    accessLost &&
    (editor || prepared || conflict || selectedIds.size || successReceipt)
  ) {
    setEditor(null);
    setPrepared(null);
    setConflict(null);
    setSelectedIds(new Set());
    setSuccessReceipt(null);
  }
  const showReadOnly = !canManage || (listQuery.isSuccess && !serverCanManage);
  const busy = pendingKind !== null;
  const receiptBlocks =
    receiptCheck !== null && receiptCheck.status !== "not-found";
  const fieldsDisabled = !canEdit || busy || conflict !== null || receiptBlocks;
  const selectedRows =
    view === "history"
      ? []
      : rows.filter((row) => selectedIds.has(rowIdentity(row, view)));
  const effectiveSelectedIds = new Set(
    selectedRows.map((row) => rowIdentity(row, view)),
  );
  const selectionEnabled = canEdit && view !== "history" && !receiptBlocks;
  const selectionHasMissingSubject = selectedRows.some((row) => !row.subject);
  const previewIsExpired = prepared !== null && previewExpired;
  const canConfirmPrepared =
    prepared !== null &&
    !previewIsExpired &&
    prepared.preview.conflicts === 0 &&
    prepared.preview.added + prepared.preview.replaced > 0;
  const dirty =
    editor !== null &&
    (fieldSnapshot(editor) !== editor.baseline ||
      prepared !== null ||
      conflict !== null ||
      receiptCheck !== null);
  const exit = useDrawerExit({
    dirty,
    busy,
    onDiscard: () => {
      setEditor(null);
      setPrepared(null);
      setPreviewExpired(false);
      setConflict(null);
      setActionError(null);
      setFormMessage(null);
      setReceiptCheck((current) =>
        current && current.status === "not-found" ? null : current,
      );
    },
    labels: {
      title: L([
        "放弃未保存的归属修改？",
        "Discard unsaved attribution changes?",
      ]),
      description: L([
        "草稿仅保存在当前页面，离开后会丢失。",
        "The draft lives only on this page and will be lost if you leave.",
      ]),
      keep: L(["继续编辑", "Keep editing"]),
      discard: L(["放弃修改", "Discard changes"]),
    },
  });

  useEffect(() => {
    if (!prepared) return;
    const expiry = Date.parse(prepared.preview.expiresAt);
    if (!Number.isFinite(expiry)) return;
    const delay = Math.max(expiry - Date.now(), 0);
    const timer = setTimeout(
      () => setPreviewExpired(true),
      Math.min(delay, 2_147_483_647),
    );
    return () => clearTimeout(timer);
  }, [prepared]);

  const skuEditor =
    editor && editor.slot === "sku" && editor.operation === "set"
      ? editor
      : null;
  const skuStoreId =
    skuEditor &&
    skuEditor.entries.length === 1 &&
    skuEditor.entries[0]?.subject.kind === "takeaway"
      ? skuEditor.entries[0].subject.storeId
      : "";
  const skuCursor = skuEditor?.skuCursors.at(-1);
  const skuQuery = useQuery({
    queryKey: [
      ...salesAttributionQueryKey(orgId, enterpriseKey),
      session?.identity.userAccountId,
      "skus",
      skuStoreId,
      skuEditor?.skuSearch ?? "",
      skuCursor ?? "",
    ],
    queryFn: ({ signal }) =>
      directoryApi.salesAttributionQuery(
        client,
        {
          enterpriseKey,
          view: "skus",
          includeDetails: true,
          storeIds: [skuStoreId],
          ...(skuCursor ? { cursor: skuCursor } : {}),
          ...(skuEditor && skuEditor.skuSearch !== ""
            ? { search: skuEditor.skuSearch }
            : {}),
          limit: PAGE_SIZE,
        },
        signal,
      ),
    enabled:
      !!session && !!enterpriseKey && skuEditor !== null && skuStoreId !== "",
    retry: false,
    gcTime: 0,
  });
  if (
    skuEditor &&
    (isAccessDenied(skuQuery.error) || skuQuery.data?.canManage === false)
  ) {
    setEditor(null);
    setPrepared(null);
    setConflict(null);
    setSelectedIds(new Set());
    setFormMessage(
      L([
        "当前账号无权维护此商品的 SKU 关联。",
        "You cannot edit this item's SKU link.",
      ]),
    );
  }
  const skuCandidates =
    skuQuery.isError || !skuQuery.data
      ? []
      : skuQuery.data.rows.flatMap((row) => {
          const target =
            row.target?.kind === "sku"
              ? row.target
              : row.skuTarget?.kind === "sku"
                ? row.skuTarget
                : null;
          return target ? [{ row, target }] : [];
        });

  function departmentName(departmentId: string | null | undefined): string {
    if (!departmentId) return "—";
    return (
      allDepartments.find(
        (department) => department.departmentId === departmentId,
      )?.name ?? departmentId
    );
  }
  function storeNameById(storeId: string | null | undefined): string {
    if (!storeId) return "—";
    return (
      allStores.find((store) => store.storeId === storeId)?.name ?? storeId
    );
  }
  function targetLabel(target: Target | null | undefined): string {
    if (!target) return "—";
    if (target.kind === "department")
      return departmentName(target.departmentId);
    if (target.kind === "excluded")
      return L(["不参与部门产出", "Excluded from department output"]);
    const scopeLabel =
      target.scope === "enterprise"
        ? L(["企业标准", "Enterprise standard"])
        : L(["门店 SKU", "Store SKU"]);
    const parts = [`${scopeLabel} · SKU ${target.sku}`];
    if (target.spec)
      parts.push(L([`规格 ${target.spec}`, `Spec ${target.spec}`]));
    if (target.conversion)
      parts.push(
        L([
          `换算 ${target.conversion.numerator}/${target.conversion.denominator}`,
          `Conversion ${target.conversion.numerator}/${target.conversion.denominator}`,
        ]),
      );
    return parts.join(" · ");
  }
  function skuDetails({
    target,
    unit,
    spec,
  }: {
    target: Target;
    unit: string | null;
    spec: string | null;
  }) {
    return [
      targetLabel(target),
      target.kind === "sku" && `SPU ${target.spu}`,
      target.kind === "sku" &&
        target.entryId &&
        L([`条目 ${target.entryId}`, `Entry ${target.entryId}`]),
      unit && L([`单位 ${unit}`, `Unit ${unit}`]),
      spec &&
        (target.kind !== "sku" || spec !== target.spec) &&
        L([`规格 ${spec}`, `Spec ${spec}`]),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function skuChoiceLabel(
    choice: Omit<SkuChoice, "target"> & { target: Target },
  ) {
    return `${choice.name} · ${skuDetails(choice)}`;
  }
  function subjectKindLabel(subject: Subject): string {
    if (subject.kind === "standard")
      return L(["企业标准", "Enterprise standard"]);
    if (subject.kind === "store") return L(["门店商品", "Store item"]);
    if (subject.kind === "takeaway") return L(["外卖商品", "Takeaway item"]);
    return L(["出品部门", "Kitchen"]);
  }
  function subjectChannelLabel(subject: Subject): string {
    return subject.kind === "standard"
      ? L(["企业通用", "Enterprise-wide"])
      : subject.channel;
  }
  function subjectCodeLabel(subject: Subject): string {
    if (subject.kind === "standard")
      return L([
        `SKU ${subject.sku} · 条目 ${subject.entryId}`,
        `SKU ${subject.sku} · Entry ${subject.entryId}`,
      ]);
    if (subject.kind === "kitchen")
      return L([
        `出品原值 ${subject.code} · ${subject.channel}`,
        `Source kitchen ${subject.code} · ${subject.channel}`,
      ]);
    const parts = [
      L([`商品码 ${subject.code}`, `Code ${subject.code}`]),
      ...(subject.spec
        ? [L([`规格 ${subject.spec}`, `Spec ${subject.spec}`])]
        : []),
      ...("shopId" in subject && subject.shopId
        ? [L([`店铺 ${subject.shopId}`, `Shop ${subject.shopId}`])]
        : []),
      ...("variantId" in subject && subject.variantId
        ? [L([`变体 ${subject.variantId}`, `Variant ${subject.variantId}`])]
        : []),
    ];
    return parts.join(" · ");
  }
  function rowStoreLabel(row: Row): string {
    if (row.storeName) return row.storeName;
    const subject = row.subject;
    if (subject && "storeId" in subject) return storeNameById(subject.storeId);
    return L(["企业通用", "Enterprise-wide"]);
  }
  function rowChannelLabel(row: Row): string {
    return row.subject ? subjectChannelLabel(row.subject) : "—";
  }
  function basisLabel(value: string) {
    const labels: Record<string, readonly [string, string]> = {
      web: ["管理端", "Admin console"],
      mcp: ["员工助手", "Employee agent"],
      api: ["业务接口", "API"],
      catalog: ["菜品目录", "Dish catalog"],
      legacy: ["原目录归属", "Original catalog"],
      changed_product: ["商品身份已变化", "Item identity changed"],
      identity_conflict: ["商品身份冲突", "Item identity conflict"],
      target_unavailable: ["关联商品已失效", "Linked item unavailable"],
      not_configured: ["未设置归属", "Not assigned"],
      missing_code: ["缺少商品码", "Missing item code"],
      product: ["商品直接归属", "Item assignment"],
      standard: ["企业默认", "Enterprise default"],
      mapped_store: ["门店商品关联", "Store item link"],
      mapped_standard: ["企业商品关联", "Enterprise item link"],
      kitchen: ["档口默认", "Kitchen default"],
      classification: ["单独核算", "Separate accounting"],
    };
    return L(
      labels[value] ??
        (value.startsWith("concurrent_")
          ? ["归属冲突", "Assignment conflict"]
          : ["待核对", "Needs review"]),
    );
  }
  function formatAmount(amount: string | null | undefined): string {
    if (amount === null || amount === undefined) return "—";
    return L([`${amount} 元`, `CNY ${amount}`]);
  }
  function formatEffective(row: {
    effectiveFrom?: string | null | undefined;
    effectiveTo?: string | null | undefined;
  }): string {
    if (!row.effectiveFrom && !row.effectiveTo) return "—";
    return `${row.effectiveFrom ?? "—"} – ${row.effectiveTo ?? "—"}`;
  }
  function formatCoverage(range: Period["segments"][number]) {
    if (!range.effectiveFrom && !range.effectiveTo)
      return L(["全期", "All dates"]);
    return `${range.effectiveFrom ?? L(["最早", "Earliest"])} – ${range.effectiveTo ?? L(["以后", "Onward"])}`;
  }
  function periodLabel(period: Period) {
    return [
      period.version === 0
        ? L(["原目录归属", "Original catalog"])
        : `v${period.version}`,
      period.scheduled && L(["待生效", "Scheduled"]),
      targetLabel(period.target),
      period.segments.map(formatCoverage).join(" / "),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function fieldIssues(editor: EditorState) {
    return validateEditor(editor, activeDepartments, L);
  }
  function buildChanges(editor: EditorState) {
    return Object.keys(fieldIssues(editor)).length === 0
      ? changesFor(editor)
      : null;
  }
  function itemLabel(subject: Subject, row?: Row) {
    const store = row
      ? rowStoreLabel(row)
      : subject.kind === "standard"
        ? L(["企业通用", "Enterprise-wide"])
        : storeNameById(subject.storeId);
    return [
      row?.name,
      store,
      subject.kind === "takeaway" ? subject.channel : null,
      subjectCodeLabel(subject),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function subjectDisplayName(subject: Subject, name?: string) {
    const entry = editor?.entries.find(
      (item) => subjectKey(item.subject) === subjectKey(subject),
    );
    return itemLabel(
      subject,
      entry && name ? { ...entry.row, name } : entry?.row,
    );
  }
  function conflictFieldsFor(
    ed: EditorState,
    latestRows: Row[],
  ): ConflictField[] {
    const changes = buildChanges(ed);
    return ed.entries.map((entry, index) => {
      const key = subjectKey(entry.subject);
      const latest = latestRows.find(
        (row) => row.subject && subjectKey(row.subject) === key,
      );
      const fresh = latest?.subject ? editorEntryFor(latest, ed.slot) : null;
      const change = changes?.[index];
      return {
        key,
        label: itemLabel(entry.subject, entry.row),
        serverValue: fresh
          ? [
              fresh.row.name,
              fresh.row.unit,
              fresh.row.spec,
              targetLabel(fresh.currentTarget),
              ...fresh.periods.map(periodLabel),
              L(["版本", "Version"]) + " " + fresh.version,
            ]
              .filter(Boolean)
              .join(" · ")
          : L(["未找到当前记录", "Record no longer available"]),
        draftValue: [
          operationLabel(ed.operation, L),
          targetLabel(change?.target),
          change && formatEffective(change),
          ed.reason,
        ]
          .filter(Boolean)
          .join(" · "),
      };
    });
  }
  async function compareConflict(
    ed: EditorState,
    state: PreparedState,
    seq: number,
  ) {
    const groups = new Map<View, Subject[]>();
    for (const { subject } of ed.entries) {
      const kind =
        subject.kind === "takeaway"
          ? "takeaway"
          : subject.kind === "kitchen"
            ? "kitchens"
            : "products";
      groups.set(kind, [...(groups.get(kind) ?? []), subject]);
    }
    const latestRows: Row[] = [];
    try {
      for (const [view, subjects] of groups) {
        const result = await directoryApi.salesAttributionQuery(client, {
          enterpriseKey,
          ...state.scope,
          view,
          includeDetails: true,
          subjects,
          limit: 100,
        });
        if (!activeRef.current || seq !== operationSeq.current) return;
        if (!result.canManage) {
          clearDeniedEditor(
            new WebApiError({
              status: 403,
              code: "DIRECTORY_ACCESS_DENIED",
              message: L(["没有维护权限", "Read-only access"]),
            }),
          );
          return;
        }
        latestRows.push(
          ...result.rows.filter(
            (row) =>
              row.subject &&
              subjects.some((s) => subjectKey(s) === subjectKey(row.subject!)),
          ),
        );
      }
      setConflict({ latestRows, fields: conflictFieldsFor(ed, latestRows) });
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      if (isAccessDenied(error)) clearDeniedEditor(error);
      else setActionError(error);
    }
  }
  function clearDeniedEditor(error: unknown) {
    setActionError(error);
    setEditor(null);
    setPrepared(null);
    setConflict(null);
    setSelectedIds(new Set());
    void listQuery.refetch();
  }
  async function runPreview(ed: EditorState, changes: AttributionChange[]) {
    if (busyRef.current) return;
    if (!canEdit || scopeBlocked) {
      setEditor({ ...ed, attempted: true });
      return;
    }
    const seq = operationSeq.current + 1;
    operationSeq.current = seq;
    busyRef.current = true;
    setPendingKind("preview");
    setActionError(null);
    setFormMessage(null);
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    try {
      const body: SalesAttributionsPreviewBody = {
        enterpriseKey,
        ...scope,
        changes,
      };
      const preview = await directoryApi.salesAttributionPreview(client, body);
      if (!activeRef.current || seq !== operationSeq.current) return;
      if (preview.rows.some((row) => row.currentTarget !== undefined))
        void skuQuery.refetch();
      setPrepared({
        preview,
        changes,
        scope,
        requestId: crypto.randomUUID(),
      });
      setPreviewExpired(false);
      setReceiptCheck((current) =>
        current && current.status === "not-found" ? null : current,
      );
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      setActionError(error);
      if (isAccessDenied(error)) clearDeniedEditor(error);
    } finally {
      if (seq === operationSeq.current) {
        busyRef.current = false;
        if (activeRef.current) setPendingKind(null);
      }
    }
  }
  function handleReceipt(receipt: Receipt) {
    queryClient.setQueryData(receiptKey, null);
    resetPaging();
    setSuccessReceipt(receipt);
    setEditor(null);
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    setReceiptCheck(null);
    setActionError(null);
    setFormMessage(null);
    drawerTrigger.current = viewTabRefs.current[view] ?? null;
    onChanged();
    if (!cursor) void listQuery.refetch({ cancelRefetch: false });
  }
  async function runConfirm(ed: EditorState, state: PreparedState) {
    if (busyRef.current) return;
    if (hasExpired(state.preview.expiresAt)) {
      setPreviewExpired(true);
      return;
    }
    const seq = operationSeq.current + 1;
    operationSeq.current = seq;
    busyRef.current = true;
    setPendingKind("confirm");
    setActionError(null);
    setFormMessage(null);
    const body: SalesAttributionsConfirmBody = {
      enterpriseKey,
      ...state.scope,
      changes: state.changes,
      previewRef: state.preview.previewRef,
      expectedVersions: state.preview.expectedVersions,
      requestId: state.requestId,
    };
    queryClient.setQueryData(receiptKey, state.requestId);
    try {
      const receipt = await directoryApi.salesAttributionConfirm(client, body);
      if (!activeRef.current || seq !== operationSeq.current) return;
      if (receipt.requestId !== state.requestId) {
        setReceiptCheck({ requestId: state.requestId, status: "idle" });
        return;
      }
      handleReceipt(receipt);
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      if (isUnconfirmedWrite(error)) {
        setReceiptCheck({ requestId: state.requestId, status: "idle" });
        return;
      }
      queryClient.setQueryData(receiptKey, null);
      if (
        error instanceof WebApiError &&
        (error.code === "DIRECTORY_CONFLICT" || error.status === 409)
      ) {
        setPrepared(null);
        setPreviewExpired(false);
        if (ed.slot === "sku" && ed.operation === "set") {
          try {
            const preview = await directoryApi.salesAttributionPreview(client, {
              enterpriseKey,
              ...state.scope,
              changes: state.changes,
            });
            if (!activeRef.current || seq !== operationSeq.current) return;
            if (preview.rows.some((row) => row.currentTarget !== undefined)) {
              setPrepared({ ...state, preview });
              void skuQuery.refetch();
              return;
            }
          } catch (previewError) {
            if (!activeRef.current || seq !== operationSeq.current) return;
            if (isAccessDenied(previewError)) {
              clearDeniedEditor(previewError);
              return;
            }
          }
        }
        await compareConflict(ed, state, seq);
        return;
      }
      setPrepared(null);
      setPreviewExpired(false);
      if (isAccessDenied(error)) {
        clearDeniedEditor(error);
      } else if (
        error instanceof WebApiError &&
        error.code === "WEB_API_INVALID_REQUEST"
      ) {
        setFormMessage(
          L([
            "预览已失效或内容无效，请重新预览后再确认。",
            "The preview is stale or invalid. Preview again before confirming.",
          ]),
        );
      } else {
        setActionError(error);
      }
    } finally {
      if (seq === operationSeq.current) {
        busyRef.current = false;
        if (activeRef.current) setPendingKind(null);
      }
    }
  }
  async function lookupReceipt(requestId: string) {
    if (busyRef.current) return;
    const seq = operationSeq.current + 1;
    operationSeq.current = seq;
    busyRef.current = true;
    setPendingKind("receipt");
    setReceiptCheck({ requestId, status: "loading" });
    try {
      const response = await directoryApi.salesAttributionQuery(client, {
        enterpriseKey,
        view: "receipt",
        includeDetails: true,
        requestId,
      });
      if (!activeRef.current || seq !== operationSeq.current) return;
      const receipt = response.receipt ?? null;
      if (receipt && receipt.requestId === requestId) {
        handleReceipt(receipt);
        return;
      }
      if (receipt || response.receipt === undefined) {
        setReceiptCheck({ requestId, status: "idle" });
        return;
      }
      queryClient.setQueryData(receiptKey, null);
      setReceiptCheck({ requestId, status: "not-found" });
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      setReceiptCheck({ requestId, status: "error", error });
      if (isAccessDenied(error)) clearDeniedEditor(error);
    } finally {
      if (seq === operationSeq.current) {
        busyRef.current = false;
        if (activeRef.current) setPendingKind(null);
      }
    }
  }
  function clearPageNotice() {
    setSuccessReceipt(null);
    setActionError(null);
    setFormMessage(null);
  }
  function resetPaging() {
    setCursors([]);
    setSelectedIds(new Set());
  }
  function selectView(next: View) {
    if (next === view) return;
    setView(next);
    resetPaging();
    clearPageNotice();
  }
  function toggleStore(storeId: string, checked: boolean) {
    const next = checked
      ? [...activeStoreIds, storeId]
      : activeStoreIds.filter((id) => id !== storeId);
    setStoreIds(next);
    resetPaging();
    clearPageNotice();
  }
  function changeFromDate(value: string) {
    setFromDate(value);
    resetPaging();
    clearPageNotice();
  }
  function changeToDate(value: string) {
    setToDate(value);
    resetPaging();
    clearPageNotice();
  }
  function applySearch() {
    if (amountInput && !/^\d{1,18}(?:\.\d{1,2})?$/.test(amountInput)) return;
    const next = searchInput.trim();
    setMinimum(amountInput);
    setSearch(next);
    resetPaging();
    clearPageNotice();
    if (next === search && amountInput === minimum && !cursor && !scopeBlocked)
      void listQuery.refetch();
  }
  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setAmountInput("");
    setMinimum("");
    setStoreIds([]);
    setFromDate("");
    setToDate("");
    resetPaging();
    clearPageNotice();
  }
  function resetEditorPreview() {
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    setActionError(null);
    setFormMessage(null);
    setReceiptCheck((current) =>
      current && current.status === "not-found" ? null : current,
    );
  }
  function patchEditor(patch: Partial<EditorState>) {
    setEditor((current) => (current ? { ...current, ...patch } : current));
    resetEditorPreview();
  }
  function patchSkuSearch(
    patch: Partial<Pick<EditorState, "skuCursors" | "skuSearch">>,
  ) {
    setEditor((current) => (current ? { ...current, ...patch } : current));
  }
  function openRowEditor(row: Row, slot: Slot, trigger: HTMLButtonElement) {
    if (!row.subject) return;
    drawerTrigger.current = trigger;
    startEditor([editorEntryFor(row, slot)], slot, "single");
  }
  function periodTargetFields(period: Period): Partial<EditorState> {
    if (period.target.kind === "department")
      return { targetChoice: period.target.departmentId };
    if (period.target.kind === "excluded")
      return { targetChoice: EXCLUDED_CHOICE };
    return {
      selectedSku: null,
      conversionNumerator: "",
      conversionDenominator: "",
    };
  }
  function startEditor(
    entries: EditorEntry[],
    slot: Slot,
    mode: EditorState["mode"],
  ) {
    if (!canEdit || !entries.length || receiptBlocks) return;
    const first = entries.length === 1 ? entries[0] : undefined;
    const currentTarget = first?.currentTarget;
    const activePeriod = mode === "single" ? first?.activePeriod : undefined;
    const correction =
      activePeriod?.version &&
      (activePeriod.effectiveFrom || activePeriod.effectiveTo)
        ? activePeriod
        : undefined;
    const initial = {
      operation: "set" as Operation,
      periodMode: correction ? ("correct" as const) : ("overlay" as const),
      periodVersion: correction?.version ?? null,
      targetChoice:
        currentTarget?.kind === "department"
          ? currentTarget.departmentId
          : currentTarget?.kind === "excluded"
            ? EXCLUDED_CHOICE
            : "",
      effectiveFrom: correction?.effectiveFrom ?? "",
      effectiveTo: correction?.effectiveTo ?? "",
      reason: "",
      // A new SKU write needs the version from the candidate the user selects.
      selectedSku: null,
      conversionNumerator: "",
      conversionDenominator: "",
      skuSearchInput: "",
      skuSearch: "",
      skuCursors: [],
    };
    const next: EditorState = {
      mode,
      slot,
      title:
        mode === "batch"
          ? L(["批量设置部门归属", "Set departments for selected items"])
          : slot === "sku"
            ? L(["编辑 SKU 关联", "Edit SKU link"])
            : L(["编辑部门归属", "Edit department attribution"]),
      entries,
      attempted: false,
      baseline: "",
      ...initial,
    };
    setEditor({ ...next, baseline: fieldSnapshot(next) });
    resetEditorPreview();
  }
  function openBatchEditor() {
    if (selectionHasMissingSubject) return;
    const active = document.activeElement;
    drawerTrigger.current =
      active instanceof HTMLButtonElement
        ? active
        : (viewTabRefs.current[view] ?? null);
    startEditor(
      selectedRows.map((row) => editorEntryFor(row, "department")),
      "department",
      "batch",
    );
  }
  function submitEditor() {
    if (!editor || !canEdit || busyRef.current) return;
    if (conflict) return;
    if (receiptBlocks) return;
    if (prepared && !previewIsExpired) {
      if (!canConfirmPrepared) return;
      void runConfirm(editor, prepared);
      return;
    }
    const issues = fieldIssues(editor);
    if (Object.keys(issues).length > 0) {
      setEditor({ ...editor, attempted: true });
      setActionError(null);
      return;
    }
    const changes = buildChanges(editor);
    if (!changes || changes.length === 0) return;
    setEditor({ ...editor, attempted: true });
    void runPreview(editor, changes);
  }
  function skipPreviewConflicts() {
    if (!editor || !prepared || !canEdit || busyRef.current || receiptBlocks)
      return;
    const conflictKeys = new Set(
      prepared.preview.rows
        .filter((row) => row.status === "conflict")
        .map((row) => `${subjectKey(row.subject)}|${row.slot}`),
    );
    const remaining = prepared.changes.filter(
      (change) =>
        !conflictKeys.has(`${subjectKey(change.subject)}|${change.slot}`),
    );
    if (remaining.length === 0) {
      setFormMessage(
        L([
          "冲突项之外没有可预览的变更。",
          "No changes remain after skipping conflicts.",
        ]),
      );
      return;
    }
    const entries = editor.entries.filter(
      (entry) =>
        !conflictKeys.has(`${subjectKey(entry.subject)}|${editor.slot}`),
    );
    const next = { ...editor, entries };
    setEditor(next);
    setSelectedIds(new Set(entries.map((entry) => subjectKey(entry.subject))));
    void runPreview(next, remaining);
  }
  function reloadFromConflict() {
    if (!conflict || !editor) return;
    if (conflict.latestRows.length !== editor.entries.length) {
      setEditor(null);
      resetEditorPreview();
      resetPaging();
      if (!cursor) void listQuery.refetch();
      return;
    }
    startEditor(
      conflict.latestRows.map((row) => editorEntryFor(row, editor.slot)),
      editor.slot,
      editor.mode,
    );
  }
  function reapplyFromConflict() {
    if (!conflict || !editor || !canEdit || busyRef.current) return;
    const updatedEntries: EditorEntry[] = [];
    for (const entry of editor.entries) {
      const latest = conflict.latestRows.find(
        (row) =>
          row.subject && subjectKey(row.subject) === subjectKey(entry.subject),
      );
      if (!latest || !latest.subject) {
        setFormMessage(
          L([
            "最新记录不在当前列表，请重新加载最新值。",
            "The latest record is not in the current list. Reload the latest values.",
          ]),
        );
        return;
      }
      const fresh = editorEntryFor(latest, editor.slot);
      if (fresh.row.sourceVersion !== entry.row.sourceVersion) {
        setFormMessage(
          L([
            "商品来源已变化，请重新加载并核对品名、单位和规格。",
            "Item data changed. Reload to check the name, unit and specification.",
          ]),
        );
        return;
      }
      if (
        editor.periodMode === "correct" &&
        JSON.stringify(selectedPeriod(fresh, editor.periodVersion)) !==
          JSON.stringify(selectedPeriod(entry, editor.periodVersion))
      ) {
        setFormMessage(
          L([
            "生效范围已变化，请重新加载并核对修订。",
            "The selected revision changed. Reload and review its dates.",
          ]),
        );
        return;
      }
      updatedEntries.push(fresh);
    }
    const updatedEditor: EditorState = { ...editor, entries: updatedEntries };
    setConflict(null);
    const issues = fieldIssues(updatedEditor);
    if (Object.keys(issues).length > 0) {
      setEditor({ ...updatedEditor, attempted: true });
      return;
    }
    const changes = buildChanges(updatedEditor);
    if (!changes) return;
    setEditor(updatedEditor);
    void runPreview(updatedEditor, changes);
  }

  if (!session) {
    return <p role="status">{L(["正在读取会话…", "Loading session…"])}</p>;
  }

  const viewLabels: Record<View, string> = {
    pending: L(["待归属", "Pending"]),
    products: L(["菜品归属", "Dish attribution"]),
    kitchens: L(["出品部门", "Kitchens"]),
    takeaway: L(["外卖商品", "Takeaway items"]),
    history: L(["变更记录", "Change history"]),
  };
  const viewDescriptions: Record<View, string> = {
    pending: L([
      "按影响金额排序，可跳过暂时无法确认的商品。",
      "Sorted by amount. Skip items that need further review.",
    ]),
    products: L([
      "门店单独确认的归属优先于企业默认。",
      "Store assignments override enterprise defaults.",
    ]),
    kitchens: L([
      "同一档口有多个部门时，先核对例外商品。",
      "Review exceptions before setting a default for a mixed kitchen.",
    ]),
    takeaway: L([
      "部门和 SKU 可分别确认。",
      "Assign departments and SKUs separately.",
    ]),
    history: L([
      "查看归属变更及生效时间。",
      "Review changes and effective dates.",
    ]),
  };
  const rowActions = (row: Row): ReactNode => {
    if (!row.subject) return <span>—</span>;
    const disabled = listQuery.isFetching || busy || !canEdit || fieldsDisabled;
    if (view === "takeaway") {
      return (
        <div className={styles.rowButtons}>
          <Button
            variant="ghost"
            className={styles.rowAction}
            disabled={disabled}
            onClick={(event) =>
              openRowEditor(row, "department", event.currentTarget)
            }
          >
            {L(["部门归属", "Department"])}
          </Button>
          <Button
            variant="ghost"
            className={styles.rowAction}
            disabled={disabled}
            onClick={(event) => openRowEditor(row, "sku", event.currentTarget)}
          >
            {L(["SKU 关联", "SKU link"])}
          </Button>
        </div>
      );
    }
    return (
      <Button
        variant="ghost"
        className={styles.rowAction}
        disabled={disabled}
        onClick={(event) =>
          openRowEditor(row, "department", event.currentTarget)
        }
      >
        {L(["编辑归属", "Edit attribution"])}
      </Button>
    );
  };
  const actionsColumn = canEdit
    ? [
        {
          id: "actions",
          header: L(["操作", "Actions"]),
          align: "end" as const,
          cell: rowActions,
        },
      ]
    : [];
  const itemCell = (row: Row, meta: string): ReactNode => (
    <span className={styles.itemCell}>
      <span className={styles.itemName}>{row.name || "—"}</span>
      {meta !== "" && <span className={styles.cellMeta}>{meta}</span>}
      {[row.departmentPeriod, row.skuPeriod].map((period, index) =>
        period?.scheduled ? (
          <span key={index} className={styles.cellMeta}>
            {L(["待生效", "Scheduled"])} · {targetLabel(period.target)} ·{" "}
            {formatEffective(period)}
          </span>
        ) : null,
      )}
    </span>
  );
  const columns: DataTableColumn<Row>[] = [
    {
      id: "item",
      header:
        view === "kitchens"
          ? L(["出品部门", "Kitchen"])
          : view === "takeaway"
            ? L(["外卖商品", "Takeaway item"])
            : L(["商品 / 对象", "Item"]),
      cell: (row) =>
        itemCell(
          row,
          row.subject
            ? [
                subjectKindLabel(row.subject),
                view === "history" && row.subject.kind === "takeaway"
                  ? row.subject.channel
                  : null,
                subjectCodeLabel(row.subject),
              ]
                .filter(Boolean)
                .join(" · ")
            : "",
        ),
    },
    { id: "store", header: L(["门店", "Store"]), cell: rowStoreLabel },
  ];
  if (view === "pending") {
    columns.push(
      {
        id: "channel",
        header: L(["渠道", "Channel"]),
        cell: rowChannelLabel,
      },
      {
        id: "basis",
        header: L(["未命中原因", "Reason"]),
        cell: (row) =>
          row.pendingPeriods?.length ? (
            <span className={styles.itemCell}>
              {row.pendingPeriods.map((p) => (
                <span key={p.day + p.basis}>
                  {p.day} · {basisLabel(p.basis)} · {formatAmount(p.amount)}
                </span>
              ))}
            </span>
          ) : (
            basisLabel(row.basis)
          ),
      },
      {
        id: "kitchen",
        header: L(["出品部门", "Kitchen"]),
        cell: (row) => row.kitchen ?? "—",
      },
    );
  } else if (view === "products") {
    columns.push(
      {
        id: "department",
        header: L(["当前标准部门", "Current department"]),
        cell: (row) => (
          <span className={styles.itemCell}>
            <span>{targetLabel(row.target)}</span>
            {!row.target && row.departmentId && (
              <span className={styles.cellMeta}>
                {L(["销售归属", "Sales department"])}:{" "}
                {departmentName(row.departmentId)}
              </span>
            )}
          </span>
        ),
      },
      {
        id: "basis",
        header: L(["来源 / 依据", "Source / basis"]),
        cell: (row) => basisLabel(row.source ?? row.basis),
      },
      {
        id: "effective",
        header: L(["适用时间", "Effective"]),
        cell: formatEffective,
      },
    );
  } else if (view === "kitchens") {
    columns.push(
      {
        id: "target",
        header: L(["当前默认部门", "Default department"]),
        cell: (row) => targetLabel(row.target),
      },
      {
        id: "basis",
        header: L(["来源 / 依据", "Source / basis"]),
        cell: (row) => basisLabel(row.source ?? row.basis),
      },
    );
  } else if (view === "takeaway") {
    columns.push(
      {
        id: "channel",
        header: L(["平台 / 渠道", "Platform"]),
        cell: (row) => rowChannelLabel(row),
      },
      {
        id: "department",
        header: L(["部门归属", "Department"]),
        cell: (row) => targetLabel(row.target),
      },
      {
        id: "sku",
        header: L(["SKU 关联 / 换算", "SKU link / conversion"]),
        cell: (row) => targetLabel(row.skuTarget),
      },
    );
  } else {
    columns.push(
      {
        id: "change",
        header: L(["前后值", "Change"]),
        cell: (row) => (
          <span className={styles.itemCell}>
            <span>
              {row.operation && (
                <StatusBadge
                  tone={
                    row.operation === "revoke"
                      ? "danger"
                      : row.operation === "end"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {operationLabel(row.operation, L)}
                </StatusBadge>
              )}{" "}
              {row.slot ? slotLabel(row.slot, L) : "—"} · v{row.version}
              {row.supersedesVersion &&
                L([
                  `（修订 v${row.supersedesVersion}）`,
                  ` (revises v${row.supersedesVersion})`,
                ])}
            </span>
            <span className={styles.cellMeta}>
              <span>{targetLabel(row.previousTarget ?? null)}</span>
              {" → "}
              <span>
                {row.supersedesVersion && row.operation === "revoke"
                  ? L(["按原排期回退", "Prior schedule restored"])
                  : targetLabel(row.target)}
              </span>
            </span>
          </span>
        ),
      },
      {
        id: "reason",
        header: L(["原因", "Reason"]),
        cell: (row) => row.reason ?? "—",
      },
      {
        id: "effective",
        header: L(["生效范围", "Effective"]),
        cell: formatEffective,
      },
      {
        id: "actor",
        header: L(["操作者", "Actor"]),
        cell: (row) => row.actorId ?? "—",
      },
      {
        id: "confirmed",
        header: L(["确认时间", "Confirmed"]),
        cell: (row) =>
          row.confirmedAt ? formatShanghai(row.confirmedAt, locale) : "—",
      },
    );
  }
  columns.push({
    id: "amount",
    header:
      view === "pending"
        ? L(["待核金额（品项估计）", "Pending (item estimate)"])
        : view === "history"
          ? L(["直接品项金额", "Direct item sales"])
          : L(["品项金额估计", "Estimated item sales"]),
    align: "end",
    cell: (row) => (
      <span className={styles.itemCell}>
        {formatAmount(row.amount)}
        {row.assignedAmount && row.assignedAmount !== "0" && (
          <span className={styles.cellMeta}>
            {L(["已归属", "Assigned"])} {formatAmount(row.assignedAmount)}
          </span>
        )}
      </span>
    ),
  });
  if (view !== "history") columns.push(...actionsColumn);
  const departmentSummaries =
    view === "kitchens" ? rows.filter((row) => row.departments?.length) : [];
  const hasActiveFilters =
    storeIds.length > 0 ||
    amountInput !== "" ||
    minimum !== "" ||
    searchInput !== "" ||
    search !== "" ||
    fromDate !== "" ||
    toDate !== "";
  const preview = prepared?.preview ?? null;
  const hasTargetConflict =
    preview?.rows.some((row) => row.currentTarget !== undefined) ?? false;
  const editorEntry = editor?.entries[0];
  const editorSingle = editor?.mode === "single" ? editor : null;
  const editorPeriods = editorSingle ? (editorEntry?.periods ?? []) : [];
  const selectablePeriods = editorPeriods.filter(
    (period) => period.version > 0,
  );
  const editorPeriod = selectedPeriod(
    editorEntry,
    editor?.periodVersion ?? null,
  );
  const hasAssignment = editorEntry?.currentTarget || editorPeriods.length > 0;
  const editorIssues = editor ? fieldIssues(editor) : {};
  const showIssue = (key: keyof typeof editorIssues) =>
    editor?.attempted && editorIssues[key] !== undefined
      ? editorIssues[key]
      : undefined;
  const issueError = (key: keyof typeof editorIssues) => {
    const message = showIssue(key);
    return message === undefined ? {} : { error: message };
  };
  const scopeHint =
    windowDays !== null && scopeError === null
      ? L([
          `日期窗口 ${windowDays} 天 × ${effectiveStoreCount} 家门店 = ${windowDays * effectiveStoreCount} 店日（每次上限 ${MAX_STORE_DAYS} 店日）。`,
          `Date window ${windowDays} days × ${effectiveStoreCount} stores = ${windowDays * effectiveStoreCount} store-days (limit ${MAX_STORE_DAYS} per request).`,
        ])
      : L([
          `每次查询与确认最多 ${MAX_STORE_DAYS} 店日（日期天数 × 门店数）；未选择门店时按全部正式门店计算。`,
          `Each query and confirmation allows at most ${MAX_STORE_DAYS} store-days (days × stores). With no store selected, all confirmed stores count.`,
        ]);
  const submitLabel =
    prepared && previewIsExpired
      ? L(["重新预览", "Preview again"])
      : prepared
        ? L(["确认保存", "Confirm save"])
        : L(["预览变更", "Preview changes"]);
  const saveDisabled =
    !canEdit ||
    !editor ||
    busy ||
    conflict !== null ||
    receiptBlocks ||
    (prepared !== null && !previewIsExpired && !canConfirmPrepared);
  const receiptNotice =
    receiptCheck && pendingKind !== "confirm" ? (
      <div className={styles.notice} role="alert">
        <div className={styles.noticeBody}>
          <p>
            <strong>
              {L([
                "保存结果未知，请先查询回执。",
                "Save outcome unknown — check the receipt first.",
              ])}
            </strong>
          </p>
          <p className={styles.cellMeta}>
            {L([
              `请求号 ${receiptCheck.requestId}`,
              `Request ID ${receiptCheck.requestId}`,
            ])}
          </p>
          {receiptCheck.status === "loading" && (
            <LoadingStatus>
              {L(["正在查询回执…", "Looking up receipt…"])}
            </LoadingStatus>
          )}
          {receiptCheck.status === "not-found" && (
            <p>
              {L([
                "未找到该请求的回执，可以重新提交。",
                "No receipt was found for this request; you may submit again.",
              ])}
            </p>
          )}
          {receiptCheck.status === "error" && (
            <InlineError error={receiptCheck.error} />
          )}
        </div>
        <ActionButton
          label={L(["查询回执", "Check receipt"])}
          variant="secondary"
          busy={pendingKind === "receipt"}
          disabled={busy}
          onRun={() => void lookupReceipt(receiptCheck.requestId)}
        />
      </div>
    ) : null;
  const successTone: StatusTone =
    successReceipt === null
      ? "neutral"
      : successReceipt.applied > 0 && successReceipt.skipped === 0
        ? "success"
        : successReceipt.applied > 0
          ? "warning"
          : successReceipt.skipped > 0
            ? "info"
            : "neutral";
  const successLabel = !successReceipt
    ? ""
    : successReceipt.applied > 0 && successReceipt.skipped === 0
      ? L(["全部完成", "Completed"])
      : successReceipt.applied > 0
        ? L(["部分完成", "Partially completed"])
        : successReceipt.skipped > 0
          ? L(["全部跳过", "All skipped"])
          : L(["无变更", "No changes"]);
  const activeViewTab = (next: View, label: string) => (
    <button
      type="button"
      key={next}
      className={styles.tab}
      ref={(node) => {
        viewTabRefs.current[next] = node;
      }}
      aria-pressed={view === next}
      onClick={() => selectView(next)}
    >
      {label}
    </button>
  );
  const showingEmptyFilterHint =
    listQuery.isSuccess && rows.length === 0 && hasActiveFilters;
  return (
    <section
      className={styles.attribution}
      aria-label={L(["菜品与出品归属", "Dish and kitchen attribution"])}
    >
      {showReadOnly && (
        <p role="status" className={styles.scopeHint}>
          {L([
            "当前账号没有维护权限，只能查看归属资料。",
            "This account has read-only access to attribution.",
          ])}
        </p>
      )}
      <div
        className={styles.tabs}
        role="group"
        aria-label={L(["归属视图", "Attribution views"])}
      >
        {VIEWS.map((key) => activeViewTab(key, viewLabels[key]))}
      </div>
      <p className={styles.scopeHint}>{viewDescriptions[view]}</p>
      <form
        className={styles.attributionFilters}
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch();
        }}
      >
        <Field label={L(["搜索", "Search"])}>
          <input
            type="search"
            maxLength={255}
            value={searchInput}
            onChange={(event) => {
              const value = event.currentTarget.value;
              setSearchInput(value);
              if (value === "" && search !== "") {
                setSearch("");
                resetPaging();
                clearPageNotice();
              }
            }}
          />
        </Field>
        <Field
          label={L([
            "最低影响金额（绝对值，元）",
            "Minimum absolute amount (CNY)",
          ])}
        >
          <input
            type="text"
            inputMode="decimal"
            maxLength={21}
            pattern="\d{1,18}(?:\.\d{1,2})?"
            value={amountInput}
            title={L([
              "请输入非负金额，最多两位小数",
              "Enter a nonnegative amount with up to two decimal places",
            ])}
            onChange={(event) => {
              const value = event.currentTarget.value;
              setAmountInput(value);
              if (!value) {
                setMinimum("");
                resetPaging();
              }
            }}
          />
        </Field>
        <fieldset className={styles.storeFilter}>
          <legend>{L(["门店", "Stores"])}</legend>
          {directoryQuery.isPending ? (
            <LoadingStatus>
              {L(["正在读取门店…", "Loading stores…"])}
            </LoadingStatus>
          ) : confirmedStores.length === 0 ? (
            <div className={styles.scopeHint}>
              {directoryQuery.isError
                ? L([
                    "无法读取门店与部门目录。",
                    "Unable to load stores and departments.",
                  ])
                : L([
                    "没有可选正式门店。",
                    "No confirmed stores are available.",
                  ])}
              {directoryQuery.isError && (
                <Button
                  variant="secondary"
                  busy={directoryQuery.isFetching}
                  onClick={() => void directoryQuery.refetch()}
                >
                  {L(["重试", "Retry"])}
                </Button>
              )}
            </div>
          ) : (
            <div className={styles.storeChoices}>
              {confirmedStores.map((store) => (
                <label key={store.storeId} className={styles.storeChoice}>
                  <input
                    type="checkbox"
                    checked={activeStoreIds.includes(store.storeId)}
                    onChange={(event) =>
                      toggleStore(store.storeId, event.currentTarget.checked)
                    }
                  />
                  <span>{store.name}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <Field label={L(["开始日期", "Start date"])}>
          <input
            type="date"
            value={fromDate}
            onChange={(event) => changeFromDate(event.currentTarget.value)}
          />
        </Field>
        <Field label={L(["结束日期", "End date"])}>
          <input
            type="date"
            value={toDate}
            onChange={(event) => changeToDate(event.currentTarget.value)}
          />
        </Field>
        <div className={styles.filterActions}>
          <Button type="submit" variant="secondary" busy={listQuery.isFetching}>
            {L(["搜索", "Search"])}
          </Button>
          <Button
            variant="ghost"
            disabled={!hasActiveFilters}
            onClick={clearFilters}
          >
            {L(["清除条件", "Clear filters"])}
          </Button>
        </div>
      </form>
      {directoryQuery.isError && confirmedStores.length > 0 && (
        <div role="alert" className={styles.errorBlock}>
          <InlineError error={directoryQuery.error} />
          <Button
            variant="secondary"
            busy={directoryQuery.isFetching}
            onClick={() => void directoryQuery.refetch()}
          >
            {L(["重新读取门店与部门", "Reload stores and departments"])}
          </Button>
        </div>
      )}
      {scopeError ? (
        <p role="alert" className={styles.error}>
          {scopeError}
        </p>
      ) : (
        <p className={styles.scopeHint} role="status">
          {scopeHint}
        </p>
      )}
      {scopePending && (
        <LoadingStatus>
          {L(["正在读取门店范围…", "Loading store scope…"])}
        </LoadingStatus>
      )}
      {successReceipt && (
        <div className={styles.notice} role="status">
          <div className={styles.noticeBody}>
            <p>
              <strong>{L(["操作已完成", "Operation completed"])}</strong>{" "}
              <StatusBadge tone={successTone}>{successLabel}</StatusBadge>
            </p>
            <p>
              {L([
                `已应用 ${successReceipt.applied} 项，跳过 ${successReceipt.skipped} 项。`,
                `Applied ${successReceipt.applied}, skipped ${successReceipt.skipped}.`,
              ])}
            </p>
            <p className={styles.cellMeta}>
              {L([
                `回执 ${successReceipt.receiptId} · 请求 ${successReceipt.requestId} · 确认时间 ${formatShanghai(successReceipt.confirmedAt, locale)}`,
                `Receipt ${successReceipt.receiptId} · Request ${successReceipt.requestId} · Confirmed ${formatShanghai(successReceipt.confirmedAt, locale)}`,
              ])}
            </p>
          </div>
          <Button variant="ghost" onClick={() => setSuccessReceipt(null)}>
            {L(["关闭", "Dismiss"])}
          </Button>
        </div>
      )}
      {!editor && receiptNotice}
      {!editor && actionError !== null && <InlineError error={actionError} />}
      {!editor && formMessage && (
        <p role="alert" className={styles.error}>
          {formMessage}
        </p>
      )}
      {!scopeBlocked && (
        <>
          {selectionEnabled && selectedRows.length > 0 && (
            <div className={styles.selectionBar} role="status">
              <span>
                {L([
                  `已选 ${selectedRows.length} 项`,
                  `${selectedRows.length} selected`,
                ])}
              </span>
              <div className={styles.selectionActions}>
                <ActionButton
                  label={L(["批量设置部门", "Set department for selected"])}
                  disabled={
                    listQuery.isFetching || busy || selectionHasMissingSubject
                  }
                  {...(selectionHasMissingSubject
                    ? {
                        disabledReason: {
                          zh: "所选内容包含缺少稳定身份的对象。",
                          en: "The selection includes items without a stable identity.",
                        },
                      }
                    : {})}
                  onRun={openBatchEditor}
                />
                <Button
                  variant="ghost"
                  disabled={listQuery.isFetching || busy}
                  onClick={() => setSelectedIds(new Set())}
                >
                  {L(["取消选择", "Clear selection"])}
                </Button>
              </div>
            </div>
          )}
          {selectionHasMissingSubject && (
            <p role="alert" className={styles.error}>
              {L([
                "所选内容包含缺少稳定身份的对象，无法批量处理。",
                "The selection includes items without a stable identity and cannot be updated in bulk.",
              ])}
            </p>
          )}
          {listQuery.isError ? (
            isAccessDenied(listQuery.error) ? (
              <div className={styles.notice} role="alert">
                <div className={styles.noticeBody}>
                  <p>
                    <strong>
                      {L([
                        "当前账号无权查看该企业的菜品与出品归属。",
                        "Your account cannot view dish and kitchen attribution for this enterprise.",
                      ])}
                    </strong>
                  </p>
                  <p className={styles.scopeHint}>
                    {L([
                      "请调整门店范围，或联系管理员。",
                      "Adjust the store selection or contact your administrator.",
                    ])}
                  </p>
                </div>
              </div>
            ) : (
              <div className={styles.errorBlock} role="alert">
                <InlineError error={listQuery.error} />
                <Button
                  variant="secondary"
                  busy={listQuery.isFetching}
                  onClick={() =>
                    cursor ? resetPaging() : void listQuery.refetch()
                  }
                >
                  {L(["重试", "Retry"])}
                </Button>
              </div>
            )
          ) : (
            <>
              {view === "kitchens" && departmentSummaries.length > 0 && (
                <div className={styles.departmentSummary}>
                  <h3>
                    {L([
                      "各档口部门销售占比",
                      "Sales by department within each kitchen",
                    ])}
                  </h3>
                  {departmentSummaries.map((row) => (
                    <div
                      key={rowIdentity(row, view)}
                      className={styles.departmentGroup}
                    >
                      <p className={styles.departmentTitle}>
                        {rowStoreLabel(row)} · {rowChannelLabel(row)} ·{" "}
                        {row.subject?.code}
                      </p>
                      <ul>
                        {(row.departments ?? []).map((department, index) => (
                          <li
                            key={`${department.departmentId ?? "none"}-${index}`}
                          >
                            <span>
                              {department.departmentId
                                ? departmentName(department.departmentId)
                                : L(["未指定部门", "Unassigned"])}
                            </span>
                            <span>
                              {L([
                                `${department.products} 个商品`,
                                `${department.products} items`,
                              ])}
                            </span>
                            <span>{formatAmount(department.amount)}</span>
                            <span>
                              {row.amount !== null && Number(row.amount) > 0
                                ? (
                                    (100 * Number(department.amount)) /
                                    Number(row.amount)
                                  ).toFixed(1) + "%"
                                : "—"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              <DataTable<Row>
                label={viewLabels[view]}
                rows={rows}
                getRowId={(row) => rowIdentity(row, view)}
                columns={columns}
                loading={listQuery.isPending || listQuery.isFetching}
                loadingLabel={L([
                  "正在读取归属资料…",
                  "Loading attribution data…",
                ])}
                emptyLabel={
                  hasActiveFilters
                    ? L([
                        "当前筛选没有结果。",
                        "No results match these filters.",
                      ])
                    : L(["暂无归属记录。", "No attribution records yet."])
                }
                stackWhenNarrow={view === "history" ? "wide" : false}
                {...(selectionEnabled
                  ? {
                      selection: {
                        selectedIds: effectiveSelectedIds,
                        onChange: (next: ReadonlySet<string>) =>
                          setSelectedIds(next),
                        disabled: listQuery.isFetching || busy,
                        rowLabel: (row: Row) =>
                          row.name || rowIdentity(row, view),
                      },
                    }
                  : {})}
                pagination={{
                  nextCursor: listQuery.data?.nextCursor ?? null,
                  previousCursor:
                    cursors.length > 0 ? (cursors.at(-2) ?? "") : null,
                  onNext: (next) => {
                    setCursors((pages) => [...pages, next]);
                    setSelectedIds(new Set());
                    clearPageNotice();
                  },
                  onPrevious: () => {
                    setCursors((pages) => pages.slice(0, -1));
                    setSelectedIds(new Set());
                    clearPageNotice();
                  },
                  summary: L([
                    `第 ${cursors.length + 1} 页`,
                    `Page ${cursors.length + 1}`,
                  ]),
                }}
              />
              {showingEmptyFilterHint && (
                <div className={styles.listFooter}>
                  <Button variant="secondary" onClick={clearFilters}>
                    {L(["清除条件", "Clear filters"])}
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
      <FormDrawer
        open={editor !== null}
        title={
          editor?.title ?? L(["编辑部门归属", "Edit department attribution"])
        }
        returnFocusRef={drawerTrigger}
        onClose={() => exit.requestClose()}
        onSubmit={submitEditor}
        submitting={busy}
        saveDisabled={saveDisabled}
        submitLabel={submitLabel}
      >
        {editor && (
          <>
            <div className={styles.editorSummary}>
              {editorSingle && editorEntry ? (
                <>
                  <p>
                    <strong>
                      {editor.slot === "sku"
                        ? L(["来源商品", "Source item"])
                        : L(["对象", "Item"])}
                    </strong>{" "}
                    {itemLabel(editorEntry.subject, editorEntry.row)}
                    {editor.slot === "sku" && editorEntry.row.unit && (
                      <>
                        {" "}
                        ·{" "}
                        {L([
                          `单位 ${editorEntry.row.unit}`,
                          `Unit ${editorEntry.row.unit}`,
                        ])}
                      </>
                    )}
                  </p>
                  <p>
                    <strong>{L(["当前归属", "Current assignment"])}</strong>{" "}
                    {targetLabel(editorEntry.currentTarget)} ·{" "}
                    {L(["关系头版本", "Head version"])} {editorEntry.version}
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>{L(["已选对象", "Selected items"])}:</strong>{" "}
                    {L([
                      `${editor.entries.length} 项`,
                      `${editor.entries.length} items`,
                    ])}
                  </p>
                  <ul className={styles.batchList}>
                    {editor.entries.map((entry) => (
                      <li key={subjectKey(entry.subject)}>
                        {itemLabel(entry.subject, entry.row)} ·{" "}
                        {targetLabel(entry.currentTarget)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {editorPeriods.length > 0 && (
              <div className={styles.editorSummary}>
                <strong>{L(["已有归属期间", "Assignment periods"])}</strong>
                <ul className={styles.batchList}>
                  {editorPeriods.map((period) => (
                    <li key={period.version}>{periodLabel(period)}</li>
                  ))}
                </ul>
              </div>
            )}
            {editorSingle && hasAssignment && (
              <Field label={L(["操作", "Operation"])}>
                <select
                  value={editor.operation}
                  disabled={fieldsDisabled}
                  onChange={(event) => {
                    const operation = event.currentTarget.value as Operation;
                    const canUndo = selectablePeriods.length > 0;
                    patchEditor({
                      operation,
                      periodMode:
                        operation === "revoke"
                          ? canUndo
                            ? "correct"
                            : ""
                          : "overlay",
                      periodVersion:
                        operation === "revoke" && selectablePeriods.length === 1
                          ? selectablePeriods[0]!.version
                          : null,
                      effectiveFrom: "",
                      effectiveTo: "",
                    });
                  }}
                >
                  <option value="set">{operationLabel("set", L)}</option>
                  <option value="end">{operationLabel("end", L)}</option>
                  <option value="revoke">{operationLabel("revoke", L)}</option>
                </select>
              </Field>
            )}
            {editor.operation === "set" && selectablePeriods.length > 0 && (
              <Field label={L(["变更范围", "Change scope"])}>
                <select
                  disabled={fieldsDisabled}
                  value={editor.periodMode}
                  onChange={(event) => {
                    const correct = event.currentTarget.value === "correct";
                    const period =
                      correct && selectablePeriods.length === 1
                        ? selectablePeriods[0]
                        : undefined;
                    patchEditor({
                      periodMode: correct ? "correct" : "overlay",
                      periodVersion: period?.version ?? null,
                      ...(period
                        ? {
                            effectiveFrom: period.effectiveFrom ?? "",
                            effectiveTo: period.effectiveTo ?? "",
                            ...periodTargetFields(period),
                          }
                        : {}),
                    });
                  }}
                >
                  <option value="overlay">
                    {L(["仅设置所填日期", "Set only the entered dates"])}
                  </option>
                  <option value="correct">
                    {L([
                      "纠正一项修订，移出的日期按原排期回退",
                      "Correct a revision and restore prior assignments outside it",
                    ])}
                  </option>
                </select>
              </Field>
            )}
            {editor.operation === "revoke" && (
              <Field
                label={L(["撤销范围", "Revocation scope"])}
                {...(editor.periodMode === "" ? issueError("period") : {})}
              >
                <select
                  disabled={fieldsDisabled}
                  value={editor.periodMode}
                  onChange={(event) => {
                    const correct = event.currentTarget.value === "correct";
                    patchEditor({
                      periodMode: correct ? "correct" : "clearAll",
                      periodVersion:
                        correct && selectablePeriods.length === 1
                          ? selectablePeriods[0]!.version
                          : null,
                    });
                  }}
                >
                  <option value="" disabled>
                    {L(["请选择撤销范围", "Choose a revocation scope"])}
                  </option>
                  {selectablePeriods.length > 0 && (
                    <option value="correct">
                      {L([
                        "仅撤销所选修订，按原排期回退",
                        "Undo the selected revision and restore prior assignments",
                      ])}
                    </option>
                  )}
                  <option value="clearAll">
                    {L([
                      "清除全期归属，含历史和未来排期",
                      "Clear all dates including past and future assignments",
                    ])}
                  </option>
                </select>
              </Field>
            )}
            {editor.periodMode === "correct" && editor.operation !== "end" && (
              <Field
                label={L(["修订版本", "Revision"])}
                {...issueError("period")}
              >
                <select
                  aria-required="true"
                  disabled={fieldsDisabled}
                  value={editor.periodVersion ?? ""}
                  onChange={(event) => {
                    const period = selectedPeriod(
                      editorEntry,
                      Number(event.currentTarget.value),
                    );
                    if (!period) return;
                    patchEditor({
                      periodVersion: period.version,
                      ...(editor.operation === "set"
                        ? {
                            effectiveFrom: period.effectiveFrom ?? "",
                            effectiveTo: period.effectiveTo ?? "",
                            ...periodTargetFields(period),
                          }
                        : {}),
                    });
                  }}
                >
                  <option value="" disabled>
                    {L(["请选择修订版本", "Choose a revision"])}
                  </option>
                  {selectablePeriods.map((period) => (
                    <option key={period.version} value={period.version}>
                      {periodLabel(period)}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {editor.operation === "revoke" && editorPeriod && (
              <p className={styles.scopeHint}>
                {L(["撤销涉及", "Revocation affects"])}{" "}
                {editorPeriod.segments.map(formatCoverage).join(" / ")}
              </p>
            )}
            {editor.operation === "revoke" &&
              editor.periodMode === "clearAll" && (
                <p className={styles.scopeHint}>
                  {L([
                    "将清除该对象在此归属类型下的历史与未来期间，请核对预览。",
                    "Review the preview before clearing past and future dates for this assignment.",
                  ])}
                </p>
              )}
            {editor.operation === "end" && (
              <p className={styles.scopeHint}>
                {L([
                  "从所填日期起终止，含后续排期。",
                  "End on the entered date, including later assignments.",
                ])}
              </p>
            )}
            {editor.operation === "set" && editor.slot === "department" && (
              <Field
                label={L(["目标部门", "Department"])}
                hint={L(["必填。", "Required."])}
                {...issueError("target")}
              >
                <select
                  aria-required="true"
                  value={editor.targetChoice}
                  disabled={fieldsDisabled}
                  onChange={(event) =>
                    patchEditor({ targetChoice: event.currentTarget.value })
                  }
                >
                  <option value="">
                    {L(["请选择部门", "Choose a department"])}
                  </option>
                  {activeDepartments.map((department) => (
                    <option
                      key={department.departmentId}
                      value={department.departmentId}
                    >
                      {department.name}
                    </option>
                  ))}
                  <option value={EXCLUDED_CHOICE}>
                    {targetLabel({ kind: "excluded" })}
                  </option>
                </select>
              </Field>
            )}
            {editor.operation === "set" && editor.slot === "sku" && (
              <div className={styles.skuPicker}>
                {editor.selectedSku && (
                  <p>
                    <strong>
                      {L(["已选目标 SKU", "Selected target SKU"])}
                    </strong>{" "}
                    {skuChoiceLabel(editor.selectedSku)}
                  </p>
                )}
                <div className={styles.inlineSearch}>
                  <Field label={L(["搜索 SKU", "Search SKU"])}>
                    <input
                      type="search"
                      value={editor.skuSearchInput}
                      disabled={fieldsDisabled}
                      onChange={(event) => {
                        const value = event.currentTarget.value;
                        setEditor((current) =>
                          current
                            ? { ...current, skuSearchInput: value }
                            : current,
                        );
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          patchSkuSearch({
                            skuCursors: [],
                            skuSearch: editor.skuSearchInput.trim(),
                          });
                        }
                      }}
                    />
                  </Field>
                  <Button
                    variant="secondary"
                    disabled={fieldsDisabled || skuQuery.isFetching}
                    onClick={() =>
                      patchSkuSearch({
                        skuCursors: [],
                        skuSearch: editor.skuSearchInput.trim(),
                      })
                    }
                  >
                    {L(["查询 SKU", "Search SKUs"])}
                  </Button>
                </div>
                {showIssue("sku") && (
                  <p role="alert" className={styles.error}>
                    {showIssue("sku")}
                  </p>
                )}
                <div className={styles.skuResults}>
                  {skuQuery.isPending || skuQuery.isFetching ? (
                    <LoadingStatus>
                      {L(["正在搜索 SKU…", "Searching SKUs…"])}
                    </LoadingStatus>
                  ) : skuQuery.isError ? (
                    <div className={styles.errorBlock} role="alert">
                      <InlineError error={skuQuery.error} />
                      <Button
                        variant="secondary"
                        onClick={() =>
                          skuCursor
                            ? patchSkuSearch({ skuCursors: [] })
                            : void skuQuery.refetch()
                        }
                      >
                        {L(["重试", "Retry"])}
                      </Button>
                    </div>
                  ) : skuCandidates.length === 0 ? (
                    <p className={styles.scopeHint}>
                      {L(["没有匹配的 SKU。", "No matching SKUs."])}
                    </p>
                  ) : (
                    <fieldset className={styles.skuOptions}>
                      <legend>{L(["选择 SKU", "Choose SKU"])}</legend>
                      {skuCandidates.map(({ row, target }) => {
                        const {
                          targetVersion,
                          name,
                          unit = null,
                          spec = null,
                        } = row;
                        const key = targetVersion ?? JSON.stringify(target);
                        return (
                          <label key={key} className={styles.choiceRow}>
                            <input
                              type="radio"
                              name="sales-attribution-sku"
                              value={key}
                              checked={
                                editor.selectedSku?.targetVersion === key
                              }
                              disabled={fieldsDisabled || !targetVersion}
                              onChange={() => {
                                if (!targetVersion) return;
                                patchEditor({
                                  selectedSku: {
                                    target,
                                    targetVersion,
                                    name,
                                    unit,
                                    spec,
                                  },
                                  conversionNumerator: "",
                                  conversionDenominator: "",
                                });
                              }}
                            />
                            <span>
                              <strong>{row.name || "—"}</strong>
                              <span className={styles.cellMeta}>
                                {skuDetails({ target, unit, spec })} ·{" "}
                                {rowStoreLabel(row)}
                                {!targetVersion && (
                                  <>
                                    {" "}
                                    ·{" "}
                                    {L([
                                      "无法核验身份",
                                      "Identity unavailable",
                                    ])}
                                  </>
                                )}
                              </span>
                              {row.subject && (
                                <span className={styles.cellMeta}>
                                  {subjectCodeLabel(row.subject)}
                                </span>
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </fieldset>
                  )}
                  {(skuCursor || skuQuery.data?.nextCursor) && (
                    <div className={styles.filterActions}>
                      <Button
                        variant="secondary"
                        disabled={
                          fieldsDisabled || !skuCursor || skuQuery.isFetching
                        }
                        onClick={() =>
                          patchSkuSearch({
                            skuCursors: editor.skuCursors.slice(0, -1),
                          })
                        }
                      >
                        {L(["上一页", "Previous page"])}
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={
                          fieldsDisabled ||
                          !skuQuery.data?.nextCursor ||
                          skuQuery.isFetching ||
                          skuQuery.isError
                        }
                        onClick={() =>
                          patchSkuSearch({
                            skuCursors: [
                              ...editor.skuCursors,
                              skuQuery.data!.nextCursor!,
                            ],
                          })
                        }
                      >
                        {L(["下一页", "Next page"])}
                      </Button>
                    </div>
                  )}
                </div>
                <div className={styles.conversionFields}>
                  <Field
                    label={L(["换算分子", "Conversion numerator"])}
                    hint={L([
                      "如每份外卖商品对应 10 个 SKU 单位，填 10/1。",
                      "For example, enter 10/1 when one takeaway item equals 10 SKU units.",
                    ])}
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      value={editor.conversionNumerator}
                      disabled={fieldsDisabled}
                      onChange={(event) =>
                        patchEditor({
                          conversionNumerator: event.currentTarget.value,
                        })
                      }
                    />
                  </Field>
                  <Field
                    label={L(["换算分母", "Conversion denominator"])}
                    {...issueError("conversion")}
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      value={editor.conversionDenominator}
                      disabled={fieldsDisabled}
                      onChange={(event) =>
                        patchEditor({
                          conversionDenominator: event.currentTarget.value,
                        })
                      }
                    />
                  </Field>
                </div>
              </div>
            )}
            {editor.operation === "set" && (
              <p className={styles.scopeHint}>
                {L([
                  "日期均留空时对全期生效。",
                  "Leaving both dates blank applies the change to all dates.",
                ])}
              </p>
            )}
            {editor.operation !== "revoke" && (
              <div className={styles.dateFields}>
                <Field
                  {...(editor.operation === "end"
                    ? { hint: L(["必填。", "Required."]) }
                    : { optionalLabel: L(["选填", "Optional"]) })}
                  label={L(["生效开始日期", "Effective from"])}
                  {...issueError("effectiveFrom")}
                >
                  <input
                    type="date"
                    {...(editor.operation === "end"
                      ? { "aria-required": "true" as const }
                      : {})}
                    value={editor.effectiveFrom}
                    disabled={fieldsDisabled}
                    onChange={(event) =>
                      patchEditor({
                        effectiveFrom: event.currentTarget.value,
                      })
                    }
                  />
                </Field>
                {editor.operation === "set" && (
                  <Field
                    optionalLabel={L(["选填", "Optional"])}
                    label={L(["生效结束日期", "Effective to"])}
                    {...issueError("effectiveTo")}
                  >
                    <input
                      type="date"
                      value={editor.effectiveTo}
                      disabled={fieldsDisabled}
                      onChange={(event) =>
                        patchEditor({
                          effectiveTo: event.currentTarget.value,
                        })
                      }
                    />
                  </Field>
                )}
              </div>
            )}
            <Field
              label={L(["变更原因", "Reason"])}
              {...issueError("reason")}
              hint={L([
                "必填。用于审计与变更记录，请说明本次确认、终止或撤销的依据。",
                "Required. Saved in the change history; explain the basis for this confirmation, end or revocation.",
              ])}
            >
              <textarea
                aria-required="true"
                rows={2}
                maxLength={512}
                value={editor.reason}
                disabled={fieldsDisabled}
                onChange={(event) =>
                  patchEditor({ reason: event.currentTarget.value })
                }
              />
            </Field>
            {formMessage && (
              <p role="alert" className={styles.error}>
                {formMessage}
              </p>
            )}
            {actionError !== null && <InlineError error={actionError} />}
            {receiptNotice}
            {conflict && (
              <ConflictPanel
                title={L([
                  "版本冲突，草稿已保留",
                  "Version conflict — draft kept",
                ])}
                description={L([
                  "服务器上的归属记录已更新。请比较最新值与草稿，再选择重新加载或用草稿重新预览。",
                  "The attribution record changed on the server. Compare the latest values with your draft, then reload or preview your draft again.",
                ])}
                fields={conflict.fields}
                onReload={reloadFromConflict}
                onResubmit={reapplyFromConflict}
                disabled={busy}
                resubmitting={pendingKind === "preview"}
              />
            )}
            {preview && (
              <section
                className={styles.previewSection}
                aria-label={L(["变更预览", "Change preview"])}
              >
                <h3>{L(["变更预览", "Change preview"])}</h3>
                <p role="status">
                  {L([
                    `新增 ${preview.added} · 替换 ${preview.replaced} · 跳过 ${preview.skipped} · 冲突 ${preview.conflicts}`,
                    `Added ${preview.added} · Replaced ${preview.replaced} · Skipped ${preview.skipped} · Conflicts ${preview.conflicts}`,
                  ])}
                </p>
                <p className={styles.scopeHint}>
                  {L([
                    `预览有效至 ${formatShanghai(preview.expiresAt, locale)}`,
                    `Preview valid until ${formatShanghai(preview.expiresAt, locale)}`,
                  ])}
                </p>
                {preview.rows.length > 0 && (
                  <div className={styles.previewTableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>{L(["结果", "Result"])}</th>
                          <th>{L(["对象", "Item"])}</th>
                          <th>{L(["字段", "Slot"])}</th>
                          <th>{L(["变更", "Change"])}</th>
                          <th>{L(["品项金额估计", "Item estimate"])}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.rows.map((previewRow, index) => (
                          <tr
                            key={`${subjectKey(previewRow.subject)}|${previewRow.slot}|${previewRow.status}|${index}`}
                          >
                            <td>
                              <StatusBadge
                                tone={previewRowTone(previewRow.status)}
                              >
                                {previewRow.status === "added"
                                  ? L(["新增", "Added"])
                                  : previewRow.status === "replaced"
                                    ? L(["替换", "Replaced"])
                                    : previewRow.status === "skipped"
                                      ? L(["跳过", "Skipped"])
                                      : L(["冲突", "Conflict"])}
                              </StatusBadge>
                            </td>
                            <td>
                              {subjectDisplayName(
                                previewRow.subject,
                                previewRow.name,
                              )}
                              {previewRow.unit && " · " + previewRow.unit}
                              {previewRow.spec && " · " + previewRow.spec}
                              {previewRow.sourceVersion &&
                                previewRow.sourceVersion !==
                                  prepared?.changes[index]?.sourceVersion && (
                                  <p>
                                    {L([
                                      "商品来源已变化，请重载列表后核对。",
                                      "Item data changed. Reload the list and review it.",
                                    ])}
                                  </p>
                                )}
                            </td>
                            <td>{slotLabel(previewRow.slot, L)}</td>
                            <td>
                              {previewRow.currentTarget !== undefined ? (
                                <>
                                  {editor.selectedSku && (
                                    <p>
                                      {L(["原选目标", "Original target"])} ·{" "}
                                      {skuChoiceLabel(editor.selectedSku)}
                                    </p>
                                  )}
                                  <p>
                                    {L(["当前候选", "Current candidate"])} ·{" "}
                                    {previewRow.currentTarget
                                      ? skuChoiceLabel(previewRow.currentTarget)
                                      : L(["当前不可选", "Unavailable"])}
                                  </p>
                                </>
                              ) : previewRow.segments?.length ? (
                                previewRow.segments.map((s, i) => (
                                  <p key={i}>
                                    {formatCoverage(s)} ·{" "}
                                    {targetLabel(s.before)} →{" "}
                                    {targetLabel(s.after)}
                                  </p>
                                ))
                              ) : (
                                <>
                                  {targetLabel(previewRow.before)} →{" "}
                                  {targetLabel(previewRow.after)}
                                </>
                              )}
                            </td>
                            <td className={styles.alignEnd}>
                              {formatAmount(previewRow.amount)}
                              {previewRow.directAmount != null && (
                                <p>
                                  {L(["直接", "Direct"])}{" "}
                                  {formatAmount(previewRow.directAmount)} ·{" "}
                                  {L(["继承", "Inherited"])}{" "}
                                  {formatAmount(previewRow.inheritedAmount)}
                                </p>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className={styles.scopeHint}>
                  {L([
                    "仅估算所选范围内变更的品项金额，按销售行去重，未核对订单。",
                    "Estimated item sales in the selected range. Each changed line is counted once, without order reconciliation.",
                  ])}
                </p>
                {hasTargetConflict && (
                  <p role="alert" className={styles.error}>
                    {L([
                      "目标 SKU 已变化，请重新选择目标后预览。",
                      "The target SKU changed. Choose the target again and preview.",
                    ])}
                  </p>
                )}
                {preview.conflicts > 0 && !hasTargetConflict && (
                  <div className={styles.notice} role="alert">
                    <div className={styles.noticeBody}>
                      <p>
                        {L([
                          "请跳过冲突项后重新预览，或取消并调整选择。",
                          "Skip conflicts and preview again, or cancel to change the selection.",
                        ])}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      disabled={busy}
                      onClick={skipPreviewConflicts}
                    >
                      {L([
                        "跳过冲突项并重新预览",
                        "Skip conflicts and preview again",
                      ])}
                    </Button>
                  </div>
                )}
                {previewIsExpired && (
                  <p role="alert" className={styles.error}>
                    {L([
                      "预览已过期，请重新预览后再确认。",
                      "The preview has expired. Preview again before confirming.",
                    ])}
                  </p>
                )}
                {!previewIsExpired &&
                  preview.conflicts === 0 &&
                  preview.added + preview.replaced === 0 && (
                    <p role="status">
                      {L([
                        "预览没有可保存的变更。",
                        "The preview has no changes to save.",
                      ])}
                    </p>
                  )}
              </section>
            )}
          </>
        )}
      </FormDrawer>
      {exit.confirmation}
    </section>
  );
}
