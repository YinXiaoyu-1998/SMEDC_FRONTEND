import { useRef, useState } from "react";

import { useText } from "@/i18n/useText";
import { Panel } from "@/features/permissions/panel";
import { ActionButton } from "@/ui/ActionButton";
import { DataTable } from "@/ui/DataTable";
import { Field } from "@/ui/Field";
import { PageSection } from "@/ui/PageSection";
import { useWorkforceQuery, type WorkforceClient } from "./api";
import { CorrectionDetails } from "./Corrections";
import {
  boundaryText,
  correctionStatus,
  type Correction,
  type StoreScope,
} from "./attendance";
import { WorkforceReadState } from "./Feedback";
import { formatShanghai } from "./text";
import styles from "./Workforce.module.css";

export function ApprovalsPage({
  client,
  scope,
  month,
}: {
  client: WorkforceClient;
  scope: StoreScope;
  month: string;
}) {
  const { t, locale } = useText();
  const [view, setView] = useState<"pending" | "submitted" | "processed">(
    "pending",
  );
  const [selected, setSelected] = useState("");
  const opener = useRef<HTMLButtonElement>(null);
  const query = useWorkforceQuery(client, {
    action: "approvals",
    ...scope,
    month,
    view,
  });
  const rows = query.isError ? [] : (query.data?.corrections ?? []);
  const [opened, setOpened] = useState<Correction | null>(null);
  const selection = rows.find(({ id }) => id === selected) ?? opened;
  return (
    <PageSection
      title={t("workforce.approvals")}
      actions={
        <ActionButton
          label={t("workforce.refresh")}
          variant="secondary"
          busy={query.isFetching}
          onRun={() => void query.refetch()}
        />
      }
    >
      <div className={styles.fields}>
        <Field label={t("workforce.status")}>
          <select
            value={view}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (
                value === "pending" ||
                value === "submitted" ||
                value === "processed"
              )
                setView(value);
              setSelected("");
              setOpened(null);
            }}
          >
            <option value="pending">{t("workforce.pending")}</option>
            <option value="submitted">{t("workforce.mine")}</option>
            <option value="processed">{t("workforce.processed")}</option>
          </select>
        </Field>
      </div>
      <WorkforceReadState
        pending={query.isPending}
        error={query.error}
        fetching={query.isFetching}
        retry={() => void query.refetch()}
      >
        <DataTable<Correction>
          label={t("workforce.approvals")}
          stackWhenNarrow
          emptyLabel={t("workforce.noRequests")}
          rows={rows}
          getRowId={({ id }) => id}
          columns={[
            {
              id: "name",
              header: t("workforce.employee"),
              cell: ({ name }) => name,
            },
            { id: "day", header: t("workforce.date"), cell: ({ day }) => day },
            {
              id: "boundary",
              header: t("workforce.boundary"),
              cell: (row) => boundaryText(row, t),
            },
            {
              id: "proposed",
              header: t("workforce.requestTime"),
              cell: ({ proposedAt }) => formatShanghai(proposedAt, locale),
            },
            {
              id: "status",
              header: t("workforce.status"),
              cell: ({ status }) => correctionStatus(status, t),
            },
            {
              id: "actions",
              header: t("workforce.evidence"),
              cell: (row) => (
                <ActionButton
                  label={t("workforce.openEvidence")}
                  variant="ghost"
                  onRun={() => {
                    if (document.activeElement instanceof HTMLButtonElement)
                      opener.current = document.activeElement;
                    setSelected(row.id);
                    setOpened(row);
                  }}
                />
              ),
            },
          ]}
        />
        {selection && (
          <Panel
            title={t("workforce.approval")}
            open
            onRequestClose={() => {
              setSelected("");
              setOpened(null);
            }}
            returnFocusRef={opener}
          >
            <CorrectionDetails
              client={client}
              scope={scope}
              correction={selection}
              onSaved={async () => {
                setOpened(null);
                await query.refetch();
              }}
            />
          </Panel>
        )}
      </WorkforceReadState>
    </PageSection>
  );
}
