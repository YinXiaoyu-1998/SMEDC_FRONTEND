import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useText } from "@/i18n/useText";
import { Panel } from "@/features/permissions/panel";
import { ActionButton } from "@/ui/ActionButton";
import { Field } from "@/ui/Field";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { PageSection } from "@/ui/PageSection";
import { stableSerialize } from "@/ui/stableSerialize";
import {
  commandWorkforce,
  contextQueryKey,
  isUnconfirmedWorkforceCommand,
  isWorkforceAccessError,
  isWorkforceConflict,
  useWorkforceQuery,
  type WorkforceClient,
} from "./api";
import { CorrectionDetails, RequestCorrection } from "./Corrections";
import { AttendanceTotals, Evidence } from "./Evidence";
import {
  boundaryText,
  correctionStatus,
  type AttendanceEntry,
  type Boundary,
  type DayScope,
  type Issue,
  type Punch,
} from "./attendance";
import { WorkforceError, WorkforceReadState } from "./Feedback";
import { dayMinutes, minuteInDay, shiftDate } from "./schedule";
import { formatShanghai } from "./text";
import styles from "./Workforce.module.css";

const filters = [
  { value: "missing", issues: ["missing_start", "missing_end"] },
  { value: "no_shift", issues: ["unplanned"] },
  { value: "rest", issues: ["rest"] },
  { value: "late", issues: ["late"] },
  { value: "early", issues: ["early"] },
  { value: "duplicate", issues: ["extra"] },
  { value: "review", issues: ["ambiguous", "outside", "pending"] },
] satisfies { value: string; issues: Issue[] }[];

