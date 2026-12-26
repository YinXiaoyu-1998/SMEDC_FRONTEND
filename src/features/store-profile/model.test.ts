import { describe, expect, it } from "vitest";

import type { StoreProfileFields, StoreRentRecord } from "./api";
import {
  attachmentLabel,
  currentRentOf,
  emptyProfileDraft,
  emptyRentDraft,
  formatArea,
  formatBytes,
  formatFloorCount,
  formatRentAmount,
  locationSummary,
  normalizeProfileDraft,
  profileConflictFields,
  profileDraftFrom,
  profileDraftIssues,
  profileSaveBody,
  rentDraftFrom,
  rentDraftIssues,
  rentSaveBody,
  sameProfileDraft,
  sortRentHistory,
  type ProfileDraft,
} from "./model";

const scope = {
  enterpriseKey: "ent-1",
  storeId: "7f31ac52-b329-4647-8e7e-c103ac448a03",
  expectedVersion: "3",
};

const profile: StoreProfileFields = {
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
  entranceNote: "地铁 A 口直行",
  latitude: "22.5430960",
  longitude: "113.9530410",
  coordinateSystem: "gcj02",
};

function rent(
  id: string,
  effectiveFrom: string,
  rentPerSqmDay: string,
  note: string | null = null,
): StoreRentRecord {
  return { id, effectiveFrom, rentPerSqmDay, note, voidedAt: null };
}

describe("租金与面积显示", () => {
  it("租金 0 显示为 0，不标注自有，也不估算月租", () => {
    expect(formatRentAmount("0")).toBe("0");
    expect(formatRentAmount("0.0000")).toBe("0");
    expect(formatRentAmount("3.5000")).toBe("3.5");
    expect(formatRentAmount("3.5678")).toBe("3.5678");
    expect(formatRentAmount("12")).toBe("12");
  });

  it("面积保留两位小数，缺失值显示占位而不是 0", () => {
    expect(formatArea("120.5")).toBe("120.50");
    expect(formatArea(null)).toBe("—");
    expect(formatFloorCount(null)).toBe("—");
    expect(formatFloorCount(2)).toBe("2");
  });

  it("当前租金取生效日不晚于今天的最新记录", () => {
    const records = [
      rent("r1", "2025-01-01", "0.0000"),
      rent("r2", "2025-07-01", "3.5000"),
      rent("r3", "2027-01-01", "4.0000"),
    ];
    expect(currentRentOf(records, "2026-12-25")?.id).toBe("r2");
    expect(currentRentOf(records, "2025-03-01")?.id).toBe("r1");
    expect(currentRentOf([], "2026-12-25")).toBeNull();
    expect(sortRentHistory(records).map((record) => record.id)).toEqual([
      "r3",
      "r2",
      "r1",
    ]);
  });

  it("作废记录不参与生效计算", () => {
    expect(
      currentRentOf(
        [
          {
            ...rent("old", "2024-02-02", "2"),
            voidedAt: "2026-01-01T00:00:00Z",
          },
        ],
        "2024-02-02",
      ),
    ).toBeNull();
  });
});

