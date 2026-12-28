import { useState } from "react";

import { formatMessage } from "@/i18n/text";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import {
  lecaiPathLabel,
  lecaiStoreName,
  earliestLecaiStartDay,
  type LecaiStoreMapping,
} from "./lecaiConfiguration";
import type { LecaiDiscovery, WorkflowStore } from "./model";
import { useWorkflowText } from "./text";

import styles from "./Page.module.css";

type Catalogue = LecaiDiscovery["stores"];
type Store = WorkflowStore & { storeId: string };
type Row = {
  path: string;
  name: string;
  mapping: LecaiStoreMapping | undefined;
  readable: boolean;
};
const pageSize = 20;

function comparableName(value: string) {
  return value.normalize("NFKC").trim().toLowerCase();
}

function withoutPath(
  value: readonly LecaiStoreMapping[],
  path: string,
): LecaiStoreMapping[] {
  return value.flatMap((row) => {
    const position = row.paths.indexOf(path);
    if (position < 0) return [row];
    if (row.paths.length === 1) return [];
    return [
      {
        ...row,
        paths: row.paths.filter((_, i) => i !== position),
        ...(row.orgCodes
          ? { orgCodes: row.orgCodes.filter((_, i) => i !== position) }
          : {}),
      },
    ];
  });
}

