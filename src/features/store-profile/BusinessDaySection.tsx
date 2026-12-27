import { useState } from "react";

import { storeProfilesBusinessDaySaveBodySchema } from "@/api/generated/contract";
import { formatMessage, toHtmlLang } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  previewBusinessDay,
  saveBusinessDay,
  type StoreBusinessDay,
  type StoreProfileItem,
} from "./api";
import { DrawerSection, ReadOnlyFields } from "./DrawerSection";
import { DraftDiscard } from "./DraftDiscard";
import { useSectionDraft, type EditorActions } from "./drafts";
import { isStoreProfileConflict, writeErrorKey } from "./errors";
import styles from "./Page.module.css";

type DayDraft = Pick<StoreBusinessDay, "startTime" | "endTime" | "endDay"> & {
  effectiveFrom: string;
};

function minutes(value: string) {
  const [hour, minute] = value.split(":");
  return Number(hour) * 60 + Number(minute);
}

export function BusinessDaySection({
  record,
  current,
  actions,
  today,
  onDirtyChange,
}: {
  record: StoreProfileItem;
  current: StoreBusinessDay;
  actions: EditorActions;
  today: string;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const { t, locale } = useText();
  const editing = useSectionDraft<DayDraft>(record, onDirtyChange);
  const { draft, conflict } = editing;
  const [saved, setSaved] = useState<string[] | null>(null);
  const length = draft
    ? minutes(draft.endTime) -
      minutes(draft.startTime) +
      (draft.endDay === "next_day" ? 1440 : 0)
    : 0;
  const body = storeProfilesBusinessDaySaveBodySchema.safeParse({
    ...actions.scope,
    expectedVersion: record.version,
    ...draft,
  });
  const valid =
    record.canWrite &&
    !actions.locked &&
    body.success &&
    length > 0 &&
    length <= 1440;
  const flow = useConfirmFlow({
    prepare: async () => {
      if (!valid) throw new Error("Invalid business day draft.");
      actions.onBusy(true);
      try {
        return {
          body: body.data,
          preview: await previewBusinessDay(actions.client, body.data),
        };
      } catch (error) {
        await actions.onFailure(error);
        throw error;
      } finally {
        actions.onBusy(false);
      }
    },
    submit: async ({
      body: verifiedBody,
    }: {
      body: NonNullable<typeof body.data>;
    }) => {
      actions.onBusy(true);
      try {
        const result = await saveBusinessDay(actions.client, verifiedBody);
        editing.reset();
        setSaved(result.affectedPublishedDates);
        await actions.onSaved();
      } catch (error) {
        await actions.onFailure(error);
        throw error;
      } finally {
        actions.onBusy(false);
      }
    },
  });
  const describe = (day: DayDraft | StoreBusinessDay) =>
    day.startTime +
    " – " +
    t(
      day.endDay === "next_day"
        ? "storeProfile.businessDay.nextDay"
        : "storeProfile.businessDay.sameDay",
    ) +
    " " +
    day.endTime;
  const format = (instant: string) =>
    new Intl.DateTimeFormat(toHtmlLang(locale), {
      timeZone: "Asia/Shanghai",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date(instant));
  const dateOf = (day: string, time: string, next: boolean) => {
    const instant =
      Date.parse(day + "T" + time + ":00+08:00") + (next ? 86400000 : 0);
    return new Date(instant).toISOString();
  };
  const history = record.businessDayHistory ?? [];
  const compare = draft
    ? (history.find(
        (rule) =>
          rule.effectiveFrom !== null &&
          rule.effectiveFrom <= draft.effectiveFrom,
      ) ?? current)
    : current;
  const reset = () => {
    editing.reset();
    flow.reset();
  };
  const impact = (dates: string[], includeNone = false) =>
    dates.length ? (
      <div className={styles.sectionHint}>
        <p>{t("storeProfile.businessDay.warning")}</p>
        <ul>
          {dates.map((date) => (
            <li key={date}>{date}</li>
          ))}
        </ul>
      </div>
    ) : includeNone ? (
      <p>{t("storeProfile.businessDay.noImpact")}</p>
    ) : null;
  return (
    <DrawerSection
      title={t("storeProfile.businessDay.title")}
      actions={
        !draft &&
        record.canWrite && (
          <ActionButton
            label={t("storeProfile.businessDay.edit")}
            variant="secondary"
            disabled={actions.locked}
            onRun={() => {
              setSaved(null);
              editing.edit({
                startTime: current.startTime,
                endTime: current.endTime,
                endDay: current.endDay,
                effectiveFrom: today,
              });
            }}
          />
        )
      }
    >
      <ReadOnlyFields
        entries={[
          {
            key: "day",
            label: t("storeProfile.businessDay.window"),
            value:
              describe(current) +
              " · " +
              (current.effectiveFrom === null
                ? t("storeProfile.businessDay.default")
                : formatMessage(t("storeProfile.rentFrom"), {
                    date: current.effectiveFrom,
                  })),
          },
        ]}
      />
      {saved !== null && (
        <div role="status">
          <p className={styles.status}>{t("storeProfile.businessDay.saved")}</p>
          {impact(saved)}
        </div>
      )}
      {draft && record.canWrite && (
        <form
          className={styles.rentForm}
          onSubmit={(event) => {
            event.preventDefault();
            if (valid && !conflict) void flow.request();
          }}
        >
          <div className={styles.fields}>
            <Field label={t("storeProfile.businessDay.effectiveFrom")} required>
              <input
                type="date"
                value={draft.effectiveFrom}
                disabled={actions.locked}
                onChange={(event) =>
                  editing.edit({
                    ...draft,
                    effectiveFrom: event.currentTarget.value,
                  })
                }
              />
            </Field>
            <Field label={t("storeProfile.businessDay.start")} required>
              <input
                type="time"
                value={draft.startTime}
                disabled={actions.locked}
                onChange={(event) =>
                  editing.edit({
                    ...draft,
                    startTime: event.currentTarget.value,
                  })
                }
              />
            </Field>
            <Field label={t("storeProfile.businessDay.end")} required>
              <input
                type="time"
                value={draft.endTime}
                disabled={actions.locked}
                onChange={(event) =>
                  editing.edit({ ...draft, endTime: event.currentTarget.value })
                }
              />
            </Field>
            <Field label={t("storeProfile.businessDay.endDay")} required>
              <select
                value={draft.endDay}
                disabled={actions.locked}
                onChange={(event) =>
                  editing.edit({
                    ...draft,
                    endDay:
                      event.currentTarget.value === "next_day"
                        ? "next_day"
                        : "same_day",
                  })
                }
              >
                <option value="same_day">
                  {t("storeProfile.businessDay.sameDay")}
                </option>
                <option value="next_day">
                  {t("storeProfile.businessDay.nextDay")}
                </option>
              </select>
            </Field>
          </div>
          {body.success && length > 0 && length <= 1440 ? (
            <p className={styles.sectionHint}>
              {formatMessage(t("storeProfile.businessDay.range"), {
                start: format(
                  dateOf(draft.effectiveFrom, draft.startTime, false),
                ),
                end: format(
                  dateOf(
                    draft.effectiveFrom,
                    draft.endTime,
                    draft.endDay === "next_day",
                  ),
                ),
              })}
            </p>
          ) : (
            <p className={styles.error}>
              {t("storeProfile.businessDay.invalid")}
            </p>
          )}
          {flow.error != null &&
            !flow.open &&
            !isStoreProfileConflict(flow.error) && (
              <p className={styles.error} role="alert">
                {t(writeErrorKey(flow.error))}
              </p>
            )}
          {conflict && (
            <ConflictPanel
              fields={[
                {
                  key: "day",
                  label: t("storeProfile.businessDay.window"),
                  serverValue: describe(compare),
                  draftValue: draft.effectiveFrom + " · " + describe(draft),
                },
              ]}
              onReload={reset}
              onResubmit={() => void flow.request()}
              disabled={!valid}
            />
          )}
          <div className={styles.actions}>
            <DraftDiscard disabled={actions.locked} onDiscard={reset} />
            <Button
              type="submit"
              busy={flow.isPreparing}
              disabled={!valid || conflict}
            >
              {t("storeProfile.businessDay.preview")}
            </Button>
          </div>
        </form>
      )}
      <h4 className={styles.sectionTitle}>
        {t("storeProfile.businessDay.history")}
      </h4>
      {history.length ? (
        <ul className={styles.timeline}>
          {history.map((row) => (
            <li className={styles.timelineRow} key={row.version}>
              <span className={styles.timelineDate}>{row.effectiveFrom}</span>
              <span>
                {describe(row)} ·{" "}
                {formatMessage(t("storeProfile.businessDay.version"), {
                  version: row.version ?? "–",
                })}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.muted}>
          {t("storeProfile.businessDay.noHistory")}
        </p>
      )}
      <ConfirmDialog
        flow={flow}
        title={t("storeProfile.businessDay.preview")}
        confirmLabel={t("permissions.save")}
        cancelLabel={t("permissions.cancel")}
        error={null}
        confirmDisabled={
          (flow.prepared !== null &&
            flow.prepared.body.expectedVersion !== record.version) ||
          isStoreProfileConflict(flow.error)
        }
      >
        {flow.prepared && (
          <>
            <p>
              {formatMessage(t("storeProfile.businessDay.range"), {
                start: format(flow.prepared.preview.window.startsAt),
                end: format(flow.prepared.preview.window.endsAt),
              })}
            </p>
            {impact(flow.prepared.preview.affectedPublishedDates, true)}
          </>
        )}
        {flow.error != null && (
          <p className={styles.error} role="alert">
            {t(writeErrorKey(flow.error))}
          </p>
        )}
      </ConfirmDialog>
    </DrawerSection>
  );
}
