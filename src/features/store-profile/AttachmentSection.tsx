import { useEffect, useRef, useState } from "react";

import { triggerBrowserDownload } from "@/ui/download";
import { formatMessage, type Locale } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Field } from "@/ui/Field";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import {
  archiveAttachment,
  attachmentMaxBytes,
  canViewInline,
  fetchAttachmentContent,
  requestAttachmentDownloadUrl,
  uploadAttachment,
  type StoreAttachment,
  type StoreProfileClient,
  type StoreProfilesAttachmentsArchiveResponse,
  type StoreProfilesAttachmentsUploadResponse,
} from "./api";
import { DrawerSection } from "./DrawerSection";
import { isStoreProfileConflict, storeProfileErrorKey } from "./errors";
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

/**
 * 平面图分区：文件卡片、上传、归档确认。
 * 在线查看走同源流式接口（disposition=inline）并在新窗口打开；下载另走短时签名链接。
 */
export function AttachmentSection({
  client,
  scope,
  expectedVersion,
  canWrite,
  attachments,
  onUploaded,
  onArchived,
  onBusyChange,
  onReload,
}: {
  readonly client: StoreProfileClient;
  readonly scope: { readonly enterpriseKey: string; readonly storeId: string };
  readonly expectedVersion: string | null;
  readonly canWrite: boolean;
  readonly attachments: readonly StoreAttachment[];
  readonly onUploaded: (result: StoreProfilesAttachmentsUploadResponse) => void;
  readonly onArchived: (
    result: StoreProfilesAttachmentsArchiveResponse,
  ) => void;
  readonly onBusyChange: (busy: boolean) => void;
  readonly onReload: () => void;
}) {
  const { t, locale } = useText();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [conflict, setConflict] = useState(false);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const objectUrls = useRef<string[]>([]);
  const pendingArchive = useRef<StoreAttachment | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  useEffect(() => {
    onBusyChange(uploading);
    return () => onBusyChange(false);
  }, [uploading, onBusyChange]);

  useEffect(
    () => () => {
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
    if (expectedVersion === null) return;
    setUploading(true);
    setUploadError(null);
    setNotice(null);
    try {
      const trimmed = title.trim();
      const result = await uploadAttachment(client, {
        ...scope,
        expectedVersion,
        file,
        ...(trimmed === "" ? {} : { title: trimmed }),
      });
      setFile(null);
      setTitle("");
      if (fileInput.current !== null) fileInput.current.value = "";
      setNotice(t("storeProfile.attachment.uploaded"));
      onUploaded(result);
    } catch (caught) {
      setUploadError(caught);
      if (isStoreProfileConflict(caught)) setConflict(true);
    } finally {
      setUploading(false);
    }
  };

  const view = async (attachment: StoreAttachment) => {
    if (busyId !== null) return;
    setBusyId(attachment.id);
    setActionError(null);
    setPopupBlocked(false);
    try {
      const blob = await fetchAttachmentContent(
        client,
        { ...scope, attachmentId: attachment.id, disposition: "inline" },
        attachment.contentType,
      );
      const url = URL.createObjectURL(blob);
      objectUrls.current.push(url);
      setPopupBlocked(window.open(url, "_blank", "noopener") === null);
    } catch (caught) {
      setActionError(caught);
      if (isStoreProfileConflict(caught)) setConflict(true);
    } finally {
      setBusyId(null);
    }
  };

  const download = async (attachment: StoreAttachment) => {
    if (busyId !== null) return;
    setBusyId(attachment.id);
    setActionError(null);
    try {
      const result = await requestAttachmentDownloadUrl(client, {
        ...scope,
        attachmentId: attachment.id,
      });
      triggerBrowserDownload(result.downloadUrl, attachment.originalFileName);
    } catch (caught) {
      setActionError(caught);
    } finally {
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
      try {
        const result = await archiveAttachment(client, {
          ...scope,
          attachmentId: prepared.attachment.id,
          expectedVersion: prepared.expectedVersion,
          confirm: true,
        });
        setNotice(t("storeProfile.attachment.archived"));
        setConflict(false);
        onArchived(result);
        return result;
      } catch (caught) {
        if (isStoreProfileConflict(caught)) setConflict(true);
        throw caught;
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
      {conflict ? (
        <div className={styles.errorBlock}>
          <p className={styles.error} role="alert">
            {t("storeProfile.error.conflict")}
          </p>
          <ActionButton
            label={t("ui.conflict.reload")}
            variant="secondary"
            onRun={() => {
              setConflict(false);
              setUploadError(null);
              setActionError(null);
              archiveFlow.cancel();
              onReload();
            }}
          />
        </div>
      ) : null}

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
                    onRun={() => void view(attachment)}
                  />
                ) : null}
                <ActionButton
                  label={t("storeProfile.attachment.download")}
                  variant="secondary"
                  busy={busyId === attachment.id}
                  disabled={busyId !== null && busyId !== attachment.id}
                  aria-label={`${t("storeProfile.attachment.download")} ${attachmentLabel(attachment)}`}
                  onRun={() => void download(attachment)}
                />
                {canWrite ? (
                  <ActionButton
                    label={t("storeProfile.attachment.archive")}
                    variant="danger"
                    disabled={busyId !== null || uploading}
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
          {expectedVersion === null ? (
            <p className={styles.sectionHint}>
              {t("storeProfile.attachment.needProfile")}
            </p>
          ) : null}
          <Field
            label={t("storeProfile.attachment.file")}
            {...(uploadIssue === null ? {} : { error: uploadIssue })}
          >
            <input
              ref={fileInput}
              type="file"
              accept={acceptedContentTypes.join(",")}
              disabled={uploading}
              onChange={(event) => {
                setUploadError(null);
                setFile(event.currentTarget.files?.[0] ?? null);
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
              disabled={uploading}
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
          </Field>
          {uploading ? (
            <LoadingStatus>
              {t("storeProfile.attachment.uploading")}
            </LoadingStatus>
          ) : null}
          {uploadError === null ? null : (
            <p className={styles.error} role="alert">
              {t(storeProfileErrorKey(uploadError))}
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
                expectedVersion === null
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
            {t(storeProfileErrorKey(archiveFlow.error))}
          </p>
        )}
      </ConfirmDialog>
    </DrawerSection>
  );
}
