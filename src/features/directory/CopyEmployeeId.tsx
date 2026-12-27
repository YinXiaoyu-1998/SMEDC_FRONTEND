import { useEffect, useState } from "react";
import { useText } from "@/i18n/useText";
import { Button } from "@/ui/Button";
import styles from "./Page.module.css";

export function CopyEmployeeId({
  uid,
  showId = false,
}: {
  uid: string;
  showId?: boolean;
}) {
  const { locale } = useText();
  const [status, setStatus] = useState<
    "idle" | "copying" | "copied" | "manual"
  >("idle");
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(uid);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <>
      {showId && <code className={styles.employeeId}>{uid}</code>}
      <Button
        className={styles.rowAction}
        variant="ghost"
        busy={status === "copying"}
        onClick={() => void copy()}
      >
        <span aria-live="polite">
          {status === "copied"
            ? locale === "zh"
              ? "已复制"
              : "Copied"
            : locale === "zh"
              ? "复制标识"
              : "Copy ID"}
        </span>
      </Button>
      {status === "manual" && (
        <span role="status" className={styles.manualCopy}>
          {locale === "zh"
            ? "无法自动复制，请手动复制"
            : "Select and copy the ID manually"}
          {!showId && <code className={styles.employeeId}>{uid}</code>}
        </span>
      )}
    </>
  );
}
