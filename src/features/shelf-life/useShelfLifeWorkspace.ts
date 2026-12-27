import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { WebApiError } from "@/api/client";
import type { ShelfLifeSaveResponse } from "@/api/generated/contract";
import { useSession } from "@/api/session";
import { readShelfLife, saveShelfLife } from "@/features/shelf-life/api";
import {
  addAddition,
  conflictEntries,
  draftCounts,
  dropChanges,
  editShelfLife,
  emptyDraft,
  hasDraftChanges,
  markDeleted,
  rebaseDraft,
  removeAddition,
  undoChange,
  undoDelete,
  undoEdit,
  updateAddition,
  validateDraft,
  type ConflictEntry,
  type ShelfLifeChange,
  type ShelfLifeDraft,
  type ShelfLifeItem,
  type DraftCounts,
  type DraftValidation,
} from "@/features/shelf-life/draft";
import {
  isShelfLifeConflict,
  shelfLifeErrorKey,
} from "@/features/shelf-life/errors";
import { useText } from "@/i18n/useText";
import { useConfirmFlow, type ConfirmFlow } from "@/ui/useConfirmFlow";
import { useDrawerExit, type DiscardLabels } from "@/ui/useDrawerExit";

const LIST_QUERY_KEY = ["web-api", "shelf-life", "list"] as const;
const CONFLICT_READ_BATCH = 4;

export interface DeleteTarget {
  readonly itemName: string;
  readonly shelfLife: string;
}

export interface ShelfLifeConflict {
  readonly entries: readonly ConflictEntry[];
  readonly serverValues: ReadonlyMap<string, string | null>;
}

export interface ShelfLifeWorkspace {
  readonly searchInput: string;
  readonly setSearchInput: (value: string) => void;
  readonly submitSearch: () => void;
  readonly clearSearch: () => void;
  readonly query: string;
  readonly items: readonly ShelfLifeItem[];
  readonly canManage: boolean;
  readonly listLoading: boolean;
  readonly listFetching: boolean;
  readonly listError: unknown;
  readonly retryList: () => void;
  readonly page: number;
  readonly nextCursor: string | null;
  readonly goNext: () => void;
  readonly goPrevious: () => void;

  readonly draft: ShelfLifeDraft;
  readonly validation: DraftValidation;
  readonly changes: readonly ShelfLifeChange[];
  readonly counts: DraftCounts;
  readonly hasChanges: boolean;
  readonly locked: boolean;
  readonly edit: (
    itemName: string,
    expected: string | null,
    value: string,
  ) => void;
  readonly undoEdit: (itemName: string) => void;
  readonly requestDelete: (item: ShelfLifeItem) => void;
  readonly undoDelete: (itemName: string) => void;
  readonly addRow: () => void;
  readonly updateAddition: (
    id: string,
    patch: { readonly itemName?: string; readonly shelfLife?: string },
  ) => void;
  readonly removeAddition: (id: string) => void;
  readonly undoChange: (change: ShelfLifeChange) => void;
  readonly deleteFlow: ConfirmFlow<DeleteTarget>;
  readonly discard: () => void;
  readonly requestCancel: () => void;
  readonly exitConfirmation: ReactNode;

  readonly saving: boolean;
  readonly saveError: unknown;
  readonly saveErrorKey: string | null;
  readonly saveResult: ShelfLifeSaveResponse | null;
  readonly notice: string | null;
  readonly dismissNotice: () => void;
  readonly canSave: boolean;
  readonly saveDisabledReason: string | null;
  readonly save: () => void;

  readonly conflict: ShelfLifeConflict | null;
  readonly conflictChecking: boolean;
  readonly checkFailed: boolean;
  readonly unconfirmed: boolean;
  readonly retryCheck: () => void;
  readonly reloading: boolean;
  readonly resubmitting: boolean;
  readonly reloadConflict: () => void;
  readonly resubmitConflict: () => void;
}

