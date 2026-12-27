import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { Button } from "@/ui/Button";
import {
  clockText,
  dayMinutes,
  gestureSegment,
  isValidSegment,
  minuteAt,
  segmentText,
  staffingPeriods,
  type Segment,
  type Shift,
  type ShiftChange,
  type TimelineGesture,
} from "./schedule";
import styles from "./Workforce.module.css";

export interface ScheduleEmployee {
  employeeUid: string;
  name: string;
  department: string | null;
}

function position(segment: Segment, bounds: Segment): CSSProperties {
  const total = bounds.end - bounds.start;
  return {
    insetInlineStart: ((segment.start - bounds.start) / total) * 100 + "%",
    inlineSize: ((segment.end - segment.start) / total) * 100 + "%",
  };
}

interface ActiveGesture {
  pointerId: number;
  startX: number;
  gesture: TimelineGesture;
  segmentIndex?: number;
}

function ShiftRail({
  employee,
  shift,
  bounds,
  window,
  locked,
  onChange,
  onEdit,
  onInvalid,
}: {
  employee: ScheduleEmployee;
  shift: Shift;
  bounds: Segment;
  window: Segment;
  locked: boolean;
  onChange: (change: ShiftChange) => void;
  onEdit: (index: number) => void;
  onInvalid: () => void;
}) {
  const { t } = useText();
  const active = useRef<ActiveGesture | null>(null);
  const [preview, setPreview] = useState<Segment | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | undefined>();
  const translate = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return minuteAt(event.clientX, rect.left, rect.width, bounds);
  };

  const begin = (event: PointerEvent<HTMLDivElement>) => {
    if (
      locked ||
      shift.rest ||
      event.button !== 0 ||
      event.pointerType === "touch" ||
      active.current !== null
    )
      return;
    if (!(event.target instanceof HTMLElement)) return;
    const target = event.target.closest<HTMLElement>("[data-segment]");
    const segmentIndex = target ? Number(target.dataset.segment) : undefined;
    const segment =
      segmentIndex === undefined ? undefined : shift.segments[segmentIndex];
    const origin = translate(event);
    if (
      !segment &&
      (origin < window.start ||
        origin >= window.end ||
        shift.segments.length >= 12)
    )
      return;
    const handle = event.target.dataset.handle;
    const kind = handle === "start" || handle === "end" ? handle : "move";
    const gesture: TimelineGesture = segment
      ? { kind, origin, segment }
      : { kind: "draw", origin };
    active.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      gesture,
      ...(segmentIndex === undefined ? {} : { segmentIndex }),
    };
    setActiveIndex(segmentIndex);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const update = (event: PointerEvent<HTMLDivElement>) => {
    const drag = active.current;
    if (drag?.pointerId !== event.pointerId) return;
    if (Math.abs(event.clientX - drag.startX) < 3 && preview === null) return;
    setPreview(gestureSegment(drag.gesture, translate(event), window));
  };

  const reset = () => {
    active.current = null;
    setActiveIndex(undefined);
    setPreview(null);
  };

  const end = (event: PointerEvent<HTMLDivElement>) => {
    const drag = active.current;
    if (drag?.pointerId !== event.pointerId) return;
    reset();
    if (locked) return;
    if (Math.abs(event.clientX - drag.startX) < 3) {
      if (drag.gesture.kind === "move" && drag.segmentIndex !== undefined)
        onEdit(drag.segmentIndex);
      return;
    }
    const segment = gestureSegment(drag.gesture, translate(event), window);
    const others = shift.segments.filter(
      (_, index) => index !== drag.segmentIndex,
    );
    if (!isValidSegment(segment, window, others)) {
      onInvalid();
      return;
    }
    onChange({
      employeeUid: employee.employeeUid,
      ...(drag.segmentIndex === undefined
        ? {}
        : { segmentIndex: drag.segmentIndex }),
      segment,
    });
  };

  return (
    <div
      className={styles.rail}
      style={
        {
          "--hour-width": 6000 / (bounds.end - bounds.start) + "%",
        } as CSSProperties
      }
      onPointerDown={begin}
      onPointerMove={update}
      onPointerUp={end}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
    >
      <div className={styles.workingRail} style={position(window, bounds)} />
      {shift.rest && (
        <span className={styles.offRail}>{t("workforce.rest")}</span>
      )}
      {shift.segments.map((segment, index) => (
        <button
          type="button"
          key={segment.start + "-" + segment.end}
          data-segment={index}
          data-preview-hidden={
            (preview !== null && activeIndex === index) || undefined
          }
          className={styles.segment}
          style={position(segment, bounds)}
          aria-label={
            employee.name +
            " · " +
            t("workforce.editSegment") +
            " · " +
            segmentText(segment, t("workforce.nextDay"))
          }
          disabled={locked}
          onClick={(event) => {
            if (
              event.detail === 0 ||
              ("pointerType" in event.nativeEvent &&
                event.nativeEvent.pointerType === "touch")
            )
              onEdit(index);
          }}
        >
          <span
            className={styles.startHandle}
            data-handle="start"
            aria-hidden="true"
          />
          <span className={styles.segmentCaption}>
            {segmentText(segment, t("workforce.nextDay"))}
          </span>
          <span
            className={styles.endHandle}
            data-handle="end"
            aria-hidden="true"
          />
        </button>
      ))}
      {preview && (
        <span
          className={styles.gesturePreview}
          style={position(preview, bounds)}
          aria-hidden="true"
        >
          {segmentText(preview, t("workforce.nextDay"))}
        </span>
      )}
    </div>
  );
}

