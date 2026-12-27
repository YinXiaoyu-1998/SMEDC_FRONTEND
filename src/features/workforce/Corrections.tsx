import { useId, useRef, useState, type RefObject } from "react";

import { useText } from "@/i18n/useText";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  commandWorkforce,
  isUnconfirmedWorkforceCommand,
  isWorkforceAccessError,
  isWorkforceConflict,
  useWorkforceContext,
  type WorkforceClient,
} from "./api";
import { Evidence } from "./Evidence";
import {
  boundaryText,
  correctionStatus,
  type Boundary,
  type Correction,
  type StoreScope,
} from "./attendance";
import { WorkforceError } from "./Feedback";
import { clockText, dayMinutes, shiftDate } from "./schedule";
import { durationText, formatShanghai } from "./text";
import styles from "./Workforce.module.css";

export function RequestCorrection({
  client,
  enterpriseKey,
  day,
  version,
  boundary,
  forEmployee,
  name,
  onClose,
  onSaved,
  returnFocusRef,
}: {
  client: WorkforceClient;
  enterpriseKey: string;
  day: string;
  version: number;
  boundary: Boundary;
  forEmployee?: { employeeUid: string; storeId: string };
  name: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useText();
  const calendar = shiftDate(day, Math.floor(boundary.minute / dayMinutes));
  const [baseVersion] = useState(version);
  const [time, setTime] = useState(calendar + "T" + clockText(boundary.minute));
  const [reason, setReason] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const stamp = Date.parse(time + ":00+08:00");
  const valid =
    Number.isFinite(stamp) &&
    reason.trim().length > 0 &&
    baseVersion === version &&
    !isUnconfirmedWorkforceCommand(error) &&
    !isWorkforceConflict(error) &&
    !isWorkforceAccessError(error);
  const submit = async () => {
    if (!valid || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await commandWorkforce(client, {
        action: "request_correction",
        enterpriseKey,
        day,
        minute: boundary.minute,
        edge: boundary.edge,
        proposedAt: new Date(stamp).toISOString(),
        reason: reason.trim(),
        expectedVersion: baseVersion,
        ...(forEmployee ? { forEmployee } : {}),
      });
      await onSaved();
      onClose();
    } catch (caught) {
      setError(caught);
      if (isWorkforceAccessError(caught)) await onSaved();
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };
  return (
    <FormDrawer
      title={t(
        forEmployee
          ? "workforce.recordCorrection"
          : "workforce.requestCorrection",
      )}
      subtitle={name + " · " + day}
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      returnFocusRef={returnFocusRef}
      onSubmit={() => void submit()}
      saveDisabled={!valid}
      submitLabel={t(
        forEmployee
          ? "workforce.recordCorrection"
          : "workforce.requestCorrection",
      )}
      submitting={busy}
    >
      <p>
        {t("workforce.boundary")} · {boundaryText(boundary, t)}
      </p>
      <Field
        label={t("workforce.requestTime")}
        required
        hint={t("workforce.shanghai")}
      >
        <input
          type="datetime-local"
          value={time}
          required
          disabled={busy}
          onChange={(event) => setTime(event.currentTarget.value)}
        />
      </Field>
      <Field label={t("workforce.reason")} required>
        <textarea
          value={reason}
          maxLength={500}
          required
          disabled={busy}
          onChange={(event) => setReason(event.currentTarget.value)}
        />
      </Field>
      <WorkforceError error={error} />
    </FormDrawer>
  );
}

export function CorrectionDetails({
  client,
  scope,
  correction,
  onSaved,
}: {
  client: WorkforceClient;
  scope?: StoreScope;
  correction: Correction;
  onSaved: () => Promise<void>;
}) {
  const { t, locale } = useText();
  const titleId = useId();
  const context = useWorkforceContext(client);
  const [comment, setComment] = useState("");
  const requestedDecision = useRef<"approved" | "rejected">("approved");
  const flow = useConfirmFlow({
    prepare: () => ({
      decision: requestedDecision.current,
      id: correction.id,
      evidenceVersion: correction.evidenceVersion,
    }),
    submit: async (prepared) => {
      if (!scope) return;
      try {
        await commandWorkforce(client, {
          action: "decide_correction",
          ...scope,
          ...prepared,
          ...(comment.trim() ? { comment: comment.trim() } : {}),
        });
        await onSaved();
      } catch (caught) {
        if (isWorkforceAccessError(caught)) await onSaved();
        throw caught;
      }
    },
  });
  const decide = (decision: "approved" | "rejected") => {
    requestedDecision.current = decision;
    setComment("");
    void flow.request();
  };
  const pending = correction.status === "pending";
  const enterprise = context.isError
    ? undefined
    : context.data?.enterprises.find(
        ({ enterpriseKey }) => enterpriseKey === scope?.enterpriseKey,
      );
  const own =
    enterprise?.self?.employeeUid === correction.employeeUid ||
    (scope !== undefined &&
      pending &&
      !correction.stale &&
      !correction.canApprove);
  const allowedStore =
    enterprise?.stores.some(({ storeId }) => storeId === scope?.storeId) ===
    true;
  const canApprove =
    allowedStore && !own && correction.canApprove && !correction.stale;
  const canReject = allowedStore && pending;
  const rejecting = flow.prepared?.decision === "rejected";
  return (
    <section className={styles.stack} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.evidenceHeading}>
        {correction.name} · {correction.day} · {boundaryText(correction, t)}
      </h3>
      <dl className={styles.summary}>
        <div>
          <dt>{t("workforce.status")}</dt>
          <dd>{correctionStatus(correction.status, t)}</dd>
        </div>
        <div>
          <dt>{t("workforce.requestTime")}</dt>
          <dd>{formatShanghai(correction.proposedAt, locale)}</dd>
        </div>
        <div>
          <dt>{t("workforce.submittedBy")}</dt>
          <dd>{correction.submittedBy}</dd>
        </div>
        <div>
          <dt>{t("workforce.plannedBefore")}</dt>
          <dd>{durationText(correction.verifiedMinutes, t)}</dd>
        </div>
        {pending && (
          <div>
            <dt>{t("workforce.plannedAfter")}</dt>
            <dd>{durationText(correction.projectedMinutes, t)}</dd>
          </div>
        )}
        {correction.reviewedBy && (
          <div>
            <dt>{t("workforce.reviewedBy")}</dt>
            <dd>{correction.reviewedBy}</dd>
          </div>
        )}
        {correction.reviewedAt && (
          <div>
            <dt>{t("workforce.reviewedAt")}</dt>
            <dd>{formatShanghai(correction.reviewedAt, locale)}</dd>
          </div>
        )}
      </dl>
      <p>
        {t("workforce.reason")} · {correction.reason}
      </p>
      {correction.comment && (
        <p>
          {t(
            correction.status === "rejected"
              ? "workforce.rejectionReason"
              : "workforce.note",
          )}{" "}
          · {correction.comment}
        </p>
      )}
      {pending && correction.stale && (
        <p className={styles.badge}>{t("workforce.staleEvidence")}</p>
      )}
      <Evidence
        day={correction.day}
        segments={correction.segments}
        punches={correction.punches}
      />
      {scope && pending && (
        <div className={styles.actions}>
          <ActionButton
            label={t("workforce.approve")}
            disabled={!canApprove}
            onRun={() => decide("approved")}
          />
          <ActionButton
            label={t("workforce.reject")}
            variant="secondary"
            disabled={!canReject}
            onRun={() => decide("rejected")}
          />
          {own && <p className={styles.muted}>{t("workforce.selfApproval")}</p>}
        </div>
      )}
      <ConfirmDialog
        flow={flow}
        title={t(rejecting ? "workforce.reject" : "workforce.approve")}
        confirmLabel={t(rejecting ? "workforce.reject" : "workforce.approve")}
        cancelLabel={t("workforce.cancel")}
        confirmDisabled={
          (rejecting && (!canReject || !comment.trim())) ||
          (!rejecting && !canApprove) ||
          isUnconfirmedWorkforceCommand(flow.error) ||
          isWorkforceConflict(flow.error) ||
          flow.prepared?.evidenceVersion !== correction.evidenceVersion
        }
        destructive={rejecting}
        error={null}
      >
        <p>
          {correction.name} · {correction.day} · {boundaryText(correction, t)}
        </p>
        {rejecting && (
          <Field label={t("workforce.rejectionReason")} required>
            <textarea
              value={comment}
              required
              maxLength={500}
              disabled={flow.isSubmitting}
              onChange={(event) => setComment(event.currentTarget.value)}
            />
          </Field>
        )}
        <WorkforceError error={flow.error} />
      </ConfirmDialog>
    </section>
  );
}
