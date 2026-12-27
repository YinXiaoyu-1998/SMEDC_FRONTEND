import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";

import { useLogout, useSession, type Session } from "@/api/session";
import { AppShell } from "@/app/AppShell";
import { useAuthFeedback } from "@/app/authFeedback";
import { ForbiddenPage } from "@/app/ForbiddenPage";
import { LoadingSkeleton } from "@/app/LoadingSkeleton";
import { SessionErrorPage } from "@/app/SessionErrorPage";
import { appPaths, buildLoginPath } from "@/app/paths";
import type { EnterpriseChoice } from "@/features/admin/useAdminEnterprises";

function SessionOutlet({ session }: { session: Session }) {
  const { pathname } = useLocation();
  const [owner, setOwner] = useState({ session, generation: 0 });
  const [choice, remember] = useState("");
  const previous = owner.session;
  // 只有身份或登录会话变化才清空页面状态。普通会话重查和企业选择不重挂编辑器。
  if (
    previous.identity.userAccountId !== session.identity.userAccountId ||
    previous.identity.orgId !== session.identity.orgId ||
    previous.csrfToken !== session.csrfToken ||
    previous.identity.role !== session.identity.role ||
    previous.canManageSettings !== session.canManageSettings
  ) {
    setOwner({ session, generation: owner.generation + 1 });
    remember("");
  }
  return (
    <Outlet
      key={pathname.startsWith("/admin/") ? owner.generation : 0}
      context={{ choice, remember } satisfies EnterpriseChoice}
    />
  );
}

export function SessionGate() {
  const sessionQuery = useSession();
  const logout = useLogout();
  const location = useLocation();
  const { forbidden, clearForbidden } = useAuthFeedback();

  if (logout.isSuccess) return <Navigate to={appPaths.home} replace />;

  if (sessionQuery.isPending) {
    return <LoadingSkeleton />;
  }

  if (sessionQuery.isError) {
    return (
      <SessionErrorPage
        retrying={sessionQuery.isFetching}
        onRetry={() => {
          void sessionQuery.refetch();
        }}
      />
    );
  }

  const session = sessionQuery.data;
  if (session === null || session === undefined) {
    // The logout request may clear the cached session before its mutation settles.
    if (logout.isPending) return <LoadingSkeleton />;
    return (
      <Navigate
        to={
          logout.isError
            ? appPaths.home
            : buildLoginPath(`${location.pathname}${location.search}`)
        }
        replace
      />
    );
  }

  return (
    <AppShell
      session={session}
      onLogout={() => logout.mutate(session.csrfToken)}
      logoutPending={logout.isPending}
      logoutFailed={logout.isError}
    >
      {forbidden ? (
        <ForbiddenPage onRetry={clearForbidden} />
      ) : (
        <SessionOutlet session={session} />
      )}
    </AppShell>
  );
}
