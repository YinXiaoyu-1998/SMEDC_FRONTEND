import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState, type RefObject } from "react";

import { WebApiError } from "@/api/client";
import { VERSION_CONFLICT_CODE } from "@/api/permissions";
import type {
  PermissionAccount,
  PermissionsAccountsReadResponse,
  PermissionsAccountsUpdateResponse,
  StoreProfileAccountPolicy,
} from "@/api/permissions";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Field } from "@/ui/Field";
import { InlineError } from "@/ui/InlineError";
import { stableSerialize } from "@/ui/stableSerialize";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

import { DraftFeedback } from "./components";
import { STORE_PROFILE_CATEGORY_KEY } from "./constants";
import { DraftConflict, Panel, PermissionConfirmDialog } from "./panel";
import styles from "./Permissions.module.css";
import { usePermissionsScope } from "./scope";
import { useDraftSave } from "./useDraftSave";
import { useRegisterDraft } from "./useRegisterDraft";

type Tier = "none" | "read" | "write";
type Store = { storeId: string; name: string; historical: boolean };

function policyOf(
  entries: StoreProfileAccountPolicy[],
  enterpriseKey: string,
): StoreProfileAccountPolicy {
  return (
    entries.find((entry) => entry.enterpriseKey === enterpriseKey) ?? {
      enterpriseKey,
      readStores: { kind: "fixed", storeIds: [] },
      writeStoreIds: [],
    }
  );
}

/** 读授权不盖住 → 无权限；盖住且有写权限行 → 可修改；否则 → 可读。 */
function tierFor(policy: StoreProfileAccountPolicy, storeId: string): Tier {
  const readable =
    policy.readStores.kind === "all" ||
    policy.readStores.storeIds.includes(storeId);
  if (!readable) return "none";
  return policy.writeStoreIds.includes(storeId) ? "write" : "read";
}

function setTier(
  policy: StoreProfileAccountPolicy,
  storeId: string,
  tier: Tier,
  stores: Store[],
) {
  const readers = new Set(
    policy.readStores.kind === "all"
      ? stores.map((store) => store.storeId)
      : policy.readStores.storeIds,
  );
  if (tier === "none") readers.delete(storeId);
  else readers.add(storeId);
  const writers = new Set(policy.writeStoreIds);
  if (tier === "write") writers.add(storeId);
  else writers.delete(storeId);
  return {
    ...policy,
    readStores:
      policy.readStores.kind === "all" && tier !== "none"
        ? policy.readStores
        : { kind: "fixed" as const, storeIds: [...readers].sort() },
    writeStoreIds: [...writers].sort(),
  };
}

function normalize(policy: StoreProfileAccountPolicy) {
  return {
    ...policy,
    readStores:
      policy.readStores.kind === "all"
        ? policy.readStores
        : {
            ...policy.readStores,
            storeIds: [...policy.readStores.storeIds].sort(),
          },
    writeStoreIds: [...policy.writeStoreIds].sort(),
  };
}

function storesOf(policy: StoreProfileAccountPolicy) {
  const { readStores, writeStoreIds } = normalize(policy);
  return { readStores, writeStoreIds };
}

// 与巡检面板同一套前置校验：目录与账号必须来自同一授权版本。
async function matchedSnapshot(
  refresh: () => Promise<{ version: string }>,
  read: () => Promise<PermissionsAccountsReadResponse>,
) {
  const [directory, account] = await Promise.all([refresh(), read()]);
  if (account.authorizationVersion !== directory.version) {
    throw new WebApiError({
      status: 409,
      code: VERSION_CONFLICT_CODE,
      message: "Store profile permission versions differ.",
    });
  }
  return account;
}

/**
 * 门店资料读写专用面板：结构照巡检面板，去掉模板管理项。
 * 读授权落到 store_profiles 类别，写权限落到按店写权限行，两者一次保存。
 */
