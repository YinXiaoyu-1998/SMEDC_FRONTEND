export interface Segment {
  start: number;
  end: number;
}

export interface Shift {
  employeeUid: string;
  rest: boolean;
  segments: Segment[];
}

export type ShiftChange = {
  employeeUid: string;
  segmentIndex?: number;
  segment: Segment;
};

export const dayMinutes = 24 * 60;
const shanghaiOffset = 8 * 60 * 60 * 1000;

function startOfDate(businessDate: string) {
  return Date.parse(businessDate + "T00:00:00+08:00");
}

export function minuteInDay(businessDate: string, instant: string): number {
  return (Date.parse(instant) - startOfDate(businessDate)) / 60_000;
}

export function shiftDate(businessDate: string, days: number): string {
  return new Date(
    startOfDate(businessDate) + shanghaiOffset + days * dayMinutes * 60_000,
  )
    .toISOString()
    .slice(0, 10);
}

export function clockText(minute: number): string {
  const value = minute % dayMinutes;
  return (
    String(Math.floor(value / 60)).padStart(2, "0") +
    ":" +
    String(value % 60).padStart(2, "0")
  );
}

export function parseClockTime(time: string, nextDay: boolean): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return Number.NaN;
  const [hour, minute] = time.split(":").map(Number) as [number, number];
  return hour * 60 + minute + (nextDay ? dayMinutes : 0);
}

export function minuteText(minute: number, nextDay: string): string {
  return (minute >= dayMinutes ? nextDay + " " : "") + clockText(minute);
}

export function segmentText(segment: Segment, nextDay: string): string {
  return (
    minuteText(segment.start, nextDay) +
    " – " +
    minuteText(segment.end, nextDay)
  );
}

export function duration(segments: readonly Segment[]): number {
  return segments.reduce(
    (total, segment) => total + segment.end - segment.start,
    0,
  );
}

export function staffingAt(shifts: readonly Shift[], minute: number): number {
  return shifts.filter((shift) =>
    shift.segments.some(({ start, end }) => start <= minute && minute < end),
  ).length;
}

export function staffingPeriods(window: Segment, shifts: readonly Shift[]) {
  const boundaries = new Set([window.start, window.end]);
  for (const shift of shifts) {
    for (const { start, end } of shift.segments) {
      if (start > window.start && start < window.end) boundaries.add(start);
      if (end > window.start && end < window.end) boundaries.add(end);
    }
  }
  const markers = [...boundaries].sort((a, b) => a - b);
  return markers.slice(0, -1).map((start, index) => ({
    start,
    end: markers[index + 1]!,
    count: staffingAt(shifts, start),
  }));
}

export function staffWindow(
  shifts: readonly Shift[],
  window: Segment,
): Segment {
  return shifts.reduce<Segment>(
    (bounds, shift) =>
      shift.segments.reduce(
        (range, segment) => ({
          start: Math.min(range.start, segment.start),
          end: Math.max(range.end, segment.end),
        }),
        bounds,
      ),
    window,
  );
}

export function isValidSegment(
  segment: Segment,
  window: Segment,
  otherSegments: readonly Segment[],
): boolean {
  return (
    Number.isInteger(segment.start) &&
    Number.isInteger(segment.end) &&
    segment.start < segment.end &&
    segment.start >= window.start &&
    segment.end <= window.end &&
    !otherSegments.some(
      (other) => other.start < segment.end && other.end > segment.start,
    )
  );
}

export type TimelineGesture =
  | { kind: "draw"; origin: number }
  | { kind: "move"; origin: number; segment: Segment }
  | { kind: "start" | "end"; origin: number; segment: Segment };

const snap = 15;

export function minuteAt(
  clientX: number,
  left: number,
  width: number,
  window: Segment,
): number {
  return (
    window.start + ((clientX - left) / width) * (window.end - window.start)
  );
}

export function gestureSegment(
  gesture: TimelineGesture,
  minute: number,
  window: Segment,
): Segment {
  const round = (value: number) => Math.round(value / snap) * snap;
  const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value));
  const bounded = (value: number) =>
    clamp(round(value), window.start, window.end);
  if (gesture.kind === "draw") {
    const origin = bounded(gesture.origin);
    const current = bounded(minute);
    return { start: Math.min(origin, current), end: Math.max(origin, current) };
  }
  const segment = gesture.segment;
  const delta = round(minute - gesture.origin);
  if (gesture.kind === "move") {
    const start = clamp(
      segment.start + delta,
      window.start,
      window.end - (segment.end - segment.start),
    );
    return { start, end: start + segment.end - segment.start };
  }
  if (gesture.kind === "start") {
    return {
      start: clamp(segment.start + delta, window.start, segment.end - 1),
      end: segment.end,
    };
  }
  return {
    start: segment.start,
    end: clamp(segment.end + delta, segment.start + 1, window.end),
  };
}

export function normalizedShifts(shifts: readonly Shift[]): Shift[] {
  return shifts
    .filter(({ rest, segments }) => rest || segments.length > 0)
    .map((shift) => ({
      ...shift,
      segments: [...shift.segments].sort((a, b) => a.start - b.start),
    }))
    .sort((a, b) => a.employeeUid.localeCompare(b.employeeUid));
}
