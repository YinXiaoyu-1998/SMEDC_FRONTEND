import type { Session } from "@/api/session";

export const appPaths = {
  home: "/",
  login: "/login",
  accountNotActivated: "/account-not-activated",
  ledger: "/ledger",
  shelfLife: "/shelf-life",
  orgSkills: "/org-skills",
  inspections: "/inspections",
  inspectionTemplates: "/inspections/templates",
  storeProfiles: "/store-profiles",
  workforceSchedule: "/workforce/schedule",
  workforceAttendance: "/workforce/attendance",
  workforceApprovals: "/workforce/approvals",
  workforceEfficiency: "/workforce/efficiency",
  workforceMonthly: "/workforce/monthly",
  workforceSelf: "/workforce/self",

  accounts: (orgId: string) => `/admin/${encodeURIComponent(orgId)}/accounts`,
  directory: (orgId: string) => `/admin/${encodeURIComponent(orgId)}/directory`,
  permissions: (orgId: string) =>
    `/admin/${encodeURIComponent(orgId)}/permissions`,
  integrations: (orgId: string) =>
    `/admin/${encodeURIComponent(orgId)}/integrations`,
  integration: (orgId: string, enterpriseKey: string) =>
    `/admin/${encodeURIComponent(orgId)}/integrations/${encodeURIComponent(enterpriseKey)}`,
  workflows: (orgId: string) => `/admin/${encodeURIComponent(orgId)}/workflows`,
  workflow: (orgId: string, enterpriseKey: string) =>
    `/admin/${encodeURIComponent(orgId)}/workflows/${encodeURIComponent(enterpriseKey)}`,
} as const;

const internalOrigin = "http://smedc.local";

const knownPathPatterns: readonly RegExp[] = [
  /^\/$/,
  /^\/ledger$/,
  /^\/shelf-life$/,
  /^\/org-skills$/,
  /^\/inspections$/,
  /^\/inspections\/templates$/,
  /^\/store-profiles$/,
  /^\/workforce\/(?:schedule|attendance|approvals|monthly|efficiency|self)$/,
  /^\/admin\/[^/]+\/permissions$/,
  /^\/admin\/[^/]+\/accounts$/,
  /^\/admin\/[^/]+\/directory$/,
  /^\/admin\/[^/]+\/integrations(?:\/[^/]+)?$/,
  /^\/admin\/[^/]+\/workflows$/,
  /^\/admin\/[^/]+\/workflows\/[^/]+$/,
];

function normalizePath(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
}

/**
 * next 只接受可枚举的站内路径，否则登录后可能被带到站外（开放重定向）。
 */
export function sanitizeNextPath(rawNext: string | null): string | null {
  if (rawNext === null || rawNext === "") return null;
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\")
  ) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(rawNext, internalOrigin);
  } catch {
    return null;
  }
  if (url.origin !== internalOrigin) return null;

  const pathname = normalizePath(url.pathname);
  if (!knownPathPatterns.some((pattern) => pattern.test(pathname))) {
    return null;
  }

  return `${pathname}${url.search}`;
}

/** 进入副本须有明确读权，能否填写再按门店和日期核对。 */
export function canAccessInspections(session: Session): boolean {
  return session.canReadInspections === true;
}

export function canMaintainInspectionTemplates(session: Session): boolean {
  return session.canManageInspectionTemplates === true;
}

export function resolveInspectionPath(session: Session): string | null {
  if (canAccessInspections(session)) {
    return appPaths.inspections;
  }
  return canMaintainInspectionTemplates(session)
    ? appPaths.inspectionTemplates
    : null;
}

/** 企业经营（原巡检入口）与供应链各自的侧栏区域，供 AppShell 判断当前高亮。 */
export function isInspectionSectionPath(pathname: string): boolean {
  pathname = normalizePath(pathname);
  return (
    pathname === appPaths.inspections ||
    pathname === appPaths.inspectionTemplates
  );
}

/** 门店资料读能力只决定入口与初始空态；真实读权由每次接口请求判定。 */
export function canReadStoreProfiles(session: Session): boolean {
  return session.canReadStoreProfiles === true;
}

/**
 * 企业经营一级入口的落地页：巡检优先（含只有模板管理权的第三态），
 * 只有门店资料读权时进资料页；两者都没有时隐藏入口。
 */
export function resolveOperationsPath(session: Session): string | null {
  return (
    resolveInspectionPath(session) ??
    (canReadStoreProfiles(session) ? appPaths.storeProfiles : null)
  );
}

/** 企业经营段包含巡检两页与门店资料，高亮不能只认巡检路径。 */
export function isOperationsSectionPath(pathname: string): boolean {
  return (
    isInspectionSectionPath(pathname) ||
    normalizePath(pathname) === appPaths.storeProfiles ||
    /^\/workforce\/(?:schedule|attendance|approvals|monthly|efficiency|self)$/.test(
      normalizePath(pathname),
    )
  );
}

export function isSupplyChainSectionPath(pathname: string): boolean {
  pathname = normalizePath(pathname);
  return pathname === appPaths.ledger || pathname === appPaths.shelfLife;
}

export function resolveHomePath(session: Session): string {
  if (session.canManageSettings) {
    return appPaths.permissions(session.identity.orgId);
  }
  return resolveOperationsPath(session) ?? appPaths.ledger;
}

export function resolveLoginTarget(
  session: Session,
  requestedNext: string | null,
): string {
  const next = sanitizeNextPath(requestedNext);
  if (
    next?.startsWith("/admin/") &&
    (!session.canManageSettings ||
      !next.startsWith(`/admin/${encodeURIComponent(session.identity.orgId)}/`))
  ) {
    return resolveHomePath(session);
  }
  return next ?? resolveHomePath(session);
}

export function buildLoginPath(currentPath: string): string {
  return `${appPaths.login}?next=${encodeURIComponent(currentPath)}`;
}
