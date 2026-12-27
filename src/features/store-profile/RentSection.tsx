import { useRef, useState } from "react";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  saveRentRecord,
  voidRent,
  type StoreProfileItem,
  type StoreRentRecord,
} from "./api";
import { DrawerSection } from "./DrawerSection";
import { DraftDiscard } from "./DraftDiscard";
import { useSectionDraft, type EditorActions } from "./drafts";
import { isStoreProfileConflict, writeErrorKey } from "./errors";
import {
  currentRentOf,
  emptyRentDraft,
  formatRentAmount,
  rentDraftFrom,
  rentDraftIssues,
  rentSaveBody,
  sortRentHistory,
  type RentDraft,
} from "./model";
import styles from "./Page.module.css";

export function RentSection({
  record,
  actions,
  today,
  asOf,
  onDirtyChange,
}: {
  record: StoreProfileItem;
  actions: EditorActions;
  today: string;
  asOf: string;
  onDirtyChange: (v: boolean) => void;
}) {
  const { t } = useText();
  const { canWrite, currentRent, rentHistory } = record;
  const editing = useSectionDraft<RentDraft>(record, onDirtyChange);
  const draft = editing.draft ?? null;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const target = useRef<StoreRentRecord | null>(null);
  const scope = { ...actions.scope, expectedVersion: record.version };
  const issues: Readonly<Record<string, string>> = draft
    ? rentDraftIssues(draft, scope)
    : {};
  const server = draft?.id
    ? rentHistory.find((entry) => entry.id === draft.id)
    : draft
      ? currentRentOf(rentHistory, draft.effectiveFrom)
      : null;
  const unchanged =
    !!draft?.id &&
    server &&
    server.effectiveFrom === draft.effectiveFrom &&
    Number(server.rentPerSqmDay) === Number(draft.rentPerSqmDay) &&
    (server.note ?? "") === draft.note.trim();
  const canSubmit =
    canWrite &&
    draft !== null &&
    !unchanged &&
    !server?.voidedAt &&
    !Object.keys(issues).length &&
    !submitting &&
    !actions.locked;
  const setDraft = (value: RentDraft) => {
    setError(null);
    editing.edit(value);
  };
  const reset = () => {
    editing.reset();
    setError(null);
  };
  const submit = async () => {
    if (!canSubmit || !draft) return;
    setSubmitting(true);
    actions.onBusy(true);
    setError(null);
    setNotice(null);
    try {
      await saveRentRecord(actions.client, rentSaveBody(draft, scope));
      reset();
      setNotice(t("storeProfile.rent.saved"));
      await actions.onSaved();
    } catch (caught) {
      if (!isStoreProfileConflict(caught)) setError(caught);
      await actions.onFailure(caught);
    } finally {
      setSubmitting(false);
      actions.onBusy(false);
    }
  };
  const rentText = (entry: StoreRentRecord) =>
    entry.effectiveFrom +
    " · " +
    formatRentAmount(entry.rentPerSqmDay) +
    " " +
    t("storeProfile.unit.rent") +
    (entry.note ? " · " + entry.note : "");
  const voidFlow = useConfirmFlow({
    prepare: () => {
      const selected = target.current;
      if (!selected || !record.version) throw new Error("Missing rent");
      const replacement = currentRentOf(
        rentHistory.filter((row) => row.id !== selected.id),
        selected.effectiveFrom,
      );
      return { selected, expectedVersion: record.version, replacement };
    },
    submit: async ({ selected, expectedVersion }) => {
      setNotice(null);
      setError(null);
      actions.onBusy(true);
      try {
        await voidRent(actions.client, {
          ...actions.scope,
          expectedVersion,
          id: selected.id,
          confirm: true,
        });
        setNotice(t("storeProfile.rent.voidDone"));
        await actions.onSaved();
      } catch (caught) {
        await actions.onFailure(caught);
        if (isStoreProfileConflict(caught)) setError(caught);
        else throw caught;
      } finally {
        actions.onBusy(false);
      }
    },
  });
  const history = sortRentHistory(rentHistory);
  return (
    <DrawerSection
      title={t("storeProfile.section.rent")}
      hint={canWrite ? t("storeProfile.rent.zeroNote") : undefined}
      actions={
        canWrite && draft === null ? (
          <ActionButton
            label={t("storeProfile.rent.add")}
            variant="secondary"
            disabled={actions.locked}
            onRun={() => {
              setNotice(null);
              setError(null);
              setDraft(emptyRentDraft(today));
            }}
          />
        ) : undefined
      }
    >
      <div className={styles.rentCard}>
        <span className={styles.readOnlyLabel}>
          {t(
            asOf === today
              ? "storeProfile.rent.current"
              : "storeProfile.rent.asOf",
          )}
        </span>
        {currentRent === null ? (
          <span className={styles.muted}>
            {t(
              rentHistory.length
                ? "storeProfile.unknown"
                : "storeProfile.rent.empty",
            )}
          </span>
        ) : (
          <>
            <span className={styles.rentAmount}>
              {`${formatRentAmount(currentRent.rentPerSqmDay)} ${t("storeProfile.unit.rent")}`}
            </span>
            <span className={styles.subText}>
              {formatMessage(t("storeProfile.rentFrom"), {
                date: currentRent.effectiveFrom,
              })}
            </span>
          </>
        )}
      </div>

      {notice === null ? null : (
        <p className={styles.status} role="status">
          {notice}
        </p>
      )}
      {error === null ? null : (
        <div className={styles.errorBlock} role="alert">
          <p className={styles.error}>{t(writeErrorKey(error))}</p>
        </div>
      )}
      {draft === null || !canWrite ? null : (
        <form
          className={styles.rentForm}
          onSubmit={(e) => {
            e.preventDefault();
            if (!editing.conflict) void submit();
          }}
        >
          {editing.conflict && server?.voidedAt && (
            <p className={styles.error} role="alert">
              {t("storeProfile.rent.voidConflict")}
            </p>
          )}
          {editing.conflict && canSubmit && (
            <ConflictPanel
              title={formatMessage(t("storeProfile.conflict.section"), {
                name: t("storeProfile.section.rent"),
              })}
              fields={[
                {
                  key: "rent",
                  label: t("storeProfile.section.rent"),
                  serverValue: server ? rentText(server) : "—",
                  draftValue: [
                    draft.effectiveFrom,
                    draft.rentPerSqmDay + " " + t("storeProfile.unit.rent"),
                    draft.note,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                },
              ]}
              onReload={reset}
              onResubmit={() => void submit()}
            />
          )}
          <p className={styles.sectionHint}>
            {draft.id === null
              ? t("storeProfile.rent.add")
              : `${t("storeProfile.rent.correctTitle")} · ${draft.effectiveFrom}`}
          </p>
          {draft.id === null ? null : (
            <p className={styles.sectionHint}>
              {t("storeProfile.rent.correctHint")}
            </p>
          )}
          <div className={styles.fields}>
            <Field
              label={t("storeProfile.rent.effectiveFrom")}
              required
              {...(issues.effectiveFrom === undefined
                ? {}
                : { error: t(issues.effectiveFrom) })}
            >
              <input
                type="date"
                value={draft.effectiveFrom}
                disabled={actions.locked}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    effectiveFrom: event.currentTarget.value,
                  })
                }
              />
            </Field>
            <Field
              label={t("storeProfile.rent.amount")}
              required
              {...(issues.rentPerSqmDay === undefined
                ? {}
                : { error: t(issues.rentPerSqmDay) })}
            >
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={draft.rentPerSqmDay}
                disabled={actions.locked}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    rentPerSqmDay: event.currentTarget.value,
                  })
                }
              />
            </Field>
            <Field
              label={t("storeProfile.rent.note")}
              className={styles.spanAll}
              optionalLabel={t("permissions.optional")}
              {...(issues.note === undefined ? {} : { error: t(issues.note) })}
            >
              <textarea
                rows={2}
                maxLength={1000}
                value={draft.note}
                disabled={actions.locked}
                onChange={(event) =>
                  setDraft({ ...draft, note: event.currentTarget.value })
                }
              />
            </Field>
          </div>

          <div className={styles.actions}>
            <DraftDiscard disabled={actions.locked} onDiscard={reset} />
            <Button
              type="submit"
              busy={submitting}
              disabled={!canSubmit || editing.conflict}
            >
              {t("storeProfile.rent.submit")}
            </Button>
          </div>
        </form>
      )}
      <ConfirmDialog
        flow={voidFlow}
        title={t("storeProfile.rent.voidTitle")}
        destructive
        confirmLabel={t("storeProfile.rent.void")}
        cancelLabel={t("permissions.cancel")}
        error={null}
      >
        {voidFlow.prepared && (
          <>
            <p>
              {record.officialName +
                " · " +
                rentText(voidFlow.prepared.selected)}
            </p>
            <p>
              {formatMessage(t("storeProfile.rent.voidImpact"), {
                date: voidFlow.prepared.selected.effectiveFrom,
                replacement: voidFlow.prepared.replacement
                  ? rentText(voidFlow.prepared.replacement)
                  : t("storeProfile.unknown"),
              })}
            </p>
          </>
        )}
        {voidFlow.error != null && (
          <p className={styles.error} role="alert">
            {t(writeErrorKey(voidFlow.error))}
          </p>
        )}
      </ConfirmDialog>
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>
          {t("storeProfile.rent.history")}
        </h4>
        {history.length === 0 ? (
          <p className={styles.muted}>{t("storeProfile.rent.historyEmpty")}</p>
        ) : (
          <ul className={styles.timeline}>
            {history.map((record) => (
              <li className={styles.timelineRow} key={record.id}>
                <div className={styles.timelineMain}>
                  <span className={styles.timelineDate}>
                    {record.effectiveFrom}
                    {record.effectiveFrom > today
                      ? ` · ${t("storeProfile.rent.future")}`
                      : ""}
                  </span>
                  <span>
                    {`${formatRentAmount(record.rentPerSqmDay)} ${t("storeProfile.unit.rent")}`}
                  </span>
                  {record.note === null ? null : (
                    <span className={styles.subText}>{record.note}</span>
                  )}
                </div>
                {record.voidedAt ? (
                  <span className={styles.subText}>
                    {t("storeProfile.rent.voided") + " · " + record.voidedAt}
                  </span>
                ) : canWrite ? (
                  <div className={styles.actions}>
                    <ActionButton
                      label={t("storeProfile.rent.correct")}
                      variant="ghost"
                      aria-label={`${t("storeProfile.rent.correct")} ${record.effectiveFrom}`}
                      disabled={actions.locked || !!draft}
                      onRun={() => {
                        setNotice(null);
                        setError(null);
                        setDraft(rentDraftFrom(record));
                      }}
                    />
                    <ActionButton
                      label={t("storeProfile.rent.void")}
                      aria-label={
                        t("storeProfile.rent.void") + " " + record.effectiveFrom
                      }
                      variant="danger"
                      disabled={actions.locked || !!draft}
                      onRun={() => {
                        target.current = record;
                        void voidFlow.request();
                      }}
                    />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </DrawerSection>
  );
}
