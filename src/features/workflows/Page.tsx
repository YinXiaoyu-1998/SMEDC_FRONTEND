import { LoadingStatus } from "@/ui/LoadingStatus";
import { useCallback, useMemo } from "react";
import type { ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

import { ForbiddenPage } from "@/app/ForbiddenPage";
import { useAdminEnterprises } from "@/features/admin/useAdminEnterprises";
import { PageFrame } from "@/app/PageFrame";
import { appPaths } from "@/app/paths";
import { EnterprisePicker } from "@/features/workflows/EnterprisePicker";
import { LoadFailure } from "@/features/workflows/ErrorNotice";
import { WorkflowEditor } from "@/features/workflows/WorkflowEditor";
import {
  listStores,
  loadEnterpriseWorkflows,
  workflowQueryKeys,
  type WorkflowBundle,
} from "@/features/workflows/api";
import { useWorkflowText } from "@/features/workflows/text";
import { useText } from "@/i18n/useText";

import styles from "@/features/workflows/Page.module.css";

export function WorkflowsPage() {
  const { t } = useText();
  const { w } = useWorkflowText();
  const { enterpriseKey } = useParams();
  const queryClient = useQueryClient();
  const { allowed, client, directory, enterprises, loading } =
    useAdminEnterprises();
  const { orgId } = client;
  const storesQuery = useQuery({
    queryKey: workflowQueryKeys.stores(orgId),
    queryFn: () => listStores(client),
    enabled: allowed,
    retry: false,
  });

  const enterprise = enterprises.find(
    (item) => item.enterpriseKey === enterpriseKey,
  );
  const enterpriseKnown = enterprise !== undefined;

  const bundleQuery = useQuery({
    queryKey: workflowQueryKeys.bundle(orgId, enterpriseKey ?? ""),
    queryFn: () => loadEnterpriseWorkflows(client, enterpriseKey ?? ""),
    enabled: allowed && enterpriseKey !== undefined && enterpriseKnown,
    retry: false,
  });

  const updateBundle = useCallback(
    (next: WorkflowBundle | ((current: WorkflowBundle) => WorkflowBundle)) => {
      if (enterpriseKey === undefined) return;
      queryClient.setQueryData<WorkflowBundle>(
        workflowQueryKeys.bundle(orgId, enterpriseKey),
        (current) =>
          typeof next === "function"
            ? current === undefined
              ? current
              : next(current)
            : next,
      );
    },
    [enterpriseKey, orgId, queryClient],
  );

  const stores = useMemo(
    () =>
      (storesQuery.data?.stores ?? [])
        .filter(
          (store) =>
            store.enterpriseKey === enterpriseKey &&
            (store.confirmation === undefined ||
              store.confirmation === "confirmed"),
        )
        .map((store) => ({
          name: store.officialName ?? store.name,
          retired: store.retired,
          ...(store.storeId === undefined ? {} : { storeId: store.storeId }),
        })),
    [enterpriseKey, storesQuery.data],
  );

  let content: ReactNode = null;

  if (!allowed) return <ForbiddenPage />;
  if (loading) {
    content = <LoadingStatus>{w("loading")}</LoadingStatus>;
  } else if (directory.isError) {
    content = (
      <LoadFailure
        error={directory.error}
        onRetry={() => void directory.refetch()}
      />
    );
  } else if (enterpriseKey === undefined) {
    content = <EnterprisePicker orgId={orgId} enterprises={enterprises} />;
  } else if (!enterpriseKnown) {
    content = (
      <div className={styles.stack}>
        <p className={styles.error} role="alert">
          {w("expired")}
        </p>
        <Link to={appPaths.permissions(orgId)}>{w("permissionsLink")}</Link>
      </div>
    );
  } else if (storesQuery.isPending) {
    content = <LoadingStatus>{w("loading")}</LoadingStatus>;
  } else if (storesQuery.isError) {
    content = (
      <LoadFailure
        error={storesQuery.error}
        onRetry={() => void storesQuery.refetch()}
      />
    );
  } else if (bundleQuery.isPending) {
    content = <LoadingStatus>{w("loading")}</LoadingStatus>;
  } else if (bundleQuery.isError) {
    content = (
      <LoadFailure
        error={bundleQuery.error}
        onRetry={() => void bundleQuery.refetch()}
      />
    );
  } else if (bundleQuery.data !== undefined) {
    content = (
      <WorkflowEditor
        key={JSON.stringify([orgId, enterpriseKey])}
        client={client}
        enterpriseKey={enterpriseKey}
        enterprises={enterprises}
        enterpriseName={enterprise.enterpriseName}
        stores={stores}
        bundle={bundleQuery.data}
        onUpdateBundle={updateBundle}
      />
    );
  }

  return (
    <PageFrame title={t("pages.workflows.title")} icon="tasks">
      {content}
    </PageFrame>
  );
}
