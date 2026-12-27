import { useState } from "react";
import { Link } from "react-router";

import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { Field } from "@/ui/Field";
import { PageSection } from "@/ui/PageSection";
import { useWorkforceQuery, type WorkforceClient } from "./api";
import { issueLabels, type StoreScope } from "./attendance";
import { WorkforceReadState } from "./Feedback";
import { durationText } from "./text";
import styles from "./Workforce.module.css";

export function MonthlyPage({
  client,
  scope,
  month,
  onEvidence,
}: {
  client: WorkforceClient;
  scope: StoreScope;
  month: string;
  onEvidence: (day: string, employeeUid: string) => string;
}) {
  const { t } = useText();
  const query = useWorkforceQuery(client, { action: "month", ...scope, month });
  const [department, setDepartment] = useState("");
  const employees = query.data?.employees ?? [];
  const departments = [
    ...new Map(
      employees.map(({ departmentId, departmentName }) => [
        departmentId,
        departmentName,
      ]),
    ),
  ];
  const rows = employees.filter(
    ({ departmentId }) => !department || departmentId === department,
  );
  const [year, monthNumber] = month.split("-").map(Number) as [number, number];
  const dayNumbers = Array.from(
    { length: new Date(Date.UTC(year, monthNumber, 0)).getUTCDate() },
    (_, index) => String(index + 1).padStart(2, "0"),
  );
  const totalPlanned = rows.reduce(
    (result, row) => result + row.plannedMinutes,
    0,
  );
  const verified = rows.flatMap(({ verifiedMinutes }) =>
    verifiedMinutes === null ? [] : [verifiedMinutes],
  );
  const unresolved = rows.reduce(
    (result, row) => result + row.unresolvedDays,
    0,
  );
  return (
    <PageSection title={t("workforce.monthly")}>
      <WorkforceReadState
        pending={query.isPending}
        error={query.error}
        fetching={query.isFetching}
        retry={() => void query.refetch()}
      >
        <div className={styles.fields}>
          <Field label={t("workforce.department")}>
            <select
              value={department}
              onChange={(event) => setDepartment(event.currentTarget.value)}
            >
              <option value="">{t("workforce.allDepartments")}</option>
              {departments.map(([key, name]) => (
                <option value={key} key={key}>
                  {name || t("workforce.noDepartment")}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {!rows.length ? (
          <p className={styles.muted}>{t("workforce.noRows")}</p>
        ) : (
          <>
            <dl className={styles.summary}>
              <div>
                <dt>{t("workforce.planned")}</dt>
                <dd>{durationText(totalPlanned, t)}</dd>
              </div>
              <div>
                <dt>{t("workforce.verified")}</dt>
                <dd>
                  {durationText(
                    verified.length
                      ? verified.reduce((sum, minutes) => sum + minutes, 0)
                      : null,
                    t,
                  )}
                </dd>
              </div>
              <div>
                <dt>{t("workforce.exceptions")}</dt>
                <dd>
                  {formatMessage(t("workforce.pendingCount"), {
                    count: unresolved,
                  })}
                </dd>
              </div>
            </dl>
            <div
              className={styles.monthScroll}
              tabIndex={0}
              aria-label={t("workforce.monthly")}
            >
              <table
                className={styles.monthTable}
                aria-label={t("workforce.monthly") + " · " + month}
              >
                <thead>
                  <tr>
                    <th scope="col">{t("workforce.employee")}</th>
                    <th scope="col">{t("workforce.planned")}</th>
                    <th scope="col">{t("workforce.verified")}</th>
                    <th scope="col">{t("workforce.unverified")}</th>
                    {dayNumbers.map((number) => (
                      <th key={number} scope="col">
                        {number}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const days = new Map(row.days.map((day) => [day.day, day]));
                    return (
                      <tr key={row.employeeUid}>
                        <th scope="row">
                          {row.name}
                          <br />
                          <small>
                            {row.departmentName || t("workforce.noDepartment")}
                          </small>
                        </th>
                        <td>{durationText(row.plannedMinutes, t)}</td>
                        <td>{durationText(row.verifiedMinutes, t)}</td>
                        <td>{row.unresolvedDays}</td>
                        {dayNumbers.map((number) => {
                          const date = month + "-" + number;
                          const day = days.get(date);
                          const title = !day
                            ? ""
                            : [
                                formatMessage(t("workforce.dayCell"), {
                                  date,
                                  employee: row.name,
                                }),
                                t("workforce.planned") +
                                  " " +
                                  durationText(day.plannedMinutes, t),
                                t("workforce.verified") +
                                  " " +
                                  durationText(day.verifiedMinutes, t),
                                ...day.issues.map((issue) =>
                                  t(issueLabels[issue]),
                                ),
                              ].join(" · ");
                          return (
                            <td key={number}>
                              {day ? (
                                <Link
                                  className={
                                    day.unresolved || day.issues.length
                                      ? styles.badge
                                      : styles.neutralBadge
                                  }
                                  to={onEvidence(day.day, row.employeeUid)}
                                  aria-label={title}
                                  title={title}
                                >
                                  {day.rest
                                    ? t("workforce.rest")
                                    : day.unresolved
                                      ? t("workforce.unverified")
                                      : durationText(day.verifiedMinutes, t)}
                                </Link>
                              ) : (
                                "—"
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </WorkforceReadState>
    </PageSection>
  );
}