export function useShelfLifeWorkspace(): ShelfLifeWorkspace {
  const { t } = useText();
  const session = useSession().data;
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [cursors, setCursors] = useState<readonly (string | null)[]>([null]);
  const cursor = cursors[cursors.length - 1] ?? null;

  const [draft, setDraft] = useState<ShelfLifeDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [saveResult, setSaveResult] = useState<ShelfLifeSaveResponse | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [conflict, setConflict] = useState<ShelfLifeConflict | null>(null);
  const [conflictChecking, setConflictChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resolving, setResolving] = useState<"reload" | "resubmit" | null>(
    null,
  );
  const nextAdditionId = useRef(0);
  // 丢弃草稿后，仍在途的 409 核对结果不能再把冲突面板装回来
  const conflictRun = useRef(0);

  const listQuery = useQuery({
    queryKey: [
      ...LIST_QUERY_KEY,
      session?.identity.orgId,
      session?.identity.userAccountId,
      query,
      cursor,
    ],
    queryFn: ({ signal }) => readShelfLife({ q: query, cursor }, signal),
  });

  const data = listQuery.data;
  const items: readonly ShelfLifeItem[] = data?.items ?? [];
  const canManage = data?.canManage === true;

  // 本地只能核对当前已加载的品名；其他页和并发修改由服务端按原文精确匹配校验
  const knownNames = useMemo(
    () => new Set((data?.items ?? []).map((item) => item.itemName)),
    [data],
  );

  const validation = useMemo(
    () => validateDraft(draft, knownNames),
    [draft, knownNames],
  );
  const counts = useMemo(() => draftCounts(draft), [draft]);
  const hasChanges = hasDraftChanges(draft);
  const locked =
    saving ||
    conflict !== null ||
    conflictChecking ||
    checkFailed ||
    resolving !== null;
  const changes = validation.changes;

  const resetTransient = useCallback(() => {
    setSaveResult(null);
    setSaveError(null);
    setNotice(null);
  }, []);

  const mutateDraft = useCallback(
    (update: (previous: ShelfLifeDraft) => ShelfLifeDraft) => {
      setDraft((previous) => update(previous));
      resetTransient();
    },
    [resetTransient],
  );

  const edit = useCallback(
    (itemName: string, expected: string | null, value: string) => {
      mutateDraft((previous) =>
        editShelfLife(previous, itemName, expected, value),
      );
    },
    [mutateDraft],
  );

  const undoEditCallback = useCallback(
    (itemName: string) => {
      mutateDraft((previous) => undoEdit(previous, itemName));
    },
    [mutateDraft],
  );

  const undoDeleteCallback = useCallback(
    (itemName: string) => {
      mutateDraft((previous) => undoDelete(previous, itemName));
    },
    [mutateDraft],
  );

  const undoChangeCallback = useCallback(
    (change: ShelfLifeChange) => {
      mutateDraft((previous) => undoChange(previous, change));
    },
    [mutateDraft],
  );

  const addRow = useCallback(() => {
    nextAdditionId.current += 1;
    const id = `addition-${nextAdditionId.current}`;
    mutateDraft((previous) => addAddition(previous, id));
  }, [mutateDraft]);

  const updateAdditionCallback = useCallback(
    (
      id: string,
      patch: { readonly itemName?: string; readonly shelfLife?: string },
    ) => {
      mutateDraft((previous) => updateAddition(previous, id, patch));
    },
    [mutateDraft],
  );

  const removeAdditionCallback = useCallback(
    (id: string) => {
      mutateDraft((previous) => removeAddition(previous, id));
    },
    [mutateDraft],
  );

  const deleteTarget = useRef<DeleteTarget | null>(null);
  const deleteFlow = useConfirmFlow<DeleteTarget, void>({
    prepare: () => {
      if (deleteTarget.current === null) {
        throw new Error("shelf life delete target missing");
      }
      return deleteTarget.current;
    },
    submit: (target) => {
      deleteTarget.current = null;
      mutateDraft((previous) =>
        markDeleted(previous, target.itemName, target.shelfLife),
      );
    },
  });

  const requestDelete = useCallback(
    (item: ShelfLifeItem) => {
      deleteTarget.current = {
        itemName: item.itemName,
        shelfLife: item.shelfLife,
      };
      void deleteFlow.request();
    },
    [deleteFlow],
  );

  const discard = useCallback(() => {
    conflictRun.current += 1;
    setDraft(emptyDraft());
    setConflict(null);
    setCheckFailed(false);
    setConflictChecking(false);
    setResolving(null);
    resetTransient();
  }, [resetTransient]);

  const exitLabels: DiscardLabels = {
    title: t("shelfLife.exit.title"),
    description: t("shelfLife.exit.description"),
    keep: t("shelfLife.exit.keep"),
    discard: t("shelfLife.exit.discard"),
  };
  const exit = useDrawerExit({
    dirty: hasChanges,
    busy: saving,
    onDiscard: discard,
    labels: exitLabels,
  });

  // 保存冲突或未收到可靠回执时，只读核对。核对失败也不能直接重复写入。
  const checkValues = useCallback(
    async (payload: readonly ShelfLifeChange[], uncertain: boolean) => {
      const run = ++conflictRun.current;
      setUnconfirmed(uncertain);
      setCheckFailed(false);
      setConflict(null);
      setConflictChecking(true);
      try {
        const serverValues = await readServerValues(
          payload.map((change) => change.itemName),
        );
        if (run !== conflictRun.current) return;
        setConflict({
          entries: conflictEntries(payload, serverValues, uncertain),
          serverValues,
        });
        void listQuery.refetch();
      } catch {
        if (run === conflictRun.current) setCheckFailed(true);
      } finally {
        if (run === conflictRun.current) setConflictChecking(false);
      }
    },
    [listQuery],
  );

  const runSave = useCallback(
    async (payload: readonly ShelfLifeChange[]) => {
      if (savingRef.current || payload.length === 0) return;
      const csrfToken = session?.csrfToken;
      if (csrfToken === undefined) return;

      savingRef.current = true;
      setSaving(true);
      setSaveError(null);
      setSaveResult(null);
      setNotice(null);
      setCheckFailed(false);

      try {
        const result = await saveShelfLife(payload, csrfToken);
        setDraft(emptyDraft());
        setConflict(null);
        setSaveResult(result);
        await queryClient.invalidateQueries({ queryKey: LIST_QUERY_KEY });
      } catch (error) {
        const uncertain =
          error instanceof WebApiError &&
          (error.status === 0 ||
            error.status >= 500 ||
            (error.status >= 200 && error.status < 300));
        if (isShelfLifeConflict(error) || uncertain) {
          await checkValues(payload, uncertain);
        } else {
          setConflict(null);
          setSaveError(error);
        }
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [checkValues, queryClient, session?.csrfToken],
  );

  const savingBlockedReason = useMemo<string | null>(() => {
    if (checkFailed || conflictChecking) return "shelfLife.checkRequired";
    if (conflict !== null) return "shelfLife.save.disabled.conflict";
    if (changes.length === 0) return "shelfLife.save.disabled.empty";
    if (validation.tooMany) return "shelfLife.save.disabled.tooMany";
    if (validation.tooLarge) return "shelfLife.save.disabled.tooLarge";
    if (!validation.valid) return "shelfLife.save.disabled.invalid";
    return null;
  }, [changes.length, checkFailed, conflictChecking, conflict, validation]);

  const save = useCallback(() => {
    if (!canManage || savingRef.current || savingBlockedReason !== null) return;
    void runSave(changes);
  }, [canManage, changes, runSave, savingBlockedReason]);

  const submitSearch = useCallback(() => {
    const next = searchInput.trim() === "" ? "" : searchInput;
    if (next === query) {
      if (cursors.length === 1) {
        // 同一条件再次搜索时强制刷新，避免只有光标返回而无反馈
        void listQuery.refetch();
      } else {
        setCursors([null]);
      }
      return;
    }
    setCursors([null]);
    setQuery(next);
  }, [cursors.length, listQuery, query, searchInput]);

  const clearSearch = useCallback(() => {
    setSearchInput("");
    if (query === "" && cursors.length === 1) {
      void listQuery.refetch();
      return;
    }
    setCursors([null]);
    setQuery("");
  }, [cursors.length, listQuery, query]);

  const goNext = useCallback(() => {
    if (data === undefined || data.nextCursor === null) return;
    setCursors((previous) => [...previous, data.nextCursor]);
  }, [data]);

  const goPrevious = useCallback(() => {
    setCursors((previous) =>
      previous.length > 1 ? previous.slice(0, -1) : previous,
    );
  }, []);

  const reloadConflict = useCallback(() => {
    if (conflict === null || resolving !== null) return;
    setResolving("reload");
    const conflicted = new Set(conflict.entries.map((entry) => entry.itemName));
    setDraft((previous) => dropChanges(previous, conflicted));
    setConflict(null);
    setCheckFailed(false);
    setNotice(
      unconfirmed ? "shelfLife.reviewed" : "shelfLife.conflict.reloaded",
    );
    void listQuery.refetch().finally(() => setResolving(null));
  }, [conflict, listQuery, resolving, unconfirmed]);

  const resubmitConflict = useCallback(() => {
    if (
      !canManage ||
      conflict === null ||
      resolving !== null ||
      savingRef.current
    )
      return;
    setResolving("resubmit");
    const rebased = rebaseDraft(draft, conflict.serverValues);
    const nextValidation = validateDraft(rebased, knownNames);
    setDraft(rebased);
    setConflict(null);
    setCheckFailed(false);
    if (nextValidation.changes.length === 0) {
      setNotice("shelfLife.reviewed");
      setResolving(null);
      return;
    }
    if (!nextValidation.valid) {
      // 重新应用后仍不合法时回到可编辑状态，让用户先修正字段
      setResolving(null);
      return;
    }
    void runSave(nextValidation.changes).finally(() => {
      setResolving(null);
    });
  }, [canManage, conflict, draft, knownNames, resolving, runSave]);

  return {
    searchInput,
    setSearchInput,
    submitSearch,
    clearSearch,
    query,
    items,
    canManage,
    listLoading: listQuery.isPending,
    listFetching: listQuery.isFetching,
    listError: listQuery.error,
    retryList: () => {
      void listQuery.refetch();
    },
    page: cursors.length,
    nextCursor: data?.nextCursor ?? null,
    goNext,
    goPrevious,

    draft,
    validation,
    changes,
    counts,
    hasChanges,
    locked,
    edit,
    undoEdit: undoEditCallback,
    requestDelete,
    undoDelete: undoDeleteCallback,
    addRow,
    updateAddition: updateAdditionCallback,
    removeAddition: removeAdditionCallback,
    undoChange: undoChangeCallback,
    deleteFlow,
    discard,
    requestCancel: () => exit.requestClose(),
    exitConfirmation: exit.confirmation,

    saving,
    saveError,
    saveErrorKey: saveError === null ? null : shelfLifeErrorKey(saveError),
    saveResult,
    notice,
    dismissNotice: () => {
      setNotice(null);
      setSaveResult(null);
    },
    canSave: savingBlockedReason === null,
    saveDisabledReason: savingBlockedReason,
    save,

    conflict,
    conflictChecking,
    checkFailed,
    unconfirmed,
    retryCheck: () => {
      if (checkFailed && !conflictChecking)
        void checkValues(changes, unconfirmed);
    },
    reloading: resolving === "reload",
    resubmitting: resolving === "resubmit",
    reloadConflict,
    resubmitConflict,
  };
}

/** 逐项读取服务器最新值；q 为子串搜索，因此再按品名精确匹配一次。 */
async function readServerValues(
  itemNames: readonly string[],
): Promise<Map<string, string | null>> {
  const names = [...new Set(itemNames)];
  const values = new Map<string, string | null>();
  for (let index = 0; index < names.length; index += CONFLICT_READ_BATCH) {
    const batch = names.slice(index, index + CONFLICT_READ_BATCH);
    const results = await Promise.all(
      batch.map(async (itemName) => {
        let cursor: string | null = null;
        do {
          const response = await readShelfLife({ q: itemName, cursor });
          const match = response.items.find(
            (item) => item.itemName === itemName,
          );
          if (match) return [itemName, match.shelfLife] as const;
          cursor = response.nextCursor;
        } while (cursor !== null);
        return [itemName, null] as const;
      }),
    );
    for (const [itemName, value] of results) values.set(itemName, value);
  }
  return values;
}
