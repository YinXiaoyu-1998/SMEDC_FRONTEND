import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useText } from "@/i18n/useText";
import styles from "./PasswordInput.module.css";

type PasswordProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  label: string;
};

export function PasswordInput({ id, label, ...input }: PasswordProps) {
  const { locale } = useText();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const action =
    locale === "zh" ? (visible ? "隐藏" : "显示") : visible ? "Hide " : "Show ";
  return (
    <span
      className={styles.wrap}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setVisible(false);
      }}
    >
      <input {...input} id={id} type={visible ? "text" : "password"} />
      <button
        type="button"
        className={styles.toggle}
        aria-label={action + label}
        aria-controls={id}
        disabled={input.disabled}
        onMouseDown={(event) => {
          event.preventDefault();
          document.getElementById(id)?.focus({ preventScroll: true });
        }}
        onClick={() => setVisible((value) => !value)}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </span>
  );
}
