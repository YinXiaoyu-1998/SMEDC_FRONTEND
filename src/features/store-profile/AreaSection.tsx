import { useState } from "react";
import { storeProfilesAreaSaveBodySchema } from "@/api/generated/contract";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import {
  saveAreas,
  type StoreAreaRecord,
  type StoreProfileItem,
  type StoreProfilesAreaSaveBody,
} from "./api";
import { DrawerSection, ReadOnlyFields } from "./DrawerSection";
import { DraftDiscard } from "./DraftDiscard";
import { useSectionDraft, type EditorActions } from "./drafts";
import { isStoreProfileConflict, writeErrorKey } from "./errors";
import { formatArea } from "./model";
import styles from "./Page.module.css";

type Metric = StoreAreaRecord["metric"];
const metrics: Metric[] = ["buildingAreaM2", "usableAreaM2"];
const labels = {
  buildingAreaM2: "storeProfile.field.buildingArea",
  usableAreaM2: "storeProfile.field.usableArea",
};
interface AreaDraft {
  effectiveFrom: string;
  correction?: StoreAreaRecord;
  // 留空不提交，null 只来自明确的“设为未知”选项。
  buildingAreaM2: string | null;
  usableAreaM2: string | null;
}
function toRecords(draft: AreaDraft): StoreProfilesAreaSaveBody["records"] {
  return metrics
    .filter((metric) => draft[metric]?.trim() !== "")
    .map((metric) => ({
      ...(draft.correction ? { id: draft.correction.id } : {}),
      metric,
      areaM2: draft[metric]?.trim() ?? null,
      effectiveFrom: draft.effectiveFrom,
    }));
}
function effective(history: StoreAreaRecord[], date: string, metric: Metric) {
  return history.find(
    (row) => row.metric === metric && row.effectiveFrom <= date,
  );
}
export function AreaSection({
  record,
  actions,
  today,
  onDirtyChange,
}: {
  record: StoreProfileItem;
  actions: EditorActions;
  today: string;
  onDirtyChange: (v: boolean) => void;
}) {
  const { t } = useText();
  const editing = useSectionDraft<AreaDraft>(record, onDirtyChange);
  const draft = editing.draft;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const history = [...record.areaHistory].sort((a, b) =>
    b.effectiveFrom.localeCompare(a.effectiveFrom),
  );
  const visibleMetrics = draft?.correction
    ? [draft.correction.metric]
    : metrics;
  const records = draft ? toRecords(draft) : [];
  const body = { ...actions.scope, expectedVersion: record.version, records };
  const parsed = storeProfilesAreaSaveBodySchema.safeParse(body);
  const issues = parsed.success ? [] : parsed.error.issues;
  const correction = draft?.correction;
  const unchanged =
    correction &&
    correction.effectiveFrom === draft?.effectiveFrom &&
    (correction.areaM2 === null
      ? records[0]?.areaM2 === null
      : records[0]?.areaM2 != null &&
        Number(records[0]?.areaM2) === Number(correction.areaM2));
  const valid =
    record.canWrite &&
    !actions.locked &&
    parsed.success &&
    !unchanged &&
    !submitting;
  const value = (metric: Metric) => {
    if (!draft) return record.profile?.[metric];
    const update = records.find((row) => row.metric === metric);
    return update
      ? update.areaM2
      : effective(history, draft.effectiveFrom, metric)?.areaM2;
  };
  const building = value("buildingAreaM2"),
    usable = value("usableAreaM2");
  const start = (entry?: StoreAreaRecord) => {
    setError(null);
    setSaved(false);
    editing.edit({
      effectiveFrom: entry?.effectiveFrom ?? today,
      buildingAreaM2: "",
      usableAreaM2: "",
      ...(entry ? { correction: entry, [entry.metric]: entry.areaM2 } : {}),
    });
  };
  const reset = () => {
    editing.reset();
    setError(null);
  };
  const submit = async () => {
    if (!valid) return;
    setSubmitting(true);
    actions.onBusy(true);
    setError(null);
    try {
      await saveAreas(actions.client, body);
      reset();
      setSaved(true);
      await actions.onSaved();
    } catch (caught) {
      if (!isStoreProfileConflict(caught)) setError(caught);
      await actions.onFailure(caught);
    } finally {
      setSubmitting(false);
      actions.onBusy(false);
    }
  };
  const format = (amount: string | null) =>
    amount === null
      ? t("storeProfile.unknown")
      : formatArea(amount) + " " + t("storeProfile.unit.area");
  return (
    <DrawerSection
      title={t("storeProfile.section.area")}
      actions={
        record.canWrite &&
        !draft && (
          <ActionButton
            label={t("storeProfile.area.add")}
            disabled={actions.locked}
            variant="secondary"
            onRun={() => start()}
          />
        )
      }
    >
      <ReadOnlyFields
        entries={metrics.map((metric) => {
          const from =
            metric === "buildingAreaM2"
              ? record.buildingAreaEffectiveFrom
              : record.usableAreaEffectiveFrom;
          return {
            key: metric,
            label: t(labels[metric]),
            value:
              format(record.profile?.[metric] ?? null) +
              (from
                ? " · " +
                  formatMessage(t("storeProfile.rentFrom"), { date: from })
                : ""),
          };
        })}
      />
      {saved && (
        <p role="status" className={styles.status}>
          {t("storeProfile.area.saved")}
        </p>
      )}
      {building != null &&
        usable != null &&
        Number(usable) > Number(building) && (
          <p role="status" className={styles.sectionHint}>
            {t("storeProfile.area.warning")}
          </p>
        )}
      {draft && record.canWrite && (
        <form
          className={styles.rentForm}
          onSubmit={(event) => {
            event.preventDefault();
            if (!editing.conflict) void submit();
          }}
        >
          <p className={styles.sectionHint}>
            {t(
              correction
                ? "storeProfile.area.correct"
                : "storeProfile.area.hint",
            )}
          </p>
          <Field
            label={t("storeProfile.area.date")}
            required
            {...(!draft.effectiveFrom ||
            issues.some((i) => i.path[2] === "effectiveFrom")
              ? { error: t("storeProfile.invalid.effectiveFrom") }
              : {})}
          >
            <input
              type="date"
              value={draft.effectiveFrom}
              disabled={actions.locked}
              onChange={(e) =>
                editing.edit({ ...draft, effectiveFrom: e.currentTarget.value })
              }
            />
          </Field>
          <div className={styles.fields}>
            {visibleMetrics.map((metric) => {
              const index = records.findIndex((row) => row.metric === metric);
              const invalid = issues.some(
                (issue) =>
                  issue.path[1] === index && issue.path[2] === "areaM2",
              );
              return (
                <div key={metric} className={styles.section}>
                  <Field
                    label={t(labels[metric])}
                    {...(invalid
                      ? { error: t("storeProfile.invalid." + metric) }
                      : {})}
                  >
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={actions.locked || draft[metric] === null}
                      value={draft[metric] ?? ""}
                      placeholder={t(
                        draft[metric] === null
                          ? "storeProfile.unknown"
                          : "storeProfile.area.skip",
                      )}
                      onChange={(e) =>
                        editing.edit({
                          ...draft,
                          [metric]: e.currentTarget.value,
                        })
                      }
                    />
                  </Field>
                  <label>
                    <input
                      type="checkbox"
                      disabled={actions.locked}
                      checked={draft[metric] === null}
                      aria-label={
                        t(labels[metric]) + " · " + t("storeProfile.area.clear")
                      }
                      onChange={(e) =>
                        editing.edit({
                          ...draft,
                          [metric]: e.currentTarget.checked ? null : "",
                        })
                      }
                    />{" "}
                    {t("storeProfile.area.clear")}
                  </label>
                </div>
              );
            })}
          </div>
          {error != null && (
            <p className={styles.error} role="alert">
              {t(writeErrorKey(error))}
            </p>
          )}
          {editing.conflict && valid && (
            <ConflictPanel
              title={formatMessage(t("storeProfile.conflict.section"), {
                name: t("storeProfile.section.area"),
              })}
              fields={records.map((row) => {
                const server = row.id
                  ? history.find((it) => it.id === row.id)
                  : effective(history, row.effectiveFrom, row.metric);
                return {
                  key: row.metric,
                  label: t(labels[row.metric]),
                  serverValue: server
                    ? server.effectiveFrom + " · " + format(server.areaM2)
                    : "—",
                  draftValue: row.effectiveFrom + " · " + format(row.areaM2),
                };
              })}
              onReload={reset}
              onResubmit={() => void submit()}
            />
          )}
          <div className={styles.actions}>
            <DraftDiscard disabled={actions.locked} onDiscard={reset} />
            <Button
              type="submit"
              busy={submitting}
              disabled={!valid || editing.conflict}
            >
              {t("storeProfile.area.save")}
            </Button>
          </div>
        </form>
      )}
      <h4 className={styles.sectionTitle}>{t("storeProfile.area.history")}</h4>
      {!history.length ? (
        <p className={styles.muted}>{t("storeProfile.area.none")}</p>
      ) : (
        <ul className={styles.timeline}>
          {history.map((row) => (
            <li className={styles.timelineRow} key={row.id}>
              <div className={styles.timelineMain}>
                <span className={styles.timelineDate}>
                  {row.effectiveFrom}
                  {row.effectiveFrom > today
                    ? " · " + t("storeProfile.rent.future")
                    : ""}
                </span>
                <span>
                  {t(labels[row.metric]) + " · " + format(row.areaM2)}
                </span>
              </div>
              {record.canWrite && (
                <ActionButton
                  label={t("storeProfile.area.correct")}
                  aria-label={[
                    t("storeProfile.area.correct"),
                    t(labels[row.metric]),
                    row.effectiveFrom,
                  ].join(" ")}
                  variant="ghost"
                  disabled={actions.locked || !!draft}
                  onRun={() => start(row)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </DrawerSection>
  );
}