export function Timeline({
  employees,
  shifts,
  window,
  bounds,
  locked,
  onChange,
  onEdit,
  onInvalid,
}: {
  employees: readonly ScheduleEmployee[];
  shifts: readonly Shift[];
  window: Segment;
  bounds: Segment;
  locked: boolean;
  onChange: (change: ShiftChange) => void;
  onEdit: (employee: ScheduleEmployee, index: number) => void;
  onInvalid: () => void;
}) {
  const { t, locale } = useText();
  const markers = [bounds.start];
  for (
    let hour = Math.floor(bounds.start / 60) * 60 + 60;
    hour < bounds.end;
    hour += 60
  )
    if (hour - bounds.start >= 90 && bounds.end - hour >= 90)
      markers.push(hour);
  markers.push(bounds.end);
  const shiftsById = new Map(shifts.map((shift) => [shift.employeeUid, shift]));
  const staffing = staffingPeriods(window, shifts);
  return (
    <div className={styles.timelineArea}>
      <p className={styles.muted}>{t("workforce.scheduleHint")}</p>
      <div
        className={styles.timelineScroll}
        tabIndex={0}
        aria-label={t("workforce.schedule")}
      >
        <div
          className={styles.timeline}
          style={
            {
              "--timeline-rail-width":
                Math.max(
                  9,
                  ((bounds.end - bounds.start) / 60) *
                    (locale === "en" ? 3.8 : 2.75),
                ) + "rem",
            } as CSSProperties
          }
        >
          <div className={styles.timelineCaption}>
            {t("workforce.employee")}
          </div>
          <div className={styles.axis} aria-hidden="true">
            {markers.map((minute) => (
              <span
                key={minute}
                className={styles.axisTick}
                style={position({ start: minute, end: minute }, bounds)}
              >
                {minute >= dayMinutes && <span>{t("workforce.nextDay")}</span>}
                <b>{clockText(minute)}</b>
              </span>
            ))}
          </div>
          <div className={styles.timelineCaption}>
            {t("workforce.staffing")}
          </div>
          <div className={styles.staffing}>
            {staffing.map((period) => (
              <span
                key={period.start}
                style={position(period, bounds)}
                title={
                  segmentText(period, t("workforce.nextDay")) +
                  " · " +
                  formatMessage(t("workforce.people"), period)
                }
              >
                <span aria-hidden="true">{period.count}</span>
                <span className="visually-hidden">
                  {segmentText(period, t("workforce.nextDay")) +
                    " · " +
                    formatMessage(t("workforce.people"), period)}
                </span>
              </span>
            ))}
          </div>
          {employees.map((employee) => {
            const shift = shiftsById.get(employee.employeeUid) ?? {
              employeeUid: employee.employeeUid,
              rest: false,
              segments: [],
            };
            return (
              <div className={styles.timelineRow} key={employee.employeeUid}>
                <div className={styles.timelineEmployee}>
                  <strong>{employee.name}</strong>
                  <span>
                    {employee.department ?? t("workforce.noDepartment")}
                    {shift.rest ? " · " + t("workforce.rest") : ""}
                  </span>
                </div>
                <ShiftRail
                  employee={employee}
                  shift={shift}
                  bounds={bounds}
                  window={window}
                  locked={locked}
                  onChange={onChange}
                  onEdit={(index) => onEdit(employee, index)}
                  onInvalid={onInvalid}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ShiftActions({
  employee,
  shift,
  disabled,
  onEdit,
  onRest,
}: {
  employee: ScheduleEmployee;
  shift: Shift;
  disabled: boolean;
  onEdit: (index?: number) => void;
  onRest: () => void;
}) {
  const { t } = useText();
  return (
    <div className={styles.actions}>
      {shift.segments.map((segment, index) => (
        <Button
          variant="secondary"
          key={segment.start + "-" + segment.end}
          aria-label={
            employee.name +
            " · " +
            t("workforce.editSegment") +
            " · " +
            segmentText(segment, t("workforce.nextDay"))
          }
          disabled={disabled}
          onClick={() => onEdit(index)}
        >
          {segmentText(segment, t("workforce.nextDay"))}
        </Button>
      ))}
      <Button
        variant="secondary"
        disabled={disabled || shift.rest || shift.segments.length >= 12}
        onClick={() => onEdit()}
        aria-label={employee.name + " · " + t("workforce.addSegment")}
      >
        {t("workforce.addSegment")}
      </Button>
      <Button
        variant="ghost"
        disabled={disabled}
        onClick={onRest}
        aria-label={
          employee.name +
          " · " +
          t(shift.rest ? "workforce.clearRest" : "workforce.markRest")
        }
      >
        {t(shift.rest ? "workforce.clearRest" : "workforce.markRest")}
      </Button>
    </div>
  );
}