export function AttendancePage({
  client,
  scope,
  selectedRequest,
  selectedEmployee,
}: {
  client: WorkforceClient;
  scope: DayScope;
  selectedRequest: string | null;
  selectedEmployee?: string | null;
}) {
  const { t } = useText();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const [employee, setEmployee] = useState(selectedEmployee ?? "");
  const [request, setRequest] = useState<string | null>(selectedRequest);
  const [gap, setGap] = useState<{
    entry: AttendanceEntry;
    boundary: Boundary;
  } | null>(null);
  const [review, setReview] = useState<{
    employeeUid: string;
    punchId: string;
  } | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const query = useWorkforceQuery(client, { action: "attendance", ...scope });
  const data = query.isError ? undefined : query.data;
  const knownRequest = data?.corrections.find(({ id }) => id === request);
  const reviewingEntry = data?.entries.find(
    ({ employeeUid }) => employeeUid === review?.employeeUid,
  );
  const reviewingPunch = reviewingEntry?.punches.find(
    ({ id }) => id === review?.punchId,
  );
  const refresh = async () => {
    const result = await query.refetch();
    if (isWorkforceAccessError(result.error))
      void queryClient.invalidateQueries({ queryKey: contextQueryKey(client) });
  };
  const wanted = filters.find(({ value }) => value === filter)?.issues;
  const entries = (data?.entries ?? []).filter(
    (entry) =>
      (!employee || employee === entry.employeeUid) &&
      (wanted === undefined ||
        wanted.some((issue) => entry.issues.includes(issue))),
  );
  const remember = () => {
    if (document.activeElement instanceof HTMLButtonElement)
      opener.current = document.activeElement;
  };

  return (
    <PageSection
      title={t("workforce.attendance")}
      actions={
        <ActionButton
          label={t("workforce.refresh")}
          variant="secondary"
          busy={query.isFetching}
          onRun={() => void refresh()}
        />
      }
    >
      <WorkforceReadState
        pending={query.isPending}
        error={query.error}
        fetching={query.isFetching}
        retry={() => void refresh()}
      >
        {data && (
          <>
            <div className={styles.fields}>
              <Field label={t("workforce.employee")}>
                <select
                  value={employee}
                  onChange={(event) => setEmployee(event.currentTarget.value)}
                >
                  <option value="">{t("workforce.allEmployees")}</option>
                  {data.entries.map(({ employeeUid, name }) => (
                    <option key={employeeUid} value={employeeUid}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("workforce.exceptions")}>
                <select
                  value={filter}
                  onChange={(event) => setFilter(event.currentTarget.value)}
                >
                  <option value="">{t("workforce.allExceptions")}</option>
                  {filters.map(({ value }) => (
                    <option key={value} value={value}>
                      {t("workforce.issue." + value)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {!entries.length ? (
              <p className={styles.muted}>{t("workforce.noRows")}</p>
            ) : (
              <ul className={styles.list}>
                {entries.map((entry) => {
                  const requests = data.corrections.filter(
                    ({ employeeUid }) => employeeUid === entry.employeeUid,
                  );
                  return (
                    <li key={entry.employeeUid} className={styles.shiftCard}>
                      <header>
                        <strong>{entry.name}</strong>
                        <span className={styles.muted}>
                          {entry.departmentName}
                        </span>
                      </header>
                      <AttendanceTotals entry={entry} />
                      <Evidence
                        day={scope.day}
                        segments={entry.segments}
                        punches={entry.punches}
                        rest={entry.rest}
                        onGap={(boundary) => {
                          const pending = requests.find(
                            (record) =>
                              record.status === "pending" &&
                              record.minute === boundary.minute &&
                              record.edge === boundary.edge,
                          );
                          return (
                            <ActionButton
                              label={
                                pending
                                  ? t("workforce.approval")
                                  : t("workforce.recordCorrection")
                              }
                              variant="secondary"
                              onRun={() => {
                                remember();
                                if (pending) setRequest(pending.id);
                                else setGap({ entry, boundary });
                              }}
                            />
                          );
                        }}
                        onReview={(punch) => (
                          <ActionButton
                            label={t("workforce.reviewCard")}
                            variant="secondary"
                            onRun={() => {
                              remember();
                              setReview({
                                employeeUid: entry.employeeUid,
                                punchId: punch.id,
                              });
                            }}
                          />
                        )}
                      />
                      {!!requests.length && (
                        <div className={styles.actions}>
                          {requests.map((record) => (
                            <ActionButton
                              key={record.id}
                              label={
                                boundaryText(record, t) +
                                " · " +
                                correctionStatus(record.status, t)
                              }
                              variant="ghost"
                              onRun={() => {
                                remember();
                                setRequest(record.id);
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {knownRequest && (
              <Panel
                open
                title={t("workforce.approval")}
                onRequestClose={() => setRequest(null)}
                returnFocusRef={opener}
              >
                <CorrectionDetails
                  client={client}
                  scope={scope}
                  correction={knownRequest}
                  onSaved={refresh}
                />
              </Panel>
            )}
            {gap && (
              <RequestCorrection
                client={client}
                enterpriseKey={scope.enterpriseKey}
                day={scope.day}
                version={data.version}
                boundary={gap.boundary}
                forEmployee={{
                  employeeUid: gap.entry.employeeUid,
                  storeId: scope.storeId,
                }}
                name={gap.entry.name}
                onClose={() => setGap(null)}
                onSaved={refresh}
                returnFocusRef={opener}
              />
            )}
            {reviewingEntry && reviewingPunch && (
              <ReviewPunch
                key={reviewingPunch.id}
                client={client}
                scope={scope}
                version={data.version}
                entry={reviewingEntry}
                punch={reviewingPunch}
                onClose={() => setReview(null)}
                onSaved={refresh}
                opener={opener}
              />
            )}
          </>
        )}
      </WorkforceReadState>
    </PageSection>
  );
}

function ReviewPunch({
  client,
  scope,
  version,
  entry,
  punch,
  onClose,
  onSaved,
  opener,
}: {
  client: WorkforceClient;
  scope: DayScope;
  version: number;
  entry: AttendanceEntry;
  punch: Punch;
  onClose: () => void;
  onSaved: () => Promise<void>;
  opener: React.RefObject<HTMLButtonElement | null>;
}) {
  const { t, locale } = useText();
  const match = punch.matched;
  const supportsAcknowledgement =
    !punch.excluded &&
    (entry.rest ||
      entry.segments.length === 0 ||
      (match !== null &&
        entry.segments.some(
          (segment) =>
            segment[match.edge] === match.minute &&
            segment.issues.includes(match.edge === "start" ? "late" : "early"),
        )));
  const [kind, setKind] = useState<
    "acknowledge" | "exclude" | "reset" | "assign"
  >(
    punch.excluded || punch.reviewed
      ? "reset"
      : supportsAcknowledgement
        ? "acknowledge"
        : "exclude",
  );
  const [assignPreviousDay, setAssignPreviousDay] = useState(false);
  const [assignment, setAssignment] = useState<{
    boundaryKey: string;
    version: number;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const snapshot = stableSerialize({
    version,
    punch,
    segments: entry.segments,
  });
  const [baseSnapshot] = useState(snapshot);
  const stale = snapshot !== baseSnapshot;
  const previousDay = shiftDate(scope.day, -1);
  const localMinute = minuteInDay(scope.day, punch.at);
  const canAssignPreviousDay =
    punch.businessDate === null &&
    previousDay >= "1000-01-01" &&
    localMinute >= 0 &&
    localMinute < dayMinutes;
  const usePreviousDay =
    kind === "assign" && canAssignPreviousDay && assignPreviousDay;
  const previous = useWorkforceQuery(
    client,
    { ...scope, action: "attendance", day: previousDay },
    usePreviousDay,
  );
  const previousEntry = previous.isError
    ? undefined
    : previous.data?.entries.find(
        ({ employeeUid }) => employeeUid === entry.employeeUid,
      );
  const targetVersion = usePreviousDay ? previous.data?.version : version;
  const targetSegments = usePreviousDay
    ? (previousEntry?.segments ?? [])
    : entry.segments;
  const boundaries: Boundary[] = targetSegments.flatMap((segment) => [
    { edge: "start", minute: segment.start },
    { edge: "end", minute: segment.end },
  ]);
  const boundaryKey = ({ edge, minute }: Boundary) => edge + "-" + minute;
  const boundary = boundaries.find(
    (item) => boundaryKey(item) === assignment?.boundaryKey,
  );
  const selectedBoundaryIsCurrent =
    boundary !== undefined && assignment?.version === targetVersion;
  const validAssignment =
    selectedBoundaryIsCurrent &&
    (!usePreviousDay || (!previous.isError && !previous.isFetching));
  const valid =
    reason.trim().length > 0 &&
    (kind !== "assign" || validAssignment) &&
    (kind !== "acknowledge" || supportsAcknowledgement) &&
    !stale &&
    !isWorkforceConflict(error) &&
    !isUnconfirmedWorkforceCommand(error) &&
    !isWorkforceAccessError(error);
  const submit = async () => {
    const review =
      kind === "assign"
        ? boundary === undefined
          ? null
          : { kind, ...boundary }
        : { kind };
    if (
      !valid ||
      lock.current ||
      review === null ||
      targetVersion === undefined
    )
      return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await commandWorkforce(client, {
        ...scope,
        action: "review_punch",
        day: usePreviousDay ? previousDay : scope.day,
        punchId: punch.id,
        reason: reason.trim(),
        expectedVersion: targetVersion,
        review,
      });
      await onSaved();
      onClose();
    } catch (caught) {
      setError(caught);
      if (isWorkforceAccessError(caught)) await onSaved();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <FormDrawer
      open
      title={t("workforce.reviewCard")}
      subtitle={entry.name + " · " + formatShanghai(punch.at, locale)}
      returnFocusRef={opener}
      onClose={() => {
        if (!busy) onClose();
      }}
      onSubmit={() => void submit()}
      saveDisabled={!valid}
      submitting={busy}
    >
      <Field label={t("workforce.reviewAction")}>
        <select
          value={kind}
          disabled={busy}
          onChange={(event) => {
            const next = event.currentTarget.value;
            if (
              next === "reset" ||
              next === "assign" ||
              next === "exclude" ||
              next === "acknowledge"
            ) {
              setKind(next);
              setAssignment(null);
            }
          }}
        >
          {supportsAcknowledgement && (
            <option value="acknowledge">{t("workforce.markReviewed")}</option>
          )}
          <option value="exclude">{t("workforce.excludeCard")}</option>
          <option value="reset">{t("workforce.resetMatch")}</option>
          {(entry.segments.length > 0 || canAssignPreviousDay) && (
            <option value="assign">{t("workforce.assignCard")}</option>
          )}
        </select>
      </Field>
      {kind === "acknowledge" && (
        <p className={styles.muted}>{t("workforce.acknowledgementHint")}</p>
      )}
      {kind === "assign" && (
        <>
          {canAssignPreviousDay && (
            <Field label={t("workforce.assignmentDate")}>
              <select
                value={assignPreviousDay ? previousDay : scope.day}
                onChange={(event) => {
                  setAssignPreviousDay(
                    event.currentTarget.value === previousDay,
                  );
                  setAssignment(null);
                }}
                disabled={busy}
              >
                <option value={scope.day}>{scope.day}</option>
                <option value={previousDay}>{previousDay}</option>
              </select>
            </Field>
          )}
          <WorkforceReadState
            pending={usePreviousDay && previous.isPending}
            error={usePreviousDay ? previous.error : null}
            fetching={previous.isFetching}
            retry={() => void previous.refetch()}
          >
            {boundaries.length > 0 && targetVersion !== undefined ? (
              <Field label={t("workforce.assignmentBoundary")} required>
                <select
                  value={
                    selectedBoundaryIsCurrent
                      ? (assignment?.boundaryKey ?? "")
                      : ""
                  }
                  onChange={(event) => {
                    const selected = event.currentTarget.value;
                    setAssignment(
                      selected
                        ? { boundaryKey: selected, version: targetVersion }
                        : null,
                    );
                  }}
                  disabled={busy || (usePreviousDay && previous.isFetching)}
                >
                  <option value="">{t("workforce.selectBoundary")}</option>
                  {boundaries.map((item) => (
                    <option value={boundaryKey(item)} key={boundaryKey(item)}>
                      {boundaryText(item, t)}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <p className={styles.muted}>
                {t("workforce.noAssignmentBoundaries")}
              </p>
            )}
            {assignment && !selectedBoundaryIsCurrent && (
              <p className={styles.error} role="alert">
                {t("workforce.error.conflict")}
              </p>
            )}
          </WorkforceReadState>
        </>
      )}
      <Field label={t("workforce.reason")} required>
        <textarea
          value={reason}
          required
          maxLength={500}
          disabled={busy}
          onChange={(event) => setReason(event.currentTarget.value)}
        />
      </Field>
      <WorkforceError error={error} />
      {stale && (
        <p className={styles.error} role="alert">
          {t("workforce.error.conflict")}
        </p>
      )}
    </FormDrawer>
  );
}
