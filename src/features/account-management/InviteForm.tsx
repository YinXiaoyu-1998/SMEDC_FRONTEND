import { useState } from "react";

import { Field } from "@/ui/Field";
import { accountEmailSchema, accountRoleSchema } from "./api";
import { clearanceLevels, type AccountDraft } from "./draft";
import type { AccountText } from "./messages";
import styles from "./Page.module.css";

export function InviteForm({
  draft,
  setDraft,
  busy,
  locked,
  text,
}: {
  readonly draft: AccountDraft;
  readonly setDraft: (next: AccountDraft) => void;
  readonly busy: boolean;
  readonly locked: boolean;
  readonly text: AccountText;
}) {
  const [touchedEmail, setTouchedEmail] = useState(false);
  const email = draft.email.trim();
  const emailValid = accountEmailSchema.safeParse(email).success;
  const emailError =
    touchedEmail && email !== "" && !emailValid
      ? { error: text("emailInvalid") }
      : {};

  return (
    <>
      <div className={styles.fields}>
        <Field label={text("email")} required {...emailError}>
          <input
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={draft.email}
            disabled={busy || locked}
            onBlur={() => setTouchedEmail(true)}
            onChange={(event) =>
              setDraft({ ...draft, email: event.currentTarget.value })
            }
          />
        </Field>
        <Field label={text("role")} required>
          <select
            value={draft.role}
            disabled={busy || locked}
            onChange={(event) => {
              const parsed = accountRoleSchema.safeParse(
                event.currentTarget.value,
              );
              setDraft({ ...draft, role: parsed.success ? parsed.data : "" });
            }}
          >
            <option value="">{text("selectRole")}</option>
            {accountRoleSchema.options.map((option) => (
              <option key={option} value={option}>
                {text(option)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={text("clearance")} required>
          <select
            value={draft.clearance}
            disabled={busy || locked}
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
      {draft.role === "admin" ? (
        <p className={styles.supporting}>{text("adminHint")}</p>
      ) : null}
    </>
  );
}
