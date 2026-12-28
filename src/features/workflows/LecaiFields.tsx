import { useState } from "react";

import type { DirectoryListDirectoryResponse } from "@/api/generated/contract";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { CheckboxField, SelectField, TextField } from "./Fields";
import {
  lecaiDepartmentPaths,
  lecaiPathLabel,
  type LecaiDepartmentMapping,
  type LecaiStoreMapping,
} from "./lecaiConfiguration";
import type {
  LecaiConfiguration,
  LecaiDiscovery,
  WorkflowStore,
} from "./model";
import { LecaiStoreMappings } from "./LecaiStoreMappings";
import { RecordDetails } from "./WorkflowRecordList";
import { useWorkflowText } from "./text";

import styles from "./Page.module.css";
import records from "./WorkflowRecords.module.css";

type Department = DirectoryListDirectoryResponse["departments"][number];
type Catalog = Readonly<LecaiDiscovery["stores"]>;

function knownStoreLabel(
  catalog: Catalog,
  path: string,
  fallback: string,
): string {
  return catalog.some((row) => row.path === path)
    ? lecaiPathLabel(path)
    : fallback;
}

export function LecaiScopeDetails({
  value,
  catalog,
  departments,
}: {
  value: LecaiConfiguration | null;
  catalog: LecaiDiscovery | null;
  departments: readonly Department[];
}) {
  const { w } = useWorkflowText();
  const names = new Set(lecaiDepartmentPaths(catalog?.stores ?? []));
  return (
    <div className={styles.stack}>
      <RecordDetails
        fields={[
          {
            label: w("lecaiSourceState"),
            value: w(value?.stores.length ? "enabled" : "settingDisabled"),
          },
          {
            label: w("lecaiCompany"),
            value:
              value?.companyName ??
              catalog?.companyName ??
              (value ? w("lecaiSavedCompany") : "—"),
          },
        ]}
      />
      {!!value?.stores.length && (
        <>
          <h4 className={styles.subheading}>{w("lecaiStoreMappings")}</h4>
          <ul className={styles.summaryList}>
            {value.stores.map((store) => (
              <li key={store.storeId}>
                <strong>{store.storeName}</strong>
                <RecordDetails
                  fields={[
                    {
                      label: w("lecaiSourceStores"),
                      value: store.paths
                        .map((path) =>
                          knownStoreLabel(
                            catalog?.stores ?? [],
                            path,
                            w("lecaiSavedStore"),
                          ),
                        )
                        .join("\n"),
                    },
                    { label: w("lecaiFromDay"), value: store.fromDay },
                    {
                      label: w("lecaiUntilDay"),
                      value: store.untilDay ?? w("lecaiNoEndDay"),
                    },
                  ]}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      {!!value?.departments.length && (
        <details className={styles.statusDetails}>
          <summary>{w("lecaiDepartmentMappings")}</summary>
          <ul className={styles.summaryList}>
            {value.departments.map(({ provider, path, departmentId }) => (
              <li key={JSON.stringify([provider, path])}>
                {w(provider)} ·{" "}
                {provider === "meituan" || names.has(path)
                  ? lecaiPathLabel(path)
                  : w("lecaiSavedDepartment")}
                {" → "}
                {departments.find((row) => row.departmentId === departmentId)
                  ?.name ?? w("lecaiSavedTargetDepartment")}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function LecaiFields({
  enabled,
  onToggle,
  value,
  originalStores,
  onChange,
  stores,
  catalog,
  displayCatalog,
  departments,
  departmentPaths,
  departmentError,
  retryDepartments,
  loadingDepartments,
}: {
  enabled: boolean;
  onToggle: (value: boolean) => void;
  value: LecaiConfiguration;
  originalStores: readonly LecaiStoreMapping[];
  onChange: (value: LecaiConfiguration) => void;
  stores: readonly WorkflowStore[];
  catalog: Catalog;
  displayCatalog: Catalog;
  departments: readonly Department[];
  departmentPaths: readonly string[];
  departmentError: boolean;
  retryDepartments: () => void;
  loadingDepartments: boolean;
}) {
  const { w } = useWorkflowText();
  const updateStores = (mappings: LecaiStoreMapping[]) =>
    onChange({ ...value, stores: mappings });

  return (
    <>
      <CheckboxField
        label={w("lecaiEnable")}
        checked={enabled}
        onChange={onToggle}
      />
      {!enabled ? (
        <p className={styles.hint}>
          {w(originalStores.length ? "lecaiStopHelp" : "lecaiStartHelp")}
        </p>
      ) : (
        <>
          <LecaiStoreMappings
            catalog={catalog}
            displayCatalog={displayCatalog}
            availableStores={stores}
            original={originalStores}
            value={value.stores}
            onChange={updateStores}
          />
          {value.stores.map((store) => (
            <fieldset key={store.storeId} className={styles.subpanel}>
              <legend>{store.storeName}</legend>
              <details className={styles.statusDetails}>
                <summary>{w("lecaiMoreSettings")}</summary>
                <div className={styles.row}>
                  <TextField
                    label={w("lecaiFromDay")}
                    type="date"
                    value={store.fromDay}
                    required
                    onChange={(fromDay) =>
                      updateStores(
                        value.stores.map((row) =>
                          row.storeId === store.storeId
                            ? { ...row, fromDay }
                            : row,
                        ),
                      )
                    }
                  />
                  <TextField
                    label={w("lecaiUntilDay")}
                    type="date"
                    value={store.untilDay ?? ""}
                    min={store.fromDay}
                    onChange={(untilDay) => {
                      updateStores(
                        value.stores.map((row) => {
                          if (row.storeId !== store.storeId) return row;
                          const next = { ...row };
                          if (untilDay) next.untilDay = untilDay;
                          else delete next.untilDay;
                          return next;
                        }),
                      );
                    }}
                  />
                </div>
              </details>
            </fieldset>
          ))}
          <DepartmentMappings
            value={value.departments}
            onChange={(departments) => onChange({ ...value, departments })}
            departments={departments}
            departmentPaths={departmentPaths}
            error={departmentError}
            retry={retryDepartments}
            loading={loadingDepartments}
          />
        </>
      )}
    </>
  );
}

function DepartmentMappings({
  value,
  onChange,
  departments,
  departmentPaths,
  error,
  retry,
  loading,
}: {
  value: LecaiDepartmentMapping[];
  onChange: (value: LecaiDepartmentMapping[]) => void;
  departments: readonly Department[];
  departmentPaths: readonly string[];
  error: boolean;
  retry: () => void;
  loading: boolean;
}) {
  const { w } = useWorkflowText();
  const [keys, setKeys] = useState(() =>
    value.map(({ provider, path }) => JSON.stringify([provider, path])),
  );
  const update = (index: number, patch: Partial<LecaiDepartmentMapping>) =>
    onChange(
      value.map((row, position) =>
        position === index ? { ...row, ...patch } : row,
      ),
    );

  return (
    <div className={styles.subpanel}>
      <div className={records.heading}>
        <h4 className={styles.subheading}>{w("lecaiDepartmentMappings")}</h4>
        <Button
          variant="secondary"
          disabled={!departments.some(({ status }) => status === "active")}
          onClick={() => {
            setKeys((keys) => [...keys, crypto.randomUUID()]);
            onChange([
              ...value,
              {
                provider: departmentPaths.length ? "lecai" : "meituan",
                path: "",
                departmentId: "",
              },
            ]);
          }}
        >
          {w("lecaiAddDepartment")}
        </Button>
      </div>
      {error && (
        <div className={records.heading}>
          <p role="alert">{w("lecaiDepartmentsUnavailable")}</p>
          <ActionButton
            variant="secondary"
            label={w("retry")}
            busy={loading}
            onRun={retry}
          />
        </div>
      )}
      {!error && loading && <p role="status">{w("loading")}</p>}
      {value.map((mapping, index) => {
        const targets = departments
          .filter(
            (row) =>
              row.status === "active" ||
              row.departmentId === mapping.departmentId,
          )
          .map(({ departmentId, name }) => ({
            value: departmentId,
            label: name,
          }));
        if (
          mapping.departmentId &&
          !targets.some(({ value }) => value === mapping.departmentId)
        ) {
          targets.push({
            value: mapping.departmentId,
            label: w("lecaiSavedTargetDepartment"),
          });
        }
        const sources = departmentPaths.map((path) => ({
          value: path,
          label: lecaiPathLabel(path),
        }));
        if (
          mapping.path &&
          !sources.some(({ value }) => value === mapping.path)
        ) {
          sources.push({
            value: mapping.path,
            label: w("lecaiSavedDepartment"),
          });
        }
        return (
          <fieldset className={styles.subpanel} key={keys[index]}>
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
                update(index, {
                  provider: provider === "meituan" ? "meituan" : "lecai",
                  path: "",
                })
              }
            />
            {mapping.provider === "lecai" ? (
              <SelectField
                label={w("lecaiSourceDepartment")}
                value={mapping.path}
                options={sources}
                required
                disabled={departmentPaths.length === 0}
                placeholder={w("choose")}
                onChange={(path) => update(index, { path })}
              />
            ) : (
              <TextField
                label={w("lecaiMeituanDepartment")}
                value={mapping.path}
                maxLength={1024}
                required
                onChange={(path) => update(index, { path })}
              />
            )}
            <SelectField
              label={w("lecaiStandardDepartment")}
              placeholder={w("choose")}
              value={mapping.departmentId}
              options={targets}
              required
              disabled={error || loading}
              onChange={(departmentId) => update(index, { departmentId })}
            />
            <Button
              variant="ghost"
              onClick={() => {
                setKeys((current) =>
                  current.filter((_, position) => position !== index),
                );
                onChange(value.filter((_, position) => position !== index));
              }}
            >
              {w("lecaiRemoveDepartment")}
            </Button>
          </fieldset>
        );
      })}
    </div>
  );
}
