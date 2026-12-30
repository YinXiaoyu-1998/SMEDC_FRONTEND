import type {
  SalesAttributionsQueryResponse,
  SalesAttributionsPreviewBody,
} from "@/api/generated/contract";
export type Row = SalesAttributionsQueryResponse["rows"][number];
export type Subject = NonNullable<Row["subject"]>;
export type Target = NonNullable<Row["target"]>;
export type View = "pending" | "products" | "kitchens" | "takeaway" | "history";
export type Slot = "department" | "sku";
export type Operation = "set" | "end" | "revoke";
export type AttributionChange = SalesAttributionsPreviewBody["changes"][number];
export type Translator = (pair: readonly [string, string]) => string;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const EXCLUDED_CHOICE = "__excluded__";

export function subjectKey(subject: Subject): string {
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

export function targetKey(target: Target): string {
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

export function rowIdentity(row: Row, view: View): string {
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

export function inclusiveDays(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / 86400000 + 1;
}
export function isIsoDate(value: string) {
  return (
    DATE_PATTERN.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
function parsePositiveInteger(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > 1_000_000) return null;
  return parsed;
}

export interface EditorEntry {
  readonly row: Row;
  readonly subject: Subject;
  readonly period: Row["departmentPeriod"];
  readonly version: number;
  readonly currentTarget: Target | null;
}

export function editorEntryFor(row: Row, slot: Slot): EditorEntry {
  const sku = slot === "sku";
  const period = sku ? row.skuPeriod : row.departmentPeriod;
  return {
    row,
    subject: row.subject!,
    period,
    version: sku ? row.skuVersion : row.version,
    currentTarget: period ? period.target : sku ? row.skuTarget : row.target,
  };
}

export interface EditorState {
  readonly mode: "single" | "batch";
  readonly slot: Slot;
  readonly title: string;
  readonly entries: EditorEntry[];
  readonly operation: Operation;
  readonly periodMode?: "correct" | "overlay" | "clearAll";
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
  readonly skuCursors: string[];
  readonly attempted: boolean;
  readonly baseline: string;
}

export function fieldSnapshot(editor: EditorState): string {
  return JSON.stringify({
    operation: editor.operation,
    periodMode: editor.periodMode,
    targetChoice: editor.targetChoice,
    effectiveFrom: editor.effectiveFrom,
    effectiveTo: editor.effectiveTo,
    reason: editor.reason,
    selectedSku: editor.selectedSku,
    conversionNumerator: editor.conversionNumerator,
    conversionDenominator: editor.conversionDenominator,
  });
}

export function validateEditor(
  ed: EditorState,
  activeDepartments: readonly { departmentId: string }[],
  L: Translator,
): {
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
        if (
          !activeDepartments.some(
            (department) => department.departmentId === ed.targetChoice,
          )
        )
          issues.target = L(["请选择有效部门", "Choose an active department"]);
      }
    } else {
      if (!ed.selectedSku || ed.selectedSku.kind !== "sku")
        issues.sku = L(["请选择 SKU", "Choose a SKU"]);
      const numerator = ed.conversionNumerator.trim();
      const denominator = ed.conversionDenominator.trim();
      if ((numerator === "") !== (denominator === "")) {
        issues.conversion = L([
          "请同时填写换算分子和换算分母",
          "Enter both conversion numerator and denominator",
        ]);
      } else if (
        numerator &&
        (parsePositiveInteger(numerator) === null ||
          parsePositiveInteger(denominator) === null)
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
    if (ed.operation === "set" && ed.effectiveTo && !isIsoDate(ed.effectiveTo))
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
export function changesFor(ed: EditorState): AttributionChange[] {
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
    if (entry.row.sourceVersion) change.sourceVersion = entry.row.sourceVersion;
    const period = entry.period;
    if (ed.operation === "revoke" && ed.periodMode === "clearAll") {
      change.clearAll = true;
    } else if (
      period?.version &&
      period.target &&
      (ed.operation === "revoke" ||
        (ed.operation === "set" &&
          ed.mode !== "batch" &&
          ed.periodMode !== "overlay" &&
          (period.effectiveFrom || period.effectiveTo)))
    ) {
      change.sourcePeriod = {
        version: period.version,
        effectiveFrom: period.effectiveFrom,
        effectiveTo: period.effectiveTo,
      };
    }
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
    } else if (entry.period && !change.clearAll) {
      if (entry.period.effectiveFrom)
        change.effectiveFrom = entry.period.effectiveFrom;
      if (entry.period.effectiveTo)
        change.effectiveTo = entry.period.effectiveTo;
    }
    changes.push(change);
  }
  return changes;
}
