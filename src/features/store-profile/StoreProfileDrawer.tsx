import { useEffect, useRef, useState, type RefObject } from "react";

import { WebApiError } from "@/api/client";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { canSaveDraft, useDraft } from "@/ui/useDraft";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import { useDrawerExit } from "@/ui/useDrawerExit";

import {
  queryStoreProfiles,
  saveStoreProfile,
  type StoreProfileClient,
  type StoreProfileItem,
  type StoreProfilesSaveResponse,
} from "./api";
import { AttachmentSection } from "./AttachmentSection";
import { DrawerSection, ReadOnlyFields } from "./DrawerSection";
import { isStoreProfileConflict, storeProfileErrorKey } from "./errors";
import {
  coordinateSystems,
  currentRentOf,
  formatArea,
  formatFloorCount,
  normalizeProfileDraft,
  profileConflictFields,
  profileDraftFrom,
  profileDraftIssues,
  profileFieldLabelKeys,
  profileSaveBody,
  sameProfileDraft,
  todayDateString,
  upsertRentRecord,
  type ProfileDraft,
} from "./model";
import styles from "./Page.module.css";
import { RentSection } from "./RentSection";

const readOnlyLocationKeys = [
  "province",
  "city",
  "district",
  "streetAddress",
  "buildingName",
  "floorLabel",
  "unitLabel",
  "entranceNote",
] as const;

/**
 * 门店资料详情 / 编辑抽屉：列表上下文保留在左侧，资料按期望版本保存。
 * 有读无写时整块只读；版本冲突并列服务器值与草稿，由用户显式选择。
 */
