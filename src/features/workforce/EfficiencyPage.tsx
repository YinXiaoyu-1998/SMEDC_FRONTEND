import { useState, type Dispatch, type SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";

import type { WorkforceQueryBody } from "@/api/generated/contract";
import { useText } from "@/i18n/useText";
import { formatMessage, type TextContextValue } from "@/i18n/text";
import { directoryApi } from "@/features/directory/api";
import { Button } from "@/ui/Button";
import { DataTable, type DataTableColumn } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { PageSection } from "@/ui/PageSection";
import {
  useWorkforceQuery,
  isWorkforceConflict,
  type WorkforceClient,
  type WorkforceEnterprise,
  type WorkforceResult,
} from "./api";
import { WorkforceReadState } from "./Feedback";
import styles from "./Workforce.module.css";

type EfficiencyQuery = Extract<
  WorkforceQueryBody,
  { action: "labor_efficiency" }
>;
type EfficiencyRow = WorkforceResult<"labor_efficiency">["rows"][number];

const grains = ["day", "half_hour", "hour", "meal"] as const;
const maxDays = 31;
const maxStoreDays = 93;

export function EfficiencyPage({
  client,
  enterprise,
  initialStoreId,
  initialDay,
}: {
  client: WorkforceClient;
  enterprise: WorkforceEnterprise;
  initialStoreId: string | undefined;
  initialDay: string;
}) {
  const { t } = useText();
  const [byDepartment, setByDepartment] = useState(false);
  const availableStores = enterprise.stores;
  const directory = useQuery({
    queryKey: [
      "workforce-departments",
      client.identity.orgId,
      client.identity.userAccountId,
      enterprise.enterpriseKey,
    ],
    queryFn: ({ signal }) =>
      directoryApi.directory(
        { orgId: client.identity.orgId, csrfToken: client.csrfToken },
        { enterpriseKey: enterprise.enterpriseKey },
        signal,
      ),
    enabled: byDepartment,
    retry: false,
    gcTime: 0,
  });
  const availableDepartments = directory.isError
    ? []
    : (directory.data?.departments ?? []);
  const [storeSelection, setStoreSelection] = useState<string[]>(() => {
    const initial =
      availableStores.find(({ storeId }) => storeId === initialStoreId) ??
      availableStores[0];
    return initial ? [initial.storeId] : [];
  });
  const [startDate, setStartDate] = useState(initialDay);
  const [endDate, setEndDate] = useState(initialDay);
  const [grain, setGrain] = useState<EfficiencyQuery["grain"]>("day");
  const [departmentSelection, setDepartmentSelection] = useState<string[]>([]);
  const [request, setRequest] = useState<EfficiencyQuery>();
  const [cursors, setCursors] = useState<string[]>([]);
  const storeIds = storeSelection.filter((id) =>
    availableStores.some(({ storeId }) => storeId === id),
  );
  const departmentIds = departmentSelection.filter((id) =>
    availableDepartments.some(({ departmentId }) => departmentId === id),
  );
  const usableRequest =
    request &&
    request.storeIds.every((id) =>
      availableStores.some(({ storeId }) => storeId === id),
    ) &&
    (request.departmentIds ?? []).every((id) =>
      availableDepartments.some(({ departmentId }) => departmentId === id),
    )
      ? request
      : undefined;

  const body: EfficiencyQuery = {
    action: "labor_efficiency",
    enterpriseKey: enterprise.enterpriseKey,
    storeIds,
    startDate,
    endDate,
    grain,
    byDepartment,
    ...(byDepartment && departmentIds.length ? { departmentIds } : {}),
  };
  const cursor = cursors.at(-1);
  const query = useWorkforceQuery(
    client,
    usableRequest && cursor
      ? { ...usableRequest, cursor }
      : (usableRequest ?? body),
    usableRequest !== undefined,
  );
  const busy = usableRequest !== undefined && query.isFetching;
  const resetRequest = () => {
    setRequest(undefined);
    setCursors([]);
  };

  if (!availableStores.length) {
    return (
      <PageSection title={t("workforce.efficiency")}>
        <p role="status" className={styles.muted}>
          {t("workforce.efficiency.noAccess")}
        </p>
      </PageSection>
    );
  }

  const days = (Date.parse(endDate) - Date.parse(startDate)) / 86_400_000 + 1;
  const tooLong = days > maxDays || days * storeIds.length > maxStoreDays;
  const invalidDates = !startDate || !endDate || endDate < startDate || tooLong;
  const departmentTooMany = byDepartment && departmentIds.length > 100;
  const canQuery =
    !invalidDates &&
    storeIds.length > 0 &&
    !departmentTooMany &&
    (!byDepartment || departmentIds.length === departmentSelection.length);
  return (
    <PageSection title={t("workforce.efficiency")}>
      <form
        className={styles.stack}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canQuery || busy) return;
          setCursors([]);
          if (usableRequest && !cursor)
            void query.refetch({ cancelRefetch: false });
          else setRequest(body);
        }}
      >
        <div className={styles.fields}>
          <Field label={t("workforce.efficiency.startDate")} required>
            <input
              type="date"
              value={startDate}
              onChange={(event) => {
                setStartDate(event.currentTarget.value);
                resetRequest();
              }}
            />
          </Field>
          <Field label={t("workforce.efficiency.endDate")} required>
            <input
              type="date"
              min={startDate}
              value={endDate}
              onChange={(event) => {
                setEndDate(event.currentTarget.value);
                resetRequest();
              }}
            />
          </Field>
          <Field label={t("workforce.efficiency.grain")}>
            <select
              value={grain}
              onChange={(event) => {
                const value = grains.find(
                  (item) => item === event.currentTarget.value,
                );
                if (value) setGrain(value);
                resetRequest();
              }}
            >
              {grains.map((value) => (
                <option key={value} value={value}>
                  {t("workforce.efficiency.grain." + value)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <FilterOptions
          legend={t("workforce.efficiency.stores")}
          options={availableStores.map(({ storeId, name }) => ({
            id: storeId,
            name,
          }))}
          selected={storeIds}
          onChange={(selected) => {
            setStoreSelection(selected);
            resetRequest();
          }}
        />
        <label className={styles.efficiencyChoice}>
          <input
            type="checkbox"
            checked={byDepartment}
            onChange={(event) => {
              setByDepartment(event.currentTarget.checked);
              resetRequest();
            }}
          />
          {t("workforce.efficiency.groupDepartment")}
        </label>
        {byDepartment && (
          <WorkforceReadState
            pending={directory.isPending}
            error={directory.error}
            fetching={directory.isFetching}
            retry={() => void directory.refetch()}
          >
            {availableDepartments.length > 0 && (
              <FilterOptions
                legend={t("workforce.department")}
                options={availableDepartments.map(({ departmentId, name }) => ({
                  id: departmentId,
                  name,
                }))}
                selected={departmentIds}
                onChange={(selected) => {
                  setDepartmentSelection(selected);
                  resetRequest();
                }}
              />
            )}
          </WorkforceReadState>
        )}
        {byDepartment &&
          availableDepartments.length > 0 &&
          departmentIds.length === 0 && (
            <p className={styles.muted}>
              {t("workforce.efficiency.allDepartmentsHint")}
            </p>
          )}
        {tooLong && (
          <p className={styles.error} role="alert">
            {t("workforce.efficiency.range")}
          </p>
        )}
        {departmentTooMany && (
          <p className={styles.error} role="alert">
            {t("workforce.efficiency.departmentLimit")}
          </p>
        )}
        <div className={styles.actions}>
          <Button type="submit" disabled={!canQuery} busy={busy}>
            {t("workforce.efficiency.query")}
          </Button>
        </div>
      </form>
      {usableRequest && (
        <EfficiencyResults
          body={usableRequest}
          query={query}
          cursors={cursors}
          setCursors={setCursors}
          storeNames={
            new Map(availableStores.map(({ storeId, name }) => [storeId, name]))
          }
        />
      )}
    </PageSection>
  );
}

function FilterOptions({
  legend,
  options,
  selected,
  onChange,
}: {
  legend: string;
  options: { id: string; name: string }[];
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <fieldset className={styles.efficiencyOptions}>
      <legend>{legend}</legend>
      <div>
        {options.map(({ id, name }) => (
          <label key={id} className={styles.efficiencyChoice}>
            <input
              type="checkbox"
              checked={selected.includes(id)}
              onChange={(event) =>
                onChange(
                  event.currentTarget.checked
                    ? [...selected, id]
                    : selected.filter((value) => value !== id),
                )
              }
            />
            <span>{name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function EfficiencyResults({
  body,
  query,
  cursors,
  setCursors,
  storeNames,
}: {
  body: EfficiencyQuery;
  query: ReturnType<typeof useWorkforceQuery<EfficiencyQuery>>;
  cursors: string[];
  setCursors: Dispatch<SetStateAction<string[]>>;
  storeNames: Map<string, string>;
}) {
  const { t, locale } = useText();
  const cursor = cursors.at(-1);
  const rows = query.data?.rows ?? [];
  const hasUnassignedSales =
    query.data?.warnings.includes("unassigned_sales") ||
    rows.some(
      ({ unassignedSales }) =>
        unassignedSales !== null && unassignedSales !== 0,
    );
  const columns = efficiencyColumns(
    t,
    new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
    storeNames,
    body,
  );
  return (
    <WorkforceReadState
      pending={query.isPending}
      error={query.error}
      fetching={query.isFetching}
      retry={() => {
        if (cursor && isWorkforceConflict(query.error)) setCursors([]);
        else void query.refetch();
      }}
    >
      <div className={styles.stack} aria-live="polite">
        {query.data && (
          <EfficiencyTotals
            totals={query.data.totals}
            filteredDepartments={Boolean(body.departmentIds?.length)}
            missingAttendance={query.data.warnings.includes(
              "missing_attendance",
            )}
          />
        )}
        {!!query.data?.warnings.length && (
          <ul className={styles.efficiencyWarnings}>
            {query.data.warnings.map((warning) => (
              <li key={warning}>{warningText(t, warning)}</li>
            ))}
          </ul>
        )}
        {hasUnassignedSales && (
          <p className={styles.muted}>
            {t("workforce.efficiency.unassignedSalesHelp")}
          </p>
        )}
        <DataTable
          label={t("workforce.efficiency.results")}
          emptyLabel={t("workforce.efficiency.empty")}
          rows={rows}
          columns={columns}
          getRowId={(row) =>
            JSON.stringify([
              row.storeId,
              row.day,
              row.departmentId,
              row.bucket,
              row.unassigned,
            ])
          }
          stackWhenNarrow
          pagination={{
            previousCursor: cursors.length ? "previous" : null,
            nextCursor: query.data?.nextCursor ?? null,
            onPrevious: () => setCursors((previous) => previous.slice(0, -1)),
            onNext: (next) => setCursors((previous) => [...previous, next]),
          }}
        />
        <p className={styles.muted}>{t("workforce.efficiency.unitsNote")}</p>
      </div>
    </WorkforceReadState>
  );
}

function EfficiencyTotals({
  totals,
  filteredDepartments,
  missingAttendance,
}: {
  totals: WorkforceResult<"labor_efficiency">["totals"];
  filteredDepartments: boolean;
  missingAttendance: boolean;
}) {
  const { t, locale } = useText();
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const metrics = [
    ["sales", totals.sales],
    ["orders", totals.orders],
    ["hours", totals.seconds === null ? null : totals.seconds / 3600],
    ["personDays", totals.people],
    ["salesPerHour", totals.salesPerHour],
    ["ordersPerHour", totals.ordersPerHour],
    ["salesPerPerson", totals.salesPerPerson],
    ["ordersPerPerson", totals.ordersPerPerson],
  ] as const;
  return (
    <section
      className={styles.reviewSummary}
      aria-label={t("workforce.efficiency.total")}
    >
      <strong>{t("workforce.efficiency.total")}</strong>
      <p className={styles.muted}>
        {formatMessage(t("workforce.efficiency.coveredStoreDays"), {
          available: totals.availableStoreDays,
          total: totals.storeDays,
          coverage: t("workforce.efficiency.coverage." + totals.coverage),
        })}
      </p>
      {filteredDepartments && (
        <p className={styles.muted}>
          {t("workforce.efficiency.unassignedExcludedHelp")}
        </p>
      )}
      <dl className={styles.summary}>
        {metrics.map(([key, value]) => (
          <div key={key}>
            <dt>{t("workforce.efficiency." + key)}</dt>
            <dd>
              {efficiencyValue(
                t,
                value,
                format,
                (missingAttendance || totals.unknownPeople > 0) &&
                  (key === "hours" || key === "personDays"),
              )}
            </dd>
          </div>
        ))}
        {totals.unknownPeople > 0 && (
          <div>
            <dt>{t("workforce.efficiency.unknownPersonDays")}</dt>
            <dd>{format.format(totals.unknownPeople)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

function efficiencyValue(
  t: TextContextValue["t"],
  value: number | null,
  format: Intl.NumberFormat,
  partial = false,
) {
  if (value === null) return "—";
  const number = format.format(value);
  return partial
    ? formatMessage(t("workforce.efficiency.knownSubtotal"), { value: number })
    : number;
}

function warningText(t: TextContextValue["t"], warning: string) {
  const key = "workforce.efficiency.warning." + warning;
  const known = t(key);
  return known === key ? t("workforce.efficiency.warning.unknown") : known;
}

function efficiencyColumns(
  t: TextContextValue["t"],
  formatter: Intl.NumberFormat,
  storeNames: Map<string, string>,
  query: EfficiencyQuery,
): DataTableColumn<EfficiencyRow>[] {
  const label = (id: string) => t("workforce.efficiency." + id);
  const number = (value: number | null, partial = false) =>
    efficiencyValue(t, value, formatter, partial);
  const hours = (seconds: number | null, partial = false) =>
    number(seconds === null ? null : seconds / 3600, partial);
  const missingAttendance = (row: EfficiencyRow) =>
    row.warnings.includes("missing_attendance");
  return [
    {
      id: "store",
      header: t("workforce.store"),
      cell: (row) => (
        <div className={styles.efficiencyCell}>
          <strong>{storeNames.get(row.storeId) ?? row.storeId}</strong>
          <span>
            {row.day}
            {row.bucket === "day" ? "" : " · " + row.bucket}
          </span>
          {query.byDepartment && (
            <span>
              {row.departmentName ??
                label(
                  row.unassigned && query.departmentIds?.length
                    ? "unassignedExcluded"
                    : "unassigned",
                )}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "sales",
      header: label("sales"),
      cell: (row) => number(row.sales),
      align: "end",
    },
    {
      id: "orders",
      header: label("orders"),
      cell: (row) => number(row.orders),
      align: "end",
    },
    {
      id: "hours",
      header: label("hours"),
      cell: (row) => hours(row.seconds, row.unknownPeople > 0),
      align: "end",
    },
    {
      id: "people",
      header: label("people"),
      cell: (row) => number(row.people, row.unknownPeople > 0),
      align: "end",
    },
    {
      id: "salesPerHour",
      header: label("salesPerHour"),
      cell: (row) => number(row.salesPerHour),
      align: "end",
    },
    {
      id: "ordersPerHour",
      header: label("ordersPerHour"),
      cell: (row) => number(row.ordersPerHour),
      align: "end",
    },
    {
      id: "salesPerPerson",
      header: label("salesPerPerson"),
      cell: (row) => number(row.salesPerPerson),
      align: "end",
    },
    {
      id: "ordersPerPerson",
      header: label("ordersPerPerson"),
      cell: (row) => number(row.ordersPerPerson),
      align: "end",
    },
    {
      id: "evidence",
      header: label("coverage"),
      cell: (row) => (
        <div className={styles.efficiencyCell}>
          <span>
            {label("source." + row.source)} ·{" "}
            {label("coverage." + row.coverage)}
          </span>
          {row.unknownPeople > 0 && (
            <span>
              {formatMessage(label("unknownPeople"), {
                count: formatter.format(row.unknownPeople),
              })}
            </span>
          )}
          <details>
            <summary>{label("details")}</summary>
            <dl className={styles.summary}>
              <div>
                <dt>{label("planned")}</dt>
                <dd>
                  {hours(missingAttendance(row) ? null : row.plannedSeconds)}
                </dd>
              </div>
              <div>
                <dt>{label("completePeople")}</dt>
                <dd>
                  {number(missingAttendance(row) ? null : row.completePeople)}
                </dd>
              </div>
              <div>
                <dt>{label("due")}</dt>
                <dd>{hours(row.dueSeconds)}</dd>
              </div>
              <div>
                <dt>{label("locatedHours")}</dt>
                <dd>{hours(row.locatedSeconds)}</dd>
              </div>
              <div>
                <dt>{label("unassignedHours")}</dt>
                <dd>{hours(row.unassignedSeconds)}</dd>
              </div>
              <div>
                <dt>{label("unlocatedHours")}</dt>
                <dd>{hours(row.unlocatedSeconds)}</dd>
              </div>
              <div>
                <dt>{label("unassignedSales")}</dt>
                <dd>{number(row.unassignedSales)}</dd>
              </div>
              <div>
                <dt>{label("missingTimeOrders")}</dt>
                <dd>{number(row.missingTimeOrders)}</dd>
              </div>
              <div>
                <dt>{label("salesDifference")}</dt>
                <dd>{number(row.salesDifference)}</dd>
              </div>
              <div>
                <dt>{label("orderDifference")}</dt>
                <dd>{number(row.orderDifference)}</dd>
              </div>
              <div>
                <dt>{label("version")}</dt>
                <dd className={styles.efficiencyVersion}>{row.version}</dd>
              </div>
            </dl>
            {row.warnings.length > 0 && (
              <ul className={styles.efficiencyWarnings}>
                {row.warnings.map((warning) => (
                  <li key={warning}>{warningText(t, warning)}</li>
                ))}
              </ul>
            )}
          </details>
        </div>
      ),
    },
  ];
}
