import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

import { useAdminEnterprises } from "@/features/admin/useAdminEnterprises";
import { ForbiddenPage } from "@/app/ForbiddenPage";
import { PageFrame } from "@/app/PageFrame";
import { appPaths } from "@/app/paths";
import { WeComConnectionsSection } from "@/features/integrations/WeComConnections";
import { EnterprisePicker } from "@/features/workflows/EnterprisePicker";
import { LoadFailure } from "@/features/workflows/ErrorNotice";
import { listWorkflowPage } from "@/features/workflows/api";
import { useWorkflowText } from "@/features/workflows/text";
import { serverWeComSupported } from "@/features/workflows/wecomProtocol";
import { LoadingStatus } from "@/ui/LoadingStatus";
import { PageSection } from "@/ui/PageSection";

import styles from "@/features/workflows/Page.module.css";

export function IntegrationsPage() {
  const { t } = useWorkflowText();
  return (
    <PageFrame title={t("nav.integrations")} icon="grid">
      <EnterpriseIntegrations />
    </PageFrame>
  );
}

function EnterpriseIntegrations() {
  const { w } = useWorkflowText();
  const { enterpriseKey } = useParams();
  const { allowed, client, directory, enterprises, loading } =
    useAdminEnterprises();
  const { orgId } = client;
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

  if (!allowed) return <ForbiddenPage />;
  if (loading) return <LoadingStatus>{w("loading")}</LoadingStatus>;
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
