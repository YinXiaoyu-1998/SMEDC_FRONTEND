import { describe, expect, it } from "vitest";

import {
  addAddition,
  changeKind,
  conflictEntries,
  draftChanges,
  draftCounts,
  dropChanges,
  editShelfLife,
  emptyDraft,
  hasDraftChanges,
  markDeleted,
  rebaseDraft,
  removeAddition,
  undoChange,
  undoDelete,
  undoEdit,
  updateAddition,
  validateDraft,
  type ShelfLifeChange,
  type ShelfLifeDraft,
} from "@/features/shelf-life/draft";

function draftWith(update: (draft: ShelfLifeDraft) => ShelfLifeDraft) {
  return update(emptyDraft());
}

describe("保质期草稿", () => {
  it("修改记录原文；改回原文即撤销", () => {
    const edited = draftWith((draft) =>
      editShelfLife(draft, "鸡蛋", "30天", "45天"),
    );
    expect(draftChanges(edited)).toEqual([
      { itemName: "鸡蛋", expected: "30天", shelfLife: "45天" },
    ]);
    expect(draftCounts(edited)).toEqual({
      added: 0,
      updated: 1,
      removed: 0,
      total: 1,
    });

    const reverted = editShelfLife(edited, "鸡蛋", "30天", "30天");
    expect(hasDraftChanges(reverted)).toBe(false);
    expect(undoEdit(edited, "鸡蛋").edits.size).toBe(0);
  });

  it("标记删除会取消同一行的修改，并可撤销", () => {
    const edited = draftWith((draft) =>
      editShelfLife(draft, "鸡蛋", "30天", "45天"),
    );
    const deleted = markDeleted(edited, "鸡蛋", "30天");
    expect(deleted.edits.size).toBe(0);
    expect(draftChanges(deleted)).toEqual([
      { itemName: "鸡蛋", expected: "30天", shelfLife: null },
    ]);
    expect(undoDelete(deleted, "鸡蛋").deletions.size).toBe(0);

    const deletedThenEdited = editShelfLife(deleted, "鸡蛋", "30天", "45天");
    expect(deletedThenEdited.deletions.size).toBe(0);
  });

  it("支持连续新增、编辑和移除", () => {
    let draft = emptyDraft();
    draft = addAddition(draft, "row-1");
    draft = addAddition(draft, "row-2");
    draft = updateAddition(draft, "row-1", {
      itemName: "豆腐",
      shelfLife: "3天",
    });
    expect(draft.additions).toHaveLength(2);
    expect(draftCounts(draft)).toMatchObject({ added: 2, total: 2 });

    expect(draftChanges(draft)).toEqual([
      { itemName: "豆腐", expected: null, shelfLife: "3天" },
      { itemName: "", expected: null, shelfLife: "" },
    ]);

    draft = removeAddition(draft, "row-1");
    expect(draftChanges(draft)).toEqual([
      { itemName: "", expected: null, shelfLife: "" },
    ]);
  });

  it("撤销待保存清单里的任一项", () => {
    let draft = emptyDraft();
    draft = editShelfLife(draft, "鸡蛋", "30天", "45天");
    draft = markDeleted(draft, "牛奶", "7天");
    draft = updateAddition(addAddition(draft, "row-1"), "row-1", {
      itemName: "豆腐",
      shelfLife: "3天",
    });

    const changes = draftChanges(draft);
    expect(changes).toHaveLength(3);
    const inserted = changes.find((change) => change.expected === null);
    if (inserted === undefined) throw new Error("missing insert");
    draft = undoChange(draft, inserted);
    expect(draft.additions).toHaveLength(0);
    draft = undoChange(draft, {
      itemName: "牛奶",
      expected: "7天",
      shelfLife: null,
    });
    expect(draft.deletions.size).toBe(0);
    draft = undoChange(draft, {
      itemName: "鸡蛋",
      expected: "30天",
      shelfLife: "45天",
    });
    expect(draft.edits.size).toBe(0);
  });
});

