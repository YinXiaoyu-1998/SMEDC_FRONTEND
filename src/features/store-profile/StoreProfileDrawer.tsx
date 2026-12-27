import { useEffect, useId, useState, type RefObject } from "react";
import { useQuery } from "@tanstack/react-query";
import { Panel } from "@/features/permissions/panel";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { Button } from "@/ui/Button";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import { useDrawerExit } from "@/ui/useDrawerExit";
import {
  readDetail,
  saveStoreProfile,
  type StoreProfileClient,
  type StoreProfileItem,
} from "./api";
import { AttachmentSection } from "./AttachmentSection";
import { AreaSection } from "./AreaSection";
import { BusinessDaySection } from "./BusinessDaySection";
import { DrawerSection, ReadOnlyFields } from "./DrawerSection";
import {
  isStoreProfileAccessError,
  isStoreProfileConflict,
  storeProfileErrorKey,
  writeErrorKey,
} from "./errors";
import {
  coordinateSystems,
  profileConflictFields,
  profileDraftFrom,
  profileDraftIssues,
  profileFieldLabelKeys,
  profileSaveBody,
  sameProfileDraft,
  type ProfileDraft,
} from "./model";
import styles from "./Page.module.css";
import { RentSection } from "./RentSection";
import { useSectionDraft, type EditorActions } from "./drafts";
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
  asOf,
  onRevoked,
  enterpriseKey,
  enterpriseName,
  client,
  onClose,
  onDirtyChange,
  onSaved,
  returnFocusRef,
}: {
  readonly asOf: string;
  readonly onRevoked: () => void;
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

  const instance = useId();
  const detail = useQuery({
    queryKey: [
      "store-profile-detail",
      client.orgId,
      enterpriseKey,
      item.storeId,
      asOf,
      instance,
    ],
    queryFn: async ({ signal }) => {
      try {
        return await readDetail(
          client,
          enterpriseKey,
          item.storeId,
          asOf,
          signal,
        );
      } catch (error) {
        if (!signal.aborted && isStoreProfileAccessError(error)) onRevoked();
        throw error;
      }
    },
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const [profileDirty, setProfileDirty] = useState(false);
  const [rentDirty, setRentDirty] = useState(false);
  const [areaDirty, setAreaDirty] = useState(false);
  const [businessDayDirty, setBusinessDayDirty] = useState(false);
  const [uploadDirty, setUploadDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const dirty =
    profileDirty || rentDirty || areaDirty || businessDayDirty || uploadDirty;
  useEffect(() => {
    onDirtyChange(dirty || busy);
    return () => onDirtyChange(false);
  }, [dirty, busy, onDirtyChange]);
  const exit = useDrawerExit({ dirty, busy, onDiscard: onClose });
  const record = detail.data?.item;
  const refresh = async () => {
    onSaved();
    await detail.refetch();
  };
  const actions: EditorActions = {
    client,
    scope: { enterpriseKey, storeId: item.storeId },
    locked: busy || detail.isFetching || detail.isError,
    onBusy: setBusy,
    onSaved: refresh,
    onFailure: async (error) => {
      if (isStoreProfileAccessError(error)) {
        onRevoked();
        return;
      }
      if (isStoreProfileConflict(error)) await refresh();
    },
  };
  return (
    <>
      <Panel
        open
        title={record?.officialName ?? item.officialName}
        subtitle={enterpriseName}
        returnFocusRef={returnFocusRef}
        onRequestClose={() => exit.requestClose()}
        footer={
          <ActionButton
            label={t("permissions.cancel")}
            variant="secondary"
            disabled={busy}
            onRun={() => exit.requestClose()}
          />
        }
      >
        {detail.isFetching && (
          <LoadingStatus>{t("storeProfile.loading")}</LoadingStatus>
        )}
        {detail.isError && (
          <div className={styles.errorBlock}>
            <span role="alert" className={styles.error}>
              {t(storeProfileErrorKey(detail.error))}
            </span>
            <ActionButton
              label={t("storeProfile.retry")}
              onRun={() => void refresh()}
              busy={detail.isFetching}
            />
          </div>
        )}
        {detail.data && record && (
          <div className={styles.details}>
            <StoreHeader
              record={record}
              asOf={asOf}
              onRefresh={refresh}
              busy={busy || detail.isFetching}
            />
            <BasicSection
              record={record}
              actions={actions}
              onDirtyChange={setProfileDirty}
            />
            {record.businessDay && (
              <BusinessDaySection
                record={record}
                current={record.businessDay}
                actions={actions}
                today={detail.data.businessDate}
                onDirtyChange={setBusinessDayDirty}
              />
            )}
            <AreaSection
              record={record}
              actions={actions}
              today={detail.data.businessDate}
              onDirtyChange={setAreaDirty}
            />
            <RentSection
              record={record}
              actions={actions}
              today={detail.data.businessDate}
              asOf={asOf}
              onDirtyChange={setRentDirty}
            />
            <AttachmentSection
              record={record}
              actions={actions}
              onDirtyChange={setUploadDirty}
            />
          </div>
        )}
      </Panel>
      {exit.confirmation}
    </>
  );
}

function StoreHeader({
  record,
  asOf,
  onRefresh,
  busy,
}: {
  record: StoreProfileItem;
  asOf: string;
  onRefresh: () => Promise<void>;
  busy: boolean;
}) {
  const { t } = useText();
  const canWrite = record.canWrite;
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(record.storeId);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className={styles.section}>
      {" "}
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
        <ActionButton
          label={t("storeProfile.refresh")}
          variant="ghost"
          disabled={busy}
          onRun={() => void onRefresh()}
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
        <p className={styles.sectionHint}>
          {t(
            record.historical
              ? "storeProfile.historical"
              : "storeProfile.readOnlyHint",
          )}
        </p>
      )}
      <p className={styles.sectionHint}>
        {formatMessage(t("storeProfile.detailDate"), { date: asOf })}
      </p>
    </div>
  );
}

