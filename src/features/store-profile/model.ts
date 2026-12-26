import {
  storeProfilesRentSaveBodySchema,
  storeProfilesSaveBodySchema,
  type StoreProfilesRentSaveBody,
  type StoreProfilesSaveBody,
} from "@/api/generated/contract";
import type { Locale } from "@/i18n/text";
import { stableSerialize } from "@/ui/stableSerialize";

import type {
  CoordinateSystem,
  StoreAttachment,
  StoreProfileFields,
  StoreProfileItem,
  StoreRentRecord,
} from "./api";

/** 抽屉里的资料草稿：全部按字符串保存，空串表示清空该字段，不把未知当 0。 */
export interface ProfileDraft {
  readonly buildingAreaM2: string;
  readonly usableAreaM2: string;
  readonly floorCount: string;
  readonly province: string;
  readonly city: string;
  readonly district: string;
  readonly streetAddress: string;
  readonly buildingName: string;
  readonly floorLabel: string;
  readonly unitLabel: string;
  readonly entranceNote: string;
  readonly latitude: string;
  readonly longitude: string;
  readonly coordinateSystem: "" | CoordinateSystem;
}

export const emptyProfileDraft: ProfileDraft = {
  buildingAreaM2: "",
  usableAreaM2: "",
  floorCount: "",
  province: "",
  city: "",
  district: "",
  streetAddress: "",
  buildingName: "",
  floorLabel: "",
  unitLabel: "",
  entranceNote: "",
  latitude: "",
  longitude: "",
  coordinateSystem: "",
};

export const coordinateSystems: readonly {
  readonly value: CoordinateSystem;
  readonly labelKey: string;
}[] = [
  { value: "gcj02", labelKey: "storeProfile.coordinate.gcj02" },
  { value: "bd09", labelKey: "storeProfile.coordinate.bd09" },
  { value: "wgs84", labelKey: "storeProfile.coordinate.wgs84" },
];

/** 字段 → 文案键：表格、抽屉、冲突面板共用同一套标签。 */
export const profileFieldLabelKeys: Readonly<Record<string, string>> = {
  buildingAreaM2: "storeProfile.field.buildingArea",
  usableAreaM2: "storeProfile.field.usableArea",
  floorCount: "storeProfile.field.floorCount",
  province: "storeProfile.field.province",
  city: "storeProfile.field.city",
  district: "storeProfile.field.district",
  streetAddress: "storeProfile.field.streetAddress",
  buildingName: "storeProfile.field.buildingName",
  floorLabel: "storeProfile.field.floorLabel",
  unitLabel: "storeProfile.field.unitLabel",
  entranceNote: "storeProfile.field.entranceNote",
  latitude: "storeProfile.field.latitude",
  longitude: "storeProfile.field.longitude",
  coordinateSystem: "storeProfile.field.coordinateSystem",
};

export function profileDraftFrom(
  profile: StoreProfileFields | null,
): ProfileDraft {
  if (profile === null) return emptyProfileDraft;
  return {
    buildingAreaM2: profile.buildingAreaM2 ?? "",
    usableAreaM2: profile.usableAreaM2 ?? "",
    floorCount: profile.floorCount === null ? "" : String(profile.floorCount),
    province: profile.province ?? "",
    city: profile.city ?? "",
    district: profile.district ?? "",
    streetAddress: profile.streetAddress ?? "",
    buildingName: profile.buildingName ?? "",
    floorLabel: profile.floorLabel ?? "",
    unitLabel: profile.unitLabel ?? "",
    entranceNote: profile.entranceNote ?? "",
    latitude: profile.latitude ?? "",
    longitude: profile.longitude ?? "",
    coordinateSystem: profile.coordinateSystem ?? "",
  };
}

export function normalizeProfileDraft(draft: ProfileDraft): ProfileDraft {
  return {
    buildingAreaM2: draft.buildingAreaM2.trim(),
    usableAreaM2: draft.usableAreaM2.trim(),
    floorCount: draft.floorCount.trim(),
    province: draft.province.trim(),
    city: draft.city.trim(),
    district: draft.district.trim(),
    streetAddress: draft.streetAddress.trim(),
    buildingName: draft.buildingName.trim(),
    floorLabel: draft.floorLabel.trim(),
    unitLabel: draft.unitLabel.trim(),
    entranceNote: draft.entranceNote.trim(),
    latitude: draft.latitude.trim(),
    longitude: draft.longitude.trim(),
    coordinateSystem: draft.coordinateSystem,
  };
}

export interface ProfileScope {
  readonly enterpriseKey: string;
  readonly storeId: string;
  readonly expectedVersion: string | null;
}

