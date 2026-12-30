import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isUnconfirmedWrite, WebApiError } from "@/api/client";
import { useSession } from "@/api/session";
import type {
  DirectoryListDirectoryResponse,
  SalesAttributionsConfirmBody,
  SalesAttributionsConfirmResponse,
  SalesAttributionsPreviewBody,
  SalesAttributionsPreviewResponse,
  SalesAttributionsQueryBody,
  SalesAttributionsQueryResponse,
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

type Row = SalesAttributionsQueryResponse["rows"][number];
type Subject = NonNullable<Row["subject"]>;
type Target = NonNullable<Row["target"]>;
type Receipt = SalesAttributionsConfirmResponse;
type View = "pending" | "products" | "kitchens" | "takeaway" | "history";
type Slot = "department" | "sku";
type Operation = "set" | "end" | "revoke";
type AttributionChange = SalesAttributionsPreviewBody["changes"][number];
type DirectoryStore = DirectoryListDirectoryResponse["stores"][number];
type Scope = {
  readonly storeIds?: string[];
  readonly from?: string;
  readonly to?: string;
};
type Translator = (pair: readonly [string, string]) => string;

const VIEWS: readonly View[] = [
  "pending",
  "products",
  "kitchens",
  "takeaway",
  "history",
];
const PAGE_SIZE = 20;
const MAX_STORE_DAYS = 31;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EXCLUDED_CHOICE = "__excluded__";

function subjectKey(subject: Subject): string {
  const scope =
    subject.kind === "standard"
      ? [subject.sku, subject.entryId]
      : [
          subject.storeId,
          subject.channel,
          subject.kind === "kitchen" ? null : (subject.spec ?? null),
          subject.kind === "takeaway" ? (subject.shopId ?? null) : null,
          subject.kind === "takeaway" ? (subject.variantId ?? null) : null,
        ];
  return JSON.stringify([subject.source, subject.kind, subject.code, ...scope]);
}

function targetKey(target: Target): string {
  if (target.kind === "department")
    return JSON.stringify(["department", target.departmentId]);
  if (target.kind === "excluded") return JSON.stringify(["excluded"]);
  return JSON.stringify([
    "sku",
    target.scope,
    target.sku,
    target.spu,
    target.spec ?? null,
    target.entryId ?? null,
  ]);
}

function fallbackRowKey(row: Row): string {
  return JSON.stringify([
    row.name,
    row.storeName,
    row.departmentId,
    row.basis,
    row.source,
    row.kitchen,
    row.version,
    row.skuVersion,
  ]);
}

function rowIdentity(row: Row, view: View): string {
  const base = row.subject ? subjectKey(row.subject) : fallbackRowKey(row);
  if (view !== "history") return base;
  return JSON.stringify([
    base,
    row.slot ?? null,
    row.operation ?? null,
    row.confirmedAt,
    row.actorId,
    row.version,
    row.skuVersion,
    row.reason,
  ]);
}

function inclusiveDays(from: string, to: string): number | null {
  if (!DATE_PATTERN.test(from) || !DATE_PATTERN.test(to)) return null;
  const fromMs = Date.UTC(
    Number(from.slice(0, 4)),
    Number(from.slice(5, 7)) - 1,
    Number(from.slice(8, 10)),
  );
  const toMs = Date.UTC(
    Number(to.slice(0, 4)),
    Number(to.slice(5, 7)) - 1,
    Number(to.slice(8, 10)),
  );
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) return null;
  return Math.round((toMs - fromMs) / 86_400_000) + 1;
}

function isIsoDate(value: string): boolean {
  return DATE_PATTERN.test(value) && inclusiveDays(value, value) === 1;
}

function parsePositiveInteger(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > 1_000_000) return null;
  return parsed;
}

