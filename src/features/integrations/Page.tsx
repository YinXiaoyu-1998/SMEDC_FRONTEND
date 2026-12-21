import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

import { useSession } from "@/api/session";
import { ForbiddenPage } from "@/app/ForbiddenPage";
import { PageFrame } from "@/app/PageFrame";
import { appPaths } from "@/app/paths";
import { WeComConnectionsSection } from "@/features/integrations/WeComConnections";
import { EnterprisePicker } from "@/features/workflows/EnterprisePicker";
import { LoadFailure } from "@/features/workflows/ErrorNotice";
import {
  listEnterprises,
  listWorkflowPage,
  workflowQueryKeys,
  type WorkflowClient,
} from "@/features/workflows/api";
import { useWorkflowText } from "@/features/workflows/text";
import { serverWeComSupported } from "@/features/workflows/wecomProtocol";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { PageSection } from "@/ui/PageSection";

import styles from "@/features/workflows/Page.module.css";

export function IntegrationsPage() {
  const session = useSession().data;
  const { orgId, enterpriseKey } = useParams();
  const { t } = useWorkflowText();
  if (
    !session?.canManageSettings ||
    session.identity.role !== "admin" ||
    session.identity.orgId !== orgId
  )
    return <ForbiddenPage />;

  return (
    <PageFrame title={t("nav.integrations")} icon="grid">
      <EnterpriseIntegrations
        key={JSON.stringify([orgId, session.identity.userAccountId])}
        client={{ orgId, csrfToken: session.csrfToken }}
        enterpriseKey={enterpriseKey}
      />
    </PageFrame>
  );
}

function EnterpriseIntegrations({
  client,
  enterpriseKey,
}: {
  readonly client: WorkflowClient;
  readonly enterpriseKey: string | undefined;
}) {
  const { w } = useWorkflowText();
  const { orgId } = client;
  const directory = useQuery({
    queryKey: workflowQueryKeys.enterprises(orgId),
    queryFn: () => listEnterprises(client),
    retry: false,
  });
  const enterprises = directory.data?.enterprises ?? [];
  const enterprise = enterprises.find(
    (item) => item.enterpriseKey === enterpriseKey,
  );
  // The list exposes service capabilities even for an enterprise without a workflow.
  const capability = useQuery({
    queryKey: ["integrations", "capability", orgId, enterpriseKey],
    enabled: directory.isSuccess && enterprise !== undefined,
    queryFn: async () => {
      if (!enterprise) throw new Error("WORKFLOW_CONFIGURATION_REQUIRED");
      const page = await listWorkflowPage(client, {
        enterpriseKey: enterprise.enterpriseKey,
        limit: 1,
      });
      return page.capability;
    },
    retry: false,
    gcTime: 0,
  });

  if (directory.isPending) return <LoadingStatus>{w("loading")}</LoadingStatus>;
  if (directory.isError)
    return (
      <LoadFailure
        error={directory.error}
        onRetry={() => void directory.refetch()}
      />
    );
  if (enterpriseKey !== undefined && !enterprise)
    return (
      <div className={styles.stack}>
        <p className={styles.error} role="alert">
          {w("integrationEnterpriseMissing")}
        </p>
        <Link to={appPaths.integrations(orgId)}>
          {w("integrationChooseEnterprise")}
        </Link>
      </div>
    );

  return (
    <div className={styles.page}>
      <EnterprisePicker
        orgId={orgId}
        enterprises={enterprises}
        selected={enterpriseKey}
        destination={appPaths.integration}
        emptyLabel={w("integrationNoEnterprises")}
      />
      {!enterprise ? null : capability.isPending ? (
        <LoadingStatus>{w("loading")}</LoadingStatus>
      ) : capability.isError ? (
        <LoadFailure
          error={capability.error}
          onRetry={() => void capability.refetch()}
        />
      ) : serverWeComSupported(capability.data) ? (
        <WeComConnectionsSection
          client={client}
          enterpriseKey={enterprise.enterpriseKey}
          enterpriseName={enterprise.enterpriseName}
        />
      ) : (
        <PageSection
          title={w("wecomConnections")}
          description={enterprise.enterpriseName}
        >
          <p className={styles.hint}>{w("integrationUnavailable")}</p>
        </PageSection>
      )}
    </div>
  );
}
