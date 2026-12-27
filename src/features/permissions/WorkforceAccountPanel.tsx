import { useEffect, useRef, useState, type RefObject } from "react";
import { useQueryClient } from "@tanstack/react-query";

import type { PermissionAccount } from "@/api/permissions";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  commandWorkforce,
  contextQueryKey,
  isUnconfirmedWorkforceCommand,
  isWorkforceConflict,
  useWorkforceQuery,
  type WorkforceClient,
  type WorkforceResult,
} from "@/features/workforce/api";
import {
  WorkforceError,
  WorkforceReadState,
} from "@/features/workforce/Feedback";
import { MultiSelect } from "./components";
import { Panel } from "./panel";
import styles from "./Permissions.module.css";
import { usePermissionsScope } from "./scope";
import { useRegisterDraft } from "./useRegisterDraft";

export function WorkforceAccountPanel({
  account,
  client,
  onClose,
  onSaved,
  onDirtyChange,
  returnFocusRef,
}: {
  account: PermissionAccount;
  client: WorkforceClient;
  onClose: () => void;
  onSaved: () => void;
  onDirtyChange: (dirty: boolean) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}) {
  const { t } = useText();
  const scope = usePermissionsScope();
  const [chosen, setChosen] = useState("");
  const [state, setState] = useState({ dirty: false, submitting: false });
  const chosenEnterprise =
    scope.bundle.enterprises.find(
      ({ enterpriseKey }) => enterpriseKey === chosen,
    ) ?? scope.bundle.enterprises[0];
  const pending = useRef<(() => void) | null>(null);
  const discard = useConfirmFlow({
    prepare: () => undefined,
    submit: () => {
      pending.current?.();
      pending.current = null;
    },
  });
  const request = (next: () => void) => {
    if (state.submitting) return;
    if (!state.dirty) next();
    else {
      pending.current = next;
      void discard.request();
    }
  };
  useEffect(() => {
    onDirtyChange(state.dirty);
    return () => onDirtyChange(false);
  }, [state.dirty, onDirtyChange]);
  return (
    <>
      <Panel
        open
        title={t("workforce.permission.open")}
        subtitle={account.displayName}
        onRequestClose={() => request(onClose)}
        returnFocusRef={returnFocusRef}
      >
        <Field label={t("workforce.enterprise")}>
          <select
            value={chosenEnterprise?.enterpriseKey ?? ""}
            disabled={state.submitting}
            onChange={(event) => {
              const key = event.currentTarget.value;
              request(() => setChosen(key));
            }}
          >
            {scope.bundle.enterprises.map(
              ({ enterpriseKey, enterpriseName }) => (
                <option key={enterpriseKey} value={enterpriseKey}>
                  {enterpriseName}
                </option>
              ),
            )}
          </select>
        </Field>
        {chosenEnterprise && (
          <StoreAccessEditor
            key={chosenEnterprise.enterpriseKey}
            client={client}
            account={account}
            enterpriseKey={chosenEnterprise.enterpriseKey}
            onState={setState}
            onSaved={onSaved}
          />
        )}
      </Panel>
      <ConfirmDialog
        flow={discard}
        title={t("permissions.discardTitle")}
        description={t("permissions.discardDescription")}
        cancelLabel={t("permissions.discard.keep")}
        confirmLabel={t("permissions.discardChanges")}
        destructive
      />
    </>
  );
}

