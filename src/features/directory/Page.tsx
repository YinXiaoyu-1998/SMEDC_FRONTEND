import { useSearchParams } from "react-router";
import { useSession } from "@/api/session";
import { AttendanceIdentity } from "./AttendanceIdentity";
import { ExternalIdentityReview } from "./ExternalIdentityReview";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { WebApiError } from "@/api/client";
import { ForbiddenPage } from "@/app/ForbiddenPage";
import { PageFrame } from "@/app/PageFrame";
import {
  useAdminEnterprises,
  useEnterpriseChoice,
} from "@/features/admin/useAdminEnterprises";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { AdminIcon } from "@/ui/AdminIcon";
import { Button } from "@/ui/Button";
import { DataTable } from "@/ui/DataTable";
import { StatusBadge } from "@/ui/StatusBadge";
import { InlineError } from "@/ui/InlineError";
import { SalesAttribution } from "./SalesAttribution";
import {
  directoryApi,
  salesAttributionQueryKey,
  type DirectoryApiClient,
} from "./api";
import { FormDrawer } from "@/features/admin/FormDrawer";
import { useDrawerExit } from "@/ui/useDrawerExit";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import { CopyEmployeeId } from "./CopyEmployeeId";
import { Field } from "@/ui/Field";
import styles from "./Page.module.css";
import type {
  DirectoryListEmployeesResponse,
  DirectoryManageStoreBody,
} from "@/api/generated/contract";

type Employee = DirectoryListEmployeesResponse["employees"][number];
type Draft = {
  name: string;
  departmentId: string;
  ownership: "" | "group" | "store";
  storeId: string;
  status: "active" | "departed";
};
const blank: Draft = {
  name: "",
  departmentId: "",
  ownership: "",
  storeId: "",
  status: "active",
};
function employeeDraft(e: Employee): Draft {
  return {
    name: e.name,
    departmentId: e.departmentId ?? "",
    ownership: e.scope.ownership,
    storeId: e.scope.storeId ?? "",
    status: e.status,
  };
}
type Review = {
  title: string;
  impact: string;
  action: string;
  destructive: boolean;
  submit: () => Promise<void>;
};
type Tab = "employees" | "identity" | "stores" | "departments" | "attribution";
type DepartmentNameIssue = "empty" | "whitespace" | "tooLong" | "duplicate";

type DepartmentNameConflict = {
  orgId: string;
  enterprise: string;
  departmentId: string | null;
  name: string;
};

function departmentNameInputIssue(name: string): DepartmentNameIssue | null {
  const trimmed = name.trim();
  if (!trimmed) return "empty";
  if (name !== trimmed) return "whitespace";
  if (name.length > 255) return "tooLong";
  return null;
}

