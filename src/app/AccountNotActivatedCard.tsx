import { AuthCard } from "@/app/AuthCard";
import { appPaths } from "@/app/paths";
import { useText } from "@/i18n/useText";

import styles from "./AccountNotActivatedCard.module.css";

/** 注册完成、网页登录和设备授权登录共用的“账号尚未激活”认证卡片。 */
export function AccountNotActivatedCard() {
  const { t } = useText();

  return (
    <AuthCard
      title={t("accountActivation.title")}
      titleId="account-activation-title"
      brandTone="muted"
    >
      <p className={styles.description} role="status">
        {t("accountActivation.description")}
      </p>
      <section className={styles.contact} aria-labelledby="activation-contact">
        <h2 className={styles.contactTitle} id="activation-contact">
          {t("accountActivation.contact")}
        </h2>
        <p className={styles.contactName}>殷啸宇</p>
        <p className={styles.contactLine}>
          {t("accountActivation.phone")}
          <a href="tel:18514577162">18514577162</a>
          <span className={styles.wechatNote}>
            {t("accountActivation.wechat")}
          </span>
        </p>
        <p className={styles.contactLine}>
          {t("accountActivation.email")}
          <a href="mailto:consyinxy@gmail.com">consyinxy@gmail.com</a>
        </p>
      </section>
      <a className={styles.login} href={appPaths.login}>
        {t("accountActivation.login")}
      </a>
    </AuthCard>
  );
}