export function StoreProfileDrawer({
  item,
  enterpriseKey,
  enterpriseName,
  client,
  onClose,
  onDirtyChange,
  onSaved,
  returnFocusRef,
}: {
  readonly item: StoreProfileItem;
  readonly enterpriseKey: string;
  readonly enterpriseName: string;
  readonly client: StoreProfileClient;
  readonly onClose: () => void;
  readonly onDirtyChange: (dirty: boolean) => void;
  readonly onSaved: () => void;
  readonly returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useText();
  const [record, setRecord] = useState(item);
  const [baseline, setBaseline] = useState<ProfileDraft>(() =>
    profileDraftFrom(item.profile),
  );
  const draft = useDraft(baseline, baseline, normalizeProfileDraft);
  const [version, setVersionState] = useState<string | null>(item.version);
  // 写入载荷只认同步更新的版本引用：冲突后重新应用时不会带上旧版本号。
  const versionRef = useRef<string | null>(item.version);
  const [conflictServer, setConflictServer] = useState<StoreProfileItem | null>(
    null,
  );
  const [conflictError, setConflictError] = useState<unknown>(null);
  const [reloading, setReloading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [rentDirty, setRentDirty] = useState(false);
  const [sectionBusy, setSectionBusy] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const today = todayDateString();
  const canWrite = record.canWrite;
  const scope = {
    enterpriseKey,
    storeId: record.storeId,
    expectedVersion: version,
  };
  const issues = profileDraftIssues(draft.draft, scope);
  const conflict = conflictServer !== null || draft.status === "conflicting";
  const canSave =
    canWrite &&
    canSaveDraft(draft.status) &&
    Object.keys(issues).length === 0 &&
    !conflict;
  const dirty = draft.isDirty || conflict || rentDirty;

  const setVersion = (next: string | null) => {
    versionRef.current = next;
    setVersionState(next);
  };

  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const reloadLatest = async (keepDraft: boolean) => {
    const page = await queryStoreProfiles(client, {
      enterpriseKey,
      storeIds: [record.storeId],
      limit: 1,
    });
    const latest = page.items[0];
    if (latest === undefined) {
      throw new WebApiError({
        status: 404,
        code: "STORE_PROFILE_NOT_FOUND",
        message: "store profile missing",
      });
    }
    setRecord(latest);
    setVersion(latest.version);
    if (!keepDraft) {
      const next = profileDraftFrom(latest.profile);
      setBaseline(next);
      draft.setDraft(next);
    }
    return latest;
  };

  const reloadSections = () => {
    if (reloading) return;
    setReloading(true);
    void reloadLatest(false)
      .catch((caught: unknown) => setConflictError(caught))
      .finally(() => setReloading(false));
  };

  const saveFlow = useConfirmFlow<
    { readonly draft: ProfileDraft; readonly expectedVersion: string | null },
    StoreProfilesSaveResponse | null
  >({
    prepare: () => ({
      draft: draft.draft,
      expectedVersion: versionRef.current,
    }),
    submit: async (prepared) => {
      try {
        const result = await saveStoreProfile(client, {
          ...profileSaveBody(prepared.draft, {
            enterpriseKey,
            storeId: record.storeId,
            expectedVersion: prepared.expectedVersion,
          }),
        });
        const next = profileDraftFrom(result.profile);
        setVersion(result.version);
        setRecord((previous) => ({
          ...previous,
          profile: result.profile,
          version: result.version,
        }));
        setBaseline(next);
        draft.setDraft(next);
        draft.acknowledgeConflict();
        setConflictServer(null);
        setConflictError(null);
        setNotice(t("storeProfile.saved"));
        onSaved();
        return result;
      } catch (caught) {
        if (!isStoreProfileConflict(caught)) throw caught;
        draft.markConflicting();
        setReloading(true);
        try {
          setConflictServer(await reloadLatest(true));
          setConflictError(null);
        } catch (reloadError) {
          setConflictError(reloadError);
        } finally {
          setReloading(false);
        }
        return null;
      }
    },
  });

  const busy = sectionBusy || saveFlow.isSubmitting;
  const exit = useDrawerExit({ dirty, busy, onDiscard: onClose });

  const loadServer = () => {
    if (conflictServer === null) return;
    const next = profileDraftFrom(conflictServer.profile);
    setRecord(conflictServer);
    setVersion(conflictServer.version);
    setBaseline(next);
    draft.setDraft(next);
    draft.acknowledgeConflict();
    setConflictServer(null);
    setConflictError(null);
    setNotice(t("storeProfile.conflict.loaded"));
  };

  const resubmit = () => {
    if (conflictServer === null || reloading || saveFlow.isSubmitting) return;
    const serverDraft = profileDraftFrom(conflictServer.profile);
    setRecord(conflictServer);
    setVersion(conflictServer.version);
    setConflictServer(null);
    setConflictError(null);
    draft.acknowledgeConflict();
    if (sameProfileDraft(draft.draft, serverDraft)) {
      setBaseline(serverDraft);
      draft.setDraft(serverDraft);
      setNotice(t("storeProfile.noChange"));
      return;
    }
    void saveFlow.request();
  };

  const retryConflict = () => {
    if (reloading) return;
    setReloading(true);
    setConflictError(null);
    void reloadLatest(true)
      .then((latest) => setConflictServer(latest))
      .catch((caught: unknown) => setConflictError(caught))
      .finally(() => setReloading(false));
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(record.storeId);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  const changedFields = profileConflictFields(record.profile, draft.draft);
  const currentRent = currentRentOf(record.rentHistory, today);
  const savedProfile = profileDraftFrom(record.profile);
  const locked = !canWrite || saveFlow.isSubmitting;

  const updateField = (key: keyof ProfileDraft, value: string) => {
    draft.setDraft((previous) => ({ ...previous, [key]: value }));
  };

  const numberField = (key: keyof ProfileDraft, labelKey: string) => (
    <Field
      key={key}
      label={t(labelKey)}
      {...(issues[key] === undefined ? {} : { error: t(issues[key]!) })}
    >
      <input
        type="text"
        inputMode={key === "floorCount" ? "numeric" : "decimal"}
        autoComplete="off"
        value={draft.draft[key]}
        disabled={locked}
        onChange={(event) => updateField(key, event.currentTarget.value)}
      />
    </Field>
  );

  const textField = (
    key: keyof ProfileDraft,
    labelKey: string,
    maxLength: number,
    multiline = false,
  ) => (
    <Field
      key={key}
      label={t(labelKey)}
      optionalLabel={t("permissions.optional")}
      {...(multiline ? { className: styles.spanAll } : {})}
      {...(issues[key] === undefined ? {} : { error: t(issues[key]!) })}
    >
      {multiline ? (
        <textarea
          rows={3}
          maxLength={maxLength}
          value={draft.draft[key]}
          disabled={locked}
          onChange={(event) => updateField(key, event.currentTarget.value)}
        />
      ) : (
        <input
          type="text"
          autoComplete="off"
          maxLength={maxLength}
          value={draft.draft[key]}
          disabled={locked}
          onChange={(event) => updateField(key, event.currentTarget.value)}
        />
      )}
    </Field>
  );

  return (
    <>
      <FormDrawer
        open
        title={record.officialName}
        subtitle={enterpriseName}
        submitLabel={t("storeProfile.save")}
        submitting={saveFlow.isSubmitting}
        saveDisabled={!canSave || busy}
        returnFocusRef={returnFocusRef}
        onClose={() => exit.requestClose()}
        onSubmit={() => {
          if (canSave) void saveFlow.request();
        }}
      >
        <div className={styles.idRow}>
          <span
            className={
              canWrite
                ? `${styles.badge} ${styles.writeBadge}`
                : `${styles.badge} ${styles.readBadge}`
            }
          >
            {t(canWrite ? "storeProfile.writable" : "storeProfile.readOnly")}
          </span>
          <span className={styles.readOnlyLabel}>
            {t("storeProfile.storeId")}
          </span>
          <code className={styles.identifier}>{record.storeId}</code>
          <ActionButton
            label={t("storeProfile.copyId")}
            variant="ghost"
            onRun={() => void copyId()}
          />
        </div>
        {copyState === "idle" ? null : (
          <p
            className={copyState === "copied" ? styles.status : styles.error}
            role="status"
          >
            {t(
              copyState === "copied"
                ? "storeProfile.copied"
                : "storeProfile.copyFailed",
            )}
          </p>
        )}
        {canWrite ? null : (
          <p className={styles.sectionHint}>{t("storeProfile.readOnlyHint")}</p>
        )}
        {notice === null ? null : (
          <p className={styles.status} role="status">
            {notice}
          </p>
        )}

        {conflictServer !== null ? (
          <ConflictPanel
            fields={profileConflictFields(
              conflictServer.profile,
              draft.draft,
            ).map((field) => ({
              key: field.key,
              label: t(field.labelKey),
              serverValue: field.serverValue,
              draftValue: field.draftValue,
            }))}
            reloading={reloading}
            resubmitting={saveFlow.isSubmitting}
            onReload={loadServer}
            onResubmit={resubmit}
          />
        ) : conflictError !== null ? (
          <div className={styles.errorBlock} role="alert">
            <p className={styles.error}>
              {t(storeProfileErrorKey(conflictError))}
            </p>
            <ActionButton
              label={t("storeProfile.retry")}
              variant="secondary"
              busy={reloading}
              onRun={retryConflict}
            />
          </div>
        ) : null}

        <DrawerSection
          title={t("storeProfile.section.area")}
          hint={t("storeProfile.areaHint")}
        >
          {canWrite ? (
            <div className={styles.fields}>
              {numberField("buildingAreaM2", "storeProfile.field.buildingArea")}
              {numberField("usableAreaM2", "storeProfile.field.usableArea")}
              {numberField("floorCount", "storeProfile.field.floorCount")}
            </div>
          ) : (
            <ReadOnlyFields
              entries={[
                {
                  key: "buildingAreaM2",
                  label: t("storeProfile.field.buildingArea"),
                  value:
                    record.profile === null
                      ? ""
                      : formatArea(record.profile.buildingAreaM2),
                },
                {
                  key: "usableAreaM2",
                  label: t("storeProfile.field.usableArea"),
                  value:
                    record.profile === null
                      ? ""
                      : formatArea(record.profile.usableAreaM2),
                },
                {
                  key: "floorCount",
                  label: t("storeProfile.field.floorCount"),
                  value: formatFloorCount(record.profile?.floorCount ?? null),
                },
              ]}
            />
          )}
        </DrawerSection>

        <DrawerSection title={t("storeProfile.section.location")}>
          {canWrite ? (
            <div className={styles.fields}>
              {textField("province", "storeProfile.field.province", 64)}
              {textField("city", "storeProfile.field.city", 64)}
              {textField("district", "storeProfile.field.district", 64)}
              {textField(
                "streetAddress",
                "storeProfile.field.streetAddress",
                255,
              )}
              {textField(
                "buildingName",
                "storeProfile.field.buildingName",
                255,
              )}
              {textField("floorLabel", "storeProfile.field.floorLabel", 32)}
              {textField("unitLabel", "storeProfile.field.unitLabel", 64)}
              {textField(
                "entranceNote",
                "storeProfile.field.entranceNote",
                1000,
                true,
              )}
              <details className={styles.spanAll}>
                <summary>{t("storeProfile.coordinate")}</summary>
                <p className={styles.sectionHint}>
                  {t("storeProfile.coordinateHint")}
                </p>
                <div className={styles.fields}>
                  {numberField("latitude", "storeProfile.field.latitude")}
                  {numberField("longitude", "storeProfile.field.longitude")}
                  <Field
                    label={t("storeProfile.field.coordinateSystem")}
                    {...(issues.coordinateSystem === undefined
                      ? {}
                      : { error: t(issues.coordinateSystem) })}
                  >
                    <select
                      value={draft.draft.coordinateSystem}
                      disabled={locked}
                      onChange={(event) =>
                        updateField(
                          "coordinateSystem",
                          event.currentTarget.value,
                        )
                      }
                    >
                      <option value="">
                        {t("storeProfile.coordinate.placeholder")}
                      </option>
                      {coordinateSystems.map((system) => (
                        <option key={system.value} value={system.value}>
                          {t(system.labelKey)}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </details>
            </div>
          ) : (
            <ReadOnlyFields
              entries={[
                ...readOnlyLocationKeys.map((key) => ({
                  key,
                  label: t(profileFieldLabelKeys[key]!),
                  value: savedProfile[key],
                })),
                {
                  key: "coordinates",
                  label: t("storeProfile.coordinate"),
                  value:
                    savedProfile.latitude === ""
                      ? ""
                      : `${savedProfile.latitude}, ${savedProfile.longitude} · ${savedProfile.coordinateSystem}`,
                },
              ]}
            />
          )}
        </DrawerSection>

        <RentSection
          client={client}
          scope={{ enterpriseKey, storeId: record.storeId }}
          expectedVersion={version}
          canWrite={canWrite}
          records={record.rentHistory}
          currentRent={currentRent}
          today={today}
          onDirtyChange={setRentDirty}
          onBusyChange={setSectionBusy}
          onReload={reloadSections}
          onSaved={(result) => {
            setVersion(result.version);
            setRecord((previous) => {
              const rentHistory = upsertRentRecord(
                previous.rentHistory,
                result.record,
              );
              return {
                ...previous,
                version: result.version,
                rentHistory,
                currentRent: currentRentOf(rentHistory, today),
              };
            });
            onSaved();
          }}
        />

        <AttachmentSection
          client={client}
          scope={{ enterpriseKey, storeId: record.storeId }}
          expectedVersion={version}
          canWrite={canWrite}
          attachments={record.attachments}
          onBusyChange={setSectionBusy}
          onReload={reloadSections}
          onUploaded={(result) => {
            setVersion(result.version);
            setRecord((previous) => ({
              ...previous,
              version: result.version,
              attachments: [...previous.attachments, result.attachment],
            }));
            onSaved();
          }}
          onArchived={(result) => {
            setVersion(result.version);
            setRecord((previous) => ({
              ...previous,
              version: result.version,
              attachments: previous.attachments.filter(
                (attachment) => attachment.id !== result.attachmentId,
              ),
            }));
            onSaved();
          }}
        />

        {reloading ? (
          <LoadingStatus>{t("storeProfile.loading")}</LoadingStatus>
        ) : null}
      </FormDrawer>

      <ConfirmDialog
        flow={saveFlow}
        title={t("storeProfile.save")}
        description={`${record.officialName} · ${enterpriseName}`}
        confirmLabel={t("permissions.confirm.action")}
        cancelLabel={t("permissions.cancel")}
        error={null}
      >
        <ul className={styles.timeline}>
          {changedFields.map((field) => (
            <li className={styles.timelineRow} key={field.key}>
              <span>{t(field.labelKey)}</span>
              <span>
                {field.serverValue} → {field.draftValue}
              </span>
            </li>
          ))}
        </ul>
        {saveFlow.error === null || saveFlow.error === undefined ? null : (
          <p className={styles.error} role="alert">
            {t(storeProfileErrorKey(saveFlow.error))}
          </p>
        )}
      </ConfirmDialog>
      {exit.confirmation}
    </>
  );
}
