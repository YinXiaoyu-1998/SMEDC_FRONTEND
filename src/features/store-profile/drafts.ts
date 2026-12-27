import { useEffect, useState } from "react";
import type { StoreProfileItem, StoreProfileClient } from "./api";
export interface EditorActions {
  client: StoreProfileClient;
  scope: { enterpriseKey: string; storeId: string };
  locked: boolean;
  onBusy: (busy: boolean) => void;
  onSaved: () => Promise<void>;
  onFailure: (error: unknown) => Promise<void>;
}

/** 每个分区保留首次编辑前的完整快照。其他分区刷新时只更新比较值，不更换草稿的版本。 */
export function useSectionDraft<T>(
  record: StoreProfileItem,
  onDirtyChange: (dirty: boolean) => void,
) {
  const [editing, setEditing] = useState<{
    base: StoreProfileItem;
    draft: T;
  } | null>(null);
  const dirty = editing !== null;
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);
  return {
    base: editing?.base,
    draft: editing?.draft,
    conflict: editing !== null && editing.base.version !== record.version,
    edit: (draft: T) =>
      setEditing((previous) => ({ base: previous?.base ?? record, draft })),
    reset: () => setEditing(null),
  };
}
