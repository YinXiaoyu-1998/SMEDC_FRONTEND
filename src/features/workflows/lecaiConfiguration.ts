import type { LecaiConfiguration, LecaiDiscovery } from "./model";

export type LecaiStoreMapping = LecaiConfiguration["stores"][number];
export type LecaiDepartmentMapping = LecaiConfiguration["departments"][number];

export type DepartmentSuggestion = {
  key: string;
  paths: string[];
  departmentId: string;
};

export type LecaiEditorValue = Omit<LecaiConfiguration, "departments"> & {
  departments: DepartmentSuggestion[];
};

// Saved rules remain one path per record. Group only the editable view.
export function groupSuggestions(mappings: readonly LecaiDepartmentMapping[]) {
  const groups = new Map<string, DepartmentSuggestion>();
  for (const { path, departmentId } of mappings) {
    const group = groups.get(departmentId);
    if (group) group.paths.push(path);
    else
      groups.set(departmentId, {
        key: departmentId,
        departmentId,
        paths: [path],
      });
  }
  return [...groups.values()];
}

export function flattenSuggestions(
  groups: readonly DepartmentSuggestion[],
  previous: readonly LecaiDepartmentMapping[],
) {
  // Preserve the original order for interleaved mappings. A reorder alone would
  // invalidate the current run's source binding.
  const positions = new Map(previous.map(({ path }, i) => [path, i]));
  return groups
    .flatMap(({ paths, departmentId }) =>
      paths.map((path) => ({ path, departmentId })),
    )
    .sort(
      (a, b) =>
        (positions.get(a.path) ?? previous.length) -
        (positions.get(b.path) ?? previous.length),
    );
}

export function shanghaiLecaiDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function earliestLecaiStartDay(now = new Date()): string {
  return new Date(Date.parse(shanghaiLecaiDay(now)) - 7 * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export function lecaiStoreName(path: string): string {
  return path.split("/").at(-1) ?? "";
}

export function lecaiPathLabel(path: string): string {
  return path.split("/").join(" / ");
}

export function lecaiDepartmentPaths(
  catalog: readonly { path: string; departments: readonly string[] }[],
) {
  return [
    ...new Set(
      catalog.flatMap(({ path, departments }) => [path, ...departments]),
    ),
  ];
}

function needsCurrentDirectory(
  store: LecaiStoreMapping,
  previous: LecaiStoreMapping | undefined,
): boolean {
  return (
    !previous ||
    store.fromDay < previous.fromDay ||
    Boolean(
      previous.untilDay &&
      (!store.untilDay || store.untilDay > previous.untilDay),
    ) ||
    store.paths.some((path, index) => {
      const oldIndex = previous.paths.indexOf(path);
      return (
        oldIndex < 0 ||
        previous.orgCodes?.[oldIndex] !== store.orgCodes?.[index]
      );
    })
  );
}

export function prepareLecaiDraft(
  draft: LecaiConfiguration,
  previous: LecaiConfiguration | null,
  discovery: LecaiDiscovery | null,
): LecaiConfiguration {
  if (!discovery) return draft;
  const directory = new Map(
    discovery.stores.map(({ code, path }) => [path, code]),
  );
  const stores = draft.stores.map((store) => {
    const prior = previous?.stores.find((row) => row.storeId === store.storeId);
    if (store.orgCodes) return store;
    const orgCodes = store.paths.flatMap((path) => {
      const observed = directory.get(path);
      const recorded = prior?.orgCodes?.[prior.paths.indexOf(path)];
      return observed && (!recorded || observed === recorded) ? [observed] : [];
    });
    return orgCodes.length === store.paths.length
      ? { ...store, orgCodes }
      : store;
  });
  return {
    ...draft,
    ...(draft.companyName ? {} : { companyName: discovery.companyName }),
    stores,
  };
}

export function validateLecai(
  draft: LecaiConfiguration,
  previous: LecaiConfiguration | null,
  discovery: LecaiDiscovery | null,
  discoveredDepartments: ReadonlySet<string>,
): string | undefined {
  const now = new Date();
  const today = shanghaiLecaiDay(now);
  if (
    draft.stores.some((store) => {
      const prior = previous?.stores.find(
        ({ storeId }) => storeId === store.storeId,
      );
      if (!prior) return store.fromDay < earliestLecaiStartDay(now);
      return (
        store.fromDay !== prior.fromDay &&
        (prior.fromDay < today || store.fromDay < today)
      );
    })
  )
    return "lecaiHistoricalDates";

  const paths = draft.stores.flatMap((store) => store.paths);
  const pathSet = new Set(paths);
  if (
    draft.stores.some(
      ({ fromDay, untilDay, paths }) =>
        !fromDay || (untilDay && fromDay > untilDay) || !paths.length,
    ) ||
    pathSet.size !== paths.length ||
    paths.some((path) =>
      path
        .split("/")
        .some(
          (_, index, parts) =>
            index > 0 && pathSet.has(parts.slice(0, index).join("/")),
        ),
    )
  )
    return "lecaiStoreScopeInvalid";

  const directory = new Map(
    discovery?.stores.map(({ code, path }) => [path, code]),
  );
  if (
    draft.stores.some((store) => {
      const prior = previous?.stores.find(
        (row) => row.storeId === store.storeId,
      );
      return (
        needsCurrentDirectory(store, prior) &&
        (!store.orgCodes ||
          store.paths.some(
            (path, index) => directory.get(path) !== store.orgCodes?.[index],
          ))
      );
    })
  )
    return "lecaiReadAgain";

  if (draft.departments.length > 2000) return "lecaiDeptLimit";
  const pathsWithSuggestions = new Set<string>();
  for (const mapping of draft.departments) {
    if (
      !mapping.path ||
      !mapping.departmentId ||
      pathsWithSuggestions.has(mapping.path)
    ) {
      return "lecaiDepartmentScopeInvalid";
    }
    if (
      !discoveredDepartments.has(mapping.path) &&
      !previous?.departments.some(
        (row) =>
          row.path === mapping.path &&
          row.departmentId === mapping.departmentId,
      )
    )
      return "lecaiReadAgain";
    pathsWithSuggestions.add(mapping.path);
  }
}
