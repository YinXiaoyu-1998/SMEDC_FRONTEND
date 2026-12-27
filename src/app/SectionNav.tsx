import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";

import { AdminIcon } from "@/ui/AdminIcon";
import { appPaths } from "@/app/paths";
import { useText } from "@/i18n/useText";

import styles from "./SectionNav.module.css";

export interface SectionNavItem {
  readonly to: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly matchPrefix?: string;
  readonly exclude?: string;
}

/**
 * 管理设置、企业经营和供应链共用同一条侧栏：选中项用浅底加深色文字，
 * 窄屏改为可换行的横向导航。各业务段只决定条目，不重写视觉。
 */
export function SectionNav({
  label,
  items,
}: {
  readonly label: string;
  readonly items: readonly SectionNavItem[];
}) {
  const { pathname } = useLocation();
  const inSection = (item: SectionNavItem) =>
    item.matchPrefix !== undefined &&
    pathname.startsWith(item.matchPrefix) &&
    pathname !== item.exclude;

  return (
    <nav className={styles.nav} aria-label={label}>
      {items.map((item) =>
        item.matchPrefix ? (
          <Link
            key={item.to}
            to={item.to}
            className={
              inSection(item) ? `${styles.link} ${styles.active}` : styles.link
            }
            aria-current={inSection(item) ? "location" : undefined}
          >
            {item.icon}
            {item.label}
          </Link>
        ) : (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ),
      )}
    </nav>
  );
}

/**
 * 企业经营：门店巡检沿用原有巡检入口、页签和权限，旧路径保持不变；
 * 门店资料只在会话下发读能力时出现。只有资料权限时不显示巡检条目。
 */
export function OperationsSectionNav({
  inspectionPath,
  showStoreProfiles = false,
  showWorkforce = false,
  showSelfAttendance = false,
}: {
  readonly inspectionPath: string | null;
  readonly showStoreProfiles?: boolean;
  readonly showWorkforce?: boolean;
  readonly showSelfAttendance?: boolean;
}) {
  const { t } = useText();

  return (
    <SectionNav
      label={t("nav.operationsSections")}
      items={[
        ...(inspectionPath === null
          ? []
          : [
              {
                to: inspectionPath,
                label: t("nav.storeInspections"),
                icon: <AdminIcon name="store" />,
              },
            ]),
        ...(showWorkforce
          ? [
              {
                to: appPaths.workforceSchedule,
                label: t("workforce.title"),
                icon: <AdminIcon name="tasks" />,
                matchPrefix: "/workforce/",
                exclude: appPaths.workforceSelf,
              },
            ]
          : []),
        ...(showSelfAttendance
          ? [
              {
                to: appPaths.workforceSelf,
                label: t("workforce.self"),
                icon: <AdminIcon name="person" />,
              },
            ]
          : []),
        ...(showStoreProfiles
          ? [
              {
                to: appPaths.storeProfiles,
                label: t("nav.storeProfiles"),
                icon: <AdminIcon name="document" />,
              },
            ]
          : []),
      ]}
    />
  );
}

/** 供应链：台账下载中心为默认页，保质期管理对所有已登录员工可读。 */
export function SupplyChainSectionNav() {
  const { t } = useText();

  return (
    <SectionNav
      label={t("nav.supplyChainSections")}
      items={[
        {
          to: appPaths.ledger,
          label: t("nav.ledger"),
          icon: <AdminIcon name="archive" />,
        },
        {
          to: appPaths.shelfLife,
          label: t("nav.shelfLife"),
          icon: <AdminIcon name="journal" />,
        },
      ]}
    />
  );
}
