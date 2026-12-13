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
import { isStaleSkill, skillIssue, useOrgSkillsText } from "./text";

type UploadMode = { kind: "create" } | { kind: "replace"; skill: OrgSkill };
type Notice = "uploaded" | "replaced" | "removed";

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
    onSuccess: (_data, { mode }) => {
      refreshSkills();
      closeUpload();
      setNotice(mode.kind === "create" ? "uploaded" : "replaced");
    },
    onError: (error, { mode }) => {
      if (mode.kind === "replace" && isStaleSkill(error))
        refreshTarget(mode.skill);
    },
  });
  const removeFlow = useConfirmFlow({
    prepare: () => removeTarget.current,
    submit: async (target) => {
      if (target === null) return;
      try {
        await removeSkill(target, session.csrfToken);
      } catch (error) {
        if (isStaleSkill(error)) refreshTarget(target);
        throw error;
      }
    },
    onSuccess: () => {
      refreshSkills();
      setNotice("removed");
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
  const fileError =
    file !== null && file.size > maxSkillZipBytes
      ? label("fileTooLarge")
          .replace("{size}", file.size.toLocaleString(locale))
          .replace("{limit}", maxSkillZipBytes.toLocaleString(locale))
      : undefined;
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
        <form
          className={styles.search}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const term = search.trim();
            if (term === q) {
              void skills.refetch();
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
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
          <Button type="submit" variant="secondary">
            <AdminIcon name="search" />
            {label("search")}
          </Button>
          {(search !== "" || q !== "") && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearch("");
                setQ("");
              }}
            >
              {label("clearSearch")}
            </Button>
          )}
        </form>

        {notice !== null && (
          <p role="status" className={styles.notice}>
            {label(notice)}
          </p>
        )}
        <SkillError error={download.error} />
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
                    onClick={() => download.mutate(skill)}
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
        saveDisabled={file === null || fileError !== undefined || staleUpload}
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
            disabled={upload.isPending || staleUpload}
            onChange={(event) => {
              setFile(event.currentTarget.files?.[0] ?? null);
              upload.reset();
            }}
          />
        </Field>
        <SkillError error={upload.error} stale={staleUpload} />
      </FormDrawer>

      <ConfirmDialog
        flow={removeFlow}
        title={label("removeTitle")}
        description={label("removeDescription")}
        destructive
        confirmLabel={label("removing")}
        confirmDisabled={staleRemoval}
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
        <SkillError error={removeFlow.error} stale={staleRemoval} />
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
}: {
  error: unknown;
  stale?: boolean;
}) {
  const { errorText, label } = useOrgSkillsText();
  if (error === null || error === undefined) return null;
  const issue = skillIssue(error);
  return (
    <div role="alert" className={styles.error}>
      <p>
        {stale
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
