import { StatusBadge } from "@/ui/StatusBadge";
import { ActionButton } from "@/ui/ActionButton";
import { DataTable, type DataTableColumn } from "@/ui/DataTable";
import type { Account } from "./api";
import type { AccountText } from "./messages";
import styles from "./Page.module.css";

const setupTones = {
  set: "success",
  pending: "warning",
  missing: "warning",
  disabled: "neutral",
} as const;

const deliveryTones = {
  submitted: "info",
  unknown: "warning",
  failed: "danger",
} as const;

export function AccountList({
  accounts,
  loading,
  label,
  text,
  resendEnabled,
  resendDisabled,
  resendingId,
  onResend,
}: {
  readonly accounts: readonly Account[];
  readonly loading: boolean;
  readonly label: string;
  readonly text: AccountText;
  readonly resendEnabled: boolean;
  readonly resendDisabled: boolean;
  readonly resendingId: string | undefined;
  readonly onResend: (account: Account) => void;
}) {
  const columns: DataTableColumn<Account>[] = [
    {
      id: "displayName",
      header: text("displayName"),
      cell: (account) => (
        <strong className={styles.breakable}>{account.displayName}</strong>
      ),
    },
    {
      id: "email",
      header: text("email"),
      cell: (account) => (
        <bdi className={styles.breakable}>{account.email || "—"}</bdi>
      ),
    },
    { id: "role", header: text("role"), cell: (account) => text(account.role) },
    {
      id: "clearance",
      header: text("clearance"),
      cell: (account) => `${account.clearance}${text("clearanceLevel")}`,
    },
    {
      id: "status",
      header: text("accountStatus"),
      cell: (account) => (
        <StatusBadge tone={account.disabled ? "neutral" : "success"}>
          {text(account.disabled ? "inactive" : "active")}
        </StatusBadge>
      ),
    },
    {
      id: "setup",
      header: text("setupStatus"),
      cell: (account) => (
        <StatusBadge tone={setupTones[account.setupStatus]}>
          {text(account.setupStatus)}
        </StatusBadge>
      ),
    },
    {
      id: "delivery",
      header: text("deliveryStatus"),
      cell: (account) =>
        account.deliveryStatus ? (
          <StatusBadge tone={deliveryTones[account.deliveryStatus]}>
            {text(account.deliveryStatus)}
          </StatusBadge>
        ) : (
          "—"
        ),
    },
  ];

  if (resendEnabled && accounts.some((account) => account.canResend)) {
    columns.push({
      id: "actions",
      header: text("actions"),
      align: "end",
      cell: (account) =>
        account.canResend ? (
          <ActionButton
            label={text("resend")}
            variant="secondary"
            disabled={resendDisabled}
            busy={resendingId === account.userAccountId}
            onRun={() => onResend(account)}
            className={styles.rowAction}
          />
        ) : (
          "—"
        ),
    });
  }

  return (
    <DataTable
      stackWhenNarrow="wide"
      columns={columns}
      rows={accounts}
      getRowId={(account) => account.userAccountId}
      label={label}
      loading={loading}
    />
  );
}
