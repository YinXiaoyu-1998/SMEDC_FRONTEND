import { describe, expect, it } from "vitest";
import {
  gestureSegment,
  isValidSegment,
  minuteAt,
  minuteInDay,
  minuteText,
  parseClockTime,
  staffingPeriods,
} from "./schedule";

describe("business-day schedule", () => {
  const overnight = { start: 480, end: 1620 };
  it("converts civil time to minutes relative to the Shanghai opening date", () => {
    expect(minuteInDay("2026-12-31", "2026-12-31T18:16:00Z")).toBe(1576);
    expect(minuteText(1576, "Next day")).toBe("Next day 02:16");
    expect(parseClockTime("02:16", true)).toBe(1576);
    expect(parseClockTime("24:00", false)).toBeNaN();
  });
  it("draws in reverse and uses the viewport position of a scrolled rail", () => {
    const origin = minuteAt(540, -200, 1140, overnight);
    const current = minuteAt(400, -200, 1140, overnight);
    expect(
      gestureSegment({ kind: "draw", origin }, current, overnight),
    ).toEqual({
      start: 1080,
      end: 1215,
    });
  });
  it("moves and resizes segments, preserving duration on move", () => {
    const segment = { start: 1080, end: 1320 };
    expect(
      gestureSegment({ kind: "move", origin: 1210, segment }, 1600, overnight),
    ).toEqual({ start: 1380, end: 1620 });
    expect(
      gestureSegment({ kind: "start", origin: 1080, segment }, 1000, overnight),
    ).toEqual({ start: 1005, end: 1320 });
    expect(
      gestureSegment({ kind: "end", origin: 1320, segment }, 1408, overnight),
    ).toEqual({ start: 1080, end: 1410 });
  });
  it("keeps schedule segments inside an authorized business window and allows touching boundaries", () => {
    const existing = [
      { start: 540, end: 840 },
      { start: 1020, end: 1320 },
    ];
    expect(isValidSegment({ start: 840, end: 1020 }, overnight, existing)).toBe(
      true,
    );
    expect(isValidSegment({ start: 840, end: 1035 }, overnight, existing)).toBe(
      false,
    );
    expect(
      isValidSegment({ start: 1590, end: 1630 }, overnight, existing),
    ).toBe(false);
  });
  it("counts staffing across exact shift boundaries without double counting employees", () => {
    const shifts = [
      {
        employeeUid: "a",
        rest: false,
        segments: [
          { start: 480, end: 540 },
          { start: 540, end: 600 },
        ],
      },
      { employeeUid: "b", rest: false, segments: [{ start: 555, end: 600 }] },
    ];
    expect(staffingPeriods({ start: 480, end: 615 }, shifts)).toEqual([
      { start: 480, end: 540, count: 1 },
      { start: 540, end: 555, count: 1 },
      { start: 555, end: 600, count: 2 },
      { start: 600, end: 615, count: 0 },
    ]);
  });
});
