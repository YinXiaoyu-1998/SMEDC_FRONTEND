import type { LecaiConfiguration, LecaiDiscovery } from "./model";

export type LecaiStoreMapping = LecaiConfiguration["stores"][number];
export type LecaiDepartmentMapping = LecaiConfiguration["departments"][number];

export function newestLecaiStartDay(now = new Date()): string {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(Date.parse(today) - 7 * 86_400_000)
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

  const departmentKeys = new Set<string>();
  for (const mapping of draft.departments) {
    const key = JSON.stringify([mapping.provider, mapping.path]);
    if (
      !mapping.path.trim() ||
      !mapping.departmentId ||
      departmentKeys.has(key)
    ) {
      return "lecaiDepartmentScopeInvalid";
    }
    if (
      mapping.provider === "lecai" &&
      !discoveredDepartments.has(mapping.path) &&
      !previous?.departments.some(
        (row) =>
          row.provider === mapping.provider &&
          row.path === mapping.path &&
          row.departmentId === mapping.departmentId,
      )
    )
      return "lecaiReadAgain";
    departmentKeys.add(key);
  }
}
