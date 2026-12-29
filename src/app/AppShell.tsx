import { useEffect, useState, useRef } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, useLocation, useMatch } from "react-router";

import type { Session } from "@/api/session";
import { AdminSectionNav } from "@/app/AdminSectionNav";
import { LanguageSwitch } from "@/app/LanguageSwitch";
import {
  appPaths,
  canReadStoreProfiles,
  isOperationsSectionPath,
  isSupplyChainSectionPath,
  resolveInspectionPath,
  resolveOperationsPath,
} from "@/app/paths";
import { useWorkforceContext } from "@/features/workforce/api";
import { Brand } from "@/app/Brand";
import { OperationsSectionNav, SupplyChainSectionNav } from "@/app/SectionNav";
import { useText } from "@/i18n/useText";
import theme from "@/styles/AdminTheme.module.css";
import { Button } from "@/ui/Button";

import styles from "./AppShell.module.css";

interface AppShellProps {
  readonly session: Session;
  readonly children: ReactNode;
  readonly onLogout: () => void;
  readonly logoutPending: boolean;
  readonly logoutFailed: boolean;
}

type ConsoleSection =
  | { readonly kind: "admin"; readonly orgId: string }
  | {
      readonly kind: "operations";
      readonly inspectionPath: string | null;
      readonly showStoreProfiles: boolean;
      readonly showWorkforce: boolean;
      readonly showSelfAttendance: boolean;
    }
  | { readonly kind: "supplyChain" };

