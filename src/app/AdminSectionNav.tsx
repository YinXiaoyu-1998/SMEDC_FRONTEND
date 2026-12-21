import { appPaths } from "@/app/paths";
import { SectionNav } from "@/app/SectionNav";
import { useText } from "@/i18n/useText";

import { AdminIcon } from "@/ui/AdminIcon";

export function AdminSectionNav({ orgId }: { readonly orgId: string }) {
  const { t } = useText();

  return (
    <SectionNav
      label={t("nav.management")}
      items={[
        {
          to: appPaths.permissions(orgId),
          label: t("nav.permissions"),
          icon: <AdminIcon name="shield" />,
        },
        {
          to: appPaths.directory(orgId),
          label: t("nav.directory"),
          icon: <AdminIcon name="building" />,
        },
        {
          to: appPaths.integrations(orgId),
          label: t("nav.integrations"),
          icon: <AdminIcon name="grid" />,
        },
        {
          to: appPaths.workflows(orgId),
          label: t("nav.workflows"),
          icon: <AdminIcon name="tasks" />,
        },
        {
          to: appPaths.accounts(orgId),
          label: t("nav.accounts"),
          icon: <AdminIcon name="person" />,
        },
      ]}
    />
  );
}