function nullableText(value: string): string | null {
  return value === "" ? null : value;
}

/** 组装契约载荷；数字保持十进制字符串，避免浮点改写精度。 */
export function profileSaveBody(
  draft: ProfileDraft,
  scope: ProfileScope,
): StoreProfilesSaveBody {
  const normalized = normalizeProfileDraft(draft);
  const floorCount = normalized.floorCount;
  return {
    enterpriseKey: scope.enterpriseKey,
    storeId: scope.storeId,
    expectedVersion: scope.expectedVersion,
    buildingAreaM2: nullableText(normalized.buildingAreaM2),
    usableAreaM2: nullableText(normalized.usableAreaM2),
    floorCount: floorCount === "" ? null : Number(floorCount),
    province: nullableText(normalized.province),
    city: nullableText(normalized.city),
    district: nullableText(normalized.district),
    streetAddress: nullableText(normalized.streetAddress),
    buildingName: nullableText(normalized.buildingName),
    floorLabel: nullableText(normalized.floorLabel),
    unitLabel: nullableText(normalized.unitLabel),
    entranceNote: nullableText(normalized.entranceNote),
    latitude: nullableText(normalized.latitude),
    longitude: nullableText(normalized.longitude),
    coordinateSystem:
      normalized.coordinateSystem === "" ? null : normalized.coordinateSystem,
  };
}

export function sameProfileDraft(
  left: ProfileDraft,
  right: ProfileDraft,
): boolean {
  return (
    stableSerialize(normalizeProfileDraft(left)) ===
    stableSerialize(normalizeProfileDraft(right))
  );
}

/**
 * 校验先用契约 schema 保证与服务端一致，再补契约无法表达的三元组规则：
 * 纬度、经度、坐标系必须一起填或一起留空。返回字段 → 文案键。
 */
export function profileDraftIssues(
  draft: ProfileDraft,
  scope: ProfileScope,
): Readonly<Record<string, string>> {
  const normalized = normalizeProfileDraft(draft);
  const issues: Record<string, string> = {};
  const parsed = storeProfilesSaveBodySchema.safeParse(
    profileSaveBody(normalized, scope),
  );
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field in profileFieldLabelKeys && issues[field] === undefined) {
        issues[field] = `storeProfile.invalid.${field}`;
      }
    }
  }
  const coordinateParts = [
    normalized.latitude,
    normalized.longitude,
    normalized.coordinateSystem,
  ];
  const filled = coordinateParts.filter((part) => part !== "").length;
  if (filled !== 0 && filled !== coordinateParts.length) {
    for (const field of ["latitude", "longitude", "coordinateSystem"]) {
      issues[field] = "storeProfile.invalid.coordinateTriple";
    }
  }
  if (
    normalized.latitude !== "" &&
    Math.abs(Number(normalized.latitude)) > 90
  ) {
    issues.latitude = "storeProfile.invalid.latitude";
  }
  if (
    normalized.longitude !== "" &&
    Math.abs(Number(normalized.longitude)) > 180
  ) {
    issues.longitude = "storeProfile.invalid.longitude";
  }
  return issues;
}

export interface RentDraft {
  readonly id: string | null;
  readonly rentPerSqmDay: string;
  readonly effectiveFrom: string;
  readonly note: string;
}

export function emptyRentDraft(today: string): RentDraft {
  return { id: null, rentPerSqmDay: "", effectiveFrom: today, note: "" };
}

export function rentDraftFrom(record: StoreRentRecord): RentDraft {
  return {
    id: record.id,
    rentPerSqmDay: record.rentPerSqmDay,
    effectiveFrom: record.effectiveFrom,
    note: record.note ?? "",
  };
}

export function rentSaveBody(
  draft: RentDraft,
  scope: ProfileScope,
): StoreProfilesRentSaveBody {
  const note = draft.note.trim();
  return {
    enterpriseKey: scope.enterpriseKey,
    storeId: scope.storeId,
    expectedVersion: scope.expectedVersion,
    ...(draft.id === null ? {} : { id: draft.id }),
    rentPerSqmDay: draft.rentPerSqmDay.trim(),
    effectiveFrom: draft.effectiveFrom,
    note: note === "" ? null : note,
  };
}

export function rentDraftIssues(
  draft: RentDraft,
  scope: ProfileScope,
): Readonly<Record<string, string>> {
  const issues: Record<string, string> = {};
  const parsed = storeProfilesRentSaveBodySchema.safeParse(
    rentSaveBody(draft, scope),
  );
  if (parsed.success) return issues;
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? "");
    if (
      ["rentPerSqmDay", "effectiveFrom", "note"].includes(field) &&
      issues[field] === undefined
    ) {
      issues[field] = `storeProfile.invalid.${field}`;
    }
  }
  return issues;
}