function useDepartmentNameCheck(
  client: DirectoryApiClient,
  enterprise: string,
  name: string | null,
  directoryUpdatedAt: number,
  excludeDepartmentId?: string,
) {
  const [settledName, setSettledName] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setSettledName(name), 200);
    return () => clearTimeout(timer);
  }, [name]);

  const enabled = !!enterprise && name !== null && name === settledName;
  const check = useQuery({
    queryKey: [
      "department-name-check",
      client.orgId,
      enterprise,
      name,
      excludeDepartmentId,
      directoryUpdatedAt,
    ],
    queryFn: ({ signal }) =>
      directoryApi.checkDepartmentName(
        client,
        {
          enterpriseKey: enterprise,
          name: name!,
          ...(excludeDepartmentId ? { excludeDepartmentId } : {}),
        },
        signal,
      ),
    enabled,
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  return {
    available:
      enabled && check.isSuccess && !check.isFetching && !check.data.duplicate,
    duplicate: enabled && check.isSuccess && check.data.duplicate,
    checking: name !== null && (!enabled || check.isFetching),
    error: enabled && check.isError,
    retry: check.refetch,
  };
}

export function DirectoryPage() {
  const {
    allowed,
    client,
    directory: enterprises,
    enterprises: options,
    loading,
  } = useAdminEnterprises();
  const { orgId } = client;
  const workforceClient = useSession().data;
  const [identityBusy, setIdentityBusy] = useState(false);
  const [identityDirty, setIdentityDirty] = useState(false);
  const { choice, remember } = useEnterpriseChoice();
  const { locale } = useText();
  const queryClient = useQueryClient();
  const L = ([zh, en]: readonly [string, string]) =>
    locale === "en" ? en : zh;
  const [params] = useSearchParams();
  const [selected, setSelected] = useState("");
  const initialLink =
    params.get("tab") === "identity" ? params.get("enterprise") : null;
  const initial =
    initialLink ??
    (options.length === 1 || !choice ? options[0]?.enterpriseKey : choice);
  const currentEnterprise = options.find(
    (item) => item.enterpriseKey === (selected || initial),
  );
  const enterprise = currentEnterprise?.enterpriseKey ?? "";
  if (!selected && enterprise) setSelected(enterprise);
  const enterpriseName = currentEnterprise?.enterpriseName;
  const [tab, setTab] = useState<Tab>(() =>
    params.get("tab") === "identity" ? "identity" : "employees",
  );
  const [status, setStatus] = useState<"active" | "departed">("active");
  const [search, setSearch] = useState("");
  const [incompleteOnly, setIncompleteOnly] = useState(false);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const [pageCursors, setPageCursors] = useState<string[]>([]);
  const cursor = pageCursors.at(-1);
  const editTrigger = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const employeeEditorOpen =
    draft !== null && editing !== null && tab === "employees";
  const employeeCreateOpen =
    draft !== null && editing === null && tab === "employees";
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [success, setSuccess] = useState("");
  const [conflict, setConflict] = useState(false);
  const [duplicateNameError, setDuplicateNameError] =
    useState<DepartmentNameConflict | null>(null);
  const [storeCreateOpen, setStoreCreateOpen] = useState(false);
  const [storeNameDraft, setStoreNameDraft] = useState("");
  const [departmentCreateOpen, setDepartmentCreateOpen] = useState(false);
  const [departmentNameDraft, setDepartmentNameDraft] = useState("");
  const [createdUid, setCreatedUid] = useState("");
  const [rename, setRename] = useState<{
    kind: "store" | "department";
    id: string;
    name: string;
    original: string;
    version: string;
  } | null>(null);
  const [storeStatus, setStoreStatus] = useState<
    "confirmed" | "pending" | "retired" | "historical"
  >("confirmed");
  const directory = useQuery({
    queryKey: ["directory", orgId, enterprise],
    queryFn: () =>
      directoryApi.directory(client, {
        enterpriseKey: enterprise,
        management: true,
      }),
    enabled: !!enterprise,
    retry: false,
  });
  const createStore = useMutation({
    mutationFn: (name: string) =>
      directoryApi.store(client, {
        enterpriseKey: enterprise,
        operation: { kind: "create", name },
      }),
    onSuccess: async () => {
      await directory.refetch();
      setStoreNameDraft("");
      setStoreCreateOpen(false);
      setSuccess(L(["门店已新增", "Store added"]));
    },
  });
  const busy = pendingAction !== null || createStore.isPending || identityBusy;
  const employeeQueryScope = [
    "directory-employees",
    orgId,
    enterprise,
  ] as const;
  const employees = useQuery({
    queryKey: [
      ...employeeQueryScope,
      status,
      search,
      departmentFilter,
      incompleteOnly,
      storeFilter,
      cursor,
    ],
    queryFn: ({ signal }) =>
      directoryApi.employees(
        client,
        {
          enterpriseKey: enterprise,
          status,
          includeIncomplete: true,
          ...(incompleteOnly ? { incompleteOnly: true } : {}),
          ...(search ? { search } : {}),
          ...(departmentFilter ? { departmentId: departmentFilter } : {}),
          ...(storeFilter ? { storeId: storeFilter } : {}),
          ...(cursor ? { cursor } : {}),
          limit: 10,
        },
        signal,
      ),
    enabled: !!enterprise && tab === "employees",
    retry: false,
  });
  const employeeRecords = employees.isError
    ? []
    : (employees.data?.employees ?? []);
  const incompleteOnPage = employeeRecords.filter(
    (employee) => employee.incomplete,
  ).length;
  const listedCurrent =
    editing &&
    employeeRecords.find(
      ({ employeeUid, version }) =>
        employeeUid === editing.employeeUid && version !== editing.version,
    );
  const latest = useQuery({
    queryKey: [
      "directory-employee-conflict",
      orgId,
      enterprise,
      editing?.employeeUid,
      editing?.version,
    ],
    enabled: !!editing && conflict && !listedCurrent,
    queryFn: ({ signal }) =>
      directoryApi.employee(
        client,
        {
          enterpriseKey: enterprise,
          employeeUid: editing!.employeeUid,
          includeIncomplete: true,
        },
        signal,
      ),
    gcTime: 0,
    retry: false,
  });
  const current = latest.isError
    ? listedCurrent
    : (latest.data?.employee ?? listedCurrent);
  const nextEmployeeCursor = employees.data?.nextCursor;
  const createInputIssue = departmentNameInputIssue(departmentNameDraft);
  const createNameCheck = useDepartmentNameCheck(
    client,
    enterprise,
    enterprise && departmentCreateOpen && createInputIssue === null
      ? departmentNameDraft
      : null,
    directory.dataUpdatedAt,
  );
  const renameInputIssue =
    rename?.kind === "department"
      ? departmentNameInputIssue(rename.name)
      : null;
  const renameNameCheck = useDepartmentNameCheck(
    client,
    enterprise,
    enterprise &&
      rename?.kind === "department" &&
      rename.name !== rename.original &&
      renameInputIssue === null
      ? rename.name
      : null,
    directory.dataUpdatedAt,
    rename?.kind === "department" ? rename.id : undefined,
  );
  const baseline = editing ? employeeDraft(editing) : blank;
  const employeeDirty =
    draft !== null &&
    (Object.keys(baseline) as (keyof Draft)[]).some(
      (key) => draft[key] !== baseline[key],
    );
  const editorOpen = !!(
    draft ||
    rename ||
    storeCreateOpen ||
    departmentCreateOpen
  );
  const exit = useDrawerExit({
    dirty:
      employeeDirty ||
      identityDirty ||
      (!!rename && rename.name !== rename.original) ||
      storeNameDraft !== "" ||
      departmentNameDraft !== "",
    busy,
    onDiscard: () => {
      setEditing(null);
      setDraft(null);
      setRename(null);
      setStoreCreateOpen(false);
      setStoreNameDraft("");
      createStore.reset();
      setDepartmentCreateOpen(false);
      setDepartmentNameDraft("");
      setDuplicateNameError(null);
      setConflict(false);
      setError(null);
    },
  });
  const nextReview = useRef<
    (Review & { enterprise: string; enterpriseName: string }) | null
  >(null);
  const activeTab = useRef<HTMLButtonElement>(null);
  const focusAfterSubmit = useRef<HTMLElement | null>(null);
  const confirmation = useConfirmFlow({
    prepare: () => {
      const review = nextReview.current!;
      nextReview.current = null;
      return review;
    },
    submit: async (review) => {
      await review.submit();
      const original = confirmation.returnFocusRef.current;
      if (!original?.isConnected || original === document.body)
        focusAfterSubmit.current = activeTab.current;
    },
  });
  const review = (request: Review) => {
    if (busy || confirmation.status !== "idle") return;
    focusAfterSubmit.current = null;
    if (!enterpriseName) return;
    nextReview.current = { ...request, enterprise, enterpriseName };
    void confirmation.request();
  };
  if (!allowed) return <ForbiddenPage />;
  const reload = async () => {
    await Promise.all([
      directory.refetch(),
      queryClient.invalidateQueries({ queryKey: employeeQueryScope }),
    ]);
  };
  const run = async (
    action: () => Promise<unknown>,
    after?: (result: unknown) => void,
    actionKey = "employee-save",
    departmentNameSubmission?: Pick<
      DepartmentNameConflict,
      "name" | "departmentId"
    >,
    receipt = L(["操作已完成", "Operation completed"]),
  ) => {
    setPendingAction(actionKey);
    setError(null);
    setConflict(false);
    setSuccess("");
    setCreatedUid("");
    try {
      const result = await action();
      after?.(result);
      await reload();
      setSuccess(receipt);
    } catch (e) {
      if (
        departmentNameSubmission &&
        e instanceof WebApiError &&
        e.code === "DIRECTORY_DUPLICATE_NAME"
      ) {
        setDuplicateNameError({
          orgId,
          enterprise,
          ...departmentNameSubmission,
        });
        await reload();
        return;
      }
      setError(e);
      if (
        e instanceof WebApiError &&
        (e.status === 409 || e.code === "DIRECTORY_CONFLICT")
      ) {
        setConflict(true);
        await reload();
      }
    } finally {
      setPendingAction(null);
    }
  };
  const startEdit = (e: Employee) => {
    setEditing(e);
    setDraft(employeeDraft(e));
    setConflict(false);
    setError(null);
  };
  const departureAssignmentChanged = !!(
    editing &&
    draft &&
    draft.status === "departed" &&
    (draft.departmentId !== (editing.departmentId ?? "") ||
      draft.ownership !== editing.scope.ownership ||
      draft.storeId !== (editing.scope.storeId ?? ""))
  );
  const save = () => {
    if (!draft || !draft.ownership || departureAssignmentChanged) return;
    const scope =
      draft.ownership === "group"
        ? { ownership: "group" as const, storeId: null }
        : { ownership: "store" as const, storeId: draft.storeId };
    const base = {
      enterpriseKey: enterprise,
      name: draft.name,
      departmentId: draft.departmentId,
      scope,
    };
    const submit = (receipt: string) =>
      run(
        () =>
          editing
            ? directoryApi.update(client, {
                ...base,
                employeeUid: editing.employeeUid,
                expectedVersion: editing.version,
                status: draft.status,
              })
            : directoryApi.create(client, base),
        (result) => {
          if (
            !editing &&
            result &&
            typeof result === "object" &&
            "employeeUid" in result
          )
            setCreatedUid(String(result.employeeUid));
          setDraft(null);
          setEditing(null);
        },
        "employee-save",
        undefined,
        receipt,
      );
    if (editing && editing.status === "active" && draft.status === "departed") {
      review({
        title: L([
          `将「${editing.name}」标记为离职？`,
          `Mark ${editing.name} as departed?`,
        ]),
        impact: L([
          "员工档案将保留，并从在职名单移除。企业智脑登录账号和访问权限不会因此改变。",
          "The record will leave the active list. The employee’s SMEDC account and access will remain unchanged.",
        ]),
        action: L(["标记离职", "Mark as departed"]),
        destructive: true,
        submit: () =>
          submit(
            L([
              `已将「${draft.name}」标记为离职`,
              `Marked ${draft.name} as departed`,
            ]),
          ),
      });
    } else if (
      editing &&
      (editing.scope.ownership !== scope.ownership ||
        editing.scope.storeId !== scope.storeId)
    ) {
      const group = L(["集团直属", "Group"]);
      const from = editing.scope.storeName ?? group;
      const to =
        scope.ownership === "group"
          ? group
          : directory.data?.stores.find((s) => s.storeId === scope.storeId)
              ?.name;
      if (!to) return;
      review({
        title: L([`调动「${editing.name}」？`, `Transfer ${editing.name}?`]),
        impact: L([
          `归属将从「${from}」变为「${to}」。`,
          `The assignment will change from ${from} to ${to}.`,
        ]),
        action: L(["确认调动", "Transfer employee"]),
        destructive: false,
        submit: () =>
          submit(
            L([
              `已将「${draft.name}」调至「${to}」`,
              `Transferred ${draft.name} to ${to}`,
            ]),
          ),
      });
    } else {
      void submit(
        editing
          ? L([
              `已更新「${draft.name}」的档案`,
              `Updated ${draft.name}’s record`,
            ])
          : L([`已新增员工「${draft.name}」`, `Added ${draft.name}`]),
      );
    }
  };
  const unavailableStore =
    draft?.ownership === "store" &&
    !!draft.storeId &&
    draft.storeId !== editing?.scope.storeId &&
    !directory.data?.stores.some(
      (store) =>
        store.storeId === draft.storeId && store.status === "confirmed",
    );
  const canSaveEmployee =
    !!draft &&
    !busy &&
    !conflict &&
    !departureAssignmentChanged &&
    !unavailableStore &&
    !!draft.name.trim() &&
    !!draft.departmentId &&
    !!draft.ownership &&
    (draft.ownership !== "store" || !!draft.storeId) &&
    (!editing || employeeDirty);
  const suggestedDepartment = editing?.incomplete
    ? directory.data?.departments.find(
        (d) =>
          d.status === "active" &&
          d.departmentId === editing.suggestedDepartmentId,
      )
    : undefined;
  const employeeFields = draft && (
    <>
      <Field required label={L(["姓名", "Name"])}>
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </Field>
      <Field required label={L(["部门", "Department"])}>
        <select
          value={draft.departmentId}
          onChange={(e) => setDraft({ ...draft, departmentId: e.target.value })}
        >
          <option value="">{L(["请选择", "Choose"])}</option>
          {directory.data?.departments
            .filter((d) => d.status === "active")
            .map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.name}
              </option>
            ))}
        </select>
      </Field>
      {suggestedDepartment && (
        <p>
          {L([
            `根据乐才考勤，建议选择「${suggestedDepartment.name}」。请核对员工的实际归属后保存。`,
            `Lecai attendance suggests ${suggestedDepartment.name}. Confirm where the employee belongs before saving.`,
          ])}
        </p>
      )}
      <Field required label={L(["归属", "Assignment"])}>
        <select
          value={draft.ownership}
          onChange={(e) =>
            setDraft({
              ...draft,
              ownership: e.target.value as Draft["ownership"],
              storeId: "",
            })
          }
        >
          <option value="">{L(["请选择", "Choose"])}</option>
          <option value="group">{L(["集团直属", "Group"])}</option>
          <option value="store">{L(["门店", "Store"])}</option>
        </select>
      </Field>
      {editing &&
        Object.keys(editing.thirdPartyEmployeeIds ?? {}).length > 0 && (
          <dl className={styles.externalIds}>
            {Object.entries(editing.thirdPartyEmployeeIds ?? {}).map(
              ([provider, externalId]) => (
                <div key={provider}>
                  <dt>
                    {provider === "lecai"
                      ? L(["乐才工号", "Lecai employee number"])
                      : provider}
                  </dt>
                  <dd>{externalId}</dd>
                </div>
              ),
            )}
          </dl>
        )}
      {draft.ownership === "store" && (
        <Field required label={L(["门店", "Store"])}>
          <select
            value={draft.storeId}
            onChange={(e) => setDraft({ ...draft, storeId: e.target.value })}
          >
            <option value="">{L(["请选择", "Choose"])}</option>
            {directory.data?.stores
              .filter((s) => s.status === "confirmed")
              .map((s) => (
                <option key={s.storeId} value={s.storeId}>
                  {s.name}
                </option>
              ))}
          </select>
        </Field>
      )}
      {editing && (
        <Field required label={L(["状态", "Status"])}>
          <select
            value={draft.status}
            onChange={(e) =>
              setDraft({
                ...draft,
                status: e.target.value as Draft["status"],
              })
            }
          >
            <option value="active">{L(["在职", "Active"])}</option>
            <option value="departed">{L(["离职", "Departed"])}</option>
          </select>
        </Field>
      )}
      {unavailableStore && (
        <p role="alert" className={styles.error}>
          {L([
            "所选门店已不可用，请重新选择。",
            "This store is no longer available. Choose another store.",
          ])}
        </p>
      )}
      {departureAssignmentChanged && (
        <p>
          {L([
            "离职时保留原归属；请先单独保存调动，或恢复原归属。",
            "Departure retains the original assignment; save the transfer separately or restore the original assignment.",
          ])}
        </p>
      )}
      {conflict && (
        <div>
          <p>
            {L(["最新记录", "Latest record"])}:{" "}
            {current
              ? `${current.name} / ${current.departmentName} / ${current.scope.storeName ?? L(["集团直属", "Group"])} / ${current.status}`
              : L(["无法在当前范围读取", "Not visible in current scope"])}
          </p>
          {current && (
            <Button
              variant="secondary"
              onClick={() => {
                setEditing(current);
                setConflict(false);
              }}
            >
              {L([
                "已比较，使用最新版本继续",
                "Compared; continue with latest version",
              ])}
            </Button>
          )}
        </div>
      )}
    </>
  );
  const departments = directory.data?.departments ?? [];
  const departmentNameMessage = (issue: DepartmentNameIssue) => {
    switch (issue) {
      case "empty":
        return L(["请输入部门名称", "Enter a department name"]);
      case "whitespace":
        return L([
          "部门名称不能以空白开头或结尾",
          "Department name cannot start or end with whitespace",
        ]);
      case "tooLong":
        return L([
          "部门名称不能超过 255 个字符",
          "Department name cannot exceed 255 characters",
        ]);
      case "duplicate":
        return L(["该部门名称已存在", "This department name already exists"]);
    }
  };
  const nameConflict = (name: string, departmentId: string | null) =>
    duplicateNameError?.orgId === orgId &&
    duplicateNameError.enterprise === enterprise &&
    duplicateNameError.name === name &&
    duplicateNameError.departmentId === departmentId;
  const isDuplicateName = (
    name: string,
    departmentId: string | null,
    check: ReturnType<typeof useDepartmentNameCheck>,
  ) =>
    nameConflict(name, departmentId) ||
    check.duplicate ||
    (!check.available &&
      departments.some(
        (d) => d.departmentId !== departmentId && d.name === name,
      ));
  const createNameIssue =
    createInputIssue ??
    (isDuplicateName(departmentNameDraft, null, createNameCheck)
      ? "duplicate"
      : null);
  const renameNameIssue =
    rename?.kind === "department"
      ? (renameInputIssue ??
        (isDuplicateName(rename.name, rename.id, renameNameCheck)
          ? "duplicate"
          : null))
      : null;
  const createNameError =
    departmentNameDraft && createNameIssue
      ? departmentNameMessage(createNameIssue)
      : null;
  const renameNameError = renameNameIssue
    ? departmentNameMessage(renameNameIssue)
    : null;
  const canCreateDepartment =
    createNameIssue === null && createNameCheck.available;
  const canRenameDepartment =
    renameNameIssue === null && renameNameCheck.available;
  const nameCheckFailure = (check: ReturnType<typeof useDepartmentNameCheck>) =>
    check.error && (
      <div>
        <p role="alert" className={styles.error}>
          {L(["无法检查部门名称。", "Unable to check the department name."])}
        </p>
        <button type="button" onClick={() => void check.retry()}>
          {L(["重试检查", "Retry name check"])}
        </button>
      </div>
    );
  const changeStore = (
    operation: DirectoryManageStoreBody["operation"],
    receipt: string,
  ) =>
    run(
      () =>
        directoryApi.store(client, { enterpriseKey: enterprise, operation }),
      undefined,
      `store:${"storeId" in operation ? operation.storeId : "new"}:${operation.kind}`,
      undefined,
      receipt,
    );
  const reviewStatus = (
    type: "store" | "department",
    id: string,
    name: string,
    version: string,
    retired: boolean,
  ) => {
    const kind = retired ? "restore" : "retire";
    const noun =
      type === "store" ? L(["门店", "store"]) : L(["部门", "department"]);
    const verb = retired ? L(["恢复", "Restore"]) : L(["停用", "Retire"]);
    const action = L([`${verb}${noun}`, `${verb} ${noun}`]);
    const receipt = retired
      ? L([`已恢复${noun}「${name}」`, `Restored ${noun} ${name}`])
      : L([`已停用${noun}「${name}」`, `Retired ${noun} ${name}`]);
    review({
      title: L([`${action}「${name}」？`, `${action} ${name}?`]),
      impact: retired
        ? L([
            `恢复后，可以再次将员工分配到此${noun}。`,
            `Employees can be assigned to this ${noun} again.`,
          ])
        : L([
            `停用后，不能再将员工分配到此${noun}。已有记录会保留，可随时恢复。`,
            `Employees can no longer be assigned to this ${noun}. Existing records are kept. You can restore it later.`,
          ]),
      action,
      destructive: !retired,
      submit: () =>
        type === "store"
          ? changeStore(
              { kind, storeId: id, expectedVersion: version },
              receipt,
            )
          : run(
              () =>
                directoryApi.department(client, {
                  enterpriseKey: enterprise,
                  operation: {
                    kind,
                    departmentId: id,
                    expectedVersion: version,
                  },
                }),
              undefined,
              `department:${id}:${kind}`,
              undefined,
              receipt,
            ),
    });
  };
  const editorError = (error !== null || directory.isError) && (
    <p role="alert" className={styles.error}>
      {error instanceof WebApiError && error.code === "DIRECTORY_IN_USE"
        ? L([
            "仍有在职员工归属，请联系有权限的人员处理。",
            "Active employees remain assigned. Contact an authorized administrator.",
          ])
        : conflict && !editorOpen
          ? L([
              "资料已变化，请核对当前记录后再操作。",
              "The record changed. Check its current details first.",
            ])
          : conflict
            ? L([
                "数据已变化，草稿保留。请比较最新数据并确认后继续。",
                "The record changed. Your draft is retained; compare and confirm before continuing.",
              ])
            : L([
                "操作失败，请检查权限或重试。",
                "Operation failed. Check access or retry.",
              ])}
    </p>
  );
  return (
    <PageFrame title={L(["企业资料", "Enterprise directory"])} icon="building">
      <div className={styles.stack}>
        <Field
          className={styles.enterprise}
          label={L(["当前业务企业", "Current enterprise"])}
        >
          <select
            value={enterprise}
            disabled={busy}
            onChange={(e) => {
              const next = e.target.value;
              if (!options.some((item) => item.enterpriseKey === next)) return;
              exit.requestClose(() => {
                setSelected(next);
                remember(next);
                setPageCursors([]);
                setSearch("");
                setIncompleteOnly(false);
                setDepartmentFilter("");
                setStoreFilter("");
                setStatus("active");
                setStoreStatus("confirmed");
                setSuccess("");
                setCreatedUid("");
              });
            }}
          >
            {!enterprise && options.length > 0 && (
              <option value="" disabled>
                {L(["请选择业务企业", "Choose an enterprise"])}
              </option>
            )}
            {options.map((e) => (
              <option key={e.enterpriseKey} value={e.enterpriseKey}>
                {e.enterpriseName}
              </option>
            ))}
          </select>
        </Field>
        {enterprises.isError && (
          <p role="alert" className={styles.error}>
            {L(["无法读取业务企业", "Unable to load enterprises"])}
          </p>
        )}
        {loading && (
          <p role="status">{L(["正在读取企业…", "Loading enterprises…"])}</p>
        )}
        {enterprises.isSuccess && !loading && !options.length && (
          <p>{L(["请先登记业务企业。", "Register an enterprise first."])}</p>
        )}
        <div
          className={styles.tabs}
          role="group"
          aria-label={L(["企业资料", "Enterprise directory"])}
        >
          {(
            [
              "employees",
              "identity",
              "stores",
              "departments",
              "attribution",
            ] as const
          ).map((key, i) => (
            <button
              type="button"
              className={styles.tab}
              key={key}
              ref={tab === key ? activeTab : undefined}
              disabled={busy && tab !== key}
              aria-pressed={tab === key}
              onClick={() => {
                if (key !== tab)
                  exit.requestClose(() => {
                    setTab(key);
                    setSuccess("");
                    setCreatedUid("");
                  });
              }}
            >
              {
                [
                  L(["员工档案", "Employees"]),
                  L(["身份核对", "Identity review"]),
                  L(["门店目录", "Stores"]),
                  L(["部门目录", "Departments"]),
                  L(["菜品与出品归属", "Dish & kitchen attribution"]),
                ][i]
              }
            </button>
          ))}
        </div>
        {(!editorOpen || directory.isError) && editorError}
        {enterprise && success && <p role="status">{success}</p>}
        {enterprise && createdUid && (
          <p>
            {L(["员工档案标识", "Employee ID"])}{" "}
            <CopyEmployeeId key={createdUid} uid={createdUid} showId />
          </p>
        )}
        {enterprise &&
          rename &&
          tab === (rename.kind === "store" ? "stores" : "departments") &&
          (() => {
            const latest =
              rename.kind === "store"
                ? directory.data?.stores.find((s) => s.storeId === rename.id)
                : directory.data?.departments.find(
                    (d) => d.departmentId === rename.id,
                  );
            return (
              <FormDrawer
                open
                title={L(["修改名称", "Rename"])}
                subtitle={rename.original}
                returnFocusRef={editTrigger}
                onClose={() => exit.requestClose()}
                submitting={pendingAction === "rename-save"}
                checking={renameNameCheck.checking}
                saveDisabled={
                  busy ||
                  conflict ||
                  (rename.kind === "department"
                    ? !canRenameDepartment
                    : !rename.name.trim()) ||
                  rename.name === rename.original
                }
                onSubmit={() => {
                  if (rename.kind === "department" && !canRenameDepartment)
                    return;
                  setDuplicateNameError(null);
                  const operation =
                    rename.kind === "store"
                      ? () =>
                          directoryApi.store(client, {
                            enterpriseKey: enterprise,
                            operation: {
                              kind: "rename",
                              storeId: rename.id,
                              expectedVersion: rename.version,
                              name: rename.name,
                            },
                          })
                      : () =>
                          directoryApi.department(client, {
                            enterpriseKey: enterprise,
                            operation: {
                              kind: "rename",
                              departmentId: rename.id,
                              expectedVersion: rename.version,
                              name: rename.name,
                            },
                          });
                  void run(
                    operation,
                    () => setRename(null),
                    "rename-save",
                    rename.kind === "department"
                      ? { departmentId: rename.id, name: rename.name }
                      : undefined,
                  );
                }}
              >
                <Field required label={L(["新名称", "New name"])}>
                  <input
                    value={rename.name}
                    aria-invalid={renameNameError !== null}
                    onChange={(e) => {
                      setRename({ ...rename, name: e.target.value });
                      setDuplicateNameError(null);
                    }}
                  />
                </Field>
                {renameNameError !== null && (
                  <p role="alert" className={styles.error}>
                    {renameNameError}
                  </p>
                )}
                {rename.kind === "department" &&
                  nameCheckFailure(renameNameCheck)}
                {conflict && (
                  <div>
                    <p>
                      {L(["最新名称", "Latest name"])}:{" "}
                      {latest?.name ?? L(["不可读取", "Unavailable"])}
                    </p>
                    {latest && (
                      <button
                        type="button"
                        onClick={() => {
                          setRename({
                            ...rename,
                            original: latest.name,
                            version: latest.version,
                          });
                          setConflict(false);
                        }}
                      >
                        {L([
                          "已比较，使用最新版本继续",
                          "Compared; continue with latest version",
                        ])}
                      </button>
                    )}
                  </div>
                )}
                {editorError}
              </FormDrawer>
            );
          })()}
        {enterprise && tab === "identity" && (
          <ExternalIdentityReview
            key={enterprise}
            client={client}
            enterpriseKey={enterprise}
            stores={directory.isError ? [] : (directory.data?.stores ?? [])}
            initialStore={
              enterprise === initialLink ? params.get("store") : null
            }
            onResolved={async () => {
              await queryClient.invalidateQueries({
                queryKey: employeeQueryScope,
              });
            }}
            onBusyChange={setIdentityBusy}
            onDraftChange={setIdentityDirty}
            requestClose={exit.requestClose}
          />
        )}
        {enterprise && tab === "employees" && (
          <div className={styles.catalog}>
            {employees.data?.access === "none" && (
              <p className={styles.scopeHint}>
                {L([
                  "当前没有员工档案读取权限。仍可尝试新增。",
                  "No employee read access. You may still create a record.",
                ])}
              </p>
            )}
            {employees.data?.access !== "none" && (
              <div className={styles.employeeFilters}>
                <label className={styles.field}>
                  {L(["姓名", "Name"])}
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPageCursors([]);
                    }}
                  />
                </label>
                <label className={styles.field}>
                  {L(["状态", "Status"])}
                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value as "active" | "departed");
                      setPageCursors([]);
                    }}
                  >
                    <option value="active">{L(["在职", "Active"])}</option>
                    <option value="departed">{L(["离职", "Departed"])}</option>
                  </select>
                </label>
                <label className={styles.field}>
                  {L(["部门", "Department"])}
                  <select
                    value={departmentFilter}
                    onChange={(e) => {
                      setDepartmentFilter(e.target.value);
                      setPageCursors([]);
                    }}
                  >
                    <option value="">{L(["全部", "All"])}</option>
                    {directory.data?.departments.map((d) => (
                      <option key={d.departmentId} value={d.departmentId}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  {L(["门店", "Store"])}
                  <select
                    value={storeFilter}
                    onChange={(e) => {
                      setStoreFilter(e.target.value);
                      setPageCursors([]);
                    }}
                  >
                    <option value="">{L(["全部", "All"])}</option>
                    {directory.data?.stores.map((s) => (
                      <option key={s.storeId} value={s.storeId}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.completionFilter}>
                  <input
                    type="checkbox"
                    checked={incompleteOnly}
                    onChange={(event) => {
                      setIncompleteOnly(event.currentTarget.checked);
                      setPageCursors([]);
                    }}
                  />
                  {L(["仅待补全", "Needs completion only"])}
                </label>
              </div>
            )}
            {incompleteOnPage > 0 && (
              <p className={styles.scopeHint} role="status">
                {L([
                  `本页 ${incompleteOnPage} 人待补全`,
                  `${incompleteOnPage} on this page need completion`,
                ])}
              </p>
            )}
            {employees.isPending && (
              <p role="status" className={styles.scopeHint}>
                {L(["正在读取员工档案…", "Loading employees…"])}
              </p>
            )}
            {employees.isError && (
              <p role="alert">
                {L(["无法读取员工档案。", "Unable to load employees."])}
              </p>
            )}
            {employees.data?.access !== "none" &&
              employees.data?.employees.length === 0 && (
                <p>
                  {L(["当前筛选没有结果。", "No records match these filters."])}
                </p>
              )}
            {employeeEditorOpen && (
              <FormDrawer
                open
                title={L(["编辑员工", "Edit employee"])}
                subtitle={editing.name}
                returnFocusRef={editTrigger}
                submitting={pendingAction === "employee-save"}
                saveDisabled={!canSaveEmployee}
                onClose={() => exit.requestClose()}
                onSubmit={save}
              >
                {employeeFields}
                {editing.incomplete && (
                  <p role="status">
                    {L([
                      "请先补全部门并保存，再设置本人打卡身份。",
                      "Save a department before setting up this employee’s punch identity.",
                    ])}
                  </p>
                )}
                {workforceClient &&
                  !editing.incomplete &&
                  editing.status === "active" && (
                    <AttendanceIdentity
                      key={enterprise + "/" + editing.employeeUid}
                      client={workforceClient}
                      enterpriseKey={enterprise}
                      employeeUid={editing.employeeUid}
                      name={editing.name}
                      hasStore={!!editing.scope.storeId}
                      disabled={busy}
                      onBusyChange={setIdentityBusy}
                    />
                  )}
                {editorError}
              </FormDrawer>
            )}
            {employees.data?.access !== "none" &&
              employeeRecords.length > 0 && (
                <DataTable<Employee>
                  label={L(["员工档案", "Employees"])}
                  stackWhenNarrow
                  rows={employeeRecords}
                  getRowId={(e) => e.employeeUid}
                  columns={[
                    {
                      id: "name",
                      header: L(["姓名", "Name"]),
                      cell: (e) => (
                        <span className={styles.employeeName}>
                          <AdminIcon name="person" />
                          {e.name}
                        </span>
                      ),
                    },
                    {
                      id: "assignment",
                      header: L(["归属", "Assignment"]),
                      cell: (e) =>
                        e.scope.storeName ?? L(["集团直属", "Group"]),
                    },
                    {
                      id: "department",
                      header: L(["部门", "Department"]),
                      cell: (e) =>
                        e.departmentName ?? L(["待补全", "Needs completion"]),
                    },
                    {
                      id: "status",
                      header: L(["状态", "Status"]),
                      cell: (e) => (
                        <StatusBadge
                          tone={e.status === "active" ? "success" : "neutral"}
                        >
                          {e.status === "active"
                            ? L(["在职", "Active"])
                            : L(["离职", "Departed"])}
                        </StatusBadge>
                      ),
                    },
                    {
                      id: "actions",
                      header: L(["操作", "Actions"]),
                      align: "end",
                      cell: (e) => (
                        <>
                          <Button
                            variant="ghost"
                            className={styles.rowAction}
                            disabled={
                              busy || employees.isFetching || employees.isError
                            }
                            onClick={(event) => {
                              editTrigger.current = event.currentTarget;
                              startEdit(e);
                            }}
                          >
                            <AdminIcon name="edit" />
                            {L(["编辑", "Edit"])}
                          </Button>
                          <CopyEmployeeId uid={e.employeeUid} />
                        </>
                      ),
                    },
                  ]}
                />
              )}
            <div className={styles.listFooter}>
              {(cursor || nextEmployeeCursor) && (
                <nav
                  className={styles.pagination}
                  aria-label={L(["员工列表分页", "Employee pages"])}
                >
                  <Button
                    variant="secondary"
                    disabled={!cursor || busy}
                    onClick={() =>
                      setPageCursors((pages) => pages.slice(0, -1))
                    }
                  >
                    {L(["上一页", "Previous page"])}
                  </Button>
                  <span aria-live="polite">
                    {L([
                      `第 ${pageCursors.length + 1} 页`,
                      `Page ${pageCursors.length + 1}`,
                    ])}
                  </span>
                  <Button
                    variant="secondary"
                    disabled={
                      !nextEmployeeCursor || employees.isFetching || busy
                    }
                    onClick={() => {
                      if (nextEmployeeCursor)
                        setPageCursors((pages) => [
                          ...pages,
                          nextEmployeeCursor,
                        ]);
                    }}
                  >
                    {L(["下一页", "Next page"])}
                  </Button>
                </nav>
              )}
              <FormDrawer
                onClose={() => exit.requestClose()}
                title={L(["新增员工", "Add employee"])}
                open={employeeCreateOpen}
                triggerDisabled={
                  busy &&
                  (editing !== null || pendingAction !== "employee-save")
                }
                submitting={pendingAction === "employee-save"}
                saveDisabled={!canSaveEmployee}
                onOpen={() => {
                  setDraft(blank);
                  setEditing(null);
                  setConflict(false);
                  setError(null);
                }}
                onSubmit={save}
              >
                {employeeFields}
                <InlineError error={error} />
              </FormDrawer>
            </div>
          </div>
        )}
        {enterprise && tab === "stores" && (
          <div className={styles.catalog}>
            <div className={styles.row}>
              {(["confirmed", "pending", "retired", "historical"] as const).map(
                (s) => (
                  <button
                    type="button"
                    key={s}
                    disabled={busy && storeStatus !== s}
                    aria-pressed={storeStatus === s}
                    onClick={() => setStoreStatus(s)}
                  >
                    {s === "confirmed"
                      ? L(["正式门店", "Confirmed"])
                      : s === "pending"
                        ? L(["待确认", "Pending"])
                        : s === "retired"
                          ? L(["已停用", "Retired"])
                          : L(["历史记录", "Historical"])}
                  </button>
                ),
              )}
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{L(["名称", "Name"])}</th>
                    <th>{L(["操作", "Actions"])}</th>
                  </tr>
                </thead>
                <tbody>
                  {directory.data?.stores
                    .filter((s) => s.status === storeStatus)
                    .map((s) => (
                      <tr key={s.storeId}>
                        <td>{s.name}</td>
                        <td className={styles.catalogActions}>
                          <button
                            type="button"
                            disabled={
                              busy || directory.isFetching || directory.isError
                            }
                            onClick={(event) => {
                              editTrigger.current = event.currentTarget;
                              setConflict(false);
                              setRename({
                                kind: "store",
                                id: s.storeId,
                                name: s.name,
                                original: s.name,
                                version: s.version,
                              });
                            }}
                          >
                            {L(["改名", "Rename"])}
                          </button>
                          {s.status === "pending" && (
                            <>
                              <ActionButton
                                label={L(["确认", "Confirm"])}
                                busy={
                                  pendingAction === `store:${s.storeId}:confirm`
                                }
                                disabled={busy}
                                onRun={() =>
                                  void changeStore(
                                    {
                                      kind: "confirm",
                                      storeId: s.storeId,
                                      expectedVersion: s.version,
                                    },
                                    L([
                                      `已将「${s.name}」加入正式门店`,
                                      `Confirmed ${s.name}`,
                                    ]),
                                  )
                                }
                              />
                              <ActionButton
                                label={L(["保留历史", "Keep historical"])}
                                busy={
                                  pendingAction ===
                                  `store:${s.storeId}:historical`
                                }
                                disabled={busy}
                                variant="secondary"
                                onRun={() =>
                                  review({
                                    title: L([
                                      `将「${s.name}」保留为历史记录？`,
                                      `Keep ${s.name} as historical?`,
                                    ]),
                                    impact: L([
                                      "门店将移入历史记录，之后无法再确认为正式门店。",
                                      "The store will move to history and cannot be confirmed as an active store later.",
                                    ]),
                                    action: L(["保留历史", "Keep historical"]),
                                    destructive: true,
                                    submit: () =>
                                      changeStore(
                                        {
                                          kind: "historical",
                                          storeId: s.storeId,
                                          expectedVersion: s.version,
                                        },
                                        L([
                                          `已将「${s.name}」移入历史记录`,
                                          `Moved ${s.name} to history`,
                                        ]),
                                      ),
                                  })
                                }
                              />
                            </>
                          )}
                          {(s.status === "confirmed" ||
                            s.status === "retired") && (
                            <ActionButton
                              label={
                                s.status === "retired"
                                  ? L(["恢复", "Restore"])
                                  : L(["停用", "Retire"])
                              }
                              busy={
                                pendingAction ===
                                `store:${s.storeId}:${s.status === "retired" ? "restore" : "retire"}`
                              }
                              disabled={busy}
                              variant="secondary"
                              onRun={() =>
                                reviewStatus(
                                  "store",
                                  s.storeId,
                                  s.name,
                                  s.version,
                                  s.status === "retired",
                                )
                              }
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {storeStatus === "confirmed" && (
              <FormDrawer
                onClose={() => exit.requestClose()}
                title={L(["新增门店", "Add store"])}
                open={storeCreateOpen}
                triggerDisabled={pendingAction !== null}
                submitting={createStore.isPending}
                saveDisabled={busy || !storeNameDraft.trim()}
                onOpen={() => {
                  setStoreCreateOpen(true);
                  setError(null);
                }}
                onSubmit={() => {
                  setSuccess("");
                  setCreatedUid("");
                  createStore.mutate(storeNameDraft);
                }}
              >
                <Field required label={L(["新门店名称", "New store name"])}>
                  <input
                    value={storeNameDraft}
                    maxLength={255}
                    readOnly={createStore.isPending}
                    onChange={(event) => setStoreNameDraft(event.target.value)}
                  />
                </Field>
                <InlineError error={createStore.error} />
              </FormDrawer>
            )}
          </div>
        )}
        {enterprise && tab === "attribution" && (
          <SalesAttribution
            key={`${orgId}/${enterprise}`}
            enterpriseKey={enterprise}
            canManage={allowed}
            onChanged={() => {
              void queryClient.invalidateQueries({
                queryKey: salesAttributionQueryKey(orgId, enterprise),
                predicate: (query) => query.queryKey.at(-1) === "",
              });
            }}
          />
        )}
        {enterprise && tab === "departments" && (
          <div className={styles.catalog}>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{L(["名称", "Name"])}</th>
                    <th>{L(["状态", "Status"])}</th>
                    <th>{L(["操作", "Actions"])}</th>
                  </tr>
                </thead>
                <tbody>
                  {directory.data?.departments.map((d) => (
                    <tr key={d.departmentId}>
                      <td>{d.name}</td>
                      <td>
                        <StatusBadge
                          tone={d.status === "active" ? "success" : "neutral"}
                        >
                          {d.status === "active"
                            ? L(["有效", "Active"])
                            : L(["已停用", "Retired"])}
                        </StatusBadge>
                      </td>
                      <td className={styles.catalogActions}>
                        <button
                          type="button"
                          disabled={
                            busy || directory.isFetching || directory.isError
                          }
                          onClick={(event) => {
                            editTrigger.current = event.currentTarget;
                            setConflict(false);
                            setDuplicateNameError(null);
                            setRename({
                              kind: "department",
                              id: d.departmentId,
                              name: d.name,
                              original: d.name,
                              version: d.version,
                            });
                          }}
                        >
                          {L(["改名", "Rename"])}
                        </button>
                        <ActionButton
                          label={
                            d.status === "active"
                              ? L(["停用", "Retire"])
                              : L(["恢复", "Restore"])
                          }
                          busy={
                            pendingAction ===
                            `department:${d.departmentId}:${d.status === "active" ? "retire" : "restore"}`
                          }
                          disabled={busy}
                          variant="secondary"
                          onRun={() =>
                            reviewStatus(
                              "department",
                              d.departmentId,
                              d.name,
                              d.version,
                              d.status === "retired",
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <FormDrawer
              onClose={() => exit.requestClose()}
              title={L(["新增部门", "Add department"])}
              open={departmentCreateOpen}
              triggerDisabled={busy && pendingAction !== "department-create"}
              submitting={pendingAction === "department-create"}
              checking={createNameCheck.checking}
              saveDisabled={busy || !canCreateDepartment}
              onOpen={() => {
                setDepartmentCreateOpen(true);
                setError(null);
              }}
              onSubmit={() => {
                setDuplicateNameError(null);
                const name = departmentNameDraft;
                void run(
                  () =>
                    directoryApi.department(client, {
                      enterpriseKey: enterprise,
                      operation: { kind: "create", name },
                    }),
                  () => {
                    setDepartmentNameDraft("");
                    setDepartmentCreateOpen(false);
                  },
                  "department-create",
                  { departmentId: null, name },
                );
              }}
            >
              <Field required label={L(["新部门名称", "New department name"])}>
                <input
                  value={departmentNameDraft}
                  aria-invalid={createNameError !== null}
                  onChange={(event) => {
                    setDepartmentNameDraft(event.target.value);
                    setDuplicateNameError(null);
                  }}
                />
              </Field>
              {createNameError !== null && (
                <p role="alert" className={styles.error}>
                  {createNameError}
                </p>
              )}
              {nameCheckFailure(createNameCheck)}
              <InlineError error={error} />
            </FormDrawer>
          </div>
        )}
      </div>
      <ConfirmDialog
        flow={confirmation}
        returnFocusRef={focusAfterSubmit}
        title={confirmation.prepared?.title ?? ""}
        description={confirmation.prepared?.enterpriseName ?? ""}
        confirmDisabled={
          !enterpriseName ||
          confirmation.prepared?.enterprise !== enterprise ||
          confirmation.prepared?.enterpriseName !== enterpriseName
        }
        confirmLabel={confirmation.prepared?.action ?? ""}
        cancelLabel={L(["取消", "Cancel"])}
        destructive={confirmation.prepared?.destructive ?? false}
      >
        {confirmation.prepared?.impact}
      </ConfirmDialog>
      {exit.confirmation}
    </PageFrame>
  );
}
