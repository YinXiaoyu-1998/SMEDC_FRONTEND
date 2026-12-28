import { useState } from "react";
import { formatMessage } from "@/i18n/text";
import { Field } from "@/ui/Field";

import type { DirectoryListDirectoryResponse } from "@/api/generated/contract";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { Checklist, CheckboxField, SelectField, TextField } from "./Fields";
import {
  lecaiDepartmentPaths,
  lecaiPathLabel,
  earliestLecaiStartDay,
  shanghaiLecaiDay,
  type DepartmentSuggestion,
  type LecaiEditorValue,
  groupSuggestions,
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
  reviewing = false,
}: {
  reviewing?: boolean;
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
        <details className={styles.statusDetails} open={reviewing || undefined}>
          <summary>{w("lecaiDepartmentMappings")}</summary>
          <ul className={styles.summaryList}>
            {groupSuggestions(value.departments).map(
              ({ paths, departmentId }) => (
                <li key={departmentId}>
                  <strong>
                    {departments.find(
                      (row) => row.departmentId === departmentId,
                    )?.name ?? w("lecaiSavedTargetDepartment")}
                  </strong>
                  <ul className={styles.summaryList}>
                    {paths.map((path) => (
                      <li key={path}>
                        {names.has(path)
                          ? lecaiPathLabel(path)
                          : w("lecaiSavedDepartment")}
                      </li>
                    ))}
                  </ul>
                </li>
              ),
            )}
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
  value: LecaiEditorValue;
  originalStores: readonly LecaiStoreMapping[];
  onChange: (value: LecaiEditorValue) => void;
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
          {value.stores.map((store) => {
            const previous = originalStores.find(
              ({ storeId }) => storeId === store.storeId,
            );
            const startInPast =
              previous !== undefined && previous.fromDay < shanghaiLecaiDay();
            return (
              <fieldset key={store.storeId} className={styles.subpanel}>
                <legend>{store.storeName}</legend>
                <details className={styles.statusDetails}>
                  <summary>{w("lecaiMoreSettings")}</summary>
                  <div className={styles.row}>
                    <TextField
                      label={w("lecaiFromDay")}
                      type="date"
                      value={store.fromDay}
                      min={
                        previous ? shanghaiLecaiDay() : earliestLecaiStartDay()
                      }
                      disabled={startInPast}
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
                  <p className={styles.hint}>{w("lecaiHistoricalDates")}</p>
                </details>
              </fieldset>
            );
          })}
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
  value: DepartmentSuggestion[];
  onChange: (value: DepartmentSuggestion[]) => void;
  departments: readonly Department[];
  departmentPaths: readonly string[];
  error: boolean;
  retry: () => void;
  loading: boolean;
}) {
  const { w } = useWorkflowText();
  const used = new Set(value.flatMap((group) => group.paths));
  const update = (index: number, patch: Partial<DepartmentSuggestion>) =>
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
          disabled={
            !departmentPaths.some((path) => !used.has(path)) ||
            !departments.some(({ status }) => status === "active")
          }
          onClick={() => {
            onChange([
              ...value,
              { key: crypto.randomUUID(), paths: [], departmentId: "" },
            ]);
          }}
        >
          {w("lecaiAddDepartment")}
        </Button>
      </div>
      <p className={styles.hint}>{w("lecaiDepartmentSuggestionsHelp")}</p>
      {!departmentPaths.length && (
        <p className={styles.hint}>{w("lecaiSuggestionDirectoryNeeded")}</p>
      )}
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
        return (
          <fieldset className={styles.subpanel} key={mapping.key}>
            <legend>
              {w("lecaiDepartmentMapping")} {index + 1}
            </legend>
            <DepartmentChoices
              paths={departmentPaths}
              used={used}
              selected={mapping.paths}
              onChange={(paths) => update(index, { paths })}
            />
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

function DepartmentChoices({
  paths,
  used,
  selected,
  onChange,
}: {
  paths: readonly string[];
  used: ReadonlySet<string>;
  selected: string[];
  onChange: (paths: string[]) => void;
}) {
  const { w } = useWorkflowText();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(!selected.length);
  const filter = search.normalize("NFKC").trim().toLowerCase();
  const chosen = new Set(selected);
  const visible = new Set(expanded ? paths : []);
  const options = (
    expanded ? [...paths, ...selected.filter((path) => !visible.has(path))] : []
  )
    .map((path) => {
      const disabled = used.has(path) && !chosen.has(path);
      const name = visible.has(path)
        ? lecaiPathLabel(path)
        : w("lecaiSavedDepartment");
      return {
        value: path,
        disabled,
        label: disabled ? name + " · " + w("lecaiDeptTaken") : name,
      };
    })
    .filter(({ label }) =>
      label.normalize("NFKC").toLowerCase().includes(filter),
    );
  const matches = options.filter((option) => !option.disabled);
  const additions = matches.filter((option) => !chosen.has(option.value));
  return (
    <details
      className={styles.statusDetails}
      open={expanded}
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary>
        {formatMessage(w("lecaiDeptCount"), { count: selected.length })}
      </summary>
      {expanded && (
        <div className={styles.stack}>
          <Field label={w("lecaiDeptSearch")} hideLabel>
            <input
              type="search"
              placeholder={w("lecaiDeptSearch")}
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
            />
          </Field>
          {filter && matches.length > 0 && (
            <div className={styles.actionsRow}>
              <Button
                variant="secondary"
                disabled={!additions.length}
                onClick={() =>
                  onChange([...selected, ...additions.map((o) => o.value)])
                }
              >
                {formatMessage(w("lecaiDeptAll"), { count: matches.length })}
              </Button>
            </div>
          )}
          {options.length ? (
            <div className={styles.departmentChoices}>
              <Checklist
                legend={w("lecaiSourceDepartment")}
                options={options}
                selected={selected}
                required
                onChange={onChange}
              />
            </div>
          ) : (
            <p role="status" className={styles.hint}>
              {w("lecaiDeptEmpty")}
            </p>
          )}
        </div>
      )}
    </details>
  );
}
