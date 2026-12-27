import { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router";

import type { PermissionsEnterprisesListResponse } from "@/api/generated/contract";
import { appPaths } from "@/app/paths";
import { useEnterpriseChoice } from "@/features/admin/useAdminEnterprises";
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
  const { search, key } = useLocation();
  const [manualEntry, setManualEntry] = useState<string>();
  const navigation = useNavigationType();
  const { choice, remember } = useEnterpriseChoice();
  const target = (key: string) => ({
    pathname: destination(orgId, key),
    search,
  });
  const known = (key: string) =>
    enterprises.some((item) => item.enterpriseKey === key);
  const onlyEnterprise = singleEnterpriseKey(enterprises);
  // 后退到多企业选择页时保留该历史项，避免立即跳回刚离开的详情。
  const initial =
    onlyEnterprise ||
    (navigation !== "POP" && manualEntry !== key && known(choice)
      ? choice
      : "");
  if (selected === undefined && initial)
    return <Navigate to={target(initial)} replace />;
  if (onlyEnterprise) return null;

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
          if (!known(enterpriseKey)) return;
          // 手动选择保留历史记录，不要让同一页的自动进入再替换一次。
          setManualEntry(key);
          remember(enterpriseKey);
          void navigate(target(enterpriseKey));
        }}
      />
    </section>
  );
}
