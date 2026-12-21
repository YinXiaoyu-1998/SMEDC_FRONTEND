import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageSection } from "@/ui/PageSection";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { singleEnterpriseKey } from "@/features/singleEnterpriseKey";
import { BusinessNotifications } from "@/features/workflows/BusinessNotifications";
import { SelectField } from "@/features/workflows/Fields";
import { LoadFailure } from "@/features/workflows/ErrorNotice";
import {
  listEnterprises,
  workflowQueryKeys,
  type WorkflowClient,
} from "@/features/workflows/api";
import { useWorkflowText } from "@/features/workflows/text";

export function LedgerNotifications({ client }: { client: WorkflowClient }) {
  const { w } = useWorkflowText();
  const [selection, setSelection] = useState("");
  const directory = useQuery({
    queryKey: workflowQueryKeys.enterprises(client.orgId),
    queryFn: () => listEnterprises(client),
    retry: false,
  });
  const enterprises = directory.data?.enterprises ?? [];
  const current = enterprises.find(
    (item) =>
      item.enterpriseKey === (selection || singleEnterpriseKey(enterprises)),
  );
  return (
    <PageSection title={w("ledgerNotice")} description={w("ledgerNoticeHelp")}>
      {directory.isPending ? (
        <LoadingStatus>{w("loading")}</LoadingStatus>
      ) : directory.isError ? (
        <LoadFailure
          error={directory.error}
          onRetry={() => void directory.refetch()}
        />
      ) : enterprises.length === 0 ? (
        <p>{w("integrationNoEnterprises")}</p>
      ) : (
        <>
          {current && enterprises.length === 1 ? (
            <h3>{current.enterpriseName}</h3>
          ) : (
            <SelectField
              label={w("enterprise")}
              value={current?.enterpriseKey ?? ""}
              options={enterprises.map((e) => ({
                value: e.enterpriseKey,
                label: e.enterpriseName,
              }))}
              placeholder={w("choose")}
              onChange={setSelection}
            />
          )}
          {current ? (
            <BusinessNotifications
              key={current.enterpriseKey}
              kind="ledger"
              client={client}
              enterpriseKey={current.enterpriseKey}
              enterpriseName={current.enterpriseName}
            />
          ) : null}
        </>
      )}
    </PageSection>
  );
}
