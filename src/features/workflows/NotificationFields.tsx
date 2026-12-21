import { useState } from "react";
import { Link } from "react-router";
import { appPaths } from "@/app/paths";
import { Button } from "@/ui/Button";
import { ActionButton } from "@/ui/ActionButton";
import { ErrorNotice } from "./ErrorNotice";
import { CheckboxField, StoreChecklist } from "./Fields";
import { WeComDestinationFields } from "./WeComDelivery";
import { isWeComDiscoveryFresh, type WeComDiscovery } from "./model";
import type { Notification, Rule } from "./notificationModel";
import { useWorkflowText } from "./text";
import styles from "./Page.module.css";
import records from "./WorkflowRecords.module.css";

const blankRule = (): Rule => ({ storeNames: [], botId: "", targets: [] });

export function NotificationFields({
  value,
  original,
  onChange,
  discovery,
  stores,
  ledger,
  refresh,
  orgId,
  enterpriseKey,
}: {
  value: Notification;
  original: Notification;
  onChange: (value: Notification) => void;
  discovery: WeComDiscovery | undefined;
  stores: readonly string[];
  ledger: boolean;
  refresh: () => Promise<unknown>;
  orgId: string;
  enterpriseKey: string;
}) {
  const { w } = useWorkflowText();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<unknown>();
  const stale = discovery && !isWeComDiscoveryFresh(discovery);
  const bots = stale ? [] : (discovery?.bots ?? []);
  return (
    <>
      <CheckboxField
        label={w("wecomEnabled")}
        checked={value.enabled}
        onChange={(enabled) => {
          if (!enabled) onChange({ ...original, enabled: false });
          else if ("rules" in value)
            onChange({
              enabled: true,
              rules: value.rules.length ? value.rules : [blankRule()],
            });
          else onChange({ ...value, enabled: true });
        }}
      />
      {value.enabled && (
        <>
          {stale || !bots.length ? (
            <p className={styles.notice}>
              {w(
                stale
                  ? "serverWecomCandidatesStale"
                  : ledger
                    ? "serverWecomCandidatesEmpty"
                    : "noticeTextEmpty",
              )}
            </p>
          ) : null}
          {"rules" in value ? (
            <>
              {value.rules.map((rule, index) => {
                const update = (patch: Partial<Rule>) =>
                  onChange({
                    enabled: true,
                    rules: value.rules.map((r, i) =>
                      i === index ? { ...rule, ...patch } : r,
                    ),
                  });
                return (
                  <section
                    className={styles.subpanel}
                    key={index}
                    aria-label={w("noticeRule") + " " + (index + 1)}
                  >
                    <div className={records.heading}>
                      <h3>
                        {w("noticeRule")} {index + 1}
                      </h3>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          onChange({
                            ...value,
                            rules: value.rules.filter((_, i) => i !== index),
                          })
                        }
                      >
                        {w("noticeRemove")}
                      </Button>
                    </div>
                    <StoreChecklist
                      legend={w("storeNames")}
                      required
                      stores={stores.map((name) => ({ name, retired: false }))}
                      selected={rule.storeNames}
                      onChange={(storeNames) => update({ storeNames })}
                    />
                    <WeComDestinationFields
                      delivery={{
                        enabled: true,
                        ...(rule.botId ? { botId: rule.botId } : {}),
                        targets: rule.targets,
                      }}
                      bots={bots}
                      onChange={({ botId, targets }) =>
                        update({ botId: botId ?? "", targets })
                      }
                    />
                  </section>
                );
              })}
              <div>
                <Button
                  variant="secondary"
                  disabled={value.rules.length >= 100}
                  onClick={() =>
                    onChange({ ...value, rules: [...value.rules, blankRule()] })
                  }
                >
                  {w("noticeAdd")}
                </Button>
              </div>
            </>
          ) : (
            <WeComDestinationFields
              delivery={value}
              bots={bots}
              onChange={onChange}
            />
          )}
          <div className={styles.actionsRow}>
            <ActionButton
              label={w("wecomRefreshCandidates")}
              variant="secondary"
              busy={refreshing}
              onRun={async () => {
                setRefreshing(true);
                setError(null);
                try {
                  await refresh();
                } catch (e) {
                  setError(e);
                } finally {
                  setRefreshing(false);
                }
              }}
            />
            <Link
              to={appPaths.integration(orgId, enterpriseKey)}
              target="_blank"
              rel="noopener"
            >
              {w("wecomManageConnections")}
            </Link>
          </div>
          <ErrorNotice error={error} />
        </>
      )}
    </>
  );
}