function BasicSection({
  record,
  actions,
  onDirtyChange,
}: {
  record: StoreProfileItem;
  actions: EditorActions;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const { t } = useText();
  const canWrite = record.canWrite;
  const baseline = profileDraftFrom(record.profile);
  const editing = useSectionDraft<ProfileDraft>(record, onDirtyChange);
  const draft = editing.draft ?? baseline;
  const issues = profileDraftIssues(draft, {
    ...actions.scope,
    expectedVersion: record.version,
  });
  const [notice, setNotice] = useState("");
  const locked = actions.locked || !canWrite;
  const changedFields = profileConflictFields(record.profile, draft);
  const valid =
    canWrite &&
    changedFields.length > 0 &&
    !Object.keys(issues).length &&
    !locked;
  // 显式重提时保留其他人修改的无关字段。
  const merged = { ...baseline };
  if (editing.base) {
    const original = profileDraftFrom(editing.base.profile);
    const coordinateKeys = [
      "coordinateSystem",
      "latitude",
      "longitude",
    ] as const;
    // 坐标系、经度和纬度必须整体采用，避免把两次修改拼成错误坐标。
    if (coordinateKeys.some((field) => original[field] !== draft[field])) {
      for (const key of coordinateKeys)
        Object.assign(merged, { [key]: draft[key] });
    }
    for (const key of Object.keys(draft) as (keyof ProfileDraft)[]) {
      if (original[key] !== draft[key])
        Object.assign(merged, { [key]: draft[key] });
    }
  }
  const saveFlow = useConfirmFlow({
    prepare: () => ({
      value: editing.conflict ? merged : draft,
      version: record.version,
    }),
    submit: async ({ value, version }) => {
      actions.onBusy(true);
      try {
        await saveStoreProfile(
          actions.client,
          profileSaveBody(value, {
            ...actions.scope,
            expectedVersion: version,
          }),
        );
        editing.reset();
        setNotice("storeProfile.saved");
        await actions.onSaved();
      } catch (error) {
        await actions.onFailure(error);
        if (!isStoreProfileConflict(error)) throw error;
      } finally {
        actions.onBusy(false);
      }
    },
  });
  const updateField = (key: keyof ProfileDraft, value: string) => {
    setNotice("");
    const next = { ...draft, [key]: value };
    if (sameProfileDraft(next, baseline) && !editing.conflict) editing.reset();
    else editing.edit(next);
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
        value={draft[key]}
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
          value={draft[key]}
          disabled={locked}
          onChange={(event) => updateField(key, event.currentTarget.value)}
        />
      ) : (
        <input
          type="text"
          autoComplete="off"
          maxLength={maxLength}
          value={draft[key]}
          disabled={locked}
          onChange={(event) => updateField(key, event.currentTarget.value)}
        />
      )}
    </Field>
  );

  return (
    <DrawerSection title={t("storeProfile.section.location")}>
      {notice && (
        <p role="status" className={styles.status}>
          {t(notice)}
        </p>
      )}
      {canWrite && editing.conflict && (
        <ConflictPanel
          fields={changedFields.map((field) => ({
            ...field,
            label: t(field.labelKey),
          }))}
          onReload={() => {
            editing.reset();
            setNotice("storeProfile.conflict.loaded");
          }}
          onResubmit={() => {
            if (sameProfileDraft(merged, baseline)) {
              editing.reset();
              setNotice("storeProfile.noChange");
            } else if (valid) void saveFlow.request();
          }}
          disabled={locked}
        />
      )}
      <form
        className={styles.section}
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && !editing.conflict) void saveFlow.request();
        }}
      >
        {canWrite ? (
          <div className={styles.fields}>
            {numberField("floorCount", "storeProfile.field.floorCount")}
            {textField("province", "storeProfile.field.province", 64)}
            {textField("city", "storeProfile.field.city", 64)}
            {textField("district", "storeProfile.field.district", 64)}
            {textField(
              "streetAddress",
              "storeProfile.field.streetAddress",
              255,
            )}
            {textField("buildingName", "storeProfile.field.buildingName", 255)}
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
                    value={draft.coordinateSystem}
                    disabled={locked}
                    onChange={(event) =>
                      updateField("coordinateSystem", event.currentTarget.value)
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
              {
                key: "floorCount",
                label: t("storeProfile.field.floorCount"),
                value: baseline.floorCount,
              },
              ...readOnlyLocationKeys.map((key) => ({
                key,
                label: t(profileFieldLabelKeys[key]!),
                value: baseline[key],
              })),
              {
                key: "coordinates",
                label: t("storeProfile.coordinate"),
                value:
                  baseline.latitude === ""
                    ? ""
                    : `${baseline.latitude}, ${baseline.longitude} · ${baseline.coordinateSystem}`,
              },
            ]}
          />
        )}

        {canWrite && (
          <Button
            type="submit"
            disabled={!valid || editing.conflict}
            busy={saveFlow.isSubmitting}
          >
            {t("storeProfile.save")}
          </Button>
        )}
      </form>
      <ConfirmDialog
        flow={saveFlow}
        title={t("storeProfile.save")}
        description={record.officialName}
        confirmLabel={t("permissions.confirm.action")}
        cancelLabel={t("permissions.cancel")}
        error={null}
      >
        <ul className={styles.timeline}>
          {profileConflictFields(
            record.profile,
            saveFlow.prepared?.value ?? draft,
          ).map((field) => (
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
            {t(writeErrorKey(saveFlow.error))}
          </p>
        )}
      </ConfirmDialog>
    </DrawerSection>
  );
}
