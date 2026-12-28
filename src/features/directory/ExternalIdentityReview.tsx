import { useEffect, useRef, useState, type RefObject } from "react";
import { useQuery } from "@tanstack/react-query";

import { isUnconfirmedWrite, WebApiError } from "@/api/client";
import type {
  DirectoryListDirectoryResponse,
  DirectoryListIdentityIssuesResponse,
} from "@/api/generated/contract";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { InlineError } from "@/ui/InlineError";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import { directoryApi, type DirectoryApiClient } from "./api";

import styles from "./Page.module.css";

type Issue = DirectoryListIdentityIssuesResponse["issues"][number];
type Label = (messages: readonly [string, string]) => string;
type Store = DirectoryListDirectoryResponse["stores"][number];

const linked = "linked";
const newEmployee = "new";
const reasons: Readonly<Record<string, readonly [string, string]>> = {
  linked: ["已关联", "Linked"],
  ambiguous: ["同名候选不唯一", "Multiple matching names"],
  conflict: ["来源身份冲突", "Source identity conflict"],
  departed: ["候选已离职", "Matching employee has departed"],
  other_store: [
    "候选归属其他门店",
    "Matching employee belongs to another store",
  ],
  changed: ["来源资料变更", "Source details changed"],
};

function issueReason(reason: string, label: Label) {
  return label(reasons[reason] ?? ["待核对", "Needs review"]);
}

