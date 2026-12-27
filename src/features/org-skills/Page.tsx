import { LoadingStatus } from "@/ui/LoadingStatus";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { WebApiError } from "@/api/client";
import { useSession, type Session } from "@/api/session";
import { ForbiddenPage } from "@/app/ForbiddenPage";
import { PageFrame } from "@/app/PageFrame";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { useText } from "@/i18n/useText";
import { AdminIcon } from "@/ui/AdminIcon";
import { Button } from "@/ui/Button";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { triggerBrowserDownload } from "@/ui/download";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import {
  downloadSkill,
  listSkills,
  maxSkillZipBytes,
  removeSkill,
  uploadSkill,
  type OrgSkill,
} from "./api";
import styles from "./Page.module.css";
import {
  isStaleSkill,
  isUnconfirmedWrite,
  skillIssue,
  useOrgSkillsText,
} from "./text";

type UploadMode = { kind: "create" } | { kind: "replace"; skill: OrgSkill };
type Notice = { action: "uploaded" | "replaced" | "removed"; name: string };

function needsRefresh(error: unknown) {
  return (
    isStaleSkill(error) ||
    isUnconfirmedWrite(error) ||
    skillIssue(error) === "forbidden"
  );
}

export function OrgSkillsPage() {
  const session = useSession().data;
  if (session?.canUseOrgSkills !== true) return <ForbiddenPage />;
  return (
    <SkillDirectory
      key={JSON.stringify([
        session.identity.orgId,
        session.identity.userAccountId,
      ])}
      session={session}
    />
  );
}

