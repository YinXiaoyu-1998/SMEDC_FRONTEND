import { useEffect, useMemo, useRef, useState, type RefObject } from "react";

import { useSession } from "@/api/session";
import { WorkforceAccountPanel } from "./WorkforceAccountPanel";
import { WebApiError } from "@/api/client";
import type {
  PermissionAccount,
  PermissionCategory,
  PermissionsAccountsUpdateResponse,
} from "@/api/permissions";
import { VERSION_CONFLICT_CODE } from "@/api/permissions";
import { useText } from "@/i18n/useText";
import { AdminIcon } from "@/ui/AdminIcon";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { InlineError } from "@/ui/InlineError";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import { DraftFeedback, LevelSelect, SearchInput } from "./components";
import {
  INSPECTION_CATEGORY_KEY,
  STORE_PROFILE_CATEGORY_KEY,
} from "./constants";
import type { Confirmation } from "./diff";
import {
  accountDiff,
  accountToDraft,
  accountUpdateBody,
  rebaseAccount,
  sameGrant,
  validateAccountDraft,
  type AccountDraft,
  type GrantDraft,
} from "./grants";
import {
  accountRoleLabel,
  accountSummary,
  enterpriseName,
  grantCategoryLabels,
  grantConditionLabels,
  grantDescription,
  grantLocationLabel,
} from "./labels";
import { GrantEditor } from "./GrantEditor";
import { InspectionAccountPanel } from "./InspectionAccountPanel";
import { StoreProfileAccountPanel } from "./StoreProfileAccountPanel";
import {
  DraftConflict,
  ListHeader,
  ObjectListHead,
  ObjectRow,
  Panel,
  PermissionConfirmDialog,
} from "./panel";
import styles from "./Permissions.module.css";
import { usePermissionsScope } from "./scope";
import { useDraftSave } from "./useDraftSave";
import { useRegisterDraft } from "./useRegisterDraft";

const NEW_GRANT = "\u0000new";

// The server preserves inspection and store profile access on general account
// writes. Exclude their categories from both the controls and the draft sent by
// this editor so the dedicated panels stay the only entry for read and write.
function generalAccountDraft(
  account: Parameters<typeof accountToDraft>[0],
  categories: readonly PermissionCategory[],
): AccountDraft {
  const draft = accountToDraft(account);
  const dedicatedIds = categories
    .filter(
      ({ key }) =>
        key === INSPECTION_CATEGORY_KEY || key === STORE_PROFILE_CATEGORY_KEY,
    )
    .map(({ id }) => id);
  if (dedicatedIds.length === 0) return draft;
  return {
    ...draft,
    grants: draft.grants.flatMap((grant) => {
      const categoryIds = grant.categoryIds.filter(
        (id) => !dedicatedIds.includes(id),
      );
      return categoryIds.length === 0 ? [] : [{ ...grant, categoryIds }];
    }),
  };
}

