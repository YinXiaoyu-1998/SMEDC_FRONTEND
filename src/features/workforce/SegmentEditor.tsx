import { useState, type RefObject } from "react";

import { useText } from "@/i18n/useText";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { ActionButton } from "@/ui/ActionButton";
import { Field } from "@/ui/Field";
import {
  clockText,
  dayMinutes,
  isValidSegment,
  parseClockTime,
  type Segment,
} from "./schedule";
import type { ScheduleEmployee } from "./Timeline";
import styles from "./Workforce.module.css";

export function SegmentEditor({
  employee,
  initial,
  window,
  otherSegments,
  returnFocusRef,
  onClose,
  onApply,
  onRemove,
}: {
  employee: ScheduleEmployee;
  initial: Segment | undefined;
  window: Segment;
  otherSegments: readonly Segment[];
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onApply: (segment: Segment) => void;
  onRemove: () => void;
}) {
  const { t } = useText();
  const start = initial?.start ?? window.start;
  const end = initial?.end ?? Math.min(start + 60, window.end);
  const [startClock, setStartClock] = useState(clockText(start));
  const [endClock, setEndClock] = useState(clockText(end));
  const [startNextDay, setStartNextDay] = useState(start >= dayMinutes);
  const [endNextDay, setEndNextDay] = useState(end >= dayMinutes);
  const segment = {
    start: parseClockTime(startClock, startNextDay),
    end: parseClockTime(endClock, endNextDay),
  };
  const valid = isValidSegment(segment, window, otherSegments);
  return (
    <FormDrawer
      open
      title={t(initial ? "workforce.editSegment" : "workforce.addSegment")}
      subtitle={employee.name}
      returnFocusRef={returnFocusRef}
      onClose={onClose}
      onSubmit={() => onApply(segment)}
      submitLabel={t("workforce.applySegment")}
      saveDisabled={!valid}
      submitting={false}
    >
      <div className={styles.fields}>
        <Field label={t("workforce.startDay")}>
          <select
            value={String(startNextDay)}
            onChange={(event) =>
              setStartNextDay(event.currentTarget.value === "true")
            }
          >
            <option value="false">{t("workforce.sameDay")}</option>
            <option value="true">{t("workforce.nextDay")}</option>
          </select>
        </Field>
        <Field label={t("workforce.segmentStart")} required>
          <input
            type="time"
            value={startClock}
            onChange={(event) => setStartClock(event.currentTarget.value)}
          />
        </Field>
      </div>
      <div className={styles.fields}>
        <Field label={t("workforce.endDay")}>
          <select
            value={String(endNextDay)}
            onChange={(event) =>
              setEndNextDay(event.currentTarget.value === "true")
            }
          >
            <option value="false">{t("workforce.sameDay")}</option>
            <option value="true">{t("workforce.nextDay")}</option>
          </select>
        </Field>
        <Field label={t("workforce.segmentEnd")} required>
          <input
            type="time"
            value={endClock}
            onChange={(event) => setEndClock(event.currentTarget.value)}
          />
        </Field>
      </div>
      {!valid && (
        <p className={styles.error} role="status">
          {t("workforce.invalidSegment")}
        </p>
      )}
      {initial && (
        <ActionButton
          label={t("workforce.removeSegment")}
          variant="danger"
          onRun={onRemove}
        />
      )}
    </FormDrawer>
  );
}
