import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import type { WorkforceCommandResponse } from "@/api/generated/contract";
import { useText } from "@/i18n/useText";
import { Panel } from "@/features/permissions/panel";
import { ActionButton } from "@/ui/ActionButton";
import { PageSection } from "@/ui/PageSection";
import {
  commandWorkforce,
  contextQueryKey,
  isUnconfirmedWorkforceCommand,
  isWorkforceAccessError,
  useWorkforceQuery,
  type WorkforceClient,
  type WorkforceEnterprise,
} from "./api";
import { CorrectionDetails, RequestCorrection } from "./Corrections";
import { AttendanceTotals, Evidence } from "./Evidence";
import { boundaryText, correctionStatus, type Boundary } from "./attendance";
import { WorkforceError, WorkforceReadState } from "./Feedback";
import { formatShanghai } from "./text";
import styles from "./Workforce.module.css";

export function SelfAttendancePage({
  client,
  enterprise,
  day,
}: {
  client: WorkforceClient;
  enterprise: WorkforceEnterprise;
  day: string;
}) {
  const { t, locale } = useText();
  const queryClient = useQueryClient();
  const enterpriseKey = enterprise.enterpriseKey;
  const query = useWorkforceQuery(client, {
    enterpriseKey,
    day,
    action: "mine",
  });
  const data = query.isError ? undefined : query.data;
  const [punch, setPunch] = useState<WorkforceCommandResponse["punch"]>();
  const [punchError, setPunchError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [gap, setGap] = useState<(Boundary & { day: string }) | null>(null);
  const [selected, setSelected] = useState("");
  const lock = useRef(false);
  const requestId = useRef<string | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const entry = data?.entry;
  const requests = data?.corrections ?? [];
  const correction = requests.find(({ id }) => id === selected);
  const refresh = async () => {
    const result = await query.refetch();
    if (isWorkforceAccessError(result.error))
      void queryClient.invalidateQueries({ queryKey: contextQueryKey(client) });
  };
  const record = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setPunchError(null);
    try {
      requestId.current ??= crypto.randomUUID();
      const result = await commandWorkforce(client, {
        action: "punch",
        enterpriseKey,
        requestId: requestId.current,
      });
      setPunch(result.punch);
      requestId.current = null;
      await refresh();
    } catch (error) {
      setPunchError(error);
      if (!isUnconfirmedWorkforceCommand(error)) requestId.current = null;
      if (isWorkforceAccessError(error)) await refresh();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const unresolved = isUnconfirmedWorkforceCommand(punchError);
  const remember = () => {
    if (document.activeElement instanceof HTMLButtonElement)
      opener.current = document.activeElement;
  };
  return (
    <div className={styles.stack}>
      <PageSection
        title={t("workforce.punch")}
        actions={
          <ActionButton
            label={t(unresolved ? "workforce.punchRetry" : "workforce.punch")}
            busy={busy}
            disabled={
              isWorkforceAccessError(query.error) ||
              enterprise.self?.storeId == null
            }
            onRun={() => void record()}
          />
        }
      >
        <p>
          {enterprise.self?.name} ·{" "}
          {enterprise.self?.storeName ?? t("workforce.noStore")}
        </p>
        {unresolved ? (
          <p className={styles.error} role="alert">
            {t("workforce.punchUnknown")}
          </p>
        ) : (
          <WorkforceError error={punchError} />
        )}
        {punch && (
          <div className={styles.reviewSummary} role="status">
            <strong className={styles.success}>
              {t("workforce.punchRecorded")}
            </strong>
            <span>
              {punch.storeName} · {formatShanghai(punch.at, locale)}
            </span>
            {punch.businessDate && (
              <span>
                {t("workforce.date")} · {punch.businessDate}
              </span>
            )}
            {punch.status !== "recorded" && (
              <span className={styles.muted}>
                {t("workforce.punchStatus." + punch.status)}
              </span>
            )}
          </div>
        )}
      </PageSection>
      <PageSection
        title={t("workforce.self")}
        actions={
          <ActionButton
            label={t("workforce.refresh")}
            variant="secondary"
            busy={query.isFetching}
            onRun={() => void refresh()}
          />
        }
      >
        <WorkforceReadState
          pending={query.isPending}
          error={query.error}
          fetching={query.isFetching}
          retry={() => void refresh()}
        >
          {entry ? (
            <>
              {data?.storeName && (
                <strong>
                  {data.storeName} · {day}
                </strong>
              )}
              <AttendanceTotals entry={entry} />
              <Evidence
                day={day}
                segments={entry.segments}
                punches={entry.punches}
                rest={entry.rest}
                onGap={(boundary) => {
                  const pending = requests.find(
                    (item) =>
                      item.status === "pending" &&
                      item.edge === boundary.edge &&
                      item.minute === boundary.minute,
                  );
                  return (
                    <ActionButton
                      label={t(
                        pending
                          ? "workforce.approval"
                          : "workforce.requestCorrection",
                      )}
                      variant="secondary"
                      onRun={() => {
                        remember();
                        if (pending) setSelected(pending.id);
                        else setGap({ ...boundary, day });
                      }}
                    />
                  );
                }}
              />
            </>
          ) : (
            <p className={styles.muted}>{t("workforce.noRows")}</p>
          )}
          {!!requests.length && (
            <PageSection title={t("workforce.mine")}>
              <ul className={styles.list}>
                {requests.map((item) => (
                  <li key={item.id}>
                    <ActionButton
                      label={
                        boundaryText(item, t) +
                        " · " +
                        correctionStatus(item.status, t)
                      }
                      variant="secondary"
                      onRun={() => {
                        remember();
                        setSelected(item.id);
                      }}
                    />
                  </li>
                ))}
              </ul>
            </PageSection>
          )}
          {correction && (
            <Panel
              title={t("workforce.approval")}
              open
              onRequestClose={() => setSelected("")}
              returnFocusRef={opener}
            >
              <CorrectionDetails
                client={client}
                correction={correction}
                onSaved={refresh}
              />
            </Panel>
          )}
          {entry && data && gap?.day === day && (
            <RequestCorrection
              client={client}
              enterpriseKey={enterpriseKey}
              day={day}
              version={data.version}
              boundary={gap}
              name={entry.name}
              onClose={() => setGap(null)}
              onSaved={refresh}
              returnFocusRef={opener}
            />
          )}
        </WorkforceReadState>
      </PageSection>
    </div>
  );
}