export function LecaiStoreMappings({
  availableStores,
  catalog,
  displayCatalog,
  original,
  value,
  onChange,
}: {
  availableStores: readonly WorkflowStore[];
  catalog: readonly Catalogue[number][];
  displayCatalog: readonly Catalogue[number][];
  original: readonly LecaiStoreMapping[];
  value: readonly LecaiStoreMapping[];
  onChange: (stores: LecaiStoreMapping[]) => void;
}) {
  const { w } = useWorkflowText();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [targets, setTargets] = useState<Record<string, string>>({});
  const readCodes = new Map(catalog.map(({ path, code }) => [path, code]));
  const selected = new Map(
    value.flatMap((group) => group.paths.map((path) => [path, group] as const)),
  );
  const prior = new Map(
    original.flatMap((group) =>
      group.paths.map((path) => [path, group] as const),
    ),
  );
  const visible = new Map(
    displayCatalog.map(({ path }) => [path, lecaiStoreName(path)]),
  );
  const coverageOptions = availableStores.filter(
    (row): row is Store => row.storeId !== undefined && !row.retired,
  );
  const currentGroups = new Map(value.map((group) => [group.storeId, group]));
  const originalGroups = new Map(
    original.map((group) => [group.storeId, group]),
  );
  const activeStoreIds = new Set(coverageOptions.map(({ storeId }) => storeId));
  const official = new Map(
    coverageOptions.map((store) => [store.storeId, store.name]),
  );
  for (const { storeId, storeName } of [...original, ...value]) {
    if (!official.has(storeId)) official.set(storeId, storeName);
  }
  const distinctNames = new Map<string, number>();
  for (const name of visible.values()) {
    const key = comparableName(name);
    distinctNames.set(key, (distinctNames.get(key) ?? 0) + 1);
  }
  const paths = new Set([
    ...visible.keys(),
    ...selected.keys(),
    ...prior.keys(),
  ]);
  let unreadNumber = 0;
  const allRows: Row[] = Array.from(paths, (path) => {
    const readable = readCodes.has(path);
    const leaf = visible.get(path);
    return {
      path,
      name:
        leaf === undefined
          ? w("lecaiSavedStore") + " " + ++unreadNumber
          : distinctNames.get(comparableName(leaf)) === 1
            ? leaf
            : lecaiPathLabel(path),
      mapping: selected.get(path),
      readable,
    };
  });
  const query = comparableName(search);
  const matching = allRows.filter(
    (row) =>
      comparableName(row.name).includes(query) ||
      comparableName(row.mapping?.storeName ?? "").includes(query),
  );
  const lastPage = Math.max(0, Math.ceil(matching.length / pageSize) - 1);
  const currentPage = Math.min(page, lastPage);
  const rows = matching.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

  const suggestedTarget = (path: string) => {
    const name = comparableName(visible.get(path) ?? "");
    if (!name || distinctNames.get(name) !== 1) return "";
    const choices = coverageOptions.filter(
      (store) => comparableName(store.name) === name,
    );
    return choices.length === 1 ? choices[0]!.storeId : "";
  };

  function canApply(path: string, storeId: string) {
    const saved = prior.get(path);
    if (saved?.storeId === storeId) return true;
    if (!activeStoreIds.has(storeId) || !readCodes.has(path)) return false;
    const savedCode = saved?.orgCodes?.[saved.paths.indexOf(path)];
    if (savedCode && readCodes.get(path) !== savedCode) return false;
    const group = currentGroups.get(storeId);
    return !group?.paths.some((otherPath, index) => {
      const observed = readCodes.get(otherPath);
      const recorded = group.orgCodes?.[index];
      return !observed || (recorded && observed !== recorded);
    });
  }

  function apply(path: string, storeId: string): LecaiStoreMapping[] | null {
    if (!canApply(path, storeId)) return null;
    const left = withoutPath(value, path);
    const target = left.find((group) => group.storeId === storeId);
    const previous = originalGroups.get(storeId);
    const officialName = official.get(storeId);
    if (!officialName) return null;

    const paths = [...(target?.paths ?? []), path];
    const orgCodes = paths.flatMap(
      (candidate, index) =>
        target?.orgCodes?.[index] ??
        previous?.orgCodes?.[previous.paths.indexOf(candidate)] ??
        readCodes.get(candidate) ??
        [],
    );
    const mapping: LecaiStoreMapping = {
      storeId,
      storeName: officialName,
      paths,
      fromDay: target?.fromDay ?? previous?.fromDay ?? earliestLecaiStartDay(),
      ...(target?.untilDay
        ? { untilDay: target.untilDay }
        : !target && previous?.untilDay
          ? { untilDay: previous.untilDay }
          : {}),
      ...(orgCodes.length === paths.length ? { orgCodes } : {}),
    };
    return target
      ? left.map((group) => (group.storeId === storeId ? mapping : group))
      : [...left, mapping];
  }

  return (
    <div className={styles.stack}>
      {catalog.length === 0 && (
        <p className={styles.hint}>{w("lecaiDirectoryNeeded")}</p>
      )}
      {allRows.length > 0 && (
        <>
          <p className={styles.hint}>{w("lecaiChooseStores")}</p>
          {allRows.length > pageSize && (
            <Field label={w("lecaiSearchStores")}>
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value);
                  setPage(0);
                }}
              />
            </Field>
          )}
          <DataTable<Row>
            label={w("lecaiStoreMappings")}
            rows={rows}
            getRowId={(row) => row.path}
            emptyLabel={w("lecaiSearchEmpty")}
            stackWhenNarrow
            columns={[
              {
                id: "sync",
                header: w("lecaiSync"),
                cell: (row) => {
                  const target =
                    row.mapping?.storeId ??
                    targets[row.path] ??
                    prior.get(row.path)?.storeId ??
                    suggestedTarget(row.path);
                  const eligible = canApply(row.path, target);
                  return (
                    <input
                      type="checkbox"
                      checked={row.mapping !== undefined}
                      aria-label={w("lecaiSync") + " " + row.name}
                      disabled={!row.mapping && !eligible}
                      onChange={(event) => {
                        if (event.currentTarget.checked) {
                          const candidate = apply(row.path, target);
                          if (candidate) onChange(candidate);
                        } else {
                          if (row.mapping)
                            setTargets((current) => ({
                              ...current,
                              [row.path]: row.mapping!.storeId,
                            }));
                          onChange(withoutPath(value, row.path));
                        }
                      }}
                    />
                  );
                },
              },
              {
                id: "source",
                header: w("lecaiSourceStore"),
                cell: (row) => row.name,
              },
              {
                id: "target",
                header: w("lecaiTargetStore"),
                cell: (row) => {
                  const target =
                    row.mapping?.storeId ??
                    targets[row.path] ??
                    prior.get(row.path)?.storeId ??
                    suggestedTarget(row.path);
                  return (
                    <div className={styles.stack}>
                      <Field
                        label={row.name + " · " + w("lecaiTargetStore")}
                        hideLabel
                      >
                        <select
                          value={target}
                          disabled={!row.readable}
                          onChange={(event) => {
                            const storeId = event.currentTarget.value;
                            if (row.mapping) {
                              const reassigned = apply(row.path, storeId);
                              if (reassigned) onChange(reassigned);
                            }
                            setTargets((previous) => ({
                              ...previous,
                              [row.path]: storeId,
                            }));
                          }}
                        >
                          <option value="" disabled={Boolean(row.mapping)}>
                            {w("choose")}
                          </option>
                          {[...official].map(([id, name]) => (
                            <option
                              key={id}
                              value={id}
                              disabled={
                                id !== row.mapping?.storeId &&
                                (!activeStoreIds.has(id) ||
                                  (row.mapping !== undefined &&
                                    !canApply(row.path, id)))
                              }
                            >
                              {name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      {!row.mapping &&
                        target &&
                        !canApply(row.path, target) && (
                          <p className={styles.hint}>
                            {w("lecaiExistingStoreNeedsCatalog")}
                          </p>
                        )}
                    </div>
                  );
                },
              },
            ]}
            {...(allRows.length > pageSize
              ? {
                  pagination: {
                    previousCursor:
                      currentPage > 0 ? String(currentPage - 1) : null,
                    nextCursor:
                      currentPage < lastPage ? String(currentPage + 1) : null,
                    onPrevious: (value) => setPage(Number(value)),
                    onNext: (value) => setPage(Number(value)),
                    summary: formatMessage(w("lecaiSelectedCount"), {
                      count: selected.size,
                    }),
                  },
                }
              : {})}
          />
          {allRows.length <= pageSize && (
            <p className={styles.hint}>
              {formatMessage(w("lecaiSelectedCount"), { count: selected.size })}
            </p>
          )}
        </>
      )}
    </div>
  );
}
