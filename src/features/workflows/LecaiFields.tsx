import { useState } from "react";

import type { DirectoryListDirectoryResponse } from "@/api/generated/contract";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { Checklist, SelectField, TextField } from "./Fields";
import type { LecaiConfiguration, WorkflowStore } from "./model";
import { RecordDetails } from "./WorkflowRecordList";
import { useWorkflowText } from "./text";

import styles from "./Page.module.css";
import records from "./WorkflowRecords.module.css";

type Department = DirectoryListDirectoryResponse["departments"][number];
type StoreMapping = LecaiConfiguration["stores"][number];
type DepartmentMapping = LecaiConfiguration["departments"][number];

export function LecaiScopeDetails({
  value,
  departments,
}: {
  value: LecaiConfiguration;
  departments: readonly Department[];
}) {
  const { w } = useWorkflowText();
  const fields = [
    {
      label: w("lecaiSourceState"),
      value: w(value.stores.length ? "enabled" : "settingDisabled"),
    },
    ...(value.companyRef
      ? [{ label: w("lecaiCompany"), value: value.companyRef }]
      : []),
    ...(value.accountRef
      ? [{ label: w("lecaiAccount"), value: value.accountRef }]
      : []),
  ];
  return (
    <div className={styles.stack}>
      <RecordDetails fields={fields} />
      {value.stores.length > 0 && (
        <details className={styles.statusDetails}>
          <summary>{w("lecaiStoreMappings")}</summary>
          <div className={styles.stack}>
            {value.stores.map((store) => (
              <RecordDetails
                key={store.storeId}
                fields={[
                  { label: w("stores"), value: store.storeName },
                  { label: w("lecaiPaths"), value: store.paths.join("\n") },
                  { label: w("lecaiFromDay"), value: store.fromDay },
                  {
                    label: w("lecaiUntilDay"),
                    value: store.untilDay ?? w("lecaiNoEndDay"),
                  },
                ]}
              />
            ))}
          </div>
        </details>
      )}
      {value.departments.length > 0 && (
        <details className={styles.statusDetails}>
          <summary>{w("lecaiDepartmentMappings")}</summary>
          <ul className={styles.summaryList}>
            {value.departments.map(({ provider, path, departmentId }) => (
              <li key={JSON.stringify([provider, path])}>
                {w(provider)} · {path} →{" "}
                {departments.find((item) => item.departmentId === departmentId)
                  ?.name ?? departmentId}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function LecaiFields({
  value,
  onChange,
  stores,
  departments,
  departmentError,
  retryDepartments,
  loadingDepartments,
}: {
  value: LecaiConfiguration;
  onChange: (value: LecaiConfiguration) => void;
  stores: readonly WorkflowStore[];
  departments: readonly Department[];
  departmentError: boolean;
  retryDepartments: () => void;
  loadingDepartments: boolean;
}) {
  const { w } = useWorkflowText();
  const available = stores.filter(
    (store): store is WorkflowStore & { storeId: string } =>
      store.storeId !== undefined && !store.retired,
  );
  const storeOptions = new Map(
    available.map((store) => [store.storeId, store.name]),
  );
  for (const mapping of value.stores) {
    if (!storeOptions.has(mapping.storeId))
      storeOptions.set(mapping.storeId, mapping.storeName);
  }
  const [departmentKeys, setDepartmentKeys] = useState(() =>
    value.departments.map(({ provider, path }) =>
      JSON.stringify([provider, path]),
    ),
  );
  const updateStore = (storeId: string, patch: Partial<StoreMapping>) => {
    onChange({
      ...value,
      stores: value.stores.map((item) =>
        item.storeId === storeId ? { ...item, ...patch } : item,
      ),
    });
  };
  const updateDepartment = (
    index: number,
    patch: Partial<DepartmentMapping>,
  ) => {
    onChange({
      ...value,
      departments: value.departments.map((item, position) =>
        position === index ? { ...item, ...patch } : item,
      ),
    });
  };
  return (
    <>
      <TextField
        label={w("lecaiCompany")}
        hint={w("lecaiCompanyHelp")}
        value={value.companyRef}
        required
        maxLength={128}
        onChange={(companyRef) => onChange({ ...value, companyRef })}
      />
      <TextField
        label={w("lecaiAccount")}
        hint={w("lecaiAccountHelp")}
        value={value.accountRef}
        required
        maxLength={128}
        onChange={(accountRef) => onChange({ ...value, accountRef })}
      />
      <Checklist
        legend={w("lecaiStoreMappings")}
        optionalLabel={w("lecaiChooseStores")}
        options={[...storeOptions].map(([value, label]) => ({ value, label }))}
        selected={value.stores.map(({ storeId }) => storeId)}
        onChange={(selected) =>
          onChange({
            ...value,
            stores: selected.map(
              (storeId) =>
                value.stores.find((item) => item.storeId === storeId) ?? {
                  storeId,
                  storeName: storeOptions.get(storeId)!,
                  fromDay: "",
                  paths: [],
                },
            ),
          })
        }
      />
      <p className={styles.hint}>{w("lecaiStopHelp")}</p>
      {value.stores.map((store) => (
        <fieldset key={store.storeId} className={styles.subpanel}>
          <legend>{store.storeName}</legend>
          <TextField
            label={w("lecaiPaths")}
            hint={w("lecaiPathHelp")}
            value={store.paths.join("\n")}
            required
            multiline
            rows={3}
            onChange={(paths) =>
              updateStore(store.storeId, { paths: paths.split("\n") })
            }
          />
          <div className={styles.row}>
            <TextField
              label={w("lecaiFromDay")}
              type="date"
              value={store.fromDay}
              required
              onChange={(fromDay) => updateStore(store.storeId, { fromDay })}
            />
            <TextField
              label={w("lecaiUntilDay")}
              type="date"
              value={store.untilDay ?? ""}
              min={store.fromDay}
              onChange={(untilDay) => {
                if (untilDay) updateStore(store.storeId, { untilDay });
                else {
                  onChange({
                    ...value,
                    stores: value.stores.map((item) =>
                      item.storeId !== store.storeId
                        ? item
                        : {
                            storeId: item.storeId,
                            storeName: item.storeName,
                            paths: item.paths,
                            fromDay: item.fromDay,
                          },
                    ),
                  });
                }
              }}
            />
          </div>
        </fieldset>
      ))}
      <div className={styles.subpanel}>
        <div className={records.heading}>
          <h3>{w("lecaiDepartmentMappings")}</h3>
          <Button
            variant="secondary"
            disabled={!departments.some(({ status }) => status === "active")}
            onClick={() => {
              setDepartmentKeys((keys) => [...keys, crypto.randomUUID()]);
              onChange({
                ...value,
                departments: [
                  ...value.departments,
                  { provider: "lecai", path: "", departmentId: "" },
                ],
              });
            }}
          >
            {w("lecaiAddDepartment")}
          </Button>
        </div>
        {departmentError && (
          <div className={records.heading}>
            <p role="alert">{w("lecaiDepartmentsUnavailable")}</p>
            <ActionButton
              variant="secondary"
              label={w("retry")}
              busy={loadingDepartments}
              onRun={retryDepartments}
            />
          </div>
        )}
        {!departmentError && loadingDepartments && (
          <p role="status">{w("loading")}</p>
        )}
        {value.departments.map((mapping, index) => {
          const options = departments
            .filter(
              (department) =>
                department.status === "active" ||
                department.departmentId === mapping.departmentId,
            )
            .map(({ departmentId, name }) => ({
              value: departmentId,
              label: name,
            }));
          if (
            mapping.departmentId &&
            !options.some((option) => option.value === mapping.departmentId)
          ) {
            options.push({
              value: mapping.departmentId,
              label: mapping.departmentId,
            });
          }
          return (
            <fieldset className={styles.subpanel} key={departmentKeys[index]}>
              <legend>
                {w("lecaiDepartmentMapping")} {index + 1}
              </legend>
              <SelectField
                label={w("lecaiProvider")}
                value={mapping.provider}
                options={[
                  { value: "lecai", label: w("lecai") },
                  { value: "meituan", label: w("meituan") },
                ]}
                onChange={(provider) =>
                  updateDepartment(index, {
                    provider: provider === "meituan" ? "meituan" : "lecai",
                  })
                }
              />
              <TextField
                label={w("lecaiDepartmentPath")}
                hint={w(
                  mapping.provider === "lecai"
                    ? "lecaiDepartmentPathHelp"
                    : "lecaiMeituanPathHelp",
                )}
                value={mapping.path}
                maxLength={1024}
                required
                onChange={(path) => updateDepartment(index, { path })}
              />
              <SelectField
                label={w("lecaiStandardDepartment")}
                placeholder={w("empty")}
                required
                value={mapping.departmentId}
                options={options}
                disabled={departmentError || loadingDepartments}
                onChange={(departmentId) =>
                  updateDepartment(index, { departmentId })
                }
              />
              <Button
                variant="ghost"
                onClick={() => {
                  setDepartmentKeys((keys) =>
                    keys.filter((_, position) => position !== index),
                  );
                  onChange({
                    ...value,
                    departments: value.departments.filter(
                      (_, position) => position !== index,
                    ),
                  });
                }}
              >
                {w("lecaiRemoveDepartment")}
              </Button>
            </fieldset>
          );
        })}
      </div>
    </>
  );
}