export function ExternalIdentityReview({
  client,
  enterpriseKey,
  stores,
  initialStore,
  onResolved,
  onBusyChange,
  onDraftChange,
  requestClose,
}: {
  client: DirectoryApiClient;
  enterpriseKey: string;
  stores: readonly Store[];
  initialStore: string | null;
  onResolved: () => Promise<void>;
  onBusyChange: (busy: boolean) => void;
  onDraftChange: (dirty: boolean) => void;
  requestClose: (afterClose: () => void) => void;
}) {
  const { locale } = useText();
  const L: Label = ([zh, en]) => (locale === "zh" ? zh : en);
  const activeStores = stores.filter(({ status }) => status === "confirmed");
  const [selected, setSelected] = useState(initialStore ?? "");
  const [showLinked, setShowLinked] = useState(false);
  const [edit, setEdit] = useState<Issue | null>(null);
  const [receipt, setReceipt] = useState("");
  const editTrigger = useRef<HTMLButtonElement>(null);
  const scopePicker = useRef<HTMLSelectElement>(null);
  const store = activeStores.find(({ storeId }) => storeId === selected);
  const storeId = store?.storeId ?? "";
  const issues = useQuery({
    queryKey: [
      "directory-identity-issues",
      client.orgId,
      enterpriseKey,
      storeId,
    ],
    queryFn: ({ signal }) =>
      directoryApi.identityIssues(client, { enterpriseKey, storeId }, signal),
    enabled: store !== undefined,
    gcTime: 0,
    retry: false,
  });
  const rows =
    issues.isError || !store
      ? []
      : (issues.data?.issues ?? []).filter((issue) =>
          showLinked ? issue.reason === linked : issue.reason !== linked,
        );
  const label = L(["乐才身份核对", "Lecai identity review"]);
  const denied = isAccessError(issues.error);
  return (
    <div className={styles.catalog}>
      <div className={styles.employeeFilters}>
        <Field label={L(["门店", "Store"])}>
          <select
            ref={scopePicker}
            value={storeId}
            onChange={(event) => {
              setSelected(event.currentTarget.value);
              setEdit(null);
              setReceipt("");
            }}
          >
            <option value="">
              {L(["选择需要核对的门店", "Select a store to review"])}
            </option>
            {activeStores.map((item) => (
              <option key={item.storeId} value={item.storeId}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={L(["关联状态", "Link status"])}>
          <select
            value={showLinked ? linked : "pending"}
            onChange={(event) => {
              setShowLinked(event.currentTarget.value === linked);
              setReceipt("");
            }}
          >
            <option value="pending">
              {L(["身份待确认", "Identity needs review"])}
            </option>
            <option value={linked}>{L(["已关联", "Linked"])}</option>
          </select>
        </Field>
      </div>
      {denied && (
        <p role="alert" className={styles.error}>
          {L([
            "当前账号无权核对此门店的员工身份。",
            "You do not have permission to review employee identities at this store.",
          ])}
        </p>
      )}
      {store && issues.isPending && (
        <LoadingStatus>
          {L(["正在读取身份记录", "Loading identities"])}
        </LoadingStatus>
      )}
      {!denied && issues.isError && (
        <div className={styles.listFooter}>
          <InlineError error={issues.error} />
          <ActionButton
            variant="secondary"
            label={L(["重试", "Retry"])}
            busy={issues.isFetching}
            onRun={() => void issues.refetch()}
          />
        </div>
      )}
      {receipt && !issues.isError && <p role="status">{receipt}</p>}
      {store && !issues.isPending && !issues.isError && (
        <DataTable<Issue>
          label={label}
          rows={rows}
          getRowId={(issue) => issue.id}
          emptyLabel={L([
            "此门店没有符合筛选条件的记录。",
            "No identities at this store match the filter.",
          ])}
          stackWhenNarrow
          columns={[
            {
              id: "name",
              header: L(["来源姓名", "Source name"]),
              cell: (issue) => issue.name,
            },
            {
              id: "employeeNumber",
              header: L(["乐才工号", "Lecai employee number"]),
              cell: (issue) => issue.externalId,
            },
            {
              id: "status",
              header: L(["关联状态", "Link status"]),
              cell: (issue) => issueReason(issue.reason, L),
            },
            {
              id: "scope",
              header: L(["可见影响店日", "Visible store-days affected"]),
              cell: (issue) => issue.days,
            },
            {
              id: "actions",
              header: L(["操作", "Actions"]),
              cell: (issue) => (
                <Button
                  variant="ghost"
                  disabled={issues.isFetching}
                  onClick={(event) => {
                    editTrigger.current = event.currentTarget;
                    setEdit(issue);
                    setReceipt("");
                  }}
                >
                  {L(["核对关联", "Review link"])}
                </Button>
              ),
            },
          ]}
        />
      )}
      {store && edit && !issues.isError && (
        <IdentityCorrection
          key={edit.id}
          original={edit}
          label={label}
          store={store}
          client={client}
          enterpriseKey={enterpriseKey}
          issueTrigger={editTrigger}
          onClose={() => requestClose(() => setEdit(null))}
          refresh={async () => {
            const refreshed = await issues.refetch({ throwOnError: true });
            return refreshed.data?.issues.find(({ id }) => id === edit.id);
          }}
          onBusyChange={onBusyChange}
          onDraftChange={onDraftChange}
          onSaved={() => {
            editTrigger.current = null;
            setEdit(null);
            scopePicker.current?.focus();
            setReceipt(L(["已保存身份关联。", "Identity link saved."]));
            void issues.refetch();
            void onResolved();
          }}
        />
      )}
    </div>
  );
}

function IdentityCorrection({
  client,
  enterpriseKey,
  store,
  original,
  label,
  issueTrigger,
  onClose,
  refresh,
  onBusyChange,
  onDraftChange,
  onSaved,
}: {
  client: DirectoryApiClient;
  enterpriseKey: string;
  store: Store;
  original: Issue;
  label: string;
  issueTrigger: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  refresh: () => Promise<Issue | undefined>;
  onBusyChange: (busy: boolean) => void;
  onDraftChange: (dirty: boolean) => void;
  onSaved: () => void;
}) {
  const { locale } = useText();
  const L: Label = ([zh, en]) => (locale === "zh" ? zh : en);
  const [candidateId, setCandidateId] = useState("");
  const [outcomeUnknown, setOutcomeUnknown] = useState(false);
  const [search, setSearch] = useState(original.name);
  const [cursors, setCursors] = useState<string[]>([]);
  const cursor = cursors.at(-1);
  const usage = { enterpriseKey, storeId: store.storeId };
  const candidates = useQuery({
    queryKey: [
      "directory-identity-candidates",
      client.orgId,
      enterpriseKey,
      store.storeId,
      search,
      cursor,
    ],
    queryFn: ({ signal }) =>
      directoryApi.employees(
        client,
        {
          ...usage,
          status: "active",
          includeIncomplete: true,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(cursor ? { cursor } : {}),
          limit: 30,
        },
        signal,
      ),
    retry: false,
    gcTime: 0,
  });
  const candidate = candidates.isError
    ? undefined
    : candidates.data?.employees.find(
        ({ employeeUid }) => employeeUid === candidateId,
      );
  const confirmsExisting =
    original.reason === "changed" &&
    original.employeeUid !== null &&
    candidateId === original.employeeUid;
  const target =
    candidateId === newEmployee
      ? null
      : confirmsExisting
        ? original.employeeUid
        : candidate?.employeeUid;
  const allowed =
    candidates.data !== undefined &&
    candidates.data.access !== "none" &&
    !candidates.isError;
  const flow = useConfirmFlow({
    prepare: async () => {
      const latest = await refresh();
      if (
        !latest ||
        target === undefined ||
        !allowed ||
        (confirmsExisting &&
          (latest.reason !== "changed" || latest.employeeUid !== target))
      )
        throw new WebApiError({
          code: "DIRECTORY_CONFLICT",
          status: 409,
          message: "Identity changed",
        });
      return {
        original,
        latest,
        target,
        confirmsExisting,
        targetLabel: confirmsExisting
          ? L(["确认仍为此员工", "Confirm this is the same employee"])
          : (candidate?.name ??
            L(["新建待补全档案", "Create an employee record to complete"])),
      };
    },
    submit: async ({ latest, target }) => {
      onBusyChange(true);
      try {
        await directoryApi.resolveIdentity(client, {
          ...usage,
          id: latest.id,
          expectedVersion: latest.version,
          employeeUid: target,
        });
      } catch (error) {
        if (isUnconfirmedWrite(error)) setOutcomeUnknown(true);
        if (
          isConflict(error) ||
          isAccessError(error) ||
          isUnconfirmedWrite(error)
        ) {
          await refresh().catch(() => undefined);
        }
        throw error;
      } finally {
        onBusyChange(false);
      }
    },
    onSuccess: onSaved,
  });
  useEffect(() => {
    onDraftChange(candidateId !== "");
    return () => onDraftChange(false);
  }, [candidateId, onDraftChange]);
  const affected = flow.prepared;
  const conflict = isConflict(flow.error);
  const unavailable = isUnconfirmedWrite(flow.error);
  const denied =
    isAccessError(flow.error) ||
    isAccessError(candidates.error) ||
    candidates.data?.access === "none";

  return (
    <>
      <FormDrawer
        open
        title={label}
        subtitle={store.name}
        returnFocusRef={issueTrigger}
        submitting={flow.isSubmitting}
        checking={flow.isPreparing}
        onSubmit={() => void flow.request()}
        saveDisabled={
          outcomeUnknown ||
          target === undefined ||
          (target !== null &&
            target === original.employeeUid &&
            !confirmsExisting) ||
          denied ||
          !allowed ||
          candidates.isFetching
        }
        submitLabel={L(["预览影响", "Preview impact"])}
        onClose={onClose}
      >
        {!denied && (
          <>
            <p>
              {original.name} · {original.externalId} ·{" "}
              {issueReason(original.reason, L)}
            </p>
            {original.employeeUid && (
              <p>
                {L(["当前关联员工", "Currently linked employee"])} ·{" "}
                {original.employeeUid}
              </p>
            )}
            <Field
              label={L([
                "按姓名搜索本店在职员工",
                "Search active employees at this store",
              ])}
            >
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value);
                  setCandidateId("");
                  setCursors([]);
                }}
              />
            </Field>
          </>
        )}
        {candidates.isPending && (
          <LoadingStatus>
            {L(["正在读取候选员工", "Loading employee candidates"])}
          </LoadingStatus>
        )}
        {candidates.isError && <InlineError error={candidates.error} />}
        {denied && (
          <p role="alert" className={styles.error}>
            {L([
              "没有可用于纠正关联的员工档案权限。",
              "Employee record access is required to correct a link.",
            ])}
          </p>
        )}
        {!denied && allowed && (
          <Field label={L(["关联员工", "Employee to link"])} required>
            <select
              value={candidateId}
              onChange={(event) => setCandidateId(event.currentTarget.value)}
            >
              <option value="">{L(["请选择", "Choose"])}</option>
              {original.reason === "changed" && original.employeeUid && (
                <option value={original.employeeUid}>
                  {L(["确认仍为此员工", "Confirm this is the same employee"])}
                </option>
              )}
              {candidates.data?.employees
                .filter(
                  ({ employeeUid }) => employeeUid !== original.employeeUid,
                )
                .map((employee) => (
                  <option
                    key={employee.employeeUid}
                    value={employee.employeeUid}
                  >
                    {employee.name} ·{" "}
                    {employee.departmentName ??
                      L(["待补全", "Needs completion"])}{" "}
                    · {employee.employeeUid}
                  </option>
                ))}
              <option value={newEmployee}>
                {L(["新建待补全档案", "Create an employee record to complete"])}
              </option>
            </select>
          </Field>
        )}
        {!denied &&
          allowed &&
          (cursors.length > 0 || candidates.data?.nextCursor) && (
            <div className={styles.listFooter}>
              <Button
                variant="secondary"
                disabled={cursors.length === 0 || candidates.isFetching}
                onClick={() => {
                  setCursors((previous) => previous.slice(0, -1));
                  setCandidateId("");
                }}
              >
                {L(["上一页", "Previous page"])}
              </Button>
              <Button
                variant="secondary"
                disabled={!candidates.data?.nextCursor || candidates.isFetching}
                onClick={() => {
                  const next = candidates.data?.nextCursor;
                  if (!next) return;
                  setCursors((previous) => [...previous, next]);
                  setCandidateId("");
                }}
              >
                {L(["下一页", "Next page"])}
              </Button>
            </div>
          )}
        {outcomeUnknown && !flow.open && (
          <p role="alert" className={styles.error}>
            {L([
              "保存结果待确认。请关闭抽屉并查看最新关联。",
              "The result is unconfirmed. Close the drawer and check the latest link.",
            ])}
          </p>
        )}
        {!flow.open && flow.error != null && (
          <p role="alert" className={styles.error}>
            {L([
              "无法核对最新身份记录。请重新打开该记录。",
              "Unable to verify the latest identity. Reopen the record to try again.",
            ])}
          </p>
        )}
      </FormDrawer>
      <ConfirmDialog
        flow={flow}
        title={L(["确认更正乐才身份", "Confirm Lecai identity correction"])}
        confirmLabel={L(["保存关联", "Save link"])}
        cancelLabel={L(["返回", "Back"])}
        confirmDisabled={
          !affected ||
          (affected.target !== null &&
            affected.latest.employeeUid === affected.target &&
            !affected.confirmsExisting) ||
          conflict ||
          unavailable ||
          denied
        }
        error={null}
      >
        {affected && !denied && (
          <>
            <p>
              {affected.latest.name} · {affected.latest.externalId} ·{" "}
              {store.name}
            </p>
            <p>
              {L(["可见影响店日", "Visible store-days affected"])} ·{" "}
              {affected.latest.days}
            </p>
            {affected.original.version !== affected.latest.version && (
              <p role="status">
                {L([
                  "记录已更新，请核对最新关联和影响。",
                  "The record changed. Review the latest link and its impact.",
                ])}
              </p>
            )}
            <p>
              {L(["当前", "Current"])} ·{" "}
              {affected.latest.employeeUid ??
                issueReason(affected.latest.reason, L)}
            </p>
            <p>
              {!affected.confirmsExisting && L(["改为", "Change to"]) + " · "}
              {affected.targetLabel}
              {affected.target && " · " + affected.target}
            </p>
            <p>
              {L([
                "关联更新后会重算受影响的现行工时。",
                "Saving this link recalculates the affected current attendance records.",
              ])}
            </p>
          </>
        )}
        {conflict || unavailable || denied ? (
          <p role="alert" className={styles.error}>
            {conflict
              ? L([
                  "身份记录已更新。请返回后重新预览。",
                  "The identity changed. Go back and preview again.",
                ])
              : unavailable
                ? L([
                    "保存结果待确认。请关闭抽屉并查看最新关联。",
                    "The result is unconfirmed. Close the drawer and check the latest link.",
                  ])
                : L([
                    "当前权限已变更。请刷新后重试。",
                    "Your access changed. Refresh before retrying.",
                  ])}
          </p>
        ) : (
          <InlineError error={flow.error} />
        )}
      </ConfirmDialog>
    </>
  );
}

function isConflict(error: unknown) {
  return (
    error instanceof WebApiError &&
    (error.status === 409 || error.code === "DIRECTORY_CONFLICT")
  );
}

function isAccessError(error: unknown) {
  return (
    error instanceof WebApiError &&
    (error.status === 403 ||
      error.status === 401 ||
      error.code === "DIRECTORY_ACCESS_DENIED")
  );
}
