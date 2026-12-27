import { ActionButton } from "@/ui/ActionButton";
import { DataTable, type DataTableColumn } from "@/ui/DataTable";
import type { Account } from "./api";
import type { AccountText } from "./messages";
import styles from "./Page.module.css";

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
        <span className={styles.breakable}>{account.displayName}</span>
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
      cell: (account) => text(account.disabled ? "inactive" : "active"),
    },
    {
      id: "setup",
      header: text("setupStatus"),
      cell: (account) => text(account.setupStatus),
    },
    {
      id: "delivery",
      header: text("deliveryStatus"),
      cell: (account) =>
        account.deliveryStatus ? text(account.deliveryStatus) : "—",
    },
  ];

  if (resendEnabled && accounts.some((account) => account.canResend)) {
    columns.push({
      id: "actions",
      header: text("actions"),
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
      stackWhenNarrow
      columns={columns}
      rows={accounts}
      getRowId={(account) => account.userAccountId}
      label={label}
      loading={loading}
    />
  );
}
