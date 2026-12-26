import { useEffect, useRef, useState } from "react";

import { triggerBrowserDownload } from "@/ui/download";
import { formatMessage, type Locale } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { useSectionDraft, type EditorActions } from "./drafts";
import { Field } from "@/ui/Field";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import {
  archiveAttachment,
  attachmentMaxBytes,
  canViewInline,
  fetchAttachmentContent,
  type StoreProfileItem,
  uploadAttachment,
  type StoreAttachment,
  type StoreProfilesAttachmentsArchiveResponse,
} from "./api";
import { DrawerSection } from "./DrawerSection";
import {
  isStoreProfileConflict,
  storeProfileErrorKey,
  writeErrorKey,
} from "./errors";
import { attachmentLabel, formatBytes } from "./model";
import styles from "./Page.module.css";

const acceptedContentTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
] as const;

const contentTypeLabels: Readonly<Record<string, string>> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WEBP",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "DOCX",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
};

function formatDateTime(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AttachmentSection({
  record,
  actions,
  onDirtyChange,
}: {
  record: StoreProfileItem;
  actions: EditorActions;
  onDirtyChange: (v: boolean) => void;
}) {
  const { t, locale } = useText();
  const { client, scope } = actions;
  const { attachments, canWrite, version: expectedVersion } = record;
  const editing = useSectionDraft<{ file: File | null; title: string }>(
    record,
    onDirtyChange,
  );
  const file = editing.draft?.file ?? null,
    title = editing.draft?.title ?? "";
  const update = (file: File | null, title: string) => {
    if (file || title.trim()) editing.edit({ file, title });
    else editing.reset();
  };
  const clear = () => {
    editing.reset();
    setUploadError(null);
    if (fileInput.current) fileInput.current.value = "";
  };
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const transfer = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const objectUrls = useRef<string[]>([]);
  const pendingArchive = useRef<StoreAttachment | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  useEffect(
    () => () => {
      transfer.current?.abort();
      for (const url of objectUrls.current) URL.revokeObjectURL(url);
      objectUrls.current = [];
    },
    [],
  );

  const limit = formatBytes(attachmentMaxBytes ?? 0);
  const uploadIssue =
    file === null
      ? null
      : file.size > (attachmentMaxBytes ?? 0)
        ? formatMessage(t("storeProfile.attachment.tooLarge"), { limit })
        : file.type !== "" &&
            !acceptedContentTypes.includes(
              file.type as (typeof acceptedContentTypes)[number],
            )
          ? t("storeProfile.attachment.unsupported")
          : null;

  const upload = async () => {
    if (file === null || uploading || uploadIssue !== null) return;
    if (actions.locked || !canWrite) return;
    actions.onBusy(true);
    setUploading(true);
    setUploadError(null);
    setNotice(null);
    try {
      const trimmed = title.trim();
      await uploadAttachment(client, {
        ...scope,
        expectedVersion,
        file,
        ...(trimmed === "" ? {} : { title: trimmed }),
      });

      clear();
      setNotice(t("storeProfile.attachment.uploaded"));
      await actions.onSaved();
    } catch (caught) {
      if (!isStoreProfileConflict(caught)) setUploadError(caught);
      await actions.onFailure(caught);
    } finally {
      setUploading(false);
      actions.onBusy(false);
    }
  };

  // 先在用户手势内打开空白页，再填入取回的 PDF 或图片，避免网络等待导致弹窗被拦截。
  const openContent = async (
    attachment: StoreAttachment,
    disposition: "inline" | "attachment",
  ) => {
    if (transfer.current) return;
    setActionError(null);
    setPopupBlocked(false);
    const popup =
      disposition === "inline" ? window.open("about:blank", "_blank") : null;
    if (disposition === "inline" && !popup) {
      setPopupBlocked(true);
      return;
    }
    if (popup) popup.opener = null;
    const controller = new AbortController();
    transfer.current = controller;
    setBusyId(attachment.id);
    try {
      const blob = await fetchAttachmentContent(
        client,
        { ...scope, attachmentId: attachment.id, disposition },
        attachment.contentType,
        controller.signal,
      );
      controller.signal.throwIfAborted();
      if (blob.type.split(";")[0] !== attachment.contentType)
        throw new Error("Unexpected file type");
      const url = URL.createObjectURL(blob);
      objectUrls.current.push(url);
      if (popup) popup.location.replace(url);
      else triggerBrowserDownload(url, attachment.originalFileName);
    } catch (caught) {
      popup?.close();
      if (!controller.signal.aborted) {
        setActionError(caught);
        await actions.onFailure(caught);
      }
    } finally {
      transfer.current = null;
      setBusyId(null);
    }
  };

  const archiveFlow = useConfirmFlow<
    {
      readonly attachment: StoreAttachment;
      readonly expectedVersion: string | null;
    },
    StoreProfilesAttachmentsArchiveResponse | null
  >({
    prepare: () => {
      const attachment = pendingArchive.current;
      if (attachment === null) throw new Error("missing attachment");
      return { attachment, expectedVersion };
    },
    submit: async (prepared) => {
      actions.onBusy(true);
      try {
        const result = await archiveAttachment(client, {
          ...scope,
          attachmentId: prepared.attachment.id,
          expectedVersion: prepared.expectedVersion,
          confirm: true,
        });
        setNotice(t("storeProfile.attachment.archived"));

        await actions.onSaved();
        return result;
      } catch (caught) {
        await actions.onFailure(caught);
        if (isStoreProfileConflict(caught)) {
          setActionError(caught);
          return null;
        }
        throw caught;
      } finally {
        actions.onBusy(false);
      }
    },
  });

  const requestArchive = (attachment: StoreAttachment) => {
    pendingArchive.current = attachment;
    setNotice(null);
    void archiveFlow.request();
  };

  return (
    <DrawerSection
      title={t("storeProfile.section.attachments")}
      hint={
        canWrite
          ? formatMessage(t("storeProfile.attachment.uploadHint"), { limit })
          : undefined
      }
    >
      {notice === null ? null : (
        <p className={styles.status} role="status">
          {notice}
        </p>
      )}
      {popupBlocked ? (
        <p className={styles.error} role="alert">
          {t("storeProfile.attachment.popupBlocked")}
        </p>
      ) : null}
      {actionError === null ? null : (
        <div className={styles.errorBlock} role="alert">
          <p className={styles.error}>{t(storeProfileErrorKey(actionError))}</p>
        </div>
      )}
      {attachments.length === 0 ? (
        <p className={styles.muted}>{t("storeProfile.attachment.empty")}</p>
      ) : (
        <ul className={styles.fileList}>
          {attachments.map((attachment) => (
            <li className={styles.fileCard} key={attachment.id}>
              <div className={styles.fileHead}>
                <span className={styles.fileName}>
                  {attachmentLabel(attachment)}
                </span>
                <span className={styles.subText}>
                  {formatMessage(t("storeProfile.attachment.meta"), {
                    type:
                      contentTypeLabels[attachment.contentType] ??
                      attachment.contentType,
                    size: formatBytes(attachment.byteSize),
                  })}
                </span>
              </div>
              <span className={styles.subText}>
                {attachment.originalFileName}
              </span>
              <span className={styles.subText}>
                {formatMessage(t("storeProfile.attachment.uploadedAt"), {
                  date: formatDateTime(attachment.createdAt, locale),
                })}
              </span>
              {canViewInline(attachment) ? null : (
                <span className={styles.subText}>
                  {t("storeProfile.attachment.officeHint")}
                </span>
              )}
              <div className={styles.actions}>
                {canViewInline(attachment) ? (
                  <ActionButton
                    label={t("storeProfile.attachment.view")}
                    variant="secondary"
                    busy={busyId === attachment.id}
                    disabled={busyId !== null && busyId !== attachment.id}
                    aria-label={`${t("storeProfile.attachment.view")} ${attachmentLabel(attachment)}`}
                    onRun={() => void openContent(attachment, "inline")}
                  />
                ) : null}
                <ActionButton
                  label={t("storeProfile.attachment.download")}
                  variant="secondary"
                  busy={busyId === attachment.id}
                  disabled={busyId !== null && busyId !== attachment.id}
                  aria-label={`${t("storeProfile.attachment.download")} ${attachmentLabel(attachment)}`}
                  onRun={() => void openContent(attachment, "attachment")}
                />
                {canWrite ? (
                  <ActionButton
                    label={t("storeProfile.attachment.archive")}
                    variant="danger"
                    disabled={busyId !== null || actions.locked}
                    aria-label={`${t("storeProfile.attachment.archive")} ${attachmentLabel(attachment)}`}
                    onRun={() => requestArchive(attachment)}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      {canWrite ? (
        <div className={styles.uploadBox}>
          {editing.conflict && file && uploadIssue === null && (
            <ConflictPanel
              title={formatMessage(t("storeProfile.conflict.section"), {
                name: t("storeProfile.section.attachments"),
              })}
              fields={[
                {
                  key: "file",
                  label: t("storeProfile.attachment.file"),
                  serverValue:
                    attachments.map(attachmentLabel).join(" · ") || "—",
                  draftValue: [title, file.name].filter(Boolean).join(" · "),
                },
              ]}
              onReload={clear}
              onResubmit={() => void upload()}
              disabled={actions.locked}
            />
          )}
          <Field
            label={t("storeProfile.attachment.file")}
            {...(uploadIssue === null ? {} : { error: uploadIssue })}
          >
            <input
              ref={fileInput}
              type="file"
              accept={acceptedContentTypes.join(",")}
              disabled={actions.locked}
              onChange={(event) => {
                setUploadError(null);
                update(event.currentTarget.files?.[0] ?? null, title);
              }}
            />
          </Field>
          <Field
            label={t("storeProfile.attachment.title")}
            optionalLabel={t("permissions.optional")}
            {...(title.trim().length > 255
              ? { error: t("storeProfile.invalid.title") }
              : {})}
          >
            <input
              type="text"
              value={title}
              maxLength={255}
              disabled={actions.locked}
              onChange={(event) => update(file, event.currentTarget.value)}
            />
          </Field>
          {uploading ? (
            <LoadingStatus>
              {t("storeProfile.attachment.uploading")}
            </LoadingStatus>
          ) : null}
          {uploadError === null ? null : (
            <p className={styles.error} role="alert">
              {t(writeErrorKey(uploadError))}
            </p>
          )}
          <div className={styles.actions}>
            <ActionButton
              label={
                uploadError === null
                  ? t("storeProfile.attachment.upload")
                  : t("storeProfile.attachment.retry")
              }
              busy={uploading}
              disabled={
                file === null ||
                uploadIssue !== null ||
                title.trim().length > 255 ||
                editing.conflict ||
                actions.locked
              }
              onRun={() => void upload()}
            />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        flow={archiveFlow}
        title={t("storeProfile.attachment.archiveTitle")}
        destructive
        confirmLabel={t("storeProfile.attachment.archive")}
        cancelLabel={t("storeProfile.rent.cancel")}
        error={null}
      >
        {archiveFlow.prepared === null ? null : (
          <p>
            {formatMessage(t("storeProfile.attachment.archiveImpact"), {
              name: attachmentLabel(archiveFlow.prepared.attachment),
            })}
          </p>
        )}
        {archiveFlow.error === null ||
        archiveFlow.error === undefined ? null : (
          <p className={styles.error} role="alert">
            {t(writeErrorKey(archiveFlow.error))}
          </p>
        )}
      </ConfirmDialog>
    </DrawerSection>
  );
}