function SkillDirectory({ session }: { session: Session }) {
  const { t } = useText();
  const { label, locale } = useOrgSkillsText();
  const dateFormatter = new Intl.DateTimeFormat(
    locale === "zh" ? "zh-CN" : "en-US",
    {
      dateStyle: "short",
      timeStyle: "short",
    },
  );
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [uploadMode, setUploadMode] = useState<UploadMode | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const uploadTrigger = useRef<HTMLButtonElement>(null);
  const removeTarget = useRef<OrgSkill>(null);
  const queryClient = useQueryClient();
  const skillKey = [
    "org-skills",
    session.identity.orgId,
    session.identity.userAccountId,
  ];
  const skills = useQuery({
    queryKey: [...skillKey, q],
    queryFn: ({ signal }) => listSkills(q, signal),
    retry: false,
  });
  const refreshSkills = () =>
    void queryClient.invalidateQueries({ queryKey: skillKey });
  function refreshTarget(skill: OrgSkill) {
    // Keep the entry visible if its new description no longer matches the original search.
    if (q !== "") {
      setSearch(skill.name);
      setQ(skill.name);
    }
    refreshSkills();
  }

  const upload = useMutation({
    mutationFn: ({ zip, mode }: { zip: File; mode: UploadMode }) =>
      uploadSkill(
        zip,
        session.csrfToken,
        mode.kind === "replace" ? mode.skill : undefined,
      ),
    onSuccess: ({ skill }, { mode }) => {
      refreshTarget(skill);
      closeUpload();
      setNotice({
        action: mode.kind === "create" ? "uploaded" : "replaced",
        name: skill.name,
      });
    },
    onError: (error, { mode }) => {
      if (mode.kind === "replace" && needsRefresh(error)) {
        refreshTarget(mode.skill);
      } else if (isUnconfirmedWrite(error)) {
        setQ("");
        setSearch("");
        refreshSkills();
      }
    },
  });
  const removeFlow = useConfirmFlow({
    prepare: () => removeTarget.current,
    submit: async (target) => {
      if (target === null) return;
      try {
        await removeSkill(target, session.csrfToken);
      } catch (error) {
        if (needsRefresh(error)) refreshTarget(target);
        throw error;
      }
    },
    onSuccess: () => {
      refreshSkills();
      if (removeTarget.current)
        setNotice({ action: "removed", name: removeTarget.current.name });
    },
  });
  const download = useMutation({
    mutationFn: async (skill: OrgSkill) => {
      const file = await downloadSkill(skill.id);
      const url = URL.createObjectURL(file);
      try {
        triggerBrowserDownload(url, `${skill.name}.zip`);
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    },
    onError: (error) => {
      if (isStaleSkill(error)) refreshSkills();
    },
  });

  function openUpload(mode: UploadMode, trigger: HTMLButtonElement) {
    uploadTrigger.current = trigger;
    upload.reset();
    setNotice(null);
    setUploadMode(mode);
  }

  function closeUpload() {
    setFile(null);
    setUploadMode(null);
  }

  const replaceTarget =
    uploadMode?.kind === "replace" ? uploadMode.skill : null;
  const staleUpload = replaceTarget !== null && isStaleSkill(upload.error);
  const staleRemoval = isStaleSkill(removeFlow.error);
  const uploadBlocked =
    staleUpload ||
    isUnconfirmedWrite(upload.error) ||
    skillIssue(upload.error) === "forbidden";
  const fileError =
    file?.size === 0
      ? label("emptyZip")
      : file !== null && file.size > maxSkillZipBytes
        ? label("fileTooLarge")
            .replace("{size}", file.size.toLocaleString(locale))
            .replace("{limit}", maxSkillZipBytes.toLocaleString(locale))
        : undefined;
  const searching = skills.isFetching && search.trim() === q;
  const emptyDirectory =
    skills.isSuccess &&
    skills.data.skills.length === 0 &&
    q === "" &&
    search === "";
  const updatedEntry = (previous: OrgSkill) =>
    skills.data?.skills.find(
      (skill) =>
        skill.id === previous.id && skill.revision !== previous.revision,
    );

  return (
    <PageFrame
      title={t("nav.orgSkills")}
      subtitle={label("subtitle")}
      actions={
        <Button
          onClick={(event) =>
            openUpload({ kind: "create" }, event.currentTarget)
          }
        >
          <AdminIcon name="plus" />
          {label("upload")}
        </Button>
      }
    >
      <div className={styles.directory}>
        {!emptyDirectory && (
          <form
            className={styles.search}
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              const term = search.trim();
              setSearch(term);
              setNotice(null);
              if (!download.isPending) download.reset();
              if (term === q) {
                if (!skills.isFetching) void skills.refetch();
              } else {
                setQ(term);
              }
            }}
          >
            <input
              type="search"
              maxLength={200}
              aria-label={label("searchLabel")}
              placeholder={label("searchLabel")}
              value={search}
              onChange={(event) => {
                setSearch(event.currentTarget.value);
                if (event.currentTarget.value === "") setQ("");
              }}
            />
            <Button type="submit" variant="secondary" busy={searching}>
              {!searching && <AdminIcon name="search" />}
              {label("search")}
            </Button>
            {(search !== "" || q !== "") && (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearch("");
                  setQ("");
                  setNotice(null);
                  if (!download.isPending) download.reset();
                }}
              >
                {label("clearSearch")}
              </Button>
            )}
          </form>
        )}

        {notice !== null && (
          <div className={styles.notice}>
            <p role="status" ref={feedback} tabIndex={-1}>
              <strong>{notice.name}</strong> ·{" "}
              <span>{label(notice.action)}</span>
            </p>
            <Button variant="ghost" onClick={() => setNotice(null)}>
              {label("dismiss")}
            </Button>
          </div>
        )}
        {download.isError && (
          <div className={styles.error}>
            <div>
              <strong>{download.variables.name}</strong>
              <SkillError error={download.error} />
            </div>
            <Button variant="ghost" onClick={() => download.reset()}>
              {label("dismiss")}
            </Button>
          </div>
        )}
        {skills.isPending ? (
          <LoadingStatus>{label("loading")}</LoadingStatus>
        ) : skills.isError ? (
          <div className={styles.empty}>
            <SkillError error={skills.error} />
            <Button
              variant="secondary"
              busy={skills.isFetching}
              onClick={() => void skills.refetch()}
            >
              {label("retry")}
            </Button>
          </div>
        ) : skills.data.skills.length === 0 ? (
          <p className={styles.empty} role="status">
            {label(q === "" ? "empty" : "noMatches")}
          </p>
        ) : (
          <ul className={styles.list}>
            {skills.data.skills.map((skill) => (
              <li key={skill.id} className={styles.row}>
                <div className={styles.details}>
                  <div className={styles.name}>
                    <h2>{skill.name}</h2>
                    <span
                      className={
                        skill.source === "official"
                          ? styles.official
                          : styles.badge
                      }
                    >
                      {label(skill.source)}
                    </span>
                  </div>
                  <p className={styles.description}>{skill.description}</p>
                  <dl className={styles.metadata}>
                    <div>
                      <dt>{label("publisher")}</dt>
                      <dd>{skill.publisher}</dd>
                    </div>
                    <div>
                      <dt>{label("updated")}</dt>
                      <dd>
                        <time dateTime={skill.updatedAt}>
                          {dateFormatter.format(new Date(skill.updatedAt))}
                        </time>
                      </dd>
                    </div>
                  </dl>
                </div>
                <div className={styles.rowActions}>
                  <Button
                    variant="secondary"
                    aria-label={`${label("download")} · ${skill.name}`}
                    busy={
                      download.isPending && download.variables.id === skill.id
                    }
                    disabled={download.isPending}
                    onClick={() => {
                      setNotice(null);
                      download.mutate(skill);
                    }}
                  >
                    {label("download")}
                  </Button>
                  {skill.canManage && skill.source === "organization" && (
                    <>
                      <Button
                        variant="ghost"
                        disabled={skills.isFetching}
                        aria-label={`${label("replace")} · ${skill.name}`}
                        onClick={(event) =>
                          openUpload(
                            { kind: "replace", skill },
                            event.currentTarget,
                          )
                        }
                      >
                        {label("replace")}
                      </Button>
                      <Button
                        variant="danger"
                        disabled={skills.isFetching}
                        aria-label={`${label("remove")} · ${skill.name}`}
                        onClick={() => {
                          removeTarget.current = skill;
                          setNotice(null);
                          void removeFlow.request();
                        }}
                      >
                        {label("remove")}
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <FormDrawer
        open={uploadMode !== null}
        title={label(replaceTarget === null ? "upload" : "replaceTitle")}
        {...(replaceTarget === null
          ? {}
          : { subtitle: label("replaceDescription") })}
        returnFocusRef={uploadTrigger}
        submitting={upload.isPending}
        saveDisabled={
          file === null ||
          fileError !== undefined ||
          uploadBlocked ||
          skillIssue(upload.error) !== null
        }
        submitLabel={label(replaceTarget === null ? "uploading" : "replacing")}
        onClose={() => {
          if (!upload.isPending) closeUpload();
        }}
        onSubmit={() => {
          if (file !== null && uploadMode !== null)
            upload.mutate({ zip: file, mode: uploadMode });
        }}
      >
        {replaceTarget !== null && (
          <TargetSummary
            skill={replaceTarget}
            latest={staleUpload ? updatedEntry(replaceTarget) : undefined}
            dateFormatter={dateFormatter}
          />
        )}
        <Field
          label={label("file")}
          hint={label("fileHint")}
          {...(fileError ? { error: fileError } : {})}
          required
        >
          <input
            className={styles.fileInput}
            type="file"
            accept=".zip,application/zip"
            disabled={upload.isPending || uploadBlocked}
            onChange={(event) => {
              setFile(event.currentTarget.files?.[0] ?? null);
              upload.reset();
            }}
          />
        </Field>
        <SkillError error={upload.error} stale={staleUpload} write />
      </FormDrawer>

      <ConfirmDialog
        flow={removeFlow}
        title={label("removeTitle")}
        description={label("removeDescription")}
        destructive
        confirmLabel={label("removing")}
        returnFocusRef={notice?.action === "removed" ? feedback : undefined}
        confirmDisabled={needsRefresh(removeFlow.error)}
        cancelLabel={label("cancel")}
        error={null}
      >
        {removeFlow.prepared !== null && (
          <TargetSummary
            skill={removeFlow.prepared}
            latest={
              staleRemoval ? updatedEntry(removeFlow.prepared) : undefined
            }
            dateFormatter={dateFormatter}
          />
        )}
        <SkillError error={removeFlow.error} stale={staleRemoval} write />
      </ConfirmDialog>
    </PageFrame>
  );
}

function TargetSummary({
  skill,
  latest,
  dateFormatter,
}: {
  skill: OrgSkill;
  latest: OrgSkill | undefined;
  dateFormatter: Intl.DateTimeFormat;
}) {
  const { label } = useOrgSkillsText();
  return (
    <div className={styles.target}>
      <strong>{skill.name}</strong>
      <span>
        {label(latest === undefined ? "updated" : "previousUpdated")} ·{" "}
        <time dateTime={skill.updatedAt}>
          {dateFormatter.format(new Date(skill.updatedAt))}
        </time>
      </span>
      {latest !== undefined && (
        <>
          <p className={styles.description}>{skill.description}</p>
          <span>
            {label("latestUpdated")} ·{" "}
            <time dateTime={latest.updatedAt}>
              {dateFormatter.format(new Date(latest.updatedAt))}
            </time>
          </span>
          <p className={styles.description}>{latest.description}</p>
        </>
      )}
    </div>
  );
}

function SkillError({
  error,
  stale = false,
  write = false,
}: {
  error: unknown;
  write?: boolean;
  stale?: boolean;
}) {
  const { errorText, label } = useOrgSkillsText();
  if (error === null || error === undefined) return null;
  const issue = skillIssue(error);
  return (
    <div role="alert" className={styles.errorText}>
      <p>
        {write && isUnconfirmedWrite(error)
          ? label("unconfirmed")
          : stale
            ? label("stale")
            : issue === null
              ? errorText(error)
              : label(issue)}
      </p>
      {issue !== null &&
        issue !== "downloadInvalid" &&
        error instanceof WebApiError && <p>{error.message}</p>}
    </div>
  );
}
