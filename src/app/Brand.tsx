import { useText } from "@/i18n/useText";
import styles from "./Brand.module.css";

export type BrandTone = "default" | "muted";

interface BrandProps {
  readonly tone?: BrandTone;
}

export function Brand({ tone = "default" }: BrandProps) {
  const { t } = useText();
  return (
    <span
      className={
        tone === "muted" ? `${styles.brand} ${styles.muted}` : styles.brand
      }
      data-tone={tone}
    >
      <img src="/brand/smedc-seahorse.png" width={28} height={40} alt="" />
      {t("app.brand")}
    </span>
  );
}