describe("保质期草稿校验", () => {
  const known = new Set(["鸡蛋", "牛奶"]);

  it("新增行必须填写品名和保质期，且不能超过长度", () => {
    let draft = addAddition(emptyDraft(), "row-1");
    draft = updateAddition(draft, "row-1", {
      itemName: "   ",
      shelfLife: " ",
    });
    const blank = validateDraft(draft, known);
    expect(blank.valid).toBe(false);
    expect(blank.additionIssues.get("row-1")).toEqual({
      name: "shelfLife.errors.nameRequired",
      shelfLife: "shelfLife.errors.valueRequired",
    });

    const tooLong = validateDraft(
      updateAddition(
        updateAddition(addAddition(emptyDraft(), "row-1"), "row-1", {
          itemName: "蛋".repeat(513),
        }),
        "row-1",
        { shelfLife: "天".repeat(256) },
      ),
      known,
    );
    expect(tooLong.additionIssues.get("row-1")).toEqual({
      name: "shelfLife.errors.nameTooLong",
      shelfLife: "shelfLife.errors.valueTooLong",
    });
  });

  it("新增不能与当前页、其他新增或标记删除的品名重复", () => {
    let draft = emptyDraft();
    draft = updateAddition(addAddition(draft, "row-1"), "row-1", {
      itemName: "鸡蛋",
      shelfLife: "45天",
    });
    expect(validateDraft(draft, known).additionIssues.get("row-1")?.name).toBe(
      "shelfLife.errors.nameExists",
    );

    draft = updateAddition(addAddition(draft, "row-2"), "row-2", {
      itemName: "鸭蛋",
      shelfLife: "60天",
    });
    draft = updateAddition(addAddition(draft, "row-3"), "row-3", {
      itemName: "鸭蛋",
      shelfLife: "20天",
    });
    expect(validateDraft(draft, known).additionIssues.get("row-3")?.name).toBe(
      "shelfLife.errors.nameDuplicate",
    );

    const deleted = markDeleted(emptyDraft(), "鸭蛋", "20天");
    const conflicting = updateAddition(
      updateAddition(addAddition(deleted, "row-1"), "row-1", {
        itemName: "鸭蛋",
      }),
      "row-1",
      { shelfLife: "30天" },
    );
    expect(
      validateDraft(conflicting, known).additionIssues.get("row-1")?.name,
    ).toBe("shelfLife.errors.nameDeleted");
  });

  it("修改行不能留空或超长，删除行不参与校验", () => {
    let draft = editShelfLife(emptyDraft(), "鸡蛋", "30天", "");
    expect(validateDraft(draft, known).editIssues.get("鸡蛋")).toBe(
      "shelfLife.errors.valueRequired",
    );

    draft = editShelfLife(emptyDraft(), "鸡蛋", "30天", "天".repeat(256));
    expect(validateDraft(draft, known).editIssues.get("鸡蛋")).toBe(
      "shelfLife.errors.valueTooLong",
    );

    const deleted = markDeleted(emptyDraft(), "鸡蛋", "30天");
    expect(validateDraft(deleted, known).valid).toBe(true);
  });

  it("长中文品名按实际请求字节数校验", () => {
    let draft = emptyDraft();
    for (let i = 0; i < 450; i++)
      draft = editShelfLife(
        draft,
        "品".repeat(500) + i,
        "月".repeat(255),
        "天".repeat(255),
      );
    expect(validateDraft(draft, known)).toMatchObject({
      tooMany: false,
      tooLarge: true,
      valid: false,
    });
  });

  it("一次最多保存 500 项", () => {
    let draft = emptyDraft();
    for (let index = 0; index < 501; index += 1) {
      draft = editShelfLife(draft, `品名-${index}`, "1天", "2天");
    }
    const validation = validateDraft(draft, known);
    expect(validation.changes).toHaveLength(501);
    expect(validation.tooMany).toBe(true);
    expect(validation.valid).toBe(false);
  });

  it("有效草稿给出与提交一致的 changes", () => {
    let draft = emptyDraft();
    draft = editShelfLife(draft, "鸡蛋", "30天", "45天");
    draft = markDeleted(draft, "牛奶", "7天");
    draft = updateAddition(addAddition(draft, "row-1"), "row-1", {
      itemName: "豆腐",
      shelfLife: "3天",
    });
    const validation = validateDraft(draft, known);
    expect(validation.valid).toBe(true);
    expect(validation.changes).toEqual([
      { itemName: "鸡蛋", expected: "30天", shelfLife: "45天" },
      { itemName: "豆腐", expected: null, shelfLife: "3天" },
      { itemName: "牛奶", expected: "7天", shelfLife: null },
    ]);
  });
});