function StoreAccessEditor({
  client,
  account,
  enterpriseKey,
  onState,
  onSaved,
}: {
  client: WorkforceClient;
  account: PermissionAccount;
  enterpriseKey: string;
  onState: (state: { dirty: boolean; submitting: boolean }) => void;
  onSaved: () => void;
}) {
  const { t } = useText();
  const scope = usePermissionsScope();
  const queryClient = useQueryClient();
  const query = useWorkforceQuery(client, {
    action: "access",
    enterpriseKey,
    userAccountId: account.id,
  });
  const data = query.isError ? undefined : query.data;
  const [draft, setDraft] = useState<{
    storeIds: string[];
    baseVersion: string;
  } | null>(null);
  const selected = draft?.storeIds ?? data?.storeIds ?? [];
  const original = data?.storeIds ?? [];
  const dirty =
    selected.length !== original.length ||
    selected.some((id) => !original.includes(id));
  const conflict =
    dirty && draft !== null && draft.baseVersion !== data?.version;
  const stores = data?.stores ?? [];
  const storeNames = new Map(
    stores.map(({ storeId, name }) => [storeId, name]),
  );
  const inactive = selected.filter((id) => !storeNames.has(id));
  const storeLabel = (id: string) =>
    storeNames.get(id) ??
    formatMessage(t("workforce.permission.inactiveStore"), { id });
  const names = (ids: readonly string[]) =>
    ids.map(storeLabel).join(" · ") || t("permissions.storeProfile.none");
  const changeStores = (storeIds: string[]) => {
    if (data)
      setDraft({ storeIds, baseVersion: draft?.baseVersion ?? data.version });
  };
  const flow = useConfirmFlow({
    prepare: () => (data ? { data, storeIds: [...selected] } : null),
    submit: async (
      prepared: { data: WorkforceResult<"access">; storeIds: string[] } | null,
    ) => {
      if (!prepared) return;
      try {
        await commandWorkforce(client, {
          action: "set_access",
          enterpriseKey,
          userAccountId: account.id,
          storeIds: prepared.storeIds,
          expectedVersion: prepared.data.version,
        });
        setDraft(null);
        void queryClient.invalidateQueries({
          queryKey: contextQueryKey(client),
        });
        void scope.reload().catch(() => undefined);
        onSaved();
      } catch (error) {
        if (isWorkforceConflict(error) || isUnconfirmedWorkforceCommand(error))
          await query.refetch();
        throw error;
      }
    },
  });
  useRegisterDraft(dirty);
  const submitting = flow.isSubmitting;
  useEffect(() => {
    onState({ dirty, submitting });
    return () => onState({ dirty: false, submitting: false });
  }, [dirty, submitting, onState]);
  return (
    <>
      <WorkforceReadState
        pending={query.isPending}
        error={query.error}
        fetching={query.isFetching}
        retry={() => void query.refetch()}
      >
        {data && (
          <>
            <MultiSelect
              label={t("workforce.permission.open")}
              hint={t("workforce.permission.hint")}
              selected={selected}
              options={stores.map(({ storeId, name }) => ({
                value: storeId,
                label: name,
              }))}
              disabled={account.disabled || submitting || query.isFetching}
              onChange={changeStores}
            />
            {inactive.length > 0 && (
              <div className={styles.stack}>
                <p className={styles.hint}>
                  {t("workforce.permission.inactiveHint")}
                </p>
                <ul>
                  {inactive.map((id) => (
                    <li key={id} className={styles.actions}>
                      <span>{storeLabel(id)}</span>
                      <ActionButton
                        label={t("workforce.permission.removeInactive")}
                        aria-label={
                          t("workforce.permission.removeInactive") +
                          " · " +
                          storeLabel(id)
                        }
                        variant="secondary"
                        disabled={
                          account.disabled || submitting || query.isFetching
                        }
                        onRun={() =>
                          changeStores(
                            selected.filter((selectedId) => selectedId !== id),
                          )
                        }
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {conflict ? (
              <ConflictPanel
                fields={[
                  {
                    key: "stores",
                    label: t("workforce.permission.open"),
                    serverValue: names(original),
                    draftValue: names(selected),
                  },
                ]}
                disabled={submitting || query.isFetching || scope.busy}
                onReload={() => setDraft(null)}
                onResubmit={() => void flow.request()}
              />
            ) : (
              <ActionButton
                label={t("permissions.save")}
                busy={submitting}
                disabled={
                  !dirty ||
                  selected.length > 2000 ||
                  account.disabled ||
                  scope.busy ||
                  query.isFetching
                }
                onRun={() => void flow.request()}
              />
            )}
          </>
        )}
      </WorkforceReadState>
      <ConfirmDialog
        title={t("permissions.confirm.title")}
        flow={flow}
        confirmLabel={t("permissions.confirm.action")}
        cancelLabel={t("workforce.cancel")}
        confirmDisabled={
          flow.prepared?.data.version !== data?.version ||
          isWorkforceConflict(flow.error) ||
          isUnconfirmedWorkforceCommand(flow.error)
        }
        error={null}
      >
        {flow.prepared && (
          <dl className={styles.stack}>
            <dt>{t("workforce.enterprise")}</dt>
            <dd>
              {
                scope.bundle.enterprises.find(
                  (e) => e.enterpriseKey === enterpriseKey,
                )?.enterpriseName
              }{" "}
              · {account.displayName}
            </dd>
            <dt>{t("ui.conflict.server")}</dt>
            <dd>{names(flow.prepared.data.storeIds)}</dd>
            <dt>{t("ui.conflict.draft")}</dt>
            <dd>{names(flow.prepared.storeIds)}</dd>
          </dl>
        )}
        <WorkforceError error={flow.error} />
      </ConfirmDialog>
    </>
  );
}
