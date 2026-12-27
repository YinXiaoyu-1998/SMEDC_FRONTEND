// 保质期草稿的纯函数模型：页面只负责编排请求与布局，校验、比较和冲突后的
// 重新应用都在这里完成，便于在没有网络的情况下验证边界。

export const SHELF_LIFE_MAX_CHANGES = 500;
export const SHELF_LIFE_NAME_MAX = 512;
export const SHELF_LIFE_VALUE_MAX = 255;

export interface ShelfLifeItem {
  readonly itemName: string;
  readonly shelfLife: string;
}

/** 与 shelfLife.save 的 changes 项同形：expected 为修改前原文，新增为 null，删除时 shelfLife 为 null。 */
export interface ShelfLifeChange {
  readonly itemName: string;
  readonly expected: string | null;
  readonly shelfLife: string | null;
}

export type ChangeKind = "insert" | "update" | "delete";

export interface ShelfLifeEdit {
  readonly itemName: string;
  /** 首次编辑时看到的服务器原文；冲突重新应用后可能变为 null（该行已被他人删除）。 */
  readonly expected: string | null;
  readonly shelfLife: string;
}

export interface ShelfLifeAddition {
  readonly id: string;
  readonly itemName: string;
  /** 新增时为 null；版本冲突后若品名已存在，重新应用会把它改成对既有行的修改。 */
  readonly expected: string | null;
  readonly shelfLife: string;
}

export interface ShelfLifeDraft {
  readonly edits: ReadonlyMap<string, ShelfLifeEdit>;
  readonly deletions: ReadonlyMap<string, string>;
  readonly additions: readonly ShelfLifeAddition[];
}

export function emptyDraft(): ShelfLifeDraft {
  return { edits: new Map(), deletions: new Map(), additions: [] };
}

export function hasDraftChanges(draft: ShelfLifeDraft): boolean {
  return (
    draft.edits.size > 0 ||
    draft.deletions.size > 0 ||
    draft.additions.length > 0
  );
}

export function changeKind(change: ShelfLifeChange): ChangeKind {
  if (change.expected === null) return "insert";
  if (change.shelfLife === null) return "delete";
  return "update";
}

/** 修改一行；改回原文即视为未修改，并把该行从草稿中移除。 */
export function editShelfLife(
  draft: ShelfLifeDraft,
  itemName: string,
  expected: string | null,
  nextValue: string,
): ShelfLifeDraft {
  const edits = new Map(draft.edits);
  const deletions = new Map(draft.deletions);
  deletions.delete(itemName);
  if (nextValue === expected) {
    edits.delete(itemName);
  } else {
    edits.set(itemName, { itemName, expected, shelfLife: nextValue });
  }
  return { ...draft, edits, deletions };
}

export function undoEdit(
  draft: ShelfLifeDraft,
  itemName: string,
): ShelfLifeDraft {
  if (!draft.edits.has(itemName)) return draft;
  const edits = new Map(draft.edits);
  edits.delete(itemName);
  return { ...draft, edits };
}

export function markDeleted(
  draft: ShelfLifeDraft,
  itemName: string,
  expected: string,
): ShelfLifeDraft {
  const edits = new Map(draft.edits);
  edits.delete(itemName);
  const deletions = new Map(draft.deletions);
  deletions.set(itemName, expected);
  return { ...draft, edits, deletions };
}

export function undoDelete(
  draft: ShelfLifeDraft,
  itemName: string,
): ShelfLifeDraft {
  if (!draft.deletions.has(itemName)) return draft;
  const deletions = new Map(draft.deletions);
  deletions.delete(itemName);
  return { ...draft, deletions };
}

export function addAddition(draft: ShelfLifeDraft, id: string): ShelfLifeDraft {
  return {
    ...draft,
    additions: [
      ...draft.additions,
      { id, itemName: "", expected: null, shelfLife: "" },
    ],
  };
}

export function updateAddition(
  draft: ShelfLifeDraft,
  id: string,
  patch: { readonly itemName?: string; readonly shelfLife?: string },
): ShelfLifeDraft {
  return {
    ...draft,
    additions: draft.additions.map((addition) =>
      addition.id === id ? { ...addition, ...patch } : addition,
    ),
  };
}

