import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useOutletContext, useParams } from "react-router";

import { useSession } from "@/api/session";
import { listEnterprises, workflowQueryKeys } from "@/features/workflows/api";

export interface EnterpriseChoice {
  readonly choice: string;
  readonly remember: (key: string) => void;
}

export function useEnterpriseChoice() {
  return useOutletContext<EnterpriseChoice>();
}

export function useAdminEnterprises() {
  const { orgId = "" } = useParams();
  const session = useSession().data;
  const allowed =
    !!session?.canManageSettings &&
    session.identity.role === "admin" &&
    session.identity.orgId === orgId;
  const client = useMemo(
    () => ({ orgId, csrfToken: session?.csrfToken ?? "" }),
    [orgId, session?.csrfToken],
  );
  const directory = useQuery({
    queryKey: workflowQueryKeys.enterprises(orgId),
    queryFn: ({ signal }) => listEnterprises(client, signal),
    enabled: allowed,
    refetchOnMount: "always",
    retry: false,
  });

  // 切页时先核对本次授权，不能用其他页面留下的缓存决定自动进入哪家企业。
  const loading = !directory.isFetchedAfterMount || directory.isPending;
  const enterprises =
    allowed && !loading && directory.isSuccess
      ? directory.data.enterprises
      : [];
  return { allowed, client, directory, enterprises, loading };
}
