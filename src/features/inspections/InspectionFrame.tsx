import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";

import { useSession } from "@/api/session";
import { PageFrame } from "@/app/PageFrame";
import {
  appPaths,
  canAccessInspections,
  canMaintainInspectionTemplates,
} from "@/app/paths";
import { useText } from "@/i18n/useText";
import { PageSection } from "@/ui/PageSection";

import styles from "./InspectionFrame.module.css";

export function InspectionFrame({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  const { t } = useText();
  const session = useSession().data;
  const showSheets = !!session && canAccessInspections(session);
  const showTemplates = !!session && canMaintainInspectionTemplates(session);

  const navigation =
    showSheets || showTemplates ? (
      <nav aria-label={t("nav.inspectionSections")} className={styles.tabs}>
        {showSheets ? (
          <NavLink end to={appPaths.inspections} className={() => styles.tab}>
            {t("nav.inspectionSheets")}
          </NavLink>
        ) : null}
        {showTemplates ? (
          <NavLink
            end
            to={appPaths.inspectionTemplates}
            className={() => styles.tab}
          >
            {t("nav.inspectionTemplates")}
          </NavLink>
        ) : null}
      </nav>
    ) : null;

  return (
    <PageFrame title={title} navigation={navigation}>
      {children}
    </PageFrame>
  );
}

export function InspectionAccessNotice({ message }: { message: string }) {
  const { t } = useText();
  return (
    <PageSection title={t("errors.forbidden.title")} description={message}>
      <div>
        <Link to={appPaths.home}>{t("errors.home")}</Link>
      </div>
    </PageSection>
  );
}