export function AccountsSection() {
  const { t } = useText();
  const scope = usePermissionsScope();
  const [search, setSearch] = useState("");
  const [snapshot, setSnapshot] = useState<PermissionAccount | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [dirty, setDirty] = useState(false);
  const pendingId = useRef<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const discardFlow = useConfirmFlow<void, void>({
    prepare: () => undefined,
    submit: () => {
      const id = pendingId.current;
      pendingId.current = null;
      setSnapshot(null);
      setDirty(false);
      if (id !== null) void openAccount(id);
    },
  });

  const closePanel = () => {
    setSnapshot(null);
    setDirty(false);
  };

  const openAccount = async (id: string) => {
    setLoadingId(id);
    setLoadError(null);
    try {
      let account = await scope.writes.readAccount(id);
      if (account.authorizationVersion !== scope.bundle.version) {
        const latest = await scope.reload();
        account = await scope.writes.readAccount(id);
        if (account.authorizationVersion !== latest.version) {
          throw new WebApiError({
            status: 409,
            code: VERSION_CONFLICT_CODE,
            message: "配置版本不一致",
          });
        }
      }
      setSnapshot(account);
      setDirty(false);
    } catch (caught) {
      setLoadError(caught);
    } finally {
      setLoadingId(null);
    }
  };

  const chooseAccount = (id: string) => {
    if (snapshot?.id === id) return;
    if (dirty) {
      pendingId.current = id;
      void discardFlow.request();
      return;
    }
    closePanel();
    void openAccount(id);
  };

  const needle = search.trim().toLowerCase();
  const accounts = scope.bundle.accounts.filter(
    (account) =>
      needle === "" ||
      account.displayName.toLowerCase().includes(needle) ||
      account.email.toLowerCase().includes(needle),
  );

  return (
    <>
      <section className={styles.catalogCard}>
        <ListHeader title={t("permissions.tabs.accounts")} />
        <div className={styles.toolbar}>
          <SearchInput
            label={t("permissions.searchAccount")}
            value={search}
            onChange={setSearch}
          />
        </div>
        <DataTable<PermissionAccount>
          className={styles.catalogTable}
          stackWhenNarrow
          columns={[
            {
              id: "name",
              header: t("permissions.account"),
              cell: (account) => (
                <div className={styles.rowName}>
                  <span className={styles.rowIcon}>
                    <AdminIcon name="person" />
                  </span>
                  <div>
                    <strong>{account.displayName}</strong>
                    <span className={styles.rowDescription}>
                      {account.email}
                    </span>
                  </div>
                </div>
              ),
            },
            {
              id: "role",
              header: t("permissions.role"),
              cell: (account) => accountRoleLabel(t, account.role),
            },
            {
              id: "clearance",
              header: t("permissions.clearance"),
              cell: (account) => (
                <span className={styles.levelBadge}>{account.clearance}</span>
              ),
            },
            {
              id: "grants",
              header: t("permissions.grantCount"),
              cell: (account) => String(account.grants.length),
            },
            {
              id: "actions",
              header: t("permissions.actions"),
              align: "end",
              cell: (account) => (
                <ActionButton
                  label={t("permissions.edit")}
                  variant="ghost"
                  className={styles.rowAction}
                  icon={<AdminIcon name="edit" />}
                  onPointerDown={(event) => {
                    opener.current = event.currentTarget;
                  }}
                  onFocus={(event) => {
                    opener.current = event.currentTarget;
                  }}
                  busy={loadingId === account.id}
                  disabled={loadingId !== null && loadingId !== account.id}
                  onRun={() => {
                    chooseAccount(account.id);
                  }}
                />
              ),
            },
          ]}
          rows={accounts}
          getRowId={(account) => account.id}
          label={t("permissions.tabs.accounts")}
          emptyLabel={t("permissions.empty")}
        />
        <div className={styles.tableFoot}>
          <span
            className={styles.countText}
          >{`${t("permissions.rowCount")} ${accounts.length} ${t("permissions.count")}`}</span>
        </div>
      </section>
      <InlineError error={loadError} />

      {snapshot === null ? null : (
        <AccountPanel
          key={snapshot.id}
          account={snapshot}
          onClose={closePanel}
          onDirtyChange={setDirty}
          returnFocusRef={opener}
        />
      )}

      <ConfirmDialog
        flow={discardFlow}
        title={t("permissions.discardTitle")}
        description={t("permissions.discardDescription")}
        destructive
        confirmLabel={t("permissions.discardChanges")}
        cancelLabel={t("permissions.discard.keep")}
      />
    </>
  );
}