/** 租金 0 就是 0：不推断自有、免租，也不估算月租总额。 */
export function formatRentAmount(value: string): string {
  if (!value.includes(".")) return value;
  const trimmed = value.replace(/0+$/, "").replace(/\.$/, "");
  return trimmed === "" || trimmed === "-" ? "0" : trimmed;
}

export function formatArea(value: string | null): string {
  return value === null ? "—" : Number(value).toFixed(2);
}

export function formatFloorCount(value: number | null): string {
  return value === null ? "—" : String(value);
}

export function sortRentHistory(
  records: readonly StoreRentRecord[],
): StoreRentRecord[] {
  return [...records].sort((left, right) =>
    right.effectiveFrom.localeCompare(left.effectiveFrom),
  );
}

/** 当前租金＝生效日不晚于今天的最新记录；未来生效的记录不冒充当前租金。 */
export function currentRentOf(
  records: readonly StoreRentRecord[],
  today: string,
): StoreRentRecord | null {
  return (
    sortRentHistory(records).find((record) => record.effectiveFrom <= today) ??
    null
  );
}

export function upsertRentRecord(
  records: readonly StoreRentRecord[],
  next: StoreRentRecord,
): StoreRentRecord[] {
  return records.some((record) => record.id === next.id)
    ? records.map((record) => (record.id === next.id ? next : record))
    : [...records, next];
}

export function locationSummary(
  profile: StoreProfileFields | null,
  locale: Locale,
): { readonly region: string; readonly street: string } {
  if (profile === null) return { region: "", street: "" };
  const parts = [profile.province, profile.city, profile.district].filter(
    (part): part is string => part !== null && part !== "",
  );
  const street = [profile.streetAddress, profile.buildingName]
    .filter((part): part is string => part !== null && part !== "")
    .join(locale === "zh" ? " · " : ", ");
  return {
    region: parts.join(locale === "zh" ? "" : ", "),
    street,
  };
}

export function searchStoreProfiles(
  items: readonly StoreProfileItem[],
  needle: string,
): StoreProfileItem[] {
  const trimmed = needle.trim().toLowerCase();
  if (trimmed === "") return [...items];
  return items.filter(
    (item) =>
      item.officialName.toLowerCase().includes(trimmed) ||
      item.storeId.toLowerCase().includes(trimmed),
  );
}

/** 契约没有总数字段：范围摘要只统计已读取的门店，加载更多后同步增长。 */
export function scopeCounts(items: readonly StoreProfileItem[]): {
  readonly readable: number;
  readonly writable: number;
} {
  return {
    readable: items.length,
    writable: items.filter((item) => item.canWrite).length,
  };
}

export function attachmentLabel(attachment: StoreAttachment): string {
  return attachment.title ?? attachment.originalFileName;
}

const sizeUnits = [
  { unit: "GiB", size: 1024 * 1024 * 1024 },
  { unit: "MiB", size: 1024 * 1024 },
  { unit: "KiB", size: 1024 },
  { unit: "B", size: 1 },
] as const;

export function formatBytes(bytes: number): string {
  if (!Number.isSafeInteger(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 B";
  const match = sizeUnits.find((entry) => bytes >= entry.size) ?? sizeUnits[3];
  const value = bytes / match.size;
  return `${match.size === 1 ? String(bytes) : value.toFixed(2)} ${match.unit}`;
}

export function todayDateString(now: Date = new Date()): string {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export interface ProfileConflictField {
  readonly key: string;
  readonly labelKey: string;
  readonly serverValue: string;
  readonly draftValue: string;
}

function displayValue(value: string): string {
  return value === "" ? "—" : value;
}

/** 冲突面板只并列真正被改写的字段，服务端值与我的草稿都不静默覆盖。 */
export function profileConflictFields(
  server: StoreProfileFields | null,
  draft: ProfileDraft,
): ProfileConflictField[] {
  const serverDraft = profileDraftFrom(server);
  const normalized = normalizeProfileDraft(draft);
  return Object.keys(profileFieldLabelKeys)
    .filter((key) => {
      const field = key as keyof ProfileDraft;
      return serverDraft[field] !== normalized[field];
    })
    .map((key) => {
      const field = key as keyof ProfileDraft;
      return {
        key,
        labelKey: profileFieldLabelKeys[key]!,
        serverValue: displayValue(serverDraft[field]),
        draftValue: displayValue(normalized[field]),
      };
    });
}
