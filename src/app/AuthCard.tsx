import { LoadingStatus } from "@/ui/LoadingStatus";
import type { ReactNode } from "react";

import { Brand, type BrandTone } from "@/app/Brand";
import { LanguageSwitch } from "@/app/LanguageSwitch";
import { useText } from "@/i18n/useText";

import styles from "./LoginPage.module.css";

interface AuthCardProps {
  readonly title: string;
  readonly titleId?: string;
  readonly brandTone?: BrandTone;
  readonly children: ReactNode;
}

export function AuthCard({
  title,
  titleId = "auth-title",
  brandTone = "default",
  children,
}: AuthCardProps) {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby={titleId}>
        <div className={styles.topRow}>
          <span className={styles.brand}>
            <Brand tone={brandTone} />
          </span>
          <LanguageSwitch />
        </div>
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        {children}
      </section>
    </main>
  );
}

export function AuthCardLoading({ titleKey }: { titleKey: string }) {
  const { t } = useText();
  return (
    <AuthCard title={t(titleKey)}>
      <LoadingStatus>{t("app.loading")}</LoadingStatus>
    </AuthCard>
  );
}
