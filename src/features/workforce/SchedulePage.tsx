import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import { PageSection } from "@/ui/PageSection";
import { stableSerialize } from "@/ui/stableSerialize";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  commandWorkforce,
  contextQueryKey,
  isUnconfirmedWorkforceCommand,
  isWorkforceAccessError,
  isWorkforceConflict,
  readWorkforce,
  useWorkforceQuery,
  type WorkforceClient,
  type WorkforceResult,
} from "./api";
import { WorkforceError, WorkforceReadState } from "./Feedback";
import {
  duration,
  isValidSegment,
  normalizedShifts,
  segmentText,
  shiftDate,
  staffWindow,
  staffingPeriods,
  type Segment,
  type Shift,
  type ShiftChange,
} from "./schedule";
import { SegmentEditor } from "./SegmentEditor";
import { ShiftActions, Timeline, type ScheduleEmployee } from "./Timeline";
import { durationText, formatShanghai } from "./text";
import styles from "./Workforce.module.css";

type StoreScope = { enterpriseKey: string; storeId: string };
type DayScope = StoreScope & { day: string };
type Schedule = WorkforceResult<"schedule">;
type EditTarget = { employee: ScheduleEmployee; segmentIndex?: number };
type Skipped = { employeeUid: string; reason: "unavailable" | "window" };
const empty: readonly Shift[] = [];
const copy = (shifts: readonly Shift[]) => normalizedShifts(shifts);

function same(a: readonly Shift[], b: readonly Shift[]) {
  return stableSerialize(copy(a)) === stableSerialize(copy(b));
}

function reusable(shifts: readonly Shift[], data: Schedule) {
  const employees = new Set(
    data.employees.map(({ employeeUid }) => employeeUid),
  );
  const skipped: Skipped[] = [];
  const accepted: Shift[] = [];
  for (const shift of shifts) {
    if (!employees.has(shift.employeeUid)) {
      skipped.push({ employeeUid: shift.employeeUid, reason: "unavailable" });
    } else {
      const segments = shift.segments.filter((segment, index) =>
        isValidSegment(segment, data.window, shift.segments.slice(0, index)),
      );
      if (segments.length !== shift.segments.length)
        skipped.push({ employeeUid: shift.employeeUid, reason: "window" });
      if (segments.length || shift.rest) accepted.push({ ...shift, segments });
    }
  }
  return { shifts: accepted, skipped };
}

function shiftText(shift: Shift | undefined, t: (key: string) => string) {
  if (shift?.rest) return t("workforce.rest");
  return shift?.segments.length
    ? shift.segments
        .map((segment) => segmentText(segment, t("workforce.nextDay")))
        .join(" / ")
    : t("workforce.unassigned");
}

function diff(
  before: readonly Shift[],
  after: readonly Shift[],
  employeeNames: ReadonlyMap<string, string>,
  t: (key: string) => string,
) {
  const prev = new Map(before.map((shift) => [shift.employeeUid, shift]));
  const next = new Map(after.map((shift) => [shift.employeeUid, shift]));
  return [...new Set([...prev.keys(), ...next.keys()])].flatMap((uid) => {
    const serverValue = shiftText(prev.get(uid), t);
    const draftValue = shiftText(next.get(uid), t);
    return serverValue === draftValue
      ? []
      : [
          {
            key: uid,
            label: employeeNames.get(uid) ?? uid,
            serverValue,
            draftValue,
          },
        ];
  });
}