describe("资料草稿", () => {
  it("空值保持为空，不把未知当 0", () => {
    const draft = profileDraftFrom(null);
    expect(draft).toEqual(emptyProfileDraft);
    const body = profileSaveBody(draft, scope);
    expect(body).not.toHaveProperty("buildingAreaM2");
    expect(body.floorCount).toBeNull();
    expect(body.coordinateSystem).toBeNull();
    expect(body.expectedVersion).toBe("3");
  });

  it("服务端值转草稿再转回载荷保持一致", () => {
    const draft = profileDraftFrom(profile);
    expect(draft.floorCount).toBe("2");
    expect(draft.coordinateSystem).toBe("gcj02");
    const body = profileSaveBody(draft, scope);
    expect(body).not.toHaveProperty("usableAreaM2");
    expect(body.floorCount).toBe(2);
    expect(body.latitude).toBe("22.5430960");
    expect(profileDraftIssues(draft, scope)).toEqual({});
  });

  it("首次写入传 null 版本，修剪空白后比较有效改动", () => {
    const draft = profileDraftFrom(profile);
    expect(
      profileSaveBody(draft, { ...scope, expectedVersion: null })
        .expectedVersion,
    ).toBeNull();
    const padded: ProfileDraft = { ...draft, city: " 深圳市 " };
    expect(normalizeProfileDraft(padded)).toEqual(draft);
    expect(sameProfileDraft(padded, draft)).toBe(true);
    expect(sameProfileDraft({ ...draft, city: "广州市" }, draft)).toBe(false);
  });

  it("校验层数与坐标三元组", () => {
    const draft = profileDraftFrom(profile);
    expect(
      profileDraftIssues({ ...draft, floorCount: "0" }, scope).floorCount,
    ).toBe("storeProfile.invalid.floorCount");
    expect(
      profileDraftIssues({ ...draft, latitude: "" }, scope).coordinateSystem,
    ).toBe("storeProfile.invalid.coordinateTriple");
    expect(
      profileDraftIssues({ ...draft, coordinateSystem: "" }, scope).latitude,
    ).toBe("storeProfile.invalid.coordinateTriple");
    expect(
      profileDraftIssues({ ...draft, latitude: "91.0" }, scope).latitude,
    ).toBe("storeProfile.invalid.latitude");
    expect(
      profileDraftIssues({ ...draft, longitude: "-181" }, scope).longitude,
    ).toBe("storeProfile.invalid.longitude");
    expect(
      profileDraftIssues(
        { ...draft, latitude: "", longitude: "", coordinateSystem: "" },
        scope,
      ),
    ).toEqual({});
  });

  it("冲突面板只列出真正改写的字段", () => {
    const draft = { ...profileDraftFrom(profile), city: "广州市" };
    const fields = profileConflictFields(profile, draft);
    expect(fields).toEqual([
      {
        key: "city",
        labelKey: "storeProfile.field.city",
        serverValue: "深圳市",
        draftValue: "广州市",
      },
    ]);
    expect(profileConflictFields(null, emptyProfileDraft)).toEqual([]);
  });
});

describe("租金草稿", () => {
  it("新增默认今天，更正带上记录 id", () => {
    const draft = emptyRentDraft("2026-12-25");
    expect(draft.id).toBeNull();
    expect(draft.effectiveFrom).toBe("2026-12-25");
    const body = rentSaveBody(
      { ...draft, rentPerSqmDay: "3.5", note: " 续租 " },
      scope,
    );
    expect(body).toEqual({
      enterpriseKey: "ent-1",
      storeId: scope.storeId,
      expectedVersion: "3",
      rentPerSqmDay: "3.5",
      effectiveFrom: "2026-12-25",
      note: "续租",
    });
    const correction = rentDraftFrom(rent("r1", "2025-01-01", "0", "免租期"));
    expect(rentSaveBody(correction, scope).id).toBe("r1");
  });

  it("单价、生效日与备注按契约校验", () => {
    const draft = emptyRentDraft("2026-12-25");
    expect(
      rentDraftIssues({ ...draft, rentPerSqmDay: "" }, scope).rentPerSqmDay,
    ).toBe("storeProfile.invalid.rentPerSqmDay");
    expect(
      rentDraftIssues({ ...draft, rentPerSqmDay: "1.23456" }, scope)
        .rentPerSqmDay,
    ).toBe("storeProfile.invalid.rentPerSqmDay");
    expect(
      rentDraftIssues(
        { ...draft, rentPerSqmDay: "0", effectiveFrom: "" },
        scope,
      ).effectiveFrom,
    ).toBe("storeProfile.invalid.effectiveFrom");
    expect(rentDraftIssues({ ...draft, rentPerSqmDay: "0" }, scope)).toEqual(
      {},
    );
  });
});

describe("列表位置", () => {
  it("位置摘要按语言拼接，缺失时为空", () => {
    expect(locationSummary(profile, "zh")).toEqual({
      region: "广东省深圳市南山区",
      street: "科技园路 1 号 · 示例广场",
    });
    expect(locationSummary(profile, "en").region).toBe(
      "广东省, 深圳市, 南山区",
    );
    expect(locationSummary(null, "zh")).toEqual({ region: "", street: "" });
  });
});

describe("附件显示", () => {
  it("标题缺省用原文件名，大小按单位显示", () => {
    const attachment = {
      id: "att-1",
      kind: "floor_plan" as const,
      title: null,
      originalFileName: "plan.pdf",
      contentType: "application/pdf" as const,
      byteSize: 2048,
      checksumSha256: "a".repeat(64),
      createdAt: "2026-12-25T02:00:00.000Z",
    };
    expect(attachmentLabel(attachment)).toBe("plan.pdf");
    expect(attachmentLabel({ ...attachment, title: "1F 平面图" })).toBe(
      "1F 平面图",
    );
    expect(formatBytes(2048)).toBe("2.00 KiB");
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(-1)).toBe("—");
  });
});
