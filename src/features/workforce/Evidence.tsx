import type { ReactNode } from "react";

import { useText } from "@/i18n/useText";
import {
  boundaryText,
  issueLabels,
  type AttendanceEntry,
  type Boundary,
  type Issue,
  type Punch,
} from "./attendance";
import { segmentText } from "./schedule";
import { durationText, formatShanghai, punchTimeText } from "./text";
import styles from "./Workforce.module.css";

export function Issues({ issues }: { issues: readonly Issue[] }) {
  const { t } = useText();
  return issues.length ? (
    <div className={styles.actions}>
      {[...new Set(issues)].map((issue) => (
        <span className={styles.badge} key={issue}>
          {t(issueLabels[issue])}
        </span>
      ))}
    </div>
  ) : (
    <span className={styles.muted}>{t("workforce.issue.none")}</span>
  );
}

export function Evidence({
  segments,
  punches,
  day,
  rest = false,
  onGap,
  onReview,
}: Pick<AttendanceEntry, "segments" | "punches"> & {
  day: string;
  rest?: boolean;
  onGap?: (boundary: Boundary) => ReactNode;
  onReview?: (punch: Punch) => ReactNode;
}) {
  const { t, locale } = useText();
  const sorted = [...punches].sort(
    (a, b) => Date.parse(a.at) - Date.parse(b.at),
  );
  const rawCards = sorted.filter(({ source }) => source !== "correction");
  const correctionCards = sorted.filter(
    ({ source }) => source === "correction",
  );
  const cards = (list: readonly Punch[], original: boolean) =>
    list.length ? (
      <ul className={styles.evidenceList}>
        {list.map((punch) => (
          <li key={punch.id} className={styles.reviewSummary}>
            <strong title={formatShanghai(punch.at, locale)}>
              {punchTimeText(punch.at, punch.businessDate, locale, t)}
            </strong>
            <span className={styles.muted}>
              {t("workforce.source." + punch.source)}
              {punch.excluded ? " · " + t("workforce.excluded") : ""}
              {punch.reviewed === true ? " · " + t("workforce.reviewed") : ""}
              {punch.matched ? " · " + boundaryText(punch.matched, t) : ""}
              {punch.businessDate === null && !punch.reviewed && !punch.excluded
                ? " · " + t("workforce.issue.outside")
                : ""}
            </span>
            {punch.reason && <span>{punch.reason}</span>}
            {original && onReview?.(punch)}
          </li>
        ))}
      </ul>
    ) : (
      <p className={styles.muted}>{t("ui.table.empty")}</p>
    );
  return (
    <div className={styles.specimens}>
      <section className={styles.stack}>
        <h3 className={styles.evidenceHeading}>{t("workforce.daySchedule")}</h3>
        {rest ? (
          <p className={styles.muted}>{t("workforce.rest")}</p>
        ) : segments.length ? (
          <ul className={styles.evidenceList}>
            {segments.map((segment) => (
              <li
                key={segment.start + "-" + segment.end}
                className={styles.reviewSummary}
              >
                <strong>{segmentText(segment, t("workforce.nextDay"))}</strong>
                <span>
                  {t("workforce.boundary.start")} ·{" "}
                  {segment.startAt
                    ? punchTimeText(segment.startAt, day, locale, t)
                    : "—"}
                </span>
                <span>
                  {t("workforce.boundary.end")} ·{" "}
                  {segment.endAt
                    ? punchTimeText(segment.endAt, day, locale, t)
                    : "—"}
                </span>
                <Issues issues={segment.issues} />
                {segment.issues.includes("missing_start") &&
                  !segment.startAt &&
                  onGap?.({ minute: segment.start, edge: "start" })}
                {segment.issues.includes("missing_end") &&
                  !segment.endAt &&
                  onGap?.({ minute: segment.end, edge: "end" })}
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>{t("workforce.noShifts")}</p>
        )}
      </section>
      <section className={styles.stack}>
        <h3 className={styles.evidenceHeading}>{t("workforce.rawCards")}</h3>
        {cards(rawCards, true)}
        {!!correctionCards.length && (
          <>
            <h3 className={styles.evidenceHeading}>
              {t("workforce.correctionCards")}
            </h3>
            {cards(correctionCards, false)}
          </>
        )}
      </section>
    </div>
  );
}

export function AttendanceTotals({
  entry,
}: {
  entry: Pick<
    AttendanceEntry,
    "plannedMinutes" | "verifiedMinutes" | "issues" | "unresolved"
  >;
}) {
  const { t } = useText();
  return (
    <dl className={styles.summary}>
      <div>
        <dt>{t("workforce.planned")}</dt>
        <dd>{durationText(entry.plannedMinutes, t)}</dd>
      </div>
      <div>
        <dt>{t("workforce.verified")}</dt>
        <dd>
          {durationText(entry.verifiedMinutes, t)}
          {entry.unresolved && entry.verifiedMinutes !== null
            ? " · " + t("workforce.unverified")
            : ""}
        </dd>
      </div>
      <div>
        <dt>{t("workforce.exceptions")}</dt>
        <dd>
          <Issues issues={entry.issues} />
        </dd>
      </div>
    </dl>
  );
}
