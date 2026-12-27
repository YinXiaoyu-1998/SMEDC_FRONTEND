import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import type { WorkforceCommandBody } from "@/api/generated/contract";
import { formatMessage } from "@/i18n/text";
import { useText } from "@/i18n/useText";
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import {
  commandWorkforce,
  contextQueryKey,
  isUnconfirmedWorkforceCommand,
  isWorkforceConflict,
  isWorkforceUnavailable,
  useWorkforceQuery,
  type WorkforceClient,
} from "@/features/workforce/api";
import {
  WorkforceError,
  WorkforceReadState,
} from "@/features/workforce/Feedback";
import { formatShanghai } from "@/features/workforce/text";
import styles from "@/features/workforce/Workforce.module.css";
import directory from "./Page.module.css";

function AccountLinkHelp() {
  const { t } = useText();
  const id = useId();
  const [side, setSide] = useState<"above" | "below" | null>(null);
  function show(target: HTMLElement) {
    setSide(
      target.getBoundingClientRect().top > window.innerHeight / 2
        ? "above"
        : "below",
    );
  }

  useEffect(() => {
    if (!side) return;
    // Dismiss the hint before the drawer's document-level Escape handler.
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setSide(null);
    }
    window.addEventListener("keydown", dismiss, true);
    return () => window.removeEventListener("keydown", dismiss, true);
  }, [side]);

  return (
    <span
      className={directory.linkHelp}
      onMouseEnter={(event) => show(event.currentTarget)}
      onMouseLeave={() => setSide(null)}
    >
      <button
        type="button"
        aria-label={t("workforce.binding.linkWhy")}
        aria-describedby={id}
        onFocus={(event) => show(event.currentTarget)}
        onBlur={() => setSide(null)}
        onClick={(event) => {
          event.currentTarget.focus();
          show(event.currentTarget);
        }}
      >
        <CircleAlert aria-hidden="true" size={18} />
      </button>
      <span id={id} role="tooltip" hidden={!side} data-side={side}>
        {t("workforce.binding.linkHelp")}
      </span>
    </span>
  );
}

type IdentityCommand = Extract<
  WorkforceCommandBody,
  { action: "bind_account" | "pair_wecom" | "unbind_wecom" }
>;