export function StoreProfileAccountPanel({
  account,
  onClose,
  onSaved,
  onDirtyChange,
  returnFocusRef,
}: {
  account: PermissionAccount;
  onClose: () => void;
  onSaved: () => void;
  onDirtyChange: (dirty: boolean) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}) {
  const { t } = useText();
  const scope = usePermissionsScope();
  const [chosen, setChosen] = useState("");
  const [editorState, setEditorState] = useState({
    dirty: false,
    saving: false,
  });
  const report = useCallback(
    (value: typeof editorState) => setEditorState(value),
    [],
  );
  const snapshot = useQuery({
    queryKey: ["store-profile-account-permissions", scope.orgId, account.id],
    queryFn: () =>
      matchedSnapshot(scope.reload, () =>
        scope.writes.readStoreProfileAccount(account.id),
      ),
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const initialSnapshot =
    snapshot.isFetchedAfterMount && snapshot.isSuccess ? snapshot.data : null;
  const enterprises = scope.bundle.enterprises;
  const enterpriseKey = chosen || enterprises[0]?.enterpriseKey || "";
  const enterpriseName =
    enterprises.find((row) => row.enterpriseKey === enterpriseKey)
      ?.enterpriseName ?? enterpriseKey;
  const stores = scope.bundle.stores.flatMap((store) =>
    store.enterpriseKey === enterpriseKey &&
    store.storeId !== undefined &&
    (store.confirmation === "confirmed" || store.confirmation === "historical")
      ? [
          {
            storeId: store.storeId,
            name: store.officialName ?? store.name,
            historical: store.retired || store.confirmation === "historical",
          },
        ]
      : [],
  );
  const category = scope.bundle.categories.find(
    (item) => item.key === STORE_PROFILE_CATEGORY_KEY,
  );
  const setupGaps: string[] = [];
  if (!enterpriseKey) {
    setupGaps.push("permissions.storeProfile.missingEnterprise");
  }
  if (category === undefined) {
    setupGaps.push("permissions.storeProfile.missingCategory");
  } else if (category.confidentialityLevel === null) {
    setupGaps.push("permissions.storeProfile.missingLevel");
  }
  const discard = useConfirmFlow({ prepare: () => undefined, submit: onClose });
  const requestClose = () => {
    if (editorState.saving) return;
    if (editorState.dirty) void discard.request();
    else onClose();
  };
  useEffect(() => {
    onDirtyChange(editorState.dirty);
    return () => onDirtyChange(false);
  }, [editorState.dirty, onDirtyChange]);

  return (
    <>
      <Panel
        open
        title={t("permissions.storeProfile.open")}
        subtitle={account.displayName}
        onRequestClose={requestClose}
        returnFocusRef={returnFocusRef}
      >
        {(!snapshot.isFetchedAfterMount || snapshot.isPending) &&
        !snapshot.isError ? (
          <p role="status">{t("permissions.reload")}</p>
        ) : null}
        <InlineError error={snapshot.error} />
        {snapshot.isError ? (
          <ActionButton
            label={t("permissions.reload")}
            variant="secondary"
            busy={snapshot.isFetching}
            onRun={() => void snapshot.refetch()}
          />
        ) : null}
        {initialSnapshot !== null &&
        initialSnapshot.storeProfilePermissions === undefined ? (
          <p role="alert">{t("permissions.storeProfile.unavailable")}</p>
        ) : null}
        {initialSnapshot === null || setupGaps.length === 0 ? null : (
          <div className={styles.subcard}>
            <p className={styles.inlineNote}>
              {t("permissions.storeProfile.missing")}
            </p>
            <ul className={styles.stack}>
              {setupGaps.map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
          </div>
        )}
        {initialSnapshot?.storeProfilePermissions && enterpriseKey ? (
          <>
            <Field label={t("permissions.storeProfile.enterprise")}>
              <select
                value={enterpriseKey}
                disabled={editorState.dirty || editorState.saving}
                onChange={(e) => setChosen(e.currentTarget.value)}
              >
                {enterprises.map((value) => (
                  <option value={value.enterpriseKey} key={value.enterpriseKey}>
                    {value.enterpriseName}
                  </option>
                ))}
              </select>
            </Field>
            <EnterprisePolicyEditor
              key={enterpriseKey}
              account={account}
              initial={initialSnapshot}
              enterpriseKey={enterpriseKey}
              enterpriseName={enterpriseName}
              stores={stores}
              onState={report}
              onSaved={onSaved}
            />
          </>
        ) : null}
      </Panel>
      <ConfirmDialog
        flow={discard}
        title={t("permissions.discardTitle")}
        description={t("permissions.discardDescription")}
        destructive
        confirmLabel={t("permissions.discardChanges")}
        cancelLabel={t("permissions.discard.keep")}
      />
    </>
  );
}

function EnterprisePolicyEditor({
  account,
  initial,
  enterpriseKey,
  enterpriseName,
  stores,
  onState,
  onSaved,
}: {
  account: PermissionAccount;
  initial: PermissionsAccountsReadResponse;
  enterpriseKey: string;
  enterpriseName: string;
  stores: Store[];
  onState: (state: { dirty: boolean; saving: boolean }) => void;
  onSaved: () => void;
}) {
  const { t } = useText();
  const scope = usePermissionsScope();
  const fromAll = (
    base: StoreProfileAccountPolicy,
    draft: StoreProfileAccountPolicy,
  ) => base.readStores.kind === "all" && draft.readStores.kind === "fixed";
  const storeLabel = (id: string) =>
    stores.find((store) => store.storeId === id)?.name ?? id;
  const summarize = (policy: StoreProfileAccountPolicy) => {
    const read =
      policy.readStores.kind === "all"
        ? t("permissions.storeProfile.all")
        : policy.readStores.storeIds.map(storeLabel).join("、") ||
          t("permissions.storeProfile.none");
    const write =
      policy.writeStoreIds.map(storeLabel).join("、") ||
      t("permissions.storeProfile.none");
    return `${t("permissions.storeProfile.read")} · ${read}\n${t("permissions.storeProfile.write")} · ${write}`;
  };

  const save = useDraftSave<
    StoreProfileAccountPolicy,
    PermissionsAccountsUpdateResponse
  >({
    baseline: {
      snapshot: policyOf(initial.storeProfilePermissions ?? [], enterpriseKey),
      version: initial.authorizationVersion,
    },
    confirmation: (draft, base) => ({
      subject: `${account.displayName} · ${enterpriseName}`,
      diff:
        stableSerialize(normalize(draft)) === stableSerialize(normalize(base))
          ? []
          : [
              {
                kind: "changed",
                label: t("permissions.storeProfile.coverage"),
                before: summarize(base),
                after: summarize(draft),
              },
            ],
      impact: fromAll(base, draft)
        ? t("permissions.storeProfile.futureImpact")
        : t("permissions.storeProfile.saveImpact"),
      fullBefore: summarize(base),
      fullAfter: summarize(draft),
    }),
    validate: (draft) =>
      (draft.readStores.kind === "fixed" &&
        draft.readStores.storeIds.length > 1000) ||
      draft.writeStoreIds.length > 1000
        ? "permissions.storeProfile.tooMany"
        : null,
    submit: (draft, expectedVersion, baseline) =>
      scope.writes.saveAccount(account.id, {
        expectedVersion,
        storeProfilePermissions: [
          {
            ...normalize(draft),
            ...(fromAll(baseline, draft)
              ? { confirmLoseFutureStores: true as const }
              : {}),
          },
        ],
      }),
    nextBaseline: (result) =>
      policyOf(result.value.storeProfilePermissions ?? [], enterpriseKey),
    reload: async () => {
      const current = await matchedSnapshot(scope.reload, () =>
        scope.writes.readStoreProfileAccount(account.id),
      );
      if (!current.storeProfilePermissions)
        throw new WebApiError({
          status: 0,
          code: "INVALID_RESPONSE",
          message: "Store profile permissions unavailable.",
        });
      return {
        snapshot: policyOf(current.storeProfilePermissions, enterpriseKey),
        version: current.authorizationVersion,
      };
    },
    rebase: ({ baseline, draft, server, decisions }) => {
      const originalStores = stableSerialize(storesOf(baseline));
      const draftStores = stableSerialize(storesOf(draft));
      const serverStores = stableSerialize(storesOf(server));
      const localChanged = draftStores !== originalStores;
      if (
        localChanged &&
        serverStores !== originalStores &&
        draftStores !== serverStores &&
        !decisions["stores"]
      ) {
        return {
          kind: "choice",
          choices: [
            {
              key: "stores",
              label: t("permissions.storeProfile.coverage"),
              serverValue: summarize(server),
              draftValue: summarize(draft),
            },
          ],
        };
      }
      const keepLocalStores = localChanged && decisions["stores"] !== "server";
      return {
        kind: "merged",
        notes: [],
        draft: {
          enterpriseKey,
          ...storesOf(keepLocalStores ? draft : server),
        },
      };
    },
    onSaved,
  });
  const dirty = save.isDirty || save.conflict;
  useRegisterDraft(dirty);
  useEffect(() => {
    onState({ dirty, saving: save.saving });
  }, [dirty, save.saving, onState]);

  const disabled = save.saving || save.conflict || account.disabled;
  return (
    <div className={styles.stack}>
      <Field label={t("permissions.storeProfile.coverage")} required>
        <select
          value={save.draft.readStores.kind}
          disabled={disabled}
          onChange={(e) => {
            const readStores =
              e.currentTarget.value === "all"
                ? { kind: "all" as const }
                : {
                    kind: "fixed" as const,
                    storeIds: stores.map((store) => store.storeId).sort(),
                  };
            save.setDraft((current) => ({
              ...current,
              readStores,
              writeStoreIds:
                readStores.kind === "all"
                  ? current.writeStoreIds
                  : current.writeStoreIds.filter((id) =>
                      readStores.storeIds.includes(id),
                    ),
            }));
          }}
        >
          <option value="all">{t("permissions.storeProfile.all")}</option>
          <option value="fixed">{t("permissions.storeProfile.fixed")}</option>
        </select>
      </Field>
      {stores.length === 0 ? (
        <p>{t("permissions.storeProfile.noStores")}</p>
      ) : null}
      {stores.map((store) => (
        <Field
          key={store.storeId}
          label={`${store.name} · ${t("permissions.storeProfile.open")}`}
          optionalLabel={t(
            store.historical
              ? "storeProfile.historical"
              : "permissions.optional",
          )}
        >
          <select
            value={tierFor(save.draft, store.storeId)}
            disabled={disabled}
            onChange={(e) => {
              const tier = e.currentTarget.value as Tier;
              save.setDraft((current) =>
                setTier(current, store.storeId, tier, stores),
              );
            }}
          >
            <option value="none">{t("permissions.storeProfile.none")}</option>
            <option value="read">{t("permissions.storeProfile.read")}</option>
            <option value="write" disabled={store.historical}>
              {t("permissions.storeProfile.write")}
            </option>
          </select>
        </Field>
      ))}
      {fromAll(save.baseline, save.draft) ? (
        <p className={styles.inlineNote}>
          {t("permissions.storeProfile.futureImpact")}
        </p>
      ) : null}
      {save.conflict && save.conflictConfirmation ? (
        <DraftConflict
          confirmation={save.conflictConfirmation}
          choices={save.conflictChoices}
          selected={save.conflictDecisions}
          onSelect={save.chooseConflict}
          canApply={save.conflictCanApply}
          onLoadServer={save.loadServer}
          onApplyMine={save.applyMine}
          reloading={save.conflictReloading}
          error={save.conflictError}
        />
      ) : save.conflict ? (
        <div role="alert">
          <p>{t("ui.conflict.title")}</p>
          <InlineError error={save.conflictError} />
          <ActionButton
            label={t("permissions.reload")}
            variant="secondary"
            busy={save.conflictReloading}
            onRun={save.retryConflict}
          />
        </div>
      ) : null}
      <DraftFeedback save={save} />
      <div className={styles.actions}>
        <ActionButton
          label={t("permissions.discardChanges")}
          variant="secondary"
          disabled={!save.isDirty || save.saving || save.conflict}
          onRun={save.reset}
        />
        <ActionButton
          label={t("permissions.storeProfile.save")}
          busy={save.saving}
          disabled={!save.canSave || scope.busy || account.disabled}
          onRun={save.requestSave}
        />
      </div>
      <PermissionConfirmDialog
        flow={save.flow}
        title={t("permissions.storeProfile.save")}
        confirmLabel={t("permissions.confirm.action")}
        cancelLabel={t("permissions.cancel")}
      />
    </div>
  );
}