export function AppShell({
  session,
  children,
  onLogout,
  logoutPending,
  logoutFailed,
}: AppShellProps) {
  const { t } = useText();
  const location = useLocation();
  // 用 location.key 派生展开状态：导航后 key 变化，菜单自动收起，无需在 effect 里同步
  const [openKey, setOpenKey] = useState<string | null>(null);
  const menuOpen = openKey === location.key;
  const [menuInteracted, setMenuInteracted] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        setOpenKey(null);
        toggle.current?.focus({ preventScroll: true });
      }
    };
    const closeOutside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !toggle.current?.contains(event.target) &&
        !menu.current?.contains(event.target)
      )
        setOpenKey(null);
    };
    const wide = window.matchMedia?.("(min-width: 48.01rem)");
    const close = () => {
      setMenuInteracted(false);
      setOpenKey(null);
    };
    wide?.addEventListener("change", close);
    window.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      wide?.removeEventListener("change", close);
      window.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [menuOpen]);

  const isAdminSection = location.pathname.startsWith("/admin/");
  const isOperationsSection = isOperationsSectionPath(location.pathname);
  const isSupplyChainSection = isSupplyChainSectionPath(location.pathname);
  const permissionsMatch = useMatch("/admin/:orgId/permissions");
  const directoryMatch = useMatch("/admin/:orgId/directory");
  const workflowsMatch = useMatch("/admin/:orgId/workflows/:enterpriseKey?");
  const integrationsMatch = useMatch(
    "/admin/:orgId/integrations/:enterpriseKey?",
  );
  const accountsMatch = useMatch("/admin/:orgId/accounts");
  const consoleOrg = session.canManageSettings
    ? (
        permissionsMatch ??
        directoryMatch ??
        workflowsMatch ??
        integrationsMatch ??
        accountsMatch
      )?.params.orgId
    : undefined;
  const managementPath = appPaths.permissions(session.identity.orgId);
  const inspectionPath = resolveInspectionPath(session);
  const workforce = useWorkforceContext(session);
  const workforceEnterprises = workforce.isError
    ? []
    : (workforce.data?.enterprises ?? []);
  const showWorkforce = workforceEnterprises.some(
    ({ stores }) => stores.length > 0,
  );
  const showSelfAttendance = workforceEnterprises.some(
    ({ self }) => self !== null,
  );
  const operationsPath =
    resolveOperationsPath(session) ??
    (showWorkforce
      ? appPaths.workforceSchedule
      : showSelfAttendance
        ? appPaths.workforceSelf
        : null);
  const showStoreProfiles = canReadStoreProfiles(session);

  // 一级入口不变，二级导航随所属业务段显示：管理设置、企业经营、供应链共用同一套侧栏
  const consoleSection: ConsoleSection | null =
    consoleOrg !== undefined
      ? { kind: "admin", orgId: consoleOrg }
      : operationsPath !== null && isOperationsSection
        ? {
            kind: "operations",
            inspectionPath,
            showStoreProfiles,
            showWorkforce,
            showSelfAttendance,
          }
        : isSupplyChainSection
          ? { kind: "supplyChain" }
          : null;

  const navLinkClass = (active: boolean) =>
    active ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        {t("app.skipToContent")}
      </a>

      <header className={styles.header}>
        <Link className={styles.brand} to={appPaths.home}>
          <Brand />
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          ref={toggle}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => {
            setMenuInteracted(true);
            setOpenKey(menuOpen ? null : location.key);
          }}
        >
          {t(menuOpen ? "nav.closeMenu" : "nav.openMenu")}
        </button>

        <nav
          id="primary-navigation"
          data-interacted={menuInteracted || undefined}
          onTransitionEnd={(event) => {
            if (
              event.target === event.currentTarget &&
              event.propertyName === "opacity" &&
              !menuOpen
            )
              setMenuInteracted(false);
          }}
          ref={menu}
          onClick={(event) => {
            if (
              menuOpen &&
              event.target instanceof Element &&
              event.target.closest("a")
            ) {
              setOpenKey(null);
              toggle.current?.focus({ preventScroll: true });
            }
          }}
          className={menuOpen ? `${styles.nav} ${styles.navOpen}` : styles.nav}
          aria-label={t("nav.primary")}
        >
          <ul className={styles.navList}>
            {session.canManageSettings ? (
              <li>
                <Link
                  to={managementPath}
                  className={navLinkClass(isAdminSection)}
                  {...(isAdminSection
                    ? { "aria-current": "page" as const }
                    : {})}
                >
                  {t("nav.management")}
                </Link>
              </li>
            ) : null}
            {operationsPath !== null ? (
              <li>
                <Link
                  to={operationsPath}
                  className={navLinkClass(isOperationsSection)}
                  {...(isOperationsSection
                    ? { "aria-current": "page" as const }
                    : {})}
                >
                  {t("nav.operations")}
                </Link>
              </li>
            ) : null}
            {session.canUseOrgSkills === true && (
              <li>
                <NavLink
                  to={appPaths.orgSkills}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  {t("nav.orgSkills")}
                </NavLink>
              </li>
            )}
            <li>
              <Link
                to={appPaths.ledger}
                className={navLinkClass(isSupplyChainSection)}
                {...(isSupplyChainSection
                  ? { "aria-current": "page" as const }
                  : {})}
              >
                {t("nav.supplyChain")}
              </Link>
            </li>
          </ul>
        </nav>

        <div className={styles.meta}>
          <LanguageSwitch />
          <span className={styles.identity}>
            <span className="visually-hidden">{t("session.identity")}</span>
            {session.identity.organizationName} · {session.identity.displayName}
          </span>
          <Button
            variant="ghost"
            className={styles.logout}
            onClick={onLogout}
            busy={logoutPending}
          >
            {t("nav.logout")}
          </Button>
        </div>
      </header>

      {logoutFailed ? (
        <p className={styles.logoutError} role="alert">
          {t("nav.logoutFailed")}
        </p>
      ) : null}

      <div
        className={
          consoleSection === null
            ? styles.content
            : // 管理设置沿用既有紧凑排版；企业与供应链段只复用侧栏框架，
              // 页面密度保持原有水平，避免无关的整体字号变化
              consoleSection.kind === "admin"
              ? `${styles.consoleShell} ${theme.theme}`
              : styles.consoleShell
        }
      >
        {consoleSection === null ? null : (
          <aside className={styles.consoleSidebar}>
            {consoleSection.kind === "admin" ? (
              <AdminSectionNav orgId={consoleSection.orgId} />
            ) : consoleSection.kind === "operations" ? (
              <OperationsSectionNav
                inspectionPath={consoleSection.inspectionPath}
                showStoreProfiles={consoleSection.showStoreProfiles}
                showWorkforce={consoleSection.showWorkforce}
                showSelfAttendance={consoleSection.showSelfAttendance}
              />
            ) : (
              <SupplyChainSectionNav />
            )}
          </aside>
        )}
        <main id="main-content" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