describe("版本冲突后的比较与重新应用", () => {
  const changes: readonly ShelfLifeChange[] = [
    { itemName: "鸡蛋", expected: "30天", shelfLife: "45天" },
    { itemName: "牛奶", expected: "7天", shelfLife: "10天" },
    { itemName: "豆腐", expected: null, shelfLife: "3天" },
  ];

  it("只列出服务器值已变化的项；都未变化时退回全部已核对项", () => {
    const serverValues = new Map<string, string | null>([
      ["鸡蛋", "30天"],
      ["牛奶", "12天"],
    ]);
    const entries = conflictEntries(changes, serverValues);
    expect(entries).toEqual([
      {
        itemName: "牛奶",
        kind: "update",
        expected: "7天",
        draftValue: "10天",
        serverValue: "12天",
      },
    ]);

    const unchanged = conflictEntries(
      changes,
      new Map([
        ["鸡蛋", "30天"],
        ["牛奶", "7天"],
      ]),
    );
    expect(unchanged).toHaveLength(2);
  });

  it("使用服务器最新值重新应用，删除已消失的行，新增改为修改", () => {
    let draft = emptyDraft();
    draft = editShelfLife(draft, "鸡蛋", "30天", "45天");
    draft = editShelfLife(draft, "牛奶", "7天", "10天");
    draft = markDeleted(draft, "豆浆", "2天");
    draft = updateAddition(addAddition(draft, "row-1"), "row-1", {
      itemName: "豆腐",
      shelfLife: "3天",
    });

    const rebased = rebaseDraft(
      draft,
      new Map<string, string | null>([
        ["鸡蛋", "40天"],
        ["牛奶", null],
        ["豆浆", null],
        ["豆腐", "2天"],
      ]),
    );

    expect(draftChanges(rebased)).toEqual([
      { itemName: "鸡蛋", expected: "40天", shelfLife: "45天" },
      { itemName: "牛奶", expected: null, shelfLife: "10天" },
      { itemName: "豆腐", expected: "2天", shelfLife: "3天" },
    ]);
  });

  it("冲突改变操作类型后仍能撤销每一项", () => {
    let draft = editShelfLife(emptyDraft(), "牛奶", "7天", "10天");
    draft = updateAddition(addAddition(draft, "row-1"), "row-1", {
      itemName: "豆腐",
      shelfLife: "3天",
    });
    draft = rebaseDraft(
      draft,
      new Map([
        ["牛奶", null],
        ["豆腐", "2天"],
      ]),
    );
    for (const change of draftChanges(draft)) draft = undoChange(draft, change);
    expect(hasDraftChanges(draft)).toBe(false);
  });

  it("重新载入只放弃冲突项", () => {
    let draft = emptyDraft();
    draft = editShelfLife(draft, "鸡蛋", "30天", "45天");
    draft = editShelfLife(draft, "牛奶", "7天", "10天");
    draft = markDeleted(draft, "豆浆", "2天");

    const next = dropChanges(draft, new Set(["鸡蛋"]));
    expect(next.edits.has("鸡蛋")).toBe(false);
    expect(next.edits.has("牛奶")).toBe(true);
    expect(next.deletions.has("豆浆")).toBe(true);
  });

  it("区分新增、修改和删除", () => {
    expect(
      changeKind({ itemName: "豆腐", expected: null, shelfLife: "3天" }),
    ).toBe("insert");
    expect(
      changeKind({ itemName: "鸡蛋", expected: "30天", shelfLife: "45天" }),
    ).toBe("update");
    expect(
      changeKind({ itemName: "鸡蛋", expected: "30天", shelfLife: null }),
    ).toBe("delete");
  });
});