export function removeAddition(
  draft: ShelfLifeDraft,
  id: string,
): ShelfLifeDraft {
  return {
    ...draft,
    additions: draft.additions.filter((addition) => addition.id !== id),
  };
}

/** 撤销待保存清单里的一项，不区分新增、修改或删除。 */
export function undoChange(
  draft: ShelfLifeDraft,
  change: ShelfLifeChange,
): ShelfLifeDraft {
  if (change.shelfLife === null) return undoDelete(draft, change.itemName);
  // 冲突后新增可能变为更新，编辑可能变为新增。撤销按草稿来源定位。
  const edit = draft.edits.get(change.itemName);
  if (
    edit &&
    edit.expected === change.expected &&
    edit.shelfLife === change.shelfLife
  )
    return undoEdit(draft, change.itemName);
  const addition = draft.additions.find(
    (entry) =>
      entry.itemName === change.itemName &&
      entry.expected === change.expected &&
      entry.shelfLife === change.shelfLife,
  );
  return addition === undefined ? draft : removeAddition(draft, addition.id);
}

export function draftChanges(
  draft: ShelfLifeDraft,
): readonly ShelfLifeChange[] {
  const changes: ShelfLifeChange[] = [];
  for (const edit of draft.edits.values()) {
    changes.push({
      itemName: edit.itemName,
      expected: edit.expected,
      shelfLife: edit.shelfLife,
    });
  }
  for (const addition of draft.additions) {
    changes.push({
      itemName: addition.itemName,
      expected: addition.expected,
      shelfLife: addition.shelfLife,
    });
  }
  for (const [itemName, expected] of draft.deletions) {
    changes.push({ itemName, expected, shelfLife: null });
  }
  return changes;
}

export interface DraftCounts {
  readonly added: number;
  readonly updated: number;
  readonly removed: number;
  readonly total: number;
}

export function draftCounts(draft: ShelfLifeDraft): DraftCounts {
  return {
    added: draft.additions.length,
    updated: draft.edits.size,
    removed: draft.deletions.size,
    total: draft.edits.size + draft.additions.length + draft.deletions.size,
  };
}

export interface AdditionIssue {
  readonly name?: string;
  readonly shelfLife?: string;
}

export interface DraftValidation {
  readonly changes: readonly ShelfLifeChange[];
  /** itemName → 文案键 */
  readonly editIssues: ReadonlyMap<string, string>;
  /** 新增行 id → 字段错误 */
  readonly additionIssues: ReadonlyMap<string, AdditionIssue>;
  readonly tooMany: boolean;
  readonly tooLarge: boolean;
  readonly valid: boolean;
}

/**
 * 服务端还要求「按原文精确匹配」和「品名唯一」。这里只拦截能在本地确定的错误：
 * 空白、超长、草稿内重复，以及已出现在列表、修改或删除项里的同名品名。
 */
export function validateDraft(
  draft: ShelfLifeDraft,
  knownNames: ReadonlySet<string>,
): DraftValidation {
  const editIssues = new Map<string, string>();
  for (const edit of draft.edits.values()) {
    const issue = valueIssue(edit.shelfLife);
    if (issue !== null) editIssues.set(edit.itemName, issue);
  }

  const additionIssues = new Map<string, AdditionIssue>();
  const insertedNames = new Set<string>();
  for (const addition of draft.additions) {
    const issue: { name?: string; shelfLife?: string } = {};
    const name = addition.itemName;
    if (name.trim() === "") {
      issue.name = "shelfLife.errors.nameRequired";
    } else if (name.length > SHELF_LIFE_NAME_MAX) {
      issue.name = "shelfLife.errors.nameTooLong";
    } else if (addition.expected === null) {
      if (insertedNames.has(name)) {
        issue.name = "shelfLife.errors.nameDuplicate";
      } else if (draft.deletions.has(name)) {
        issue.name = "shelfLife.errors.nameDeleted";
      } else if (draft.edits.has(name) || knownNames.has(name)) {
        issue.name = "shelfLife.errors.nameExists";
      }
    }
    if (addition.expected === null) insertedNames.add(name);

    const valueFailure = valueIssue(addition.shelfLife);
    if (valueFailure !== null) issue.shelfLife = valueFailure;

    if (issue.name !== undefined || issue.shelfLife !== undefined) {
      additionIssues.set(addition.id, issue);
    }
  }

  const changes = draftChanges(draft);
  const tooMany = changes.length > SHELF_LIFE_MAX_CHANGES;
  // Match the app proxy's JSON body limit without splitting an atomic save.
  const tooLarge =
    !tooMany &&
    new TextEncoder().encode(JSON.stringify({ changes })).length > 1024 * 1024;

  return {
    changes,
    editIssues,
    additionIssues,
    tooMany,
    tooLarge,
    valid:
      !tooLarge &&
      !tooMany &&
      editIssues.size === 0 &&
      additionIssues.size === 0,
  };
}

