import { useState } from "react";

import { AdminIcon } from "@/ui/AdminIcon";
import { Button } from "@/ui/Button";
import { Field } from "@/ui/Field";
import { accountEmailSchema, type CreateAccount } from "./api";
import type { AccountText } from "./messages";
import styles from "./Page.module.css";

export type AccountDraft = {
  readonly email: string;
  readonly role: CreateAccount["role"] | "";
  readonly clearance: string;
};

const clearanceLevels = [0, 1, 2, 3];

export function InviteForm({
  draft,
  setDraft,
  disabled,
  busy,
  confirmationVersion,
  onSubmit,
  text,
}: {
  readonly draft: AccountDraft;
  readonly setDraft: (next: AccountDraft) => void;
  readonly disabled: boolean;
  readonly busy: boolean;
  readonly confirmationVersion: string | undefined;
  readonly onSubmit: (data: Omit<CreateAccount, "expectedVersion">) => void;
  readonly text: AccountText;
}) {
  const [touchedEmail, setTouchedEmail] = useState(false);
  const [confirmedVersion, setConfirmedVersion] = useState<string>();
  const confirmed = confirmedVersion === confirmationVersion;
  const email = draft.email.trim();
  const emailValid = accountEmailSchema.safeParse(email).success;
  const role = draft.role;
  const clearance = clearanceLevels.find(
    (level) => String(level) === draft.clearance,
  );
  const canSubmit =
    !disabled &&
    !busy &&
    emailValid &&
    role !== "" &&
    clearance !== undefined &&
    (confirmationVersion === undefined || confirmed);
  const emailError =
    touchedEmail && email !== "" && !emailValid
      ? { error: text("emailInvalid") }
      : {};

  return (
    <form
      className={styles.card}
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit) return;
        setConfirmedVersion(undefined);
        onSubmit({ email, role, clearance });
      }}
    >
      <div>
        <h2 className={styles.sectionTitle}>{text("createTitle")}</h2>
        <p className={styles.supporting}>{text("permissionsHint")}</p>
      </div>
      <div className={styles.fields}>
        <Field label={text("email")} required {...emailError}>
          <input
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={draft.email}
            disabled={busy}
            onBlur={() => setTouchedEmail(true)}
            onChange={(event) =>
              setDraft({ ...draft, email: event.currentTarget.value })
            }
          />
        </Field>
        <Field label={text("role")} required>
          <select
            value={role}
            disabled={busy}
            onChange={({ currentTarget: { value } }) =>
              setDraft({
                ...draft,
                role: value === "admin" || value === "employee" ? value : "",
              })
            }
          >
            <option value="">{text("selectRole")}</option>
            <option value="employee">{text("employee")}</option>
            <option value="admin">{text("admin")}</option>
          </select>
        </Field>
        <Field label={text("clearance")} required>
          <select
            value={draft.clearance}
            disabled={busy}
            onChange={(event) =>
              setDraft({ ...draft, clearance: event.currentTarget.value })
            }
          >
            <option value="">{text("selectClearance")}</option>
            {clearanceLevels.map((level) => (
              <option key={level} value={level}>
                {level}
                {text("clearanceLevel")}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {role === "admin" ? (
        <p className={styles.supporting}>{text("adminHint")}</p>
      ) : null}
      {confirmationVersion !== undefined ? (
        <label className={styles.confirmation}>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) =>
              setConfirmedVersion(
                event.currentTarget.checked ? confirmationVersion : undefined,
              )
            }
            disabled={busy}
          />
          {text("confirmVersion")}
        </label>
      ) : null}
      <div className={styles.formActions}>
        <Button type="submit" busy={busy} disabled={!canSubmit}>
          {busy ? null : <AdminIcon name="plus" />} {text("create")}
        </Button>
      </div>
    </form>
  );
}
