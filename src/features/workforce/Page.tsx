import { useState } from "react";
import { NavLink, useSearchParams } from "react-router";

import { useSession } from "@/api/session";
import { PageFrame } from "@/app/PageFrame";
import { appPaths } from "@/app/paths";
import { useText } from "@/i18n/useText";
import { Field } from "@/ui/Field";
import { useDrawerExit } from "@/ui/useDrawerExit";
import {
  type WorkforceClient,
  type WorkforceEnterprise,
  useWorkforceContext,
} from "./api";
import { WorkforceReadState } from "./Feedback";
import { EfficiencyPage } from "./EfficiencyPage";
import { AttendancePage } from "./AttendancePage";
import { ApprovalsPage } from "./ApprovalsPage";
import { MonthlyPage } from "./MonthlyPage";
import { SchedulePage } from "./SchedulePage";
import { SelfAttendancePage } from "./SelfAttendancePage";
import styles from "./Workforce.module.css";

const pages = {
  schedule: appPaths.workforceSchedule,
  attendance: appPaths.workforceAttendance,
  approvals: appPaths.workforceApprovals,
  monthly: appPaths.workforceMonthly,
  efficiency: appPaths.workforceEfficiency,
};
type Tab = keyof typeof pages | "self";
const datePattern = /^[1-9][0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const monthPattern = /^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/;

export function WorkforcePage({ tab }: { tab: Tab }) {
  const session = useSession().data;
  if (!session) return null;
  return (
    <WorkforceWorkspace
      key={session.identity.orgId + "/" + session.identity.userAccountId}
      client={session}
      tab={tab}
    />
  );
}

function WorkforceWorkspace({
  client,
  tab,
}: {
  client: WorkforceClient;
  tab: Tab;
}) {
  const { t } = useText();
  const context = useWorkforceContext(client);
  const [params, setParams] = useSearchParams();
  const [dirty, setDirty] = useState(false);
  const exit = useDrawerExit({
    dirty,
    busy: false,
    onDiscard: () => setDirty(false),
  });
  const self = tab === "self";
  const efficiency = tab === "efficiency";
  const choices = (context.data?.enterprises ?? []).filter((enterprise) =>
    self ? enterprise.self !== null : enterprise.stores.length > 0,
  );
  const requestedEnterprise = params.get("enterprise");
  const requestedStore = params.get("store");
  const enterprise =
    requestedEnterprise === null
      ? choices[0]
      : choices.find(
          ({ enterpriseKey }) => enterpriseKey === requestedEnterprise,
        );
  const store =
    requestedStore === null
      ? enterprise?.stores[0]
      : enterprise?.stores.find(({ storeId }) => storeId === requestedStore);
  const businessDate =
    (self ? enterprise?.self?.businessDate : store?.businessDate) ??
    context.data?.today ??
    "";
  const requestedDay = params.get("day") ?? "";
  const day = datePattern.test(requestedDay) ? requestedDay : businessDate;
  const requestedMonth = params.get("month") ?? "";
  const month = monthPattern.test(requestedMonth)
    ? requestedMonth
    : day.slice(0, 7);
  const search = new URLSearchParams();
  const enterpriseParam = enterprise?.enterpriseKey ?? requestedEnterprise;
  const storeParam = store?.storeId ?? requestedStore;
  if (enterpriseParam) search.set("enterprise", enterpriseParam);
  if (storeParam && !self) search.set("store", storeParam);
  if (day) search.set("day", day);
  if (month) search.set("month", month);
  const scope =
    enterprise && store
      ? { enterpriseKey: enterprise.enterpriseKey, storeId: store.storeId }
      : null;
  const changeEnterprise = (enterpriseKey: string) =>
    setParams({ enterprise: enterpriseKey });
  const changeStore = (storeId: string) =>
    setParams(
      enterprise
        ? { enterprise: enterprise.enterpriseKey, store: storeId }
        : {},
    );
  const changeDate = (key: "day" | "month", value: string) => {
    const next = new URLSearchParams(search);
    if (key === "day") {
      next.set("day", value);
      next.set("month", value.slice(0, 7));
    } else {
      next.set("month", value);
      next.set("day", value + "-01");
    }
    next.delete("request");
    setParams(next);
  };
  const onEvidence = (evidenceDay: string, employeeUid: string) => {
    const evidence = new URLSearchParams(search);
    evidence.set("day", evidenceDay);
    evidence.set("employee", employeeUid);
    evidence.set("month", evidenceDay.slice(0, 7));
    return appPaths.workforceAttendance + "?" + evidence.toString();
  };
  const isMonth = tab === "monthly" || tab === "approvals";
  const selectedRequest = params.get("request");
  const dateScope = scope ? { ...scope, day } : null;
  const scopeKey = scope ? scope.enterpriseKey + "/" + scope.storeId : "";
  const workPane = (enterprise: WorkforceEnterprise) => {
    if (self && enterprise.self)
      return (
        <SelfAttendancePage
          key={enterprise.enterpriseKey}
          client={client}
          enterprise={enterprise}
          day={day}
        />
      );
    if (efficiency) {
      return (
        <EfficiencyPage
          key={enterprise.enterpriseKey}
          client={client}
          enterprise={enterprise}
          initialStoreId={store?.storeId}
          initialDay={day}
        />
      );
    }
    if (!scope || !dateScope) return null;
    switch (tab) {
      case "schedule":
        return (
          <SchedulePage
            key={scopeKey + "/" + day}
            client={client}
            scope={dateScope}
            onDirtyChange={setDirty}
          />
        );
      case "attendance":
        return (
          <AttendancePage
            key={scopeKey + "/" + day}
            client={client}
            scope={dateScope}
            selectedRequest={selectedRequest}
            selectedEmployee={params.get("employee")}
          />
        );
      case "monthly":
        return (
          <MonthlyPage
            key={scopeKey + "/" + month}
            client={client}
            scope={scope}
            month={month}
            onEvidence={onEvidence}
          />
        );
      case "approvals":
        return (
          <ApprovalsPage
            key={scopeKey + "/" + month}
            client={client}
            scope={scope}
            month={month}
          />
        );
      default:
        return null;
    }
  };
  return (
    <PageFrame
      title={t(self ? "workforce.self" : "workforce.title")}
      icon="person"
      navigation={
        !self &&
        !!enterprise &&
        !context.isError && (
          <nav className={styles.tabs} aria-label={t("workforce.navigation")}>
            {Object.entries(pages).map(([name, path]) => (
              <NavLink key={name} to={path + "?" + search.toString()}>
                {t("workforce." + name)}
              </NavLink>
            ))}
          </nav>
        )
      }
    >
      <WorkforceReadState
        pending={context.isPending}
        error={context.error}
        fetching={context.isFetching}
        retry={() => void context.refetch()}
      >
        {!enterprise && !choices.length ? (
          <p role="status" className={styles.muted}>
            {t(self ? "workforce.noSelf" : "workforce.noAccess")}
          </p>
        ) : (
          <>
            <div className={styles.scope}>
              <Field label={t("workforce.enterprise")}>
                <select
                  value={enterprise?.enterpriseKey ?? ""}
                  onChange={(event) =>
                    changeEnterprise(event.currentTarget.value)
                  }
                >
                  {!enterprise && (
                    <option value="" disabled>
                      {t("workforce.chooseEnterprise")}
                    </option>
                  )}
                  {choices.map(({ enterpriseKey, enterpriseName }) => (
                    <option key={enterpriseKey} value={enterpriseKey}>
                      {enterpriseName}
                    </option>
                  ))}
                </select>
              </Field>
              {!self && !efficiency && enterprise && (
                <Field label={t("workforce.store")}>
                  <select
                    value={store?.storeId ?? ""}
                    onChange={(event) => changeStore(event.currentTarget.value)}
                  >
                    {!store && (
                      <option value="" disabled>
                        {t("workforce.chooseStore")}
                      </option>
                    )}
                    {enterprise.stores.map(({ storeId, name }) => (
                      <option value={storeId} key={storeId}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              {!efficiency && (
                <Field
                  label={t(isMonth ? "workforce.month" : "workforce.date")}
                >
                  <input
                    type={isMonth ? "month" : "date"}
                    value={isMonth ? month : day}
                    onChange={(event) => {
                      if (event.currentTarget.value)
                        changeDate(
                          isMonth ? "month" : "day",
                          event.currentTarget.value,
                        );
                    }}
                  />
                </Field>
              )}
            </div>
            {!enterprise || (!self && !efficiency && !store) ? (
              <p role="alert" className={styles.error}>
                {t("workforce.error.forbidden")}
              </p>
            ) : (
              workPane(enterprise)
            )}
          </>
        )}
      </WorkforceReadState>
      {exit.confirmation}
    </PageFrame>
  );
}