function valueIssue(value: string): string | null {
  if (value.trim() === "") return "shelfLife.errors.valueRequired";
  if (value.length > SHELF_LIFE_VALUE_MAX) {
    return "shelfLife.errors.valueTooLong";
  }
  return null;
}

export interface ConflictEntry {
  readonly itemName: string;
  readonly kind: ChangeKind;
  readonly expected: string | null;
  readonly draftValue: string | null;
  readonly serverValue: string | null;
}

function toConflictEntry(
  change: ShelfLifeChange,
  serverValue: string | null,
): ConflictEntry {
  return {
    itemName: change.itemName,
    kind: changeKind(change),
    expected: change.expected,
    draftValue: change.shelfLife,
    serverValue,
  };
}

/**
 * 409 后只把服务器值与提交时的原文不一致的项列为冲突；若核对不到这类项
 * （例如服务端已自行修复），退回展示所有已核对到的修改，交由用户判断。
 */
export function conflictEntries(
  changes: readonly ShelfLifeChange[],
  serverValues: ReadonlyMap<string, string | null>,
  includeAll = false,
): readonly ConflictEntry[] {
  const compared = changes.flatMap((change) =>
    serverValues.has(change.itemName)
      ? [toConflictEntry(change, serverValues.get(change.itemName) ?? null)]
      : [],
  );
  if (includeAll) return compared;
  const conflicts = compared.filter(
    (entry) => entry.serverValue !== entry.expected,
  );
  return conflicts.length > 0 ? conflicts : compared;
}

/**
 * 用服务器最新值作为新的「修改前原文」，让用户明确选择用草稿覆盖。
 * 已被他人删除的行按新增提交，已被他人删除的删除项直接取消。
 */
export function rebaseDraft(
  draft: ShelfLifeDraft,
  serverValues: ReadonlyMap<string, string | null>,
): ShelfLifeDraft {
  const edits = new Map<string, ShelfLifeEdit>();
  for (const edit of draft.edits.values()) {
    edits.set(
      edit.itemName,
      serverValues.has(edit.itemName)
        ? { ...edit, expected: serverValues.get(edit.itemName) ?? null }
        : edit,
    );
  }

  const deletions = new Map<string, string>();
  for (const [itemName, expected] of draft.deletions) {
    if (!serverValues.has(itemName)) {
      deletions.set(itemName, expected);
      continue;
    }
    const serverValue = serverValues.get(itemName) ?? null;
    if (serverValue === null) continue;
    deletions.set(itemName, serverValue);
  }

  const additions = draft.additions.map((addition) =>
    serverValues.has(addition.itemName)
      ? {
          ...addition,
          expected: serverValues.get(addition.itemName) ?? null,
        }
      : addition,
  );

  return { edits, deletions, additions };
}

/** 重新载入服务器值：只放弃冲突项，其他未保存修改继续保留。 */
export function dropChanges(
  draft: ShelfLifeDraft,
  itemNames: ReadonlySet<string>,
): ShelfLifeDraft {
  const edits = new Map<string, ShelfLifeEdit>();
  for (const edit of draft.edits.values()) {
    if (!itemNames.has(edit.itemName)) edits.set(edit.itemName, edit);
  }
  const deletions = new Map<string, string>();
  for (const [itemName, expected] of draft.deletions) {
    if (!itemNames.has(itemName)) deletions.set(itemName, expected);
  }
  return {
    edits,
    deletions,
    additions: draft.additions.filter(
      (addition) => !itemNames.has(addition.itemName),
    ),
  };
}