function AccountPanel({
  account,
  onClose,
  onDirtyChange,
  returnFocusRef,
}: {
  readonly account: PermissionAccount;
  /** 关闭并卸载面板；是否需要放弃确认由面板内部判断。 */
  readonly onClose: () => void;
  readonly onDirtyChange: (dirty: boolean) => void;
  readonly returnFocusRef: RefObject<HTMLElement | null>;
}) {
  const { t } = useText();
  const workforceClient = useSession().data;
  const scope = usePermissionsScope();
  const data = scope.bundle;
  const baseline = useMemo(
    () => ({
      snapshot: generalAccountDraft(account, data.categories),
      version: account.authorizationVersion,
    }),
    [account, data.categories],
  );

  const save = useDraftSave<AccountDraft, PermissionsAccountsUpdateResponse>({
    baseline,
    validate: (draft, baseline) => validateAccountDraft(draft, data, baseline),
    confirmation: (draft, base) => ({
      subject: account.displayName,
      diff: accountDiff(t, data, draft, base),
      fullBefore: accountSummary(t, data, {
        displayName: account.displayName,
        clearance: base.clearance ?? 0,
        grants: base.grants,
      }),
      fullAfter: accountSummary(t, data, {
        displayName: account.displayName,
        clearance: draft.clearance ?? 0,
        grants: draft.grants,
      }),
    }),
    submit: (draft, expectedVersion) =>
      scope.writes.saveAccount(
        account.id,
        accountUpdateBody(draft, expectedVersion),
      ),
    nextBaseline: (result) =>
      generalAccountDraft(result.value, data.categories),
    reload: async () => {
      const next = await scope.reload();
      const latest = next.accounts.find((item) => item.id === account.id);
      if (latest === undefined) {
        throw new WebApiError({
          status: 409,
          code: "AUTHORIZATION_ACCOUNT_NOT_FOUND",
          message: "账号已不可用",
        });
      }
      return {
        snapshot: generalAccountDraft(latest, next.categories),
        version: latest.authorizationVersion,
      };
    },
    rebase: (input) => rebaseAccount(t, data, input),
    onSaved: () => {
      scope.setNotice("permissions.saved");
      onClose();
    },
  });
  useRegisterDraft(save.isDirty || save.conflict);

  useEffect(() => {
    onDirtyChange(save.isDirty || save.conflict);
  }, [onDirtyChange, save.conflict, save.isDirty]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [storeProfileOpen, setStoreProfileOpen] = useState(false);
  const [workforceOpen, setWorkforceOpen] = useState(false);
  const pendingRemoval = useRef<string | null>(null);

  const removeFlow = useConfirmFlow<{ confirmation: Confirmation }, void>({
    prepare: () => {
      const id = pendingRemoval.current;
      const grant = save.draft.grants.find((item) => item.id === id);
      return {
        confirmation: {
          subject: account.displayName,
          diff:
            grant === undefined
              ? []
              : [
                  {
                    kind: "removed" as const,
                    label: t("permissions.grant"),
                    before: grantDescription(t, data, grant),
                  },
                ],
          impact: t("permissions.grantRemoveImpact"),
        },
      };
    },
    submit: () => {
      const id = pendingRemoval.current;
      pendingRemoval.current = null;
      if (id === null) return;
      save.setDraft((previous) => ({
        ...previous,
        grants: previous.grants.filter((grant) => grant.id !== id),
      }));
    },
  });

  const requestRemove = (id: string) => {
    setEditingId(null);
    pendingRemoval.current = id;
    void removeFlow.request();
  };

  const discardFlow = useConfirmFlow<void, void>({
    prepare: () => undefined,
    submit: () => {
      save.reset();
      onClose();
    },
  });

  const requestClose = () => {
    if (save.isDirty || save.conflict) {
      void discardFlow.request();
      return;
    }
    onClose();
  };

  const completeGrant = (next: GrantDraft) => {
    if (editingId === NEW_GRANT) {
      save.setDraft((previous) => ({
        ...previous,
        grants: [...previous.grants, next],
      }));
    } else {
      save.setDraft((previous) => ({
        ...previous,
        grants: previous.grants.map((grant) =>
          grant.id === next.id ? next : grant,
        ),
      }));
    }
    setEditingId(null);
  };

  const editingGrant =
    editingId === null || editingId === NEW_GRANT
      ? null
      : (save.draft.grants.find((grant) => grant.id === editingId) ?? null);

  if (inspectionOpen) {
    return (
      <InspectionAccountPanel
        account={account}
        onClose={() => setInspectionOpen(false)}
        onSaved={() => {
          scope.setNotice("permissions.saved");
          onClose();
        }}
        onDirtyChange={onDirtyChange}
        returnFocusRef={returnFocusRef}
      />
    );
  }

  if (workforceOpen && workforceClient) {
    return (
      <WorkforceAccountPanel
        account={account}
        client={workforceClient}
        onClose={() => setWorkforceOpen(false)}
        onSaved={() => {
          scope.setNotice("permissions.saved");
          onClose();
        }}
        onDirtyChange={onDirtyChange}
        returnFocusRef={returnFocusRef}
      />
    );
  }

  if (storeProfileOpen) {
    return (
      <StoreProfileAccountPanel
        account={account}
        onClose={() => setStoreProfileOpen(false)}
        onSaved={() => {
          scope.setNotice("permissions.saved");
          onClose();
        }}
        onDirtyChange={onDirtyChange}
        returnFocusRef={returnFocusRef}
      />
    );
  }

  return (
    <>
      <Panel
        open
        title={t("permissions.accountPanel")}
        subtitle={`${account.displayName} · ${accountRoleLabel(t, account.role)} · ${account.email}`}
        onRequestClose={requestClose}
        returnFocusRef={returnFocusRef}
        footer={
          <>
            <ActionButton
              label={t("permissions.cancel")}
              variant="secondary"
              onRun={requestClose}
            />
            <ActionButton
              label={t("permissions.save")}
              busy={save.saving}
              disabled={!save.canSave || scope.busy || account.disabled}
              disabledReason={
                account.disabled
                  ? t("permissions.disabled")
                  : (save.disabledReason ?? t("permissions.noChange"))
              }
              onRun={save.requestSave}
            />
          </>
        }
      >
        <p className={styles.inlineNote}>{t("permissions.accountRoleHint")}</p>
        {account.disabled ? (
          <p className={styles.error} role="alert">
            {t("permissions.disabled")}
          </p>
        ) : null}
        <Field
          label={t("permissions.clearance")}
          hint={t("permissions.levelHelp")}
          required
        >
          <LevelSelect
            value={save.draft.clearance}
            disabled={save.saving}
            onChange={(clearance) => {
              save.setDraft({ ...save.draft, clearance });
            }}
          />
        </Field>

        <div className={styles.actions}>
          <ActionButton
            label={t("permissions.inspection.open")}
            variant="secondary"
            disabled={
              save.isDirty || save.conflict || scope.busy || account.disabled
            }
            onRun={() => setInspectionOpen(true)}
          />
          <ActionButton
            label={t("permissions.storeProfile.open")}
            variant="secondary"
            disabled={
              save.isDirty || save.conflict || scope.busy || account.disabled
            }
            onRun={() => setStoreProfileOpen(true)}
          />
          {workforceClient && (
            <ActionButton
              label={t("workforce.permission.open")}
              variant="secondary"
              disabled={
                save.isDirty || save.conflict || scope.busy || account.disabled
              }
              onRun={() => setWorkforceOpen(true)}
            />
          )}
        </div>
        <ObjectListHead
          title={t("permissions.grants")}
          optionalLabel={t("permissions.optional")}
          action={
            <ActionButton
              label={t("permissions.addGrantEntry")}
              variant="ghost"
              className={styles.rowAction}
              icon={<AdminIcon name="plus" />}
              disabled={save.saving || save.conflict}
              onRun={() => {
                setEditingId(NEW_GRANT);
              }}
            />
          }
        />
        {save.draft.grants.length === 0 ? (
          <p className={styles.emptyEditor}>{t("permissions.noGrants")}</p>
        ) : (
          <div className={styles.stack}>
            {save.draft.grants.map((grant) => {
              const unchanged = save.baseline.grants.some((base) =>
                sameGrant(base, grant),
              );
              return (
                <ObjectRow
                  key={grant.id}
                  highlight={!unchanged}
                  title={`${grantLocationLabel(t, data, grant)} · ${grantCategoryLabels(t, data, grant.categoryIds)}`}
                  description={[
                    enterpriseName(t, data, grant.enterpriseKey),
                    t(
                      grant.ownership === "store"
                        ? "permissions.store"
                        : "permissions.group",
                    ),
                    grantConditionLabels(t, data, grant.dimensions),
                  ]
                    .filter((part) => part !== "")
                    .join(" · ")}
                  actions={
                    <>
                      <ActionButton
                        label={t("permissions.edit")}
                        variant="ghost"
                        className={styles.rowAction}
                        icon={<AdminIcon name="edit" />}
                        disabled={save.saving}
                        onRun={() => {
                          setEditingId(grant.id);
                        }}
                      />
                      <ActionButton
                        label={t("permissions.remove")}
                        variant="danger"
                        className={styles.dangerAction}
                        disabled={save.saving}
                        onRun={() => {
                          requestRemove(grant.id);
                        }}
                      />
                    </>
                  }
                />
              );
            })}
          </div>
        )}

        {save.conflict && save.conflictConfirmation !== null ? (
          <DraftConflict
            confirmation={save.conflictConfirmation}
            choices={save.conflictChoices}
            selected={save.conflictDecisions}
            onSelect={save.chooseConflict}
            canApply={save.conflictCanApply}
            {...(save.conflictApplyReason === undefined
              ? {}
              : { applyReason: save.conflictApplyReason })}
            onLoadServer={save.loadServer}
            onApplyMine={save.applyMine}
            reloading={save.conflictReloading}
            error={save.conflictError}
          />
        ) : save.conflict ? (
          <div className={styles.conflict} role="alert">
            <h3 className={styles.conflictTitle}>{t("ui.conflict.title")}</h3>
            <InlineError error={save.conflictError} />
            <div className={styles.actions}>
              <ActionButton
                label={t("permissions.reload")}
                busy={save.conflictReloading}
                onRun={save.retryConflict}
              />
            </div>
          </div>
        ) : null}

        <DraftFeedback save={save} />
      </Panel>

      <GrantEditor
        key={editingId ?? "closed"}
        open={editingId !== null}
        grant={editingGrant}
        accountName={account.displayName}
        orgId={account.orgId}
        data={data}
        onComplete={completeGrant}
        onRemove={() => {
          if (editingId === null || editingId === NEW_GRANT) return;
          requestRemove(editingId);
        }}
        onCancel={() => {
          setEditingId(null);
        }}
      />

      <PermissionConfirmDialog
        flow={save.flow}
        title={t("permissions.confirm.title")}
        confirmLabel={t("permissions.confirm.action")}
        cancelLabel={t("permissions.cancel")}
      />
      <PermissionConfirmDialog
        flow={removeFlow}
        title={t("permissions.grantRemoveConfirm")}
        destructive
        confirmLabel={t("permissions.remove")}
        cancelLabel={t("permissions.cancel")}
      />
      <ConfirmDialog
        flow={discardFlow}
        title={t("permissions.discardTitle")}
        description={t("permissions.discardDescription")}
        destructive
        confirmLabel={t("permissions.discardChanges")}
        cancelLabel={t("permissions.discard.keep")}
      />
    </>
  );
}
