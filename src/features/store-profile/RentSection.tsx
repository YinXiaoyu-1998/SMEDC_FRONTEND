import { useEffect, useState } from "react";
import type { KeyboardEvent } from "react";

import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { Field } from "@/ui/Field";

import {
  saveRentRecord,
  type StoreProfileClient,
  type StoreProfilesRentSaveResponse,
  type StoreRentRecord,
} from "./api";
import { DrawerSection } from "./DrawerSection";
import { isStoreProfileConflict, storeProfileErrorKey } from "./errors";
import {
  emptyRentDraft,
  formatRentAmount,
  rentDraftFrom,
  rentDraftIssues,
  rentSaveBody,
  sortRentHistory,
  type RentDraft,
} from "./model";
import styles from "./Page.module.css";

export interface RentScope {
  readonly enterpriseKey: string;
  readonly storeId: string;
}

/**
 * 租金分区：当前租金卡片 + 按生效日倒序的历史 + 新增/更正小表单。
 * 单位固定元/㎡/日；0 就是 0，不标注自有，也不估算月租总额。
 */
export function RentSection({
  client,
  scope,
  expectedVersion,
  canWrite,
  records,
  currentRent,
  today,
  onSaved,
  onDirtyChange,
  onBusyChange,
  onReload,
}: {
  readonly client: StoreProfileClient;
  readonly scope: RentScope;
  readonly expectedVersion: string | null;
  readonly canWrite: boolean;
  readonly records: readonly StoreRentRecord[];
  readonly currentRent: StoreRentRecord | null;
  readonly today: string;
  readonly onSaved: (result: StoreProfilesRentSaveResponse) => void;
  readonly onDirtyChange: (dirty: boolean) => void;
  readonly onBusyChange: (busy: boolean) => void;
  readonly onReload: () => void;
}) {
  const { t } = useText();
  const [draft, setDraft] = useState<RentDraft | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const issues: Readonly<Record<string, string>> =
    draft === null ? {} : rentDraftIssues(draft, { ...scope, expectedVersion });
  const canSubmit =
    draft !== null && Object.keys(issues).length === 0 && !submitting;
  const dirty =
    draft !== null &&
    (draft.id !== null ||
      draft.rentPerSqmDay.trim() !== "" ||
      draft.note.trim() !== "" ||
      draft.effectiveFrom !== today);

  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    onBusyChange(submitting);
    return () => onBusyChange(false);
  }, [submitting, onBusyChange]);

  const submit = async () => {
    if (draft === null || !canSubmit) return;
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveRentRecord(
        client,
        rentSaveBody(draft, { ...scope, expectedVersion }),
      );
      setDraft(null);
      setNotice(t("storeProfile.rent.saved"));
      onSaved(result);
    } catch (caught) {
      setError(caught);
    } finally {
      setSubmitting(false);
    }
  };

  // 抽屉外层是资料表单：回车只提交最内层的租金表单，不冒泡触发资料保存。
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter") return;
    const target = event.target as HTMLElement;
    if (target.tagName !== "INPUT") return;
    event.preventDefault();
    event.stopPropagation();
    void submit();
  };

  const history = sortRentHistory(records);

  return (
    <DrawerSection
      title={t("storeProfile.section.rent")}
      hint={canWrite ? t("storeProfile.rent.zeroNote") : undefined}
      actions={
        canWrite && draft === null ? (
          <ActionButton
            label={t("storeProfile.rent.add")}
            variant="secondary"
            disabled={submitting}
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
          {t("storeProfile.rent.current")}
        </span>
        {currentRent === null ? (
          <span className={styles.muted}>{t("storeProfile.rent.empty")}</span>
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
          <p className={styles.error}>{t(storeProfileErrorKey(error))}</p>
          {isStoreProfileConflict(error) ? (
            <ActionButton
              label={t("ui.conflict.reload")}
              variant="secondary"
              onRun={() => {
                setError(null);
                onReload();
              }}
            />
          ) : null}
        </div>
      )}

      {draft === null ? null : (
        <div className={styles.rentForm} onKeyDown={onKeyDown}>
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
                disabled={submitting}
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
                disabled={submitting}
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
                disabled={submitting}
                onChange={(event) =>
                  setDraft({ ...draft, note: event.currentTarget.value })
                }
              />
            </Field>
          </div>
          <div className={styles.actions}>
            <ActionButton
              label={t("storeProfile.rent.cancel")}
              variant="secondary"
              disabled={submitting}
              onRun={() => {
                setDraft(null);
                setError(null);
              }}
            />
            <ActionButton
              label={t("storeProfile.rent.submit")}
              busy={submitting}
              disabled={!canSubmit}
              onRun={() => void submit()}
            />
          </div>
        </div>
      )}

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
                {canWrite ? (
                  <ActionButton
                    label={t("storeProfile.rent.correct")}
                    variant="ghost"
                    aria-label={`${t("storeProfile.rent.correct")} ${record.effectiveFrom}`}
                    disabled={submitting}
                    onRun={() => {
                      setNotice(null);
                      setError(null);
                      setDraft(rentDraftFrom(record));
                    }}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </DrawerSection>
  );
}
