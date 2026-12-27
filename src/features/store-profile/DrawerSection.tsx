import type { ReactNode } from "react";

import styles from "./Page.module.css";

/** 抽屉分区：标题、口径提示与右侧动作共用同一套间距，不另起视觉规范。 */
export function DrawerSection({
  title,
  hint,
  actions,
  children,
}: {
  readonly title: string;
  readonly hint?: string | undefined;
  readonly actions?: ReactNode | undefined;
  readonly children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        {actions}
      </div>
      {hint === undefined ? null : <p className={styles.sectionHint}>{hint}</p>}
      {children}
    </section>
  );
}

export interface ReadOnlyEntry {
  readonly key: string;
  readonly label: string;
  readonly value: string;
}

/** 只读态用定义列表表达，不渲染禁用输入框冒充可编辑。 */
export function ReadOnlyFields({
  entries,
}: {
  readonly entries: readonly ReadOnlyEntry[];
}) {
  return (
    <dl className={styles.readOnlyGrid}>
      {entries.map((entry) => (
        <div className={styles.readOnlyItem} key={entry.key}>
          <dt className={styles.readOnlyLabel}>{entry.label}</dt>
          <dd className={styles.readOnlyValue}>
            {entry.value === "" ? "—" : entry.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
