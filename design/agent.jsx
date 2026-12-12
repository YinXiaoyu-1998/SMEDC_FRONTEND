import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Button } from "./Button";
const sheet = document.createElement("link");
sheet.rel = "stylesheet";
sheet.href = "../kit/theme.css";
document.head.append(sheet);
document.documentElement.dataset.scheme =
  location.hash === "#dark" ? "dark" : "light";
function Preview() {
  const [state, set] = useState("idle");
  return (
    <div
      style={{
        borderRadius: 16,
        padding: 22,
        color: "var(--color-text)",
        background: "var(--color-surface)",
        font: "14px/1.65 var(--font-family-base)",
      }}
    >
      <strong style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <img src="../kit/seahorse.png" width="23" alt="" />
        企业智脑 Agent
      </strong>
      <h3>允许读取本地模拟周报？</h3>
      <p>仅限本次预览，不会读取设备文件。</p>
      <div
        aria-live="polite"
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {state === "idle" ? (
          <>
            <Button variant="primary" onClick={() => set("ok")}>
              允许一次
            </Button>
            <Button variant="outline" onClick={() => set("cancel")}>
              拒绝
            </Button>
          </>
        ) : (
          <>
            {state === "ok" ? "已允许本次操作" : "已拒绝"}
            <Button variant="outline" onClick={() => set("idle")}>
              重新体验
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
createRoot(document.getElementById("agent")).render(<Preview />);