export function AttendanceIdentity({
  client,
  enterpriseKey,
  employeeUid,
  name,
  hasStore,
  disabled,
  onBusyChange,
}: {
  client: WorkforceClient;
  enterpriseKey: string;
  employeeUid: string;
  name: string;
  hasStore: boolean;
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const { t, locale } = useText();
  const queryClient = useQueryClient();
  const query = useWorkforceQuery(client, {
    action: "identity",
    enterpriseKey,
    employeeUid,
  });
  const identity = query.isError ? undefined : query.data;
  const [selected, setSelected] = useState("");
  const [pairing, setPairing] = useState<{
    code: string;
    expiresAt: string;
  } | null>(null);
  const [saved, setSaved] = useState(false);
  const [expired, setExpired] = useState(false);
  const next = useRef<IdentityCommand | null>(null);
  const flow = useConfirmFlow({
    prepare: () => next.current,
    submit: async (prepared) => {
      if (!prepared) return;
      onBusyChange(true);
      try {
        const result = await commandWorkforce(client, prepared);
        setPairing(
          result.code && result.expiresAt
            ? { code: result.code, expiresAt: result.expiresAt }
            : null,
        );
        setSelected("");
        setSaved(true);
        await query.refetch();
        void queryClient.invalidateQueries({
          queryKey: contextQueryKey(client),
        });
      } catch (error) {
        if (isWorkforceConflict(error)) await query.refetch();
        throw error;
      } finally {
        onBusyChange(false);
      }
    },
  });
  const request = (command: IdentityCommand) => {
    next.current = command;
    setSaved(false);
    setExpired(false);
    void flow.request();
  };
  const { refetch } = query;
  useEffect(() => {
    if (pairing === null) return;
    const timer = window.setTimeout(
      () => {
        setPairing(null);
        setExpired(true);
        setSaved(false);
        void refetch();
      },
      Math.max(0, Date.parse(pairing.expiresAt) - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [pairing, refetch]);
  if (isWorkforceUnavailable(query.error)) return null;
  const scope = identity
    ? { employeeUid, enterpriseKey, expectedVersion: identity.version }
    : null;
  const destructive =
    flow.prepared?.action === "unbind_wecom" ||
    (flow.prepared?.action === "bind_account" &&
      flow.prepared.userAccountId === null);
  const showPairing = pairing !== null && identity?.wecom === "pending";
  const linkedName =
    identity?.accounts.find(
      ({ userAccountId }) => userAccountId === identity.userAccountId,
    )?.displayName ?? identity?.userAccountId;
  return (
    <section className={styles.stack} aria-label={t("workforce.binding.title")}>
      <h3 className={styles.evidenceHeading}>{t("workforce.binding.title")}</h3>
      <WorkforceReadState
        pending={query.isPending}
        error={query.error}
        fetching={query.isFetching}
        retry={() => void query.refetch()}
      >
        {identity && scope && (
          <>
            {!hasStore && (
              <p className={styles.muted}>{t("workforce.binding.noStore")}</p>
            )}
            <div className={styles.specimens}>
              <div className={styles.reviewSummary}>
                <strong>{t("workforce.binding.account")}</strong>
                <span>{linkedName ?? t("workforce.binding.unlinked")}</span>
                {identity.userAccountId ? (
                  <ActionButton
                    label={t("workforce.binding.unlink")}
                    variant="secondary"
                    disabled={disabled || query.isFetching}
                    onRun={() =>
                      request({
                        ...scope,
                        action: "bind_account",
                        userAccountId: null,
                      })
                    }
                  />
                ) : (
                  <>
                    <Field label={t("workforce.binding.accountChoose")}>
                      <select
                        value={selected}
                        onChange={(event) =>
                          setSelected(event.currentTarget.value)
                        }
                        disabled={disabled || query.isFetching}
                      >
                        <option value="">
                          {t("workforce.binding.accountChoose")}
                        </option>
                        {identity.accounts.map(
                          ({ userAccountId, displayName }) => (
                            <option key={userAccountId} value={userAccountId}>
                              {displayName} · {userAccountId}
                            </option>
                          ),
                        )}
                      </select>
                    </Field>
                    <div className={directory.linkActions}>
                      <ActionButton
                        label={t("workforce.binding.link")}
                        variant="secondary"
                        disabled={
                          !hasStore || !selected || disabled || query.isFetching
                        }
                        onRun={() =>
                          request({
                            ...scope,
                            action: "bind_account",
                            userAccountId: selected,
                          })
                        }
                      />
                      <AccountLinkHelp />
                    </div>
                  </>
                )}
              </div>
              <div className={styles.reviewSummary}>
                <strong>{t("workforce.binding.wecom")}</strong>
                <span>
                  {t(
                    identity.wecom === "bound"
                      ? "workforce.binding.linked"
                      : identity.wecom === "pending"
                        ? "workforce.binding.pending"
                        : "workforce.binding.unlinked",
                  )}
                </span>
                {!identity.robotConfigured && (
                  <p className={styles.muted}>
                    {t("workforce.binding.noRobot")}
                  </p>
                )}
                {identity.wecom !== "bound" && (
                  <ActionButton
                    label={t("workforce.binding.createCode")}
                    variant="secondary"
                    disabled={
                      disabled ||
                      query.isFetching ||
                      !identity.robotConfigured ||
                      !hasStore
                    }
                    onRun={() => request({ ...scope, action: "pair_wecom" })}
                  />
                )}
                {identity.wecom !== "unbound" && (
                  <ActionButton
                    label={t(
                      identity.wecom === "pending"
                        ? "workforce.binding.revokeCode"
                        : "workforce.binding.unlink",
                    )}
                    variant="ghost"
                    disabled={disabled || query.isFetching}
                    onRun={() => request({ ...scope, action: "unbind_wecom" })}
                  />
                )}
                {identity.wecom === "pending" && (
                  <ActionButton
                    label={t("workforce.refresh")}
                    busy={query.isFetching}
                    variant="ghost"
                    onRun={() => void query.refetch()}
                  />
                )}
              </div>
            </div>
            {showPairing && (
              <div role="status" className={styles.reviewSummary}>
                <strong>
                  {formatMessage(t("workforce.binding.codeHint"), {
                    robot: t("workforce.binding.designatedRobot"),
                    code: pairing.code,
                  })}
                </strong>
                <span>
                  {formatMessage(t("workforce.binding.expires"), {
                    time: formatShanghai(pairing.expiresAt, locale),
                  })}
                </span>
              </div>
            )}
            {expired && (
              <p role="status" className={styles.muted}>
                {t("workforce.binding.expired")}
              </p>
            )}
            {saved && !showPairing && (
              <p role="status" className={styles.success}>
                {t("workforce.saved")}
              </p>
            )}
          </>
        )}
      </WorkforceReadState>
      <ConfirmDialog
        flow={flow}
        title={t("workforce.binding.title")}
        confirmLabel={t("permissions.confirm.action")}
        cancelLabel={t("workforce.cancel")}
        destructive={destructive}
        confirmDisabled={
          !identity ||
          flow.prepared?.expectedVersion !== identity.version ||
          isWorkforceConflict(flow.error) ||
          isUnconfirmedWorkforceCommand(flow.error)
        }
        error={null}
      >
        <p>
          {formatMessage(t("workforce.binding.confirm"), { employee: name })}{" "}
          {flow.prepared?.action === "pair_wecom"
            ? t("workforce.binding.createCode")
            : flow.prepared?.action === "unbind_wecom"
              ? t(
                  identity?.wecom === "pending"
                    ? "workforce.binding.revokeCode"
                    : "workforce.binding.unlink",
                ) +
                " · " +
                t("workforce.binding.wecom")
              : destructive
                ? t("workforce.binding.unlink") +
                  " · " +
                  t("workforce.binding.account")
                : t("workforce.binding.link")}
        </p>
        {flow.prepared?.action === "bind_account" &&
          flow.prepared.userAccountId && (
            <p>
              {
                identity?.accounts.find(
                  ({ userAccountId }) => userAccountId === selected,
                )?.displayName
              }{" "}
              · {selected}
            </p>
          )}
        <WorkforceError error={flow.error} />
      </ConfirmDialog>
    </section>
  );
}
