import { Link, Navigate, useNavigate } from "react-router";

import type { PermissionsEnterprisesListResponse } from "@/api/generated/contract";
import { appPaths } from "@/app/paths";
import { singleEnterpriseKey } from "@/features/singleEnterpriseKey";
import { PageSection } from "@/ui/PageSection";
import { SelectField } from "@/features/workflows/Fields";
import { useWorkflowText } from "@/features/workflows/text";

import styles from "@/features/workflows/Page.module.css";

type Enterprise = PermissionsEnterprisesListResponse["enterprises"][number];

export function EnterprisePicker({
  orgId,
  enterprises,
  destination = appPaths.workflow,
  selected,
  emptyLabel,
}: {
  readonly orgId: string;
  readonly enterprises: readonly Enterprise[];
  readonly destination?: typeof appPaths.workflow;
  readonly selected?: string | undefined;
  readonly emptyLabel?: string;
}) {
  const { w } = useWorkflowText();
  const navigate = useNavigate();
  const onlyEnterprise = singleEnterpriseKey(enterprises);
  if (onlyEnterprise) {
    if (selected !== undefined) return null;
    return <Navigate to={destination(orgId, onlyEnterprise)} replace />;
  }

  if (enterprises.length === 0) {
    return (
      <PageSection title={w("enterprise")}>
        <p className={styles.hint}>{emptyLabel ?? w("noEnterprises")}</p>
        <Link to={appPaths.permissions(orgId)}>{w("permissionsLink")}</Link>
      </PageSection>
    );
  }

  return (
    <section aria-label={w("enterprise")} className={styles.pickerField}>
      <SelectField
        label={w("enterprise")}
        value={selected ?? ""}
        options={enterprises.map(({ enterpriseKey, enterpriseName }) => ({
          value: enterpriseKey,
          label: enterpriseName,
        }))}
        placeholder={w("choose")}
        onChange={(enterpriseKey) => {
          if (enterpriseKey) void navigate(destination(orgId, enterpriseKey));
        }}
      />
    </section>
  );
}
