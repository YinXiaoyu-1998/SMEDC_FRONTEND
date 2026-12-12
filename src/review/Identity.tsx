import { useLabel } from "./useLabel";
import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleMinus,
  Copy,
  Download,
  Info,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { Mark, Panel, Swatch } from "./shared";
import theme from "../../design/theme.json";
type Props = { notify: (msg: string) => void; dark: boolean };

export function Identity({ notify, dark }: Props) {
  const t = useLabel(),
    [background, bg] = useState(0),
    [old, compare] = useState(false),
    [copied, setCopy] = useState("");
  const colors = dark ? theme.roles.dark : theme.roles.light;
  async function copy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopy(hex);
      notify(t("已复制 ", "Copied ") + hex);
      window.setTimeout(() => setCopy(""), 1600);
    } catch {
      notify(t("色值为 ", "Value ") + hex);
    }
  }
  const palette = [
    [t("橘红", "Orange"), theme.brand.orange],
    [t("暖黄", "Amber"), theme.brand.amber],
    [t("炭黑", "Ink"), theme.brand.ink],
  ] as const;
  const roles = [
    ["accent", Zap, t("主操作", "Primary"), t("保存、提交", "Save, submit")],
    [
      "success",
      CheckCircle2,
      t("成功", "Success"),
      t("已完成、已启用", "Completed, enabled"),
    ],
    [
      "warning",
      TriangleAlert,
      t("警告", "Warning"),
      t("待核对、临近到期", "Pending, expiring"),
    ],
    [
      "danger",
      CircleAlert,
      t("危险", "Danger"),
      t("删除、操作失败", "Delete, failure"),
    ],
    ["info", Info, t("信息", "Info"), t("消息、处理中", "Updates, progress")],
    [
      "muted",
      CircleMinus,
      t("中性", "Neutral"),
      t("次要说明、停用", "Details, disabled"),
    ],
  ] as const;
  return (
    <>
      <div className="duo brandGrid">
        <Panel
          title={t("品牌标志", "Brand mark")}
          extra={
            <button
              aria-pressed={old}
              className="textBtn"
              onClick={() => compare(!old)}
            >
              <ArrowLeftRight />
              {old
                ? t("返回新版", "Candidate")
                : t("对照原版", "Compare original")}
            </button>
          }
        >
          <div className={"stage bg" + background}>
            <div className="guides">
              <i />
              <i />
              <i />
              <i />
              <Mark old={old} height={214} />
            </div>
            <small>{old ? t("原版", "Original") : "SMEDC"}</small>
          </div>
          <div className="between markControls">
            <div
              role="group"
              aria-label={t("背景", "Background")}
              className="row backgrounds"
            >
              {[
                t("米白", "Ivory"),
                t("纯白", "White"),
                t("深色", "Dark"),
                t("透明", "Transparent"),
              ].map((name, i) => (
                <button
                  type="button"
                  className={"bg" + i}
                  key={i}
                  title={name}
                  aria-label={name}
                  aria-pressed={i === background}
                  onClick={() => bg(i)}
                />
              ))}
            </div>
            <a
              className="textBtn"
              href={"./kit/" + (old ? "original" : "seahorse") + ".png"}
              download
            >
              <Download />
              {t("下载标志", "Download PNG")}
            </a>
          </div>
        </Panel>
        <Panel
          title={t("品牌色板", "Brand palette")}
          extra={
            <span className="hint">
              {t("点击复制色值", "Click to copy HEX")}
            </span>
          }
        >
          <div className="palette">
            {palette.map(([title, hex], i) => (
              <button
                key={hex}
                style={{ background: hex }}
                onClick={() => void copy(hex)}
              >
                <span>
                  {title}
                  <code>{hex}</code>
                </span>
                {copied === hex ? <Check /> : <Copy />}
                {i === 0 && <span className="sunburst" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="between rampTitle">
            <b>{t("橘红色阶", "Orange scale")}</b>
            <code>50 – 900</code>
          </div>
          <div className="ramp">
            {theme.brand.ramp.map((hex, i) => (
              <div key={hex}>
                <Swatch
                  hex={hex}
                  title={hex}
                  selected={hex === copied}
                  onCopy={() => void copy(hex)}
                />
                <small>{i ? i * 100 : 50}</small>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel
        title={t("语义颜色", "Semantic colors")}
        extra={
          <span className="hint">
            {t("文字和图标共同表达状态", "Text and icons reinforce each state")}
          </span>
        }
      >
        <div className="roles">
          {roles.map(([id, Icon, label, example]) => {
            const hex = id === "muted" ? colors["text-muted"] : colors[id];
            return (
              <button
                key={id}
                className={"role " + id}
                onClick={() => void copy(hex)}
                title={hex}
              >
                <span className="status">
                  <Icon />
                  {label}
                </span>
                <code>{hex}</code>
                <small>{example}</small>
              </button>
            );
          })}
        </div>
      </Panel>
      <Panel
        title={t("应用尺寸", "Application sizes")}
        extra={
          <a className="textBtn" href="./kit/theme.json" download>
            <ArrowDownToLine />
            {t("下载设计变量", "Download tokens")}
          </a>
        }
      >
        <div className="sizes">
          {[16, 24, 32, 40, 64, 96].map((n) => (
            <div key={n}>
              {old ? (
                <Mark old height={n} />
              ) : (
                <a
                  href={"./kit/icon-" + n + ".png"}
                  download
                  aria-label={t("下载图标", "Download icon") + " " + n + "px"}
                >
                  <img
                    src={"./kit/icon-" + n + ".png"}
                    width={n}
                    height={n}
                    alt=""
                  />
                </a>
              )}
              <code>{n} px</code>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

export function Scale() {
  const t = useLabel(),
    [sample, set] = useState("");
  return (
    <>
      <Panel title={t("文字层级", "Typography")}>
        <input
          aria-label={t("预览文字", "Preview text")}
          placeholder={t(
            "输入一段文字，预览不同字号",
            "Type to test the scale",
          )}
          value={sample}
          onChange={(e) => set(e.target.value)}
        />
        {[
          [
            "2xl",
            t("页面标题", "Title"),
            t("企业全景驾驶舱", "Business dashboard"),
          ],
          [
            "xl",
            t("分区标题", "Section"),
            t("本周门店表现", "Stores this week"),
          ],
          ["lg", t("卡片标题", "Card"), t("午市营业额", "Lunch revenue")],
          [
            "md",
            t("正文", "Body"),
            t("本周营业额为 15,000 元。", "This week’s revenue was ¥15,000."),
          ],
          [
            "sm",
            t("表格", "Table"),
            "中关村大街旗舰店 · Zhongguancun Flagship Store",
          ],
          ["xs", t("辅助说明", "Caption"), "2026.07.20 – 07.26 · SMEDC"],
        ].map(([key, title, copy], i) => (
          <div className="typeRow" key={key}>
            <small>
              {title} ·{" "}
              {
                theme.metrics[
                  ("font-size-" + key) as keyof typeof theme.metrics
                ]
              }
            </small>
            <span
              style={{
                fontSize: "var(--font-size-" + key + ")",
                fontWeight: i < 3 ? 650 : 400,
              }}
            >
              {sample || copy}
            </span>
          </div>
        ))}
      </Panel>
      <div className="duo">
        <Panel title={t("间距", "Spacing")}>
          {Array.from({ length: 8 }, (_, i) => (
            <div className="measure" key={i}>
              <code>space-{i + 1}</code>
              <i style={{ width: "var(--space-" + (i + 1) + ")" }} />
            </div>
          ))}
        </Panel>
        <Panel title={t("圆角", "Radii")}>
          {["sm", "md", "lg", "pill"].map((k) => (
            <div className="measure" key={k}>
              <code>radius-{k}</code>
              <b style={{ borderRadius: "var(--radius-" + k + ")" }} />
              {theme.metrics[("radius-" + k) as keyof typeof theme.metrics]}
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