function makeRequestId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function")
    return cryptoApi.randomUUID();
  const bytes = new Uint8Array(16);
  if (cryptoApi && typeof cryptoApi.getRandomValues === "function")
    cryptoApi.getRandomValues(bytes);
  else {
    for (let index = 0; index < bytes.length; index += 1)
      bytes[index] = Math.floor(Math.random() * 256);
  }
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function operationLabel(operation: Operation, L: Translator): string {
  if (operation === "end") return L(["终止生效", "End attribution"]);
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

interface EditorEntry {
  readonly row: Row;
  readonly subject: Subject;
  readonly name: string;
  readonly version: number;
  readonly currentTarget: Target | null;
}

interface EditorState {
  readonly mode: "single" | "batch";
  readonly slot: Slot;
  readonly title: string;
  readonly entries: EditorEntry[];
  readonly operation: Operation;
  readonly targetChoice: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly reason: string;
  readonly selectedSku: Target | null;
  readonly selectedSkuKey: string;
  readonly conversionNumerator: string;
  readonly conversionDenominator: string;
  readonly skuSearchInput: string;
  readonly skuSearch: string;
  readonly attempted: boolean;
  readonly baseline: string;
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
  readonly error?: unknown;
}

interface ReceiptCheck {
  readonly requestId: string;
  readonly status: "idle" | "loading" | "not-found" | "error";
  readonly error?: unknown;
}

type PendingKind = "preview" | "confirm" | "receipt" | null;

function fieldSnapshot(editor: EditorState): string {
  return JSON.stringify({
    operation: editor.operation,
    targetChoice: editor.targetChoice,
    effectiveFrom: editor.effectiveFrom,
    effectiveTo: editor.effectiveTo,
    reason: editor.reason,
    selectedSku: editor.selectedSku,
    conversionNumerator: editor.conversionNumerator,
    conversionDenominator: editor.conversionDenominator,
  });
}

function previewRowTone(
  status: "added" | "replaced" | "skipped" | "conflict",
): StatusTone {
  if (status === "added") return "success";
  if (status === "replaced") return "info";
  if (status === "skipped") return "neutral";
  return "danger";
}

export function SalesAttribution({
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
  const [receiptCheck, setReceiptCheck] = useState<ReceiptCheck | null>(null);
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
  const previousEnterprise = useRef(enterpriseKey);
  const latestOnChanged = useRef(onChanged);

  useEffect(() => {
    latestOnChanged.current = onChanged;
  }, [onChanged]);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (previousEnterprise.current === enterpriseKey) return;
    previousEnterprise.current = enterpriseKey;
    operationSeq.current += 1;
    busyRef.current = false;
    setView("pending");
    setSearchInput("");
    setSearch("");
    setStoreIds([]);
    setFromDate("");
    setToDate("");
    setCursors([]);
    setSelectedIds(new Set());
    setEditor(null);
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    setReceiptCheck(null);
    setPendingKind(null);
    setActionError(null);
    setFormMessage(null);
    setSuccessReceipt(null);
  }, [enterpriseKey]);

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
  if (hasFrom !== hasTo) {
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
    ...scope,
    ...(search !== "" ? { search } : {}),
    limit: PAGE_SIZE,
    ...(cursor ? { cursor } : {}),
  };
  const listQuery = useQuery({
    queryKey: [
      ...salesAttributionQueryKey(orgId, enterpriseKey),
      view,
      search,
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
  const canEdit = canManage && serverCanManage;
  const showReadOnly = !canManage || (listQuery.isSuccess && !serverCanManage);
  const busy = pendingKind !== null;
  const fieldsDisabled =
    busy ||
    conflict !== null ||
    (receiptCheck !== null && receiptCheck.status !== "not-found");
  const selectedRows =
    view === "history"
      ? []
      : rows.filter((row) => selectedIds.has(rowIdentity(row, view)));
  const effectiveSelectedIds = new Set(
    selectedRows.map((row) => rowIdentity(row, view)),
  );
  const selectionEnabled =
    canEdit && view !== "history" && listQuery.isSuccess && !listQuery.isError;
  const selectionHasMissingSubject = selectedRows.some((row) => !row.subject);
  const previewIsExpired = prepared !== null && previewExpired;
  const receiptBlocks =
    receiptCheck !== null && receiptCheck.status !== "not-found";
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
  const skuQuery = useQuery({
    queryKey: [
      ...salesAttributionQueryKey(orgId, enterpriseKey),
      "skus",
      skuStoreId,
      skuEditor?.skuSearch ?? "",
    ],
    queryFn: ({ signal }) =>
      directoryApi.salesAttributionQuery(
        client,
        {
          enterpriseKey,
          view: "skus",
          storeIds: [skuStoreId],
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
    if (row.source) return row.source;
    return row.subject ? subjectChannelLabel(row.subject) : "—";
  }
  function formatAmount(amount: string | null | undefined): string {
    if (amount === null || amount === undefined) return "—";
    return L([`${amount} 元`, `CNY ${amount}`]);
  }
  function formatEffective(row: Row): string {
    if (!row.effectiveFrom && !row.effectiveTo) return "—";
    return `${row.effectiveFrom ?? "—"} – ${row.effectiveTo ?? "—"}`;
  }
  function fieldIssues(ed: EditorState): {
    target?: string;
    effectiveFrom?: string;
    effectiveTo?: string;
    reason?: string;
    sku?: string;
    conversion?: string;
  } {
    const issues: {
      target?: string;
      effectiveFrom?: string;
      effectiveTo?: string;
      reason?: string;
      sku?: string;
      conversion?: string;
    } = {};
    if (ed.operation === "set") {
      if (ed.slot === "department") {
        if (!ed.targetChoice) {
          issues.target = L(["请选择部门", "Choose a department"]);
        } else if (ed.targetChoice !== EXCLUDED_CHOICE) {
          const current = ed.entries[0]?.currentTarget;
          const keepsCurrent =
            current?.kind === "department" &&
            current.departmentId === ed.targetChoice;
          if (
            !keepsCurrent &&
            !activeDepartments.some(
              (department) => department.departmentId === ed.targetChoice,
            )
          )
            issues.target = L([
              "请选择有效部门",
              "Choose an active department",
            ]);
        }
      } else {
        if (!ed.selectedSku || ed.selectedSku.kind !== "sku")
          issues.sku = L(["请选择 SKU", "Choose a SKU"]);
        const numerator = ed.conversionNumerator.trim();
        const denominator = ed.conversionDenominator.trim();
        if (numerator === "" && denominator === "") {
          // No conversion means the server default applies.
        } else if (numerator === "" || denominator === "") {
          issues.conversion = L([
            "请同时填写换算分子和换算分母",
            "Enter both conversion numerator and denominator",
          ]);
        } else if (
          parsePositiveInteger(numerator) === null ||
          parsePositiveInteger(denominator) === null
        ) {
          issues.conversion = L([
            "换算分子和换算分母必须是 1 到 1000000 的正整数",
            "Conversion numerator and denominator must be positive integers up to 1000000",
          ]);
        }
      }
    }
    if (ed.operation !== "revoke") {
      if (ed.effectiveFrom && !isIsoDate(ed.effectiveFrom))
        issues.effectiveFrom = L(["日期格式无效", "Enter a valid date"]);
      if (ed.operation === "end" && !ed.effectiveFrom)
        issues.effectiveFrom = L([
          "请填写生效开始日期",
          "Enter the effective start date",
        ]);
      if (
        ed.operation === "set" &&
        ed.effectiveTo &&
        !isIsoDate(ed.effectiveTo)
      )
        issues.effectiveTo = L(["日期格式无效", "Enter a valid date"]);
      if (
        ed.operation === "set" &&
        ed.effectiveFrom &&
        ed.effectiveTo &&
        ed.effectiveFrom > ed.effectiveTo
      )
        issues.effectiveTo = L([
          "结束日期不能早于开始日期",
          "The end date cannot be earlier than the start date",
        ]);
    }
    if (!ed.reason.trim())
      issues.reason = L(["请填写变更原因", "Enter a reason for the change"]);
    return issues;
  }
  function buildChanges(ed: EditorState): AttributionChange[] | null {
    if (Object.keys(fieldIssues(ed)).length > 0) return null;
    const reason = ed.reason.trim();
    const conversionNumerator = parsePositiveInteger(
      ed.conversionNumerator.trim(),
    );
    const conversionDenominator = parsePositiveInteger(
      ed.conversionDenominator.trim(),
    );
    const changes: AttributionChange[] = [];
    for (const entry of ed.entries) {
      const change = {
        subject: entry.subject,
        operation: ed.operation,
        slot: ed.slot,
        reason,
        expectedVersion: entry.version,
      } as AttributionChange;
      if (ed.operation === "set") {
        if (ed.slot === "department") {
          change.target =
            ed.targetChoice === EXCLUDED_CHOICE
              ? { kind: "excluded" }
              : { kind: "department", departmentId: ed.targetChoice };
        } else if (ed.selectedSku && ed.selectedSku.kind === "sku") {
          const selected = ed.selectedSku;
          change.target = {
            kind: "sku",
            scope: selected.scope,
            sku: selected.sku,
            spu: selected.spu,
            ...(selected.spec !== undefined ? { spec: selected.spec } : {}),
            ...(selected.entryId !== undefined
              ? { entryId: selected.entryId }
              : {}),
            ...(conversionNumerator !== null && conversionDenominator !== null
              ? {
                  conversion: {
                    numerator: conversionNumerator,
                    denominator: conversionDenominator,
                  },
                }
              : {}),
          };
        }
        if (ed.effectiveFrom) change.effectiveFrom = ed.effectiveFrom;
        if (ed.effectiveTo) change.effectiveTo = ed.effectiveTo;
      } else if (ed.operation === "end") {
        change.effectiveFrom = ed.effectiveFrom;
      }
      changes.push(change);
    }
    return changes;
  }
  function subjectDisplayName(subject: Subject): string {
    const entry = editor?.entries.find(
      (item) => subjectKey(item.subject) === subjectKey(subject),
    );
    if (entry) return entry.name;
    const listed = rows.find(
      (row) => row.subject && subjectKey(row.subject) === subjectKey(subject),
    );
    if (listed) return listed.name;
    return subjectCodeLabel(subject);
  }
  function draftTargetOf(ed: EditorState): Target | null {
    if (ed.operation !== "set") return null;
    if (ed.slot === "department") {
      if (ed.targetChoice === EXCLUDED_CHOICE) return { kind: "excluded" };
      if (ed.targetChoice)
        return { kind: "department", departmentId: ed.targetChoice };
      return null;
    }
    return ed.selectedSku && ed.selectedSku.kind === "sku"
      ? ed.selectedSku
      : null;
  }
  function conflictFieldsFor(
    ed: EditorState,
    latestRows: Row[],
  ): ConflictField[] {
    const latestFor = (entry: EditorEntry) =>
      latestRows.find(
        (row) =>
          row.subject && subjectKey(row.subject) === subjectKey(entry.subject),
      );
    if (ed.entries.length > 1) {
      const fields: ConflictField[] = ed.entries.map((entry, index) => {
        const latest = latestFor(entry);
        const target = latest
          ? ed.slot === "sku"
            ? latest.skuTarget
            : latest.target
          : null;
        const version = latest
          ? ed.slot === "sku"
            ? latest.skuVersion
            : latest.version
          : null;
        return {
          key: `entry-${index}`,
          label: `${entry.name} · ${rowStoreLabel(entry.row)}`,
          serverValue: latest
            ? `${targetLabel(target)} · ${L(["版本", "Version"])} ${version ?? "—"}`
            : L(["不在当前列表", "Not in the current list"]),
          draftValue: `${operationLabel(ed.operation, L)} · ${targetLabel(draftTargetOf(ed))} · ${L(["草稿", "Draft"])}`,
        };
      });
      fields.push({
        key: "reason",
        label: L(["变更原因", "Reason"]),
        serverValue: latestFor(ed.entries[0]!)?.reason ?? "—",
        draftValue: ed.reason || "—",
      });
      return fields;
    }
    const entry = ed.entries[0]!;
    const latest = latestFor(entry);
    const latestTarget = latest
      ? ed.slot === "sku"
        ? latest.skuTarget
        : latest.target
      : null;
    const latestVersion = latest
      ? ed.slot === "sku"
        ? latest.skuVersion
        : latest.version
      : null;
    return [
      {
        key: "operation",
        label: L(["操作", "Operation"]),
        serverValue: latest
          ? L(["当前关系", "Current relation"])
          : L(["不在当前列表", "Not in the current list"]),
        draftValue: operationLabel(ed.operation, L),
      },
      {
        key: "target",
        label:
          ed.slot === "sku"
            ? L(["SKU 关联", "SKU link"])
            : L(["部门归属", "Department"]),
        serverValue: targetLabel(latestTarget),
        draftValue:
          ed.operation === "set"
            ? targetLabel(draftTargetOf(ed))
            : L(["无目标", "No target"]),
      },
      {
        key: "effectiveFrom",
        label: L(["生效开始日期", "Effective from"]),
        serverValue: latest?.effectiveFrom ?? "—",
        draftValue: ed.effectiveFrom || "—",
      },
      {
        key: "effectiveTo",
        label: L(["生效结束日期", "Effective to"]),
        serverValue: latest?.effectiveTo ?? "—",
        draftValue: ed.effectiveTo || "—",
      },
      {
        key: "version",
        label: L(["版本", "Version"]),
        serverValue: latestVersion === null ? "—" : String(latestVersion),
        draftValue: String(entry.version),
      },
      {
        key: "reason",
        label: L(["变更原因", "Reason"]),
        serverValue: latest?.reason ?? "—",
        draftValue: ed.reason || "—",
      },
    ];
  }
  const currentScope = (): Scope => ({
    ...(activeStoreIds.length > 0 ? { storeIds: [...activeStoreIds] } : {}),
    ...(hasFrom && hasTo && !scopeBlocked
      ? { from: fromDate, to: toDate }
      : {}),
  });
  async function runPreview(ed: EditorState, changes: AttributionChange[]) {
    if (busyRef.current) return;
    if (scopeError !== null) {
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
        ...currentScope(),
        changes,
      };
      const preview = await directoryApi.salesAttributionPreview(client, body);
      if (!activeRef.current || seq !== operationSeq.current) return;
      setPrepared({
        preview,
        changes,
        scope: currentScope(),
        requestId: makeRequestId(),
      });
      setPreviewExpired(false);
      setReceiptCheck((current) =>
        current && current.status === "not-found" ? null : current,
      );
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      setActionError(error);
      if (isAccessDenied(error)) void listQuery.refetch();
    } finally {
      if (seq === operationSeq.current) {
        busyRef.current = false;
        if (activeRef.current) setPendingKind(null);
      }
    }
  }
  function handleReceipt(receipt: Receipt) {
    setSuccessReceipt(receipt);
    setEditor(null);
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    setReceiptCheck(null);
    setActionError(null);
    setFormMessage(null);
    setSelectedIds(new Set());
    drawerTrigger.current = viewTabRefs.current[view] ?? null;
    void queryClient.invalidateQueries({
      queryKey: salesAttributionQueryKey(orgId, enterpriseKey),
    });
    latestOnChanged.current();
  }
  async function runConfirm(ed: EditorState, state: PreparedState) {
    if (busyRef.current) return;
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
    try {
      const receipt = await directoryApi.salesAttributionConfirm(client, body);
      if (!activeRef.current || seq !== operationSeq.current) return;
      handleReceipt(receipt);
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      if (isUnconfirmedWrite(error)) {
        setReceiptCheck({ requestId: state.requestId, status: "idle" });
        return;
      }
      if (
        error instanceof WebApiError &&
        (error.code === "DIRECTORY_CONFLICT" || error.status === 409)
      ) {
        setPrepared(null);
        setPreviewExpired(false);
        const refreshed = await listQuery.refetch();
        if (!activeRef.current || seq !== operationSeq.current) return;
        const latestRows = refreshed.data?.rows ?? [];
        setConflict({
          latestRows,
          fields: conflictFieldsFor(ed, latestRows),
          ...(refreshed.error ? { error: refreshed.error } : {}),
        });
        return;
      }
      setPrepared(null);
      setPreviewExpired(false);
      if (isAccessDenied(error)) {
        setActionError(error);
        void listQuery.refetch();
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
        requestId,
      });
      if (!activeRef.current || seq !== operationSeq.current) return;
      const receipt = response.receipt ?? null;
      if (receipt && receipt.requestId === requestId) {
        handleReceipt(receipt);
        return;
      }
      setReceiptCheck({ requestId, status: "not-found" });
    } catch (error) {
      if (!activeRef.current || seq !== operationSeq.current) return;
      setReceiptCheck({ requestId, status: "error", error });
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
    const next = searchInput.trim();
    setSearch(next);
    resetPaging();
    clearPageNotice();
    if (next === search) void listQuery.refetch();
  }
  function clearFilters() {
    setSearchInput("");
    setSearch("");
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
  function openRowEditor(row: Row, slot: Slot, trigger: HTMLButtonElement) {
    if (!row.subject) return;
    drawerTrigger.current = trigger;
    const currentTarget = slot === "sku" ? row.skuTarget : row.target;
    const selectedSku = currentTarget?.kind === "sku" ? currentTarget : null;
    const initial = {
      operation: "set" as Operation,
      targetChoice:
        currentTarget?.kind === "department"
          ? currentTarget.departmentId
          : currentTarget?.kind === "excluded"
            ? EXCLUDED_CHOICE
            : "",
      effectiveFrom: row.effectiveFrom ?? "",
      effectiveTo: row.effectiveTo ?? "",
      reason: "",
      selectedSku,
      selectedSkuKey: selectedSku ? targetKey(selectedSku) : "",
      conversionNumerator:
        selectedSku?.kind === "sku" && selectedSku.conversion
          ? String(selectedSku.conversion.numerator)
          : "",
      conversionDenominator:
        selectedSku?.kind === "sku" && selectedSku.conversion
          ? String(selectedSku.conversion.denominator)
          : "",
      skuSearchInput: "",
      skuSearch: "",
    };
    const entry: EditorEntry = {
      row,
      subject: row.subject,
      name: row.name,
      version: slot === "sku" ? row.skuVersion : row.version,
      currentTarget,
    };
    const next: EditorState = {
      mode: "single",
      slot,
      title:
        slot === "sku"
          ? L(["编辑 SKU 关联", "Edit SKU link"])
          : L(["编辑部门归属", "Edit department attribution"]),
      entries: [entry],
      attempted: false,
      baseline: "",
      ...initial,
    };
    setEditor({ ...next, baseline: fieldSnapshot(next) });
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    setActionError(null);
    setFormMessage(null);
    setReceiptCheck((current) =>
      current && current.status === "not-found" ? null : current,
    );
  }
  function openBatchEditor() {
    const entries: EditorEntry[] = [];
    for (const row of selectedRows) {
      if (!row.subject) {
        setFormMessage(
          L([
            "所选内容包含缺少稳定身份的对象，无法批量处理。",
            "The selection includes items without a stable identity and cannot be updated in bulk.",
          ]),
        );
        return;
      }
      entries.push({
        row,
        subject: row.subject,
        name: row.name,
        version: row.version,
        currentTarget: row.target,
      });
    }
    if (entries.length === 0) return;
    const active = document.activeElement;
    drawerTrigger.current =
      active instanceof HTMLButtonElement
        ? active
        : (viewTabRefs.current[view] ?? null);
    const initial = {
      operation: "set" as Operation,
      targetChoice: "",
      effectiveFrom: "",
      effectiveTo: "",
      reason: "",
      selectedSku: null,
      selectedSkuKey: "",
      conversionNumerator: "",
      conversionDenominator: "",
      skuSearchInput: "",
      skuSearch: "",
    };
    const next: EditorState = {
      mode: "batch",
      slot: "department",
      title: L(["批量设置部门归属", "Set departments for selected items"]),
      entries,
      attempted: false,
      baseline: "",
      ...initial,
    };
    setEditor({ ...next, baseline: fieldSnapshot(next) });
    setPrepared(null);
    setPreviewExpired(false);
    setConflict(null);
    setActionError(null);
    setFormMessage(null);
    setReceiptCheck((current) =>
      current && current.status === "not-found" ? null : current,
    );
  }
  function submitEditor() {
    if (!editor || busyRef.current) return;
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
    if (!editor || !prepared || busyRef.current) return;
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
    void runPreview(editor, remaining);
  }
  function reloadFromConflict() {
    if (!conflict || !editor) return;
    if (editor.entries.length > 1) {
      setEditor(null);
      setPrepared(null);
      setConflict(null);
      setActionError(null);
      setFormMessage(null);
      return;
    }
    const entry = editor.entries[0];
    if (!entry) return;
    const latest = conflict.latestRows.find(
      (row) =>
        row.subject && subjectKey(row.subject) === subjectKey(entry.subject),
    );
    if (!latest || !latest.subject) {
      setEditor(null);
      setConflict(null);
      setPrepared(null);
      setActionError(null);
      setFormMessage(null);
      return;
    }
    const currentTarget =
      editor.slot === "sku" ? latest.skuTarget : latest.target;
    const selectedSku = currentTarget?.kind === "sku" ? currentTarget : null;
    const resetEntry: EditorEntry = {
      ...entry,
      row: latest,
      subject: latest.subject,
      version: editor.slot === "sku" ? latest.skuVersion : latest.version,
      currentTarget,
    };
    const next: EditorState = {
      ...editor,
      entries: [resetEntry],
      operation: "set",
      targetChoice:
        currentTarget?.kind === "department"
          ? currentTarget.departmentId
          : currentTarget?.kind === "excluded"
            ? EXCLUDED_CHOICE
            : "",
      effectiveFrom: latest.effectiveFrom ?? "",
      effectiveTo: latest.effectiveTo ?? "",
      reason: "",
      selectedSku,
      selectedSkuKey: selectedSku ? targetKey(selectedSku) : "",
      conversionNumerator:
        selectedSku?.kind === "sku" && selectedSku.conversion
          ? String(selectedSku.conversion.numerator)
          : "",
      conversionDenominator:
        selectedSku?.kind === "sku" && selectedSku.conversion
          ? String(selectedSku.conversion.denominator)
          : "",
      attempted: false,
      baseline: "",
    };
    setEditor({ ...next, baseline: fieldSnapshot(next) });
    setConflict(null);
    setPrepared(null);
    setPreviewExpired(false);
    setActionError(null);
    setFormMessage(null);
    setReceiptCheck((current) =>
      current && current.status === "not-found" ? null : current,
    );
  }
  function reapplyFromConflict() {
    if (!conflict || !editor || busyRef.current) return;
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
      updatedEntries.push({
        ...entry,
        row: latest,
        subject: latest.subject,
        version: editor.slot === "sku" ? latest.skuVersion : latest.version,
        currentTarget: editor.slot === "sku" ? latest.skuTarget : latest.target,
      });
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
      "尚未命中已确认关系的销售项。按影响金额处理需要长期生效的关系；无须清空全部待办。",
      "Sales not yet matched by a confirmed relation. Fix relationships that should persist, ordered by amount; you do not need to clear every pending item.",
    ]),
    products: L([
      "企业默认与门店覆盖分开维护；批量操作只作用于明确勾选的对象，不改变未选择的单店例外。",
      "Enterprise defaults and store overrides stay separate. Batch actions only change explicitly selected items and leave unselected store overrides unchanged.",
    ]),
    kitchens: L([
      "按门店与出品部门原值确认默认部门；先处理例外，再确认剩余默认值，混合档口可不设默认。",
      "Confirm default departments from each store and source kitchen. Handle exceptions first; mixed kitchens may have no default.",
    ]),
    takeaway: L([
      "外卖商品可分别确认部门归属或关联 SKU；两者使用各自的版本，单位换算随 SKU 关联保存。",
      "Confirm a takeaway item’s department or SKU link separately with its own version; unit conversion is saved with the SKU link.",
    ]),
    history: L([
      "已保存变更的前后值、原因、操作者与生效范围；变更后重新生成受影响报告会使用新版本。",
      "Previous and new values, reason, actor and effective range. Regenerating affected reports after a change uses the new version.",
    ]),
  };
  const displayName = subjectDisplayName;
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
    </span>
  );
  const columns: DataTableColumn<Row>[] = [];
  if (view === "pending") {
    columns.push(
      {
        id: "item",
        header: L(["商品 / 对象", "Item"]),
        cell: (row) =>
          itemCell(
            row,
            row.subject
              ? `${subjectKindLabel(row.subject)} · ${subjectCodeLabel(row.subject)}`
              : "",
          ),
      },
      {
        id: "store",
        header: L(["门店", "Store"]),
        cell: rowStoreLabel,
      },
      {
        id: "channel",
        header: L(["渠道", "Channel"]),
        cell: (row) =>
          row.source ?? (row.subject ? subjectChannelLabel(row.subject) : "—"),
      },
      {
        id: "basis",
        header: L(["未命中原因", "Reason"]),
        cell: (row) => row.basis || "—",
      },
      {
        id: "kitchen",
        header: L(["出品部门", "Kitchen"]),
        cell: (row) => row.kitchen ?? "—",
      },
      {
        id: "amount",
        header: L(["影响金额", "Amount"]),
        align: "end",
        cell: (row) => formatAmount(row.amount),
      },
      ...actionsColumn,
    );
  } else if (view === "products") {
    columns.push(
      {
        id: "item",
        header: L(["商品 / 对象", "Item"]),
        cell: (row) =>
          itemCell(
            row,
            row.subject
              ? `${subjectKindLabel(row.subject)} · ${subjectCodeLabel(row.subject)}`
              : "",
          ),
      },
      {
        id: "store",
        header: L(["门店", "Store"]),
        cell: rowStoreLabel,
      },
      {
        id: "department",
        header: L(["当前标准部门", "Current department"]),
        cell: (row) => (
          <span className={styles.itemCell}>
            <span>{targetLabel(row.target)}</span>
            {row.departmentId && (
              <span className={styles.cellMeta}>
                {L(["目录部门", "Catalog department"])}:{" "}
                {departmentName(row.departmentId)}
              </span>
            )}
          </span>
        ),
      },
      {
        id: "basis",
        header: L(["来源 / 依据", "Source / basis"]),
        cell: (row) => row.source ?? row.basis ?? "—",
      },
      {
        id: "effective",
        header: L(["适用时间", "Effective"]),
        cell: formatEffective,
      },
      {
        id: "amount",
        header: L(["影响金额", "Amount"]),
        align: "end",
        cell: (row) => formatAmount(row.amount),
      },
      ...actionsColumn,
    );
  } else if (view === "kitchens") {
    columns.push(
      {
        id: "kitchen",
        header: L(["出品部门", "Kitchen"]),
        cell: (row) =>
          itemCell(
            row,
            row.subject
              ? `${subjectKindLabel(row.subject)} · ${subjectCodeLabel(row.subject)}`
              : "",
          ),
      },
      {
        id: "store",
        header: L(["门店", "Store"]),
        cell: rowStoreLabel,
      },
      {
        id: "target",
        header: L(["当前默认部门", "Default department"]),
        cell: (row) => targetLabel(row.target),
      },
      {
        id: "basis",
        header: L(["来源 / 依据", "Source / basis"]),
        cell: (row) => row.source ?? row.basis ?? "—",
      },
      {
        id: "amount",
        header: L(["影响金额", "Amount"]),
        align: "end",
        cell: (row) => formatAmount(row.amount),
      },
      ...actionsColumn,
    );
  } else if (view === "takeaway") {
    columns.push(
      {
        id: "item",
        header: L(["外卖商品", "Takeaway item"]),
        cell: (row) =>
          itemCell(
            row,
            row.subject
              ? `${subjectKindLabel(row.subject)} · ${subjectCodeLabel(row.subject)}`
              : "",
          ),
      },
      {
        id: "store",
        header: L(["门店", "Store"]),
        cell: rowStoreLabel,
      },
      {
        id: "channel",
        header: L(["平台 / 渠道", "Platform"]),
        cell: (row) =>
          row.subject?.kind === "takeaway"
            ? row.subject.channel
            : rowChannelLabel(row),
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
      {
        id: "amount",
        header: L(["影响金额", "Amount"]),
        align: "end",
        cell: (row) => formatAmount(row.amount),
      },
      ...actionsColumn,
    );
  } else {
    columns.push(
      {
        id: "item",
        header: L(["商品 / 对象", "Item"]),
        cell: (row) =>
          itemCell(
            row,
            row.subject
              ? `${subjectKindLabel(row.subject)} · ${subjectCodeLabel(row.subject)}`
              : "",
          ),
      },
      {
        id: "store",
        header: L(["门店", "Store"]),
        cell: rowStoreLabel,
      },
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
              {row.slot ? slotLabel(row.slot, L) : "—"}
            </span>
            <span className={styles.cellMeta}>
              <span>{targetLabel(row.previousTarget ?? null)}</span>
              {" → "}
              <span>{targetLabel(row.target)}</span>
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
        cell: (row) => row.confirmedAt ?? "—",
      },
      {
        id: "amount",
        header: L(["影响金额", "Amount"]),
        align: "end",
        cell: (row) => formatAmount(row.amount),
      },
    );
  }
  const departmentSummaries: { key: string; row: Row }[] = [];
  if (view === "kitchens") {
    const seen = new Set<string>();
    for (const row of rows) {
      if (!row.departments || row.departments.length === 0) continue;
      const key = `${row.storeName ?? ""}|${JSON.stringify(row.departments)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      departmentSummaries.push({ key, row });
    }
  }
  const hasActiveFilters =
    searchInput !== "" ||
    search !== "" ||
    activeStoreIds.length > 0 ||
    fromDate !== "" ||
    toDate !== "";
  const preview = prepared?.preview ?? null;
  const editorEntry = editor?.entries[0];
  const editorSingle = editor && editor.entries.length === 1 ? editor : null;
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
    !editor ||
    busy ||
    conflict !== null ||
    receiptBlocks ||
    (prepared !== null && !previewIsExpired && !canConfirmPrepared);
  const receiptNotice = receiptCheck ? (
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
            `请求号：${receiptCheck.requestId}。不要重复提交；请使用同一请求号查询回执。`,
            `Request ID: ${receiptCheck.requestId}. Do not submit again; look up the receipt with this request ID.`,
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
                `回执 ${successReceipt.receiptId} · 请求 ${successReceipt.requestId} · 确认时间 ${successReceipt.confirmedAt}`,
                `Receipt ${successReceipt.receiptId} · Request ${successReceipt.requestId} · Confirmed ${successReceipt.confirmedAt}`,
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
                      "请联系有权限的管理员，或切换到其他企业。",
                      "Contact an authorized administrator or switch to another enterprise.",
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
                  onClick={() => void listQuery.refetch()}
                >
                  {L(["重试", "Retry"])}
                </Button>
              </div>
            )
          ) : (
            <>
              {view === "kitchens" && departmentSummaries.length > 0 && (
                <div className={styles.departmentSummary}>
                  <h3>{L(["部门产出概览", "Department output overview"])}</h3>
                  {departmentSummaries.map(({ key, row }) => (
                    <div key={key} className={styles.departmentGroup}>
                      <p className={styles.departmentTitle}>
                        {row.storeName ?? rowStoreLabel(row)}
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
                                `${department.products} 个 SKU`,
                                `${department.products} SKUs`,
                              ])}
                            </span>
                            <span>{formatAmount(department.amount)}</span>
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
              {editor.entries.length === 1 && editorEntry ? (
                <>
                  <p>
                    <strong>{L(["对象", "Item"])}:</strong> {editorEntry.name} ·{" "}
                    {subjectCodeLabel(editorEntry.subject)}
                  </p>
                  <p>
                    <strong>{L(["门店", "Store"])}:</strong>{" "}
                    {rowStoreLabel(editorEntry.row)}
                  </p>
                  <p>
                    <strong>{L(["当前归属", "Current attribution"])}:</strong>{" "}
                    {targetLabel(editorEntry.currentTarget)} ·{" "}
                    {L(["版本", "Version"])} {editorEntry.version}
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
                        {entry.name} · {rowStoreLabel(entry.row)} ·{" "}
                        {targetLabel(entry.currentTarget)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {editorSingle &&
              editorSingle.entries[0]?.currentTarget !== null && (
                <Field label={L(["操作", "Operation"])}>
                  <select
                    value={editor.operation}
                    disabled={fieldsDisabled}
                    onChange={(event) =>
                      patchEditor({
                        operation: event.currentTarget.value as Operation,
                      })
                    }
                  >
                    <option value="set">{operationLabel("set", L)}</option>
                    <option value="end">{operationLabel("end", L)}</option>
                    <option value="revoke">
                      {operationLabel("revoke", L)}
                    </option>
                  </select>
                </Field>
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
                          patchEditor({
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
                      patchEditor({ skuSearch: editor.skuSearchInput.trim() })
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
                        onClick={() => void skuQuery.refetch()}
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
                        const key = targetKey(target);
                        return (
                          <label key={key} className={styles.choiceRow}>
                            <input
                              type="radio"
                              name="sales-attribution-sku"
                              value={key}
                              checked={editor.selectedSkuKey === key}
                              disabled={fieldsDisabled}
                              onChange={() => {
                                const conversion =
                                  target.kind === "sku"
                                    ? target.conversion
                                    : undefined;
                                patchEditor({
                                  selectedSku: target,
                                  selectedSkuKey: key,
                                  conversionNumerator: conversion
                                    ? String(conversion.numerator)
                                    : "",
                                  conversionDenominator: conversion
                                    ? String(conversion.denominator)
                                    : "",
                                });
                              }}
                            />
                            <span>
                              <strong>{row.name || "—"}</strong>
                              <span className={styles.cellMeta}>
                                {targetLabel(target)} · {rowStoreLabel(row)}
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
                  {skuQuery.data?.nextCursor && (
                    <p className={styles.scopeHint}>
                      {L([
                        "结果较多，请细化搜索。",
                        "More results are available; refine your search.",
                      ])}
                    </p>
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
            {conflict?.error !== undefined && (
              <InlineError error={conflict.error} />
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
                    `预览有效至 ${preview.expiresAt}`,
                    `Preview valid until ${preview.expiresAt}`,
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
                          <th>{L(["影响金额", "Amount"])}</th>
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
                            <td>{displayName(previewRow.subject)}</td>
                            <td>{slotLabel(previewRow.slot, L)}</td>
                            <td>
                              {targetLabel(previewRow.before)} →{" "}
                              {targetLabel(previewRow.after)}
                            </td>
                            <td className={styles.alignEnd}>
                              {formatAmount(previewRow.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className={styles.scopeHint}>
                  {L([
                    "影响金额仅显示当前有权查看的范围。",
                    "Affected amounts are shown only where you have access.",
                  ])}
                </p>
                {preview.conflicts > 0 && (
                  <div className={styles.notice} role="alert">
                    <div className={styles.noticeBody}>
                      <p>
                        {L([
                          "预览包含无法处理的冲突项，确认已停用。请跳过冲突项后重新预览，或取消并调整选择。",
                          "The preview includes conflicts that cannot be applied, so confirmation is disabled. Skip conflicting items and preview again, or cancel and adjust your selection.",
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