function ShiftDiff({
  changes,
  beforeLabel,
  afterLabel,
}: {
  changes: ReturnType<typeof diff>;
  beforeLabel: string;
  afterLabel: string;
}) {
  const { t } = useText();
  if (!changes.length) return <p>{t("workforce.noChanges")}</p>;
  return (
    <ul className={styles.list}>
      {changes.map(({ key, label, serverValue, draftValue }) => (
        <li key={key} className={styles.reviewSummary}>
          <strong>{label}</strong>
          <dl className={styles.summary}>
            <div>
              <dt>{beforeLabel}</dt>
              <dd>{serverValue}</dd>
            </div>
            <div>
              <dt>{afterLabel}</dt>
              <dd>{draftValue}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function SchedulePage({
  client,
  scope,
  onDirtyChange,
}: {
  client: WorkforceClient;
  scope: DayScope;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const query = useWorkforceQuery(client, { action: "schedule", ...scope });
  return (
    <WorkforceReadState
      pending={query.isPending}
      error={query.error}
      fetching={query.isFetching}
      retry={() => void query.refetch()}
    >
      {query.data && (
        <ScheduleEditor
          client={client}
          scope={scope}
          data={query.data}
          fetching={query.isFetching}
          refresh={async () => (await query.refetch()).data}
          onDirtyChange={onDirtyChange}
        />
      )}
    </WorkforceReadState>
  );
}

function ScheduleEditor({
  client,
  scope,
  data,
  fetching,
  refresh,
  onDirtyChange,
}: {
  client: WorkforceClient;
  scope: DayScope;
  data: Schedule;
  fetching: boolean;
  refresh: () => Promise<Schedule | undefined>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const { t, locale } = useText();
  const queryClient = useQueryClient();
  const [history, setHistory] = useState<{
    previous: Shift[][];
    current: Shift[];
    next: Shift[][];
    expectedVersion: number;
  } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [lockedUnknown, setLockedUnknown] = useState(false);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const saves = useRef(false);
  const [target, setTarget] = useState<EditTarget | null>(null);
  const editorFocus = useRef<HTMLButtonElement>(null);
  const [restTarget, setRestTarget] = useState<ScheduleEmployee | null>(null);
  const [templateId, setTemplateId] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [revision, setRevision] = useState<Schedule | null>(null);
  const [revisionId, setRevisionId] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [revisionLoading, setRevisionLoading] = useState(false);

  const baseline = data.draft ?? data.published ?? empty;
  const current = history?.current ?? baseline;
  const dirty = !same(current, baseline);
  const expectedVersion = history?.expectedVersion ?? data.version;
  const leavingWouldDiscard = dirty || target !== null;
  useEffect(() => {
    onDirtyChange(leavingWouldDiscard);
    return () => onDirtyChange(false);
  }, [leavingWouldDiscard, onDirtyChange]);
  const conflict =
    history !== null && dirty && expectedVersion !== data.version;
  const invalid = current.some((shift) =>
    shift.segments.some(
      (segment, index) =>
        !isValidSegment(segment, data.window, shift.segments.slice(0, index)),
    ),
  );
  const employeeNames = new Map(
    data.employees.map(({ employeeUid, name }) => [employeeUid, name]),
  );
  const unavailable = current.filter(
    ({ employeeUid }) => !employeeNames.has(employeeUid),
  );
  const hasUnavailable = unavailable.length > 0;
  const departments = [
    ...new Map(
      data.employees.map(({ departmentId, departmentName }) => [
        departmentId,
        departmentName,
      ]),
    ),
  ];
  const search = employeeSearch.trim().toLocaleLowerCase();
  const roster = data.employees
    .filter(
      (employee) =>
        (!department || department === employee.departmentId) &&
        (!search || employee.name.toLocaleLowerCase().includes(search)),
    )
    .map(({ employeeUid, name, departmentName }) => ({
      employeeUid,
      name,
      department: departmentName || null,
    }));
  const edited = current.find(
    (shift) => shift.employeeUid === target?.employee.employeeUid,
  );
  const windowChanged =
    data.publishedWindow !== null &&
    (data.window.version !== data.publishedWindow.version ||
      data.window.start !== data.publishedWindow.start ||
      data.window.end !== data.publishedWindow.end);
  const bounds = staffWindow(current, data.window);
  const publishedDiff = diff(
    data.published ?? empty,
    current,
    employeeNames,
    t,
  );
  const draftToPublish =
    data.draft !== null &&
    (data.published === null || !same(data.draft, data.published));
  const totalMinutes = current.reduce(
    (total, shift) => total + duration(shift.segments),
    0,
  );

  const onError = async (caught: unknown) => {
    setError(caught);
    if (isWorkforceAccessError(caught))
      void queryClient.invalidateQueries({ queryKey: contextQueryKey(client) });
    if (isUnconfirmedWorkforceCommand(caught)) setLockedUnknown(true);
    if (isWorkforceConflict(caught) || isWorkforceAccessError(caught))
      await refresh();
  };
  const change = (next: readonly Shift[]) => {
    if (same(next, current)) return;
    const revised = copy(next);
    setHistory({
      expectedVersion: dirty ? expectedVersion : data.version,
      previous: [...(history?.previous ?? []), copy(current)],
      current: revised,
      next: [],
    });
    setNotice("");
    setError(null);
  };
  const travel = (direction: "undo" | "redo") => {
    if (!history) return;
    const list = direction === "undo" ? history.previous : history.next;
    const selection = list.at(-1);
    if (selection === undefined) return;
    setHistory({
      ...history,
      previous:
        direction === "undo"
          ? list.slice(0, -1)
          : [...history.previous, history.current],
      current: selection,
      next:
        direction === "undo"
          ? [...history.next, history.current]
          : list.slice(0, -1),
    });
    setNotice("");
    setError(null);
  };
  const setShift = (shift: Shift) =>
    change([
      ...current.filter(({ employeeUid }) => employeeUid !== shift.employeeUid),
      shift,
    ]);
  const updateSegment = ({
    employeeUid,
    segmentIndex,
    segment,
  }: ShiftChange) => {
    const shift = current.find((row) => row.employeeUid === employeeUid);
    const segments = [...(shift?.segments ?? [])];
    if (segmentIndex === undefined) segments.push(segment);
    else segments[segmentIndex] = segment;
    setShift({ employeeUid, rest: false, segments });
  };
  const editSegment = (employee: ScheduleEmployee, segmentIndex?: number) => {
    if (document.activeElement instanceof HTMLButtonElement)
      editorFocus.current = document.activeElement;
    setTarget({
      employee,
      ...(segmentIndex === undefined ? {} : { segmentIndex }),
    });
  };
  const clearDraft = () => {
    setHistory(null);
    setError(null);
    setLockedUnknown(false);
  };
  const saveDraft = async () => {
    if (saves.current) return;
    saves.current = true;
    setSaving(true);
    setError(null);
    try {
      await commandWorkforce(client, {
        ...scope,
        action: "save_draft",
        shifts: copy(current),
        expectedVersion: data.version,
      });
      await refresh();
      clearDraft();
      setNotice(t("workforce.savedDraft"));
    } catch (caught) {
      await onError(caught);
    } finally {
      saves.current = false;
      setSaving(false);
    }
  };
  const publishFlow = useConfirmFlow({
    prepare: () => ({
      ...scope,
      action: "publish" as const,
      expectedVersion: data.version,
      windowVersion: data.window.version,
    }),
    submit: async (body) => {
      try {
        await commandWorkforce(client, body);
        await refresh();
        clearDraft();
        setNotice(t("workforce.published"));
      } catch (caught) {
        await onError(caught);
        throw caught;
      }
    },
  });
  const transferFlow = useConfirmFlow({
    prepare: async () => {
      if (transferSource.current === "lastWeek") {
        const previous = await readWorkforce(client, {
          action: "schedule",
          ...scope,
          day: shiftDate(scope.day, -7),
        });
        return reusable(previous.published ?? previous.draft ?? empty, data);
      }
      const template = data.templates.find(({ id }) => id === templateId);
      return reusable(template?.shifts ?? empty, data);
    },
    submit: ({ shifts }: ReturnType<typeof reusable>) => change(shifts),
  });
  const transferSource = useRef<"lastWeek" | "template">("lastWeek");
  const [transferAction, setTransferAction] = useState<"lastWeek" | "template">(
    "lastWeek",
  );
  const requestTransfer = (source: typeof transferSource.current) => {
    transferSource.current = source;
    setTransferAction(source);
    void transferFlow.request();
  };
  const templateFlow = useConfirmFlow({
    prepare: () => ({ shifts: copy(current) }),
    submit: async ({ shifts }) => {
      try {
        await commandWorkforce(client, {
          enterpriseKey: scope.enterpriseKey,
          storeId: scope.storeId,
          action: "save_template",
          name: templateName.trim(),
          shifts,
        });
        await refresh();
        setNotice(t("workforce.templateSaved"));
      } catch (caught) {
        await onError(caught);
        throw caught;
      }
    },
  });
  const restFlow = useConfirmFlow({
    prepare: () => restEmployee.current,
    submit: (employee) => {
      if (employee)
        setShift({
          employeeUid: employee.employeeUid,
          rest: true,
          segments: [],
        });
    },
  });
  const restEmployee = useRef<ScheduleEmployee | null>(null);
  const markRest = (employee: ScheduleEmployee) => {
    const shift = current.find(
      (item) => item.employeeUid === employee.employeeUid,
    );
    if (shift?.rest || !shift?.segments.length) {
      setShift({
        employeeUid: employee.employeeUid,
        rest: !shift?.rest,
        segments: [],
      });
      return;
    }
    restEmployee.current = employee;
    setRestTarget(employee);
    void restFlow.request();
  };
  const viewRevision = async () => {
    if (!revisionId || revisionLoading) return;
    setRevisionLoading(true);
    setError(null);
    try {
      setRevision(
        await readWorkforce(client, {
          action: "schedule",
          ...scope,
          revision: Number(revisionId),
        }),
      );
    } catch (caught) {
      await onError(caught);
    } finally {
      setRevisionLoading(false);
    }
  };
  const locked =
    fetching ||
    saving ||
    lockedUnknown ||
    publishFlow.isSubmitting ||
    templateFlow.isSubmitting ||
    transferFlow.isPreparing;
  const canPublish =
    !locked &&
    !dirty &&
    !invalid &&
    !hasUnavailable &&
    !conflict &&
    (data.draft !== null || data.published !== null) &&
    (publishedDiff.length > 0 || windowChanged || data.published === null);

  return (
    <div className={styles.stack}>
      <PageSection
        title={t("workforce.schedule")}
        actions={
          <>
            <ActionButton
              label={t("workforce.undo")}
              variant="secondary"
              disabled={locked || !history?.previous.length}
              onRun={() => travel("undo")}
            />
            <ActionButton
              label={t("workforce.redo")}
              variant="secondary"
              disabled={locked || !history?.next.length}
              onRun={() => travel("redo")}
            />
            <ActionButton
              label={t("workforce.saveDraft")}
              variant="secondary"
              busy={saving}
              disabled={
                locked || !dirty || conflict || invalid || hasUnavailable
              }
              onRun={() => void saveDraft()}
            />
            <ActionButton
              label={t(
                data.published ? "workforce.republish" : "workforce.publish",
              )}
              busy={publishFlow.isSubmitting}
              disabled={!canPublish}
              onRun={() => void publishFlow.request()}
            />
          </>
        }
      >
        <dl className={styles.summary}>
          <div>
            <dt>{t("workforce.businessWindow")}</dt>
            <dd>{segmentText(data.window, t("workforce.nextDay"))}</dd>
          </div>
          <div>
            <dt>{t("workforce.totalPlanned")}</dt>
            <dd>{durationText(totalMinutes, t)}</dd>
          </div>
          <div>
            <dt>{t("workforce.status")}</dt>
            <dd>
              {t(
                dirty
                  ? "workforce.unsaved"
                  : draftToPublish
                    ? "workforce.draftToPublish"
                    : data.published
                      ? "workforce.published"
                      : "workforce.unpublished",
              )}
            </dd>
          </div>
        </dl>
        {windowChanged && (
          <p className={styles.badge} role="status">
            {t("workforce.businessWindowChanged")}
          </p>
        )}
        {(dirty || draftToPublish) && data.published !== null && (
          <p className={styles.muted}>{t("workforce.draftSeparate")}</p>
        )}
        {notice && (
          <p role="status" className={styles.success}>
            {notice}
          </p>
        )}
        {invalid && (
          <p role="alert" className={styles.error}>
            {t("workforce.invalidSegment")}
          </p>
        )}
        <WorkforceError error={error} />
        {lockedUnknown && (
          <ActionButton
            label={t("workforce.refresh")}
            busy={fetching}
            onRun={() =>
              void refresh().then((next) => {
                if (!next) return;
                setLockedUnknown(false);
                setError(null);
                if (same(next.draft ?? next.published ?? empty, current))
                  clearDraft();
              })
            }
          />
        )}
        {conflict && (
          <ConflictPanel
            fields={diff(baseline, current, employeeNames, t)}
            onReload={clearDraft}
            onResubmit={() => void saveDraft()}
            disabled={locked || invalid || hasUnavailable}
          />
        )}
        {hasUnavailable && (
          <div className={styles.reviewSummary}>
            <p role="status">{t("workforce.unavailableShifts")}</p>
            <ul className={styles.list}>
              {unavailable.map((shift) => (
                <li key={shift.employeeUid} className={styles.actions}>
                  <span>
                    {shift.employeeUid} · {shiftText(shift, t)}
                  </span>
                  <ActionButton
                    label={t("workforce.removeUnavailableShift")}
                    aria-label={
                      t("workforce.removeUnavailableShift") +
                      " · " +
                      shift.employeeUid
                    }
                    variant="secondary"
                    disabled={locked}
                    onRun={() =>
                      change(
                        current.filter(
                          ({ employeeUid }) =>
                            employeeUid !== shift.employeeUid,
                        ),
                      )
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
        {!!data.employees.length && (
          <div className={styles.fields}>
            <Field label={t("workforce.employeeSearch")}>
              <input
                type="search"
                value={employeeSearch}
                onChange={(event) =>
                  setEmployeeSearch(event.currentTarget.value)
                }
              />
            </Field>
            <Field label={t("workforce.department")}>
              <select
                value={department}
                onChange={(event) => setDepartment(event.currentTarget.value)}
              >
                <option value="">{t("workforce.allDepartments")}</option>
                {departments.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name || t("workforce.noDepartment")}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}
        {!roster.length ? (
          <p className={styles.muted}>
            {t(
              data.employees.length
                ? "workforce.noMatchingEmployees"
                : "workforce.noRoster",
            )}
          </p>
        ) : (
          <>
            <Timeline
              employees={roster}
              shifts={current}
              window={data.window}
              bounds={bounds}
              locked={locked}
              onChange={updateSegment}
              onEdit={editSegment}
              onInvalid={() => {
                setNotice("");
                setError("WORKFORCE_INVALID");
              }}
            />
            <details className={styles.mobileStaffing}>
              <summary>{t("workforce.staffing")}</summary>
              <ul className={styles.evidenceList}>
                {staffingPeriods(data.window, current).map((period) => (
                  <li key={period.start}>
                    {segmentText(period, t("workforce.nextDay"))} ·{" "}
                    {formatMessage(t("workforce.people"), period)}
                  </li>
                ))}
              </ul>
            </details>
            <ul className={styles.shiftListBreakpoint + " " + styles.list}>
              {roster.map((employee) => {
                const shift = current.find(
                  (item) => item.employeeUid === employee.employeeUid,
                ) ?? {
                  employeeUid: employee.employeeUid,
                  rest: false,
                  segments: [],
                };
                return (
                  <li className={styles.shiftCard} key={employee.employeeUid}>
                    <header>
                      <strong>{employee.name}</strong>
                      <span className={styles.muted}>
                        {employee.department ?? t("workforce.noDepartment")}
                      </span>
                      <span>
                        {shift.segments.length
                          ? durationText(duration(shift.segments), t)
                          : shiftText(shift, t)}
                      </span>
                    </header>
                    <ShiftActions
                      employee={employee}
                      shift={shift}
                      disabled={locked}
                      onEdit={(index) => editSegment(employee, index)}
                      onRest={() => markRest(employee)}
                    />
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </PageSection>
      <PageSection title={t("workforce.template")}>
        <div className={styles.actions}>
          <ActionButton
            label={t("workforce.copyWeek")}
            variant="secondary"
            disabled={locked}
            busy={transferFlow.isPreparing && transferAction === "lastWeek"}
            onRun={() => requestTransfer("lastWeek")}
          />
          <Field label={t("workforce.selectTemplate")}>
            <select
              value={templateId}
              disabled={locked}
              onChange={(event) => setTemplateId(event.currentTarget.value)}
            >
              <option value="">{t("workforce.selectTemplate")}</option>
              {data.templates.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <ActionButton
            label={t("workforce.loadTemplate")}
            variant="secondary"
            busy={transferFlow.isPreparing && transferAction === "template"}
            disabled={locked || !templateId}
            onRun={() => requestTransfer("template")}
          />
          <ActionButton
            label={t("workforce.saveTemplate")}
            variant="secondary"
            disabled={locked || !current.length || invalid || hasUnavailable}
            onRun={() => {
              setTemplateName("");
              void templateFlow.request();
            }}
          />
        </div>
        {!transferFlow.open && <WorkforceError error={transferFlow.error} />}
      </PageSection>
      {!!data.revisions.length && (
        <PageSection title={t("workforce.publishedHistory")}>
          <div className={styles.actions}>
            <Field label={t("workforce.previous")}>
              <select
                value={revisionId}
                onChange={(event) => {
                  setRevisionId(event.currentTarget.value);
                  setRevision(null);
                }}
                disabled={revisionLoading}
              >
                <option value="">{t("workforce.selectRevision")}</option>
                {data.revisions.map(({ version, publishedAt, publishedBy }) => (
                  <option key={version} value={version}>
                    {formatShanghai(publishedAt, locale)} · {publishedBy}
                  </option>
                ))}
              </select>
            </Field>
            <ActionButton
              label={t("workforce.openEvidence")}
              disabled={!revisionId}
              busy={revisionLoading}
              variant="secondary"
              onRun={() => void viewRevision()}
            />
          </div>
          {revision && (
            <>
              {revision.publishedWindow && (
                <p>
                  {segmentText(
                    revision.publishedWindow,
                    t("workforce.nextDay"),
                  )}
                </p>
              )}
              <ul className={styles.list}>
                {(revision.published ?? empty).map((shift) => (
                  <li key={shift.employeeUid}>
                    {revision.employees.find(
                      ({ employeeUid }) => employeeUid === shift.employeeUid,
                    )?.name ?? shift.employeeUid}{" "}
                    · {shiftText(shift, t)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </PageSection>
      )}
      {target && (
        <SegmentEditor
          employee={target.employee}
          initial={
            target.segmentIndex === undefined
              ? undefined
              : edited?.segments[target.segmentIndex]
          }
          window={data.window}
          otherSegments={
            edited?.segments.filter(
              (_, index) => index !== target.segmentIndex,
            ) ?? []
          }
          returnFocusRef={editorFocus}
          onClose={() => setTarget(null)}
          onApply={(segment: Segment) => {
            updateSegment({
              employeeUid: target.employee.employeeUid,
              segment,
              ...(target.segmentIndex === undefined
                ? {}
                : { segmentIndex: target.segmentIndex }),
            });
            setTarget(null);
          }}
          onRemove={() => {
            if (edited)
              setShift({
                ...edited,
                segments: edited.segments.filter(
                  (_, index) => index !== target.segmentIndex,
                ),
              });
            setTarget(null);
          }}
        />
      )}
      <ConfirmDialog
        flow={publishFlow}
        title={t(data.published ? "workforce.republish" : "workforce.publish")}
        confirmLabel={t(
          data.published ? "workforce.republish" : "workforce.publish",
        )}
        cancelLabel={t("workforce.cancel")}
        confirmDisabled={
          lockedUnknown ||
          fetching ||
          hasUnavailable ||
          isWorkforceConflict(publishFlow.error) ||
          publishFlow.prepared?.expectedVersion !== data.version ||
          publishFlow.prepared?.windowVersion !== data.window.version
        }
        error={null}
      >
        <ShiftDiff
          changes={publishedDiff}
          beforeLabel={t("workforce.previous")}
          afterLabel={t("workforce.incoming")}
        />
        <WorkforceError error={publishFlow.error} />
      </ConfirmDialog>
      <ConfirmDialog
        flow={transferFlow}
        title={t(
          transferAction === "lastWeek"
            ? "workforce.copyWeek"
            : "workforce.loadTemplate",
        )}
        description={t("workforce.copyDescription")}
        confirmLabel={t("workforce.applyDraft")}
        confirmDisabled={!transferFlow.prepared?.shifts.length}
        cancelLabel={t("workforce.cancel")}
      >
        {transferFlow.prepared && (
          <>
            <ShiftDiff
              changes={diff(
                current,
                transferFlow.prepared.shifts,
                employeeNames,
                t,
              )}
              beforeLabel={t("ui.conflict.draft")}
              afterLabel={t("workforce.incoming")}
            />
            {!!transferFlow.prepared.skipped.length && (
              <div>
                <h3 className={styles.evidenceHeading}>
                  {t("workforce.skipped")}
                </h3>
                <ul>
                  {transferFlow.prepared.skipped.map(
                    ({ employeeUid, reason }) => (
                      <li key={employeeUid}>
                        {employeeNames.get(employeeUid) ?? employeeUid} ·{" "}
                        {t("workforce.skip." + reason)}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            )}
          </>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        flow={templateFlow}
        title={t("workforce.saveTemplate")}
        confirmLabel={t("workforce.saveTemplate")}
        confirmDisabled={
          !templateName.trim() || lockedUnknown || hasUnavailable
        }
        cancelLabel={t("workforce.cancel")}
        error={null}
      >
        <Field label={t("workforce.templateName")} required>
          <input
            value={templateName}
            maxLength={80}
            disabled={templateFlow.isSubmitting}
            onChange={(event) => setTemplateName(event.currentTarget.value)}
          />
        </Field>
        <WorkforceError error={templateFlow.error} />
      </ConfirmDialog>
      <ConfirmDialog
        flow={restFlow}
        title={t("workforce.markRest")}
        confirmLabel={t("workforce.markRest")}
        cancelLabel={t("workforce.cancel")}
      >
        {restTarget && (
          <p>
            {formatMessage(t("workforce.markRestConfirm"), {
              employee: restTarget.name,
            })}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
