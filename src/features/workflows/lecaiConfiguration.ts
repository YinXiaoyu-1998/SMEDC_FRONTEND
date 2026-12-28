import type { LecaiConfiguration } from "./model";

export function normalizeLecai(value: LecaiConfiguration): LecaiConfiguration {
  return {
    companyRef: value.companyRef.trim(),
    accountRef: value.accountRef.trim(),
    stores: value.stores.map((store) => ({
      ...store,
      paths: store.paths.map((path) => path.trim()).filter(Boolean),
    })),
    departments: value.departments.map((department) => ({
      ...department,
      path: department.path.trim(),
    })),
  };
}

function validPath(value: string) {
  return (
    value.length <= 1024 &&
    value.split("/").every((part) => part && part === part.trim())
  );
}

export function validateLecai(draft: LecaiConfiguration) {
  const value = normalizeLecai(draft);
  if (!value.companyRef || !value.accountRef) return "lecaiRefsRequired";
  const paths = value.stores.flatMap((store) => store.paths);
  const pathSet = new Set(paths);
  if (
    value.stores.some(
      (store) =>
        !store.fromDay ||
        (store.untilDay && store.fromDay > store.untilDay) ||
        !store.paths.length ||
        store.paths.length > 100 ||
        !store.paths.every(validPath),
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
  if (
    value.departments.some(
      (mapping) => !validPath(mapping.path) || !mapping.departmentId,
    ) ||
    new Set(
      value.departments.map(({ provider, path }) =>
        JSON.stringify([provider, path]),
      ),
    ).size !== value.departments.length
  )
    return "lecaiDepartmentScopeInvalid";
}
