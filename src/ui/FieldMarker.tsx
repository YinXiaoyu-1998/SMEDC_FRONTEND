import styles from "./Field.module.css";

/**
 * 字段标签上的必填/选填标记。
 * 标记只用于视觉提示，aria-hidden 避免改变既有控件的可访问名称。
 */
export function FieldMarker({
  required = false,
  optionalLabel,
}: {
  readonly required?: boolean;
  readonly optionalLabel?: string | undefined;
}) {
  if (required) {
    return (
      <span className={styles.required} data-marker="*" aria-hidden="true" />
    );
  }
  if (optionalLabel === undefined) return null;
  return (
    <span
      className={styles.optional}
      data-marker={optionalLabel}
      aria-hidden="true"
    />
  );
}
