import { FieldMarker } from "@/ui/FieldMarker";
import { Fragment, useEffect, useId, useRef, useState } from "react";

import { ActionButton } from "@/ui/ActionButton";
import type { Account } from "./api";
import type { AccountMessage, AccountText } from "./messages";
import styles from "./Page.module.css";

export function AccountConflictReview({
  kind,
  targetEmail,
  previousVersion,
  previousAccount,
  latestVersion,
  latestAccount,
  disabled,
  busy,
  onContinue,
  onCancel,
  text,
}: {
  readonly kind: "create" | "resend";
  readonly targetEmail: string;
  readonly previousVersion: string;
  readonly previousAccount: Account | undefined;
  readonly latestVersion: string | undefined;
  readonly latestAccount: Account | undefined;
  readonly disabled: boolean;
  readonly busy: boolean;
  readonly onContinue: () => void;
  readonly onCancel: () => void;
  readonly text: AccountText;
}) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [confirmedSnapshot, setConfirmedSnapshot] = useState<string>();
  const latestSnapshot = JSON.stringify([latestVersion, latestAccount]);
  const confirmed = confirmedSnapshot === latestSnapshot;
  const eligible =
    kind === "create" ? !latestAccount : latestAccount?.canResend;
  const canConfirm =
    !disabled &&
    !!latestVersion &&
    latestVersion !== previousVersion &&
    eligible;

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <section className={styles.card} aria-labelledby={id}>
      <div>
        <h2 id={id} ref={heading} tabIndex={-1} className={styles.sectionTitle}>
          {text("conflictReview")}
        </h2>
        <p className={styles.supporting}>
          <bdi className={styles.breakable}>{targetEmail}</bdi>
        </p>
      </div>
      <div className={styles.comparison}>
        <AccountSnapshot
          label="previousSnapshot"
          version={previousVersion}
          account={previousAccount}
          text={text}
        />
        <AccountSnapshot
          label="latestSnapshot"
          version={latestVersion}
          account={latestAccount}
          text={text}
        />
      </div>
      {latestVersion && !eligible ? (
        <p className={styles.supporting}>
          {text(kind === "create" ? "sameOrgDuplicate" : "notEligible")}
        </p>
      ) : null}
      <label className={styles.confirmation}>
        <input
          type="checkbox"
          required
          checked={confirmed}
          disabled={!canConfirm}
          onChange={(event) =>
            setConfirmedSnapshot(
              event.currentTarget.checked ? latestSnapshot : undefined,
            )
          }
        />
        {text("confirmVersion")}
        <FieldMarker required />
      </label>
      <div className={styles.formActions}>
        <ActionButton
          label={text("cancelReview")}
          variant="secondary"
          disabled={busy}
          onRun={onCancel}
        />
        <ActionButton
          label={text(kind === "create" ? "confirmCreate" : "confirmResend")}
          disabled={!canConfirm || !confirmed}
          busy={busy}
          onRun={() => {
            setConfirmedSnapshot(undefined);
            onContinue();
          }}
        />
      </div>
    </section>
  );
}

function AccountSnapshot({
  label,
  version,
  account,
  text,
}: {
  readonly label: AccountMessage;
  readonly version: string | undefined;
  readonly account: Account | undefined;
  readonly text: AccountText;
}) {
  const fields: [AccountMessage, string | number][] = version
    ? [["authorizationVersion", version]]
    : [];
  if (account) {
    fields.push(
      ["displayName", account.displayName],
      ["email", account.email],
      ["role", text(account.role)],
      ["clearance", `${account.clearance}${text("clearanceLevel")}`],
      ["accountStatus", text(account.disabled ? "inactive" : "active")],
      ["setupStatus", text(account.setupStatus)],
      [
        "deliveryStatus",
        account.deliveryStatus ? text(account.deliveryStatus) : "—",
      ],
    );
  }

  return (
    <fieldset className={styles.snapshot}>
      <legend>{text(label)}</legend>
      <dl>
        {fields.map(([field, value]) => (
          <Fragment key={field}>
            <dt>{text(field)}</dt>
            <dd>
              <bdi>{value}</bdi>
            </dd>
          </Fragment>
        ))}
      </dl>
      {!account ? (
        <p className={styles.supporting}>
          {text(version ? "accountNotListed" : "latestUnavailable")}
        </p>
      ) : null}
    </fieldset>
  );
}
