import type { WorkforceResult } from "./api";
import { minuteText } from "./schedule";

export type AttendanceEntry = WorkforceResult<"attendance">["entries"][number];
export type Correction = WorkforceResult<"attendance">["corrections"][number];
export type Punch = AttendanceEntry["punches"][number];
export type Issue = AttendanceEntry["issues"][number];
export type Boundary = NonNullable<Punch["matched"]>;
export type DayScope = { enterpriseKey: string; storeId: string; day: string };
export type StoreScope = Omit<DayScope, "day">;

export const issueLabels: Record<Issue, string> = {
  missing_start: "workforce.issue.missing_start",
  missing_end: "workforce.issue.missing_end",
  late: "workforce.issue.late",
  early: "workforce.issue.early",
  unplanned: "workforce.issue.no_shift",
  rest: "workforce.issue.rest",
  extra: "workforce.issue.duplicate",
  ambiguous: "workforce.issue.ambiguous",
  outside: "workforce.issue.outside",
  pending: "workforce.issue.review",
  awaiting: "workforce.issue.waiting",
};

export function boundaryText(boundary: Boundary, t: (key: string) => string) {
  return (
    minuteText(boundary.minute, t("workforce.nextDay")) +
    " · " +
    t("workforce.boundary." + boundary.edge)
  );
}

export function correctionStatus(
  status: Correction["status"],
  t: (key: string) => string,
) {
  return t(
    status === "pending" ? "workforce.pendingStatus" : "workforce." + status,
  );
}
