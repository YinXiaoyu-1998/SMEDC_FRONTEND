import { useLabel } from "./useLabel";
import { readPaint } from "./chartPaint";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, RefreshCw } from "lucide-react";
import { Button } from "@/ui/Button";
import { AuthCard } from "@/app/AuthCard";
import { Field } from "@/ui/Field";
import { Choice, Panel } from "./shared";
type Samples = {
  landing?: boolean;
  pdf?: boolean;
  agent: boolean;
  reports: { kind: string }[];
  extras: boolean;
};
function useSamples() {
  const [samples, load] = useState<Samples>();
  useEffect(() => {
    void fetch("./samples.json")
      .then((r) => r.json())
      .then(load)
      .catch(() => load({ agent: false, reports: [], extras: false }));
  }, []);
  return samples;
}
function Attachments({ pdf }: { pdf: boolean }) {
  const t = useLabel(),
    [tab, pick] = useState(0),
    [version, change] = useState(1);
  const keys = ["mail", "ledger", "review", "cost", "workbook"];
  const name = keys[tab]!;
  const kind = name === "workbook" ? "cost" : name;
  const base = "./examples/" + kind + (version ? "" : "-original");
  const sheet = name === "review" || name === "workbook";
  const notes = [
    t(
      "原始邮件模板，设密链接已停用。",
      "Actual template with setup link disabled.",
    ),
    t(
      "按台账生成器的 11 列工作簿排版，供打印预览。",
      "Print proof using the ledger’s 11-column workbook.",
    ),
    t(
      "评价审阅表 · 表头与原始列顺序",
      "Review workbook · headers and column order",
    ),
    t("成本核算 · 合成的单店原料数据", "Cost accounting · sample inventory"),
    t(
      "金额差额的正负条件色沿用原值。",
      "Existing conditional colors for variances are retained.",
    ),
  ];
  return (
    <Panel
      title={t("交付样张", "Samples")}
      extra={
        <Choice
          label={t("样张版本", "Sample version")}
          options={[t("原版", "Original"), t("新版", "New")]}
          value={version}
          onChoose={change}
        />
      }
    >
      <Choice
        label={t("样张类型", "Format")}
        options={[
          t("设密邮件", "Email"),
          t("台账打印", "Ledger"),
          t("评价表", "Reviews"),
          t("成本报告", "Cost report"),
          t("成本表", "Costs"),
        ]}
        value={tab}
        onChoose={pick}
      />
      <div className="between sampleHead">
        <p>{notes[tab]}</p>
        {name === "ledger" && pdf && (
          <a
            className="textBtn"
            href={base + ".pdf"}
            target="_blank"
            rel="noreferrer"
          >
            <ArrowUpRight />
            PDF
          </a>
        )}
        {(sheet || name === "ledger") && (
          <a
            className="textBtn"
            href={
              name === "ledger" && !pdf
                ? "./examples/ledger.xlsx"
                : base + ".xlsx"
            }
            download
          >
            <Download />
            Excel
          </a>
        )}
        {!sheet && (
          <a className="textBtn" href={base + ".html"} download>
            <Download />
            HTML
          </a>
        )}
      </div>
      {sheet ? (
        <div className="sheet">
          <img src={base + ".png"} alt={notes[tab]} />
        </div>
      ) : (
        <iframe
          sandbox="allow-scripts"
          title={notes[tab]}
          src={base + ".html"}
          className="paper"
        />
      )}
    </Panel>
  );
}
export function Surfaces({ dark }: { dark: boolean }) {
  const t = useLabel(),
    samples = useSamples(),
    [signed, sign] = useState(false);
  return (
    <>
      <div className="duo">
        <Panel title={t("管理台 · 登录", "Console · sign-in")}>
          <div className="auth">
            <AuthCard title={t("登录企业智脑", "Sign in")}>
              <Field label={t("模拟账号", "Demo account")}>
                <input value="demo@example.invalid" readOnly />
              </Field>
              <Button onClick={() => sign(!signed)}>
                {signed
                  ? t("退出模拟登录", "Sign out")
                  : t("模拟登录", "Sign in locally")}
              </Button>
              {signed && (
                <p role="status">
                  {t(
                    "已进入示例餐饮管理有限公司",
                    "Signed into the demo workspace",
                  )}
                </p>
              )}
            </AuthCard>
          </div>
        </Panel>
        <Panel title={t("Agent · 操作确认", "Agent · permission")}>
          {samples?.agent ? (
            <>
              <iframe
                title="Agent"
                src={"./agent/index.html#" + (dark ? "dark" : "light")}
                key={String(dark)}
                className="agent"
              />
              <p className="hint">
                {t(
                  "调用 Agent 客户端的原生按钮，使用同一份主题。",
                  "The Agent button uses the same theme aliases.",
                )}
              </p>
            </>
          ) : (
            t(
              "构建时指定工作区可加载 Agent 样例。",
              "Build with the workspace to include the Agent sample.",
            )
          )}
        </Panel>
      </div>
      {samples?.extras && <Attachments pdf={Boolean(samples.pdf)} />}
      {samples?.landing && (
        <Panel
          title={t("官网首屏", "Landing page")}
          extra={
            <span className="hint">
              {t("静态样张 · 官网草稿 #32", "Static preview · draft #32")}
            </span>
          }
        >
          <iframe
            title={t("官网首屏", "Landing page")}
            className="paper"
            src="./examples/landing.html"
            sandbox=""
          />
        </Panel>
      )}
    </>
  );
}

function Comparison({ kind }: { kind: string }) {
  const t = useLabel(),
    [variant, pick] = useState(1),
    [mode, layout] = useState(0);
  const frameBox = useRef<HTMLDivElement>(null);
  const [counts, report] = useState<{ n: number; diff: number } | null>(null);
  const names = [t("原版", "Original"), t("新版", "Candidate")];
  const sources = [
    "./" + kind + "-original.html",
    "./" + kind + "-candidate.html",
  ];
  function compare() {
    const frames = frameBox.current?.querySelectorAll("iframe");
    const a = frames?.[0]?.contentDocument,
      b = frames?.[1]?.contentDocument;
    if (!a || !b || a.readyState !== "complete" || b.readyState !== "complete")
      return;
    const before = readPaint(a),
      after = readPaint(b);
    const n = Math.max(before.length, after.length);
    let diff = 0;
    for (let i = 0; i < n; i++)
      if (JSON.stringify(before[i]) !== JSON.stringify(after[i])) diff++;
    report({ n, diff });
  }
  useEffect(() => {
    const handle = window.setTimeout(compare, 600);
    window.addEventListener("resize", compare);
    return () => {
      clearTimeout(handle);
      window.removeEventListener("resize", compare);
    };
  }, [mode]);
  return (
    <>
      <div className="reportControls">
        <Choice
          label={t("版本", "Version")}
          options={names}
          value={variant}
          onChoose={pick}
        />
        <Choice
          label={t("预览方式", "Layout")}
          options={[t("切换", "Switch"), t("并排", "Side by side")]}
          value={mode}
          onChoose={layout}
        />
        <button className="textBtn" onClick={compare}>
          <RefreshCw />
          {t("核对颜色", "Compare colors")}
        </button>
        <a
          className="textBtn"
          href={sources[variant]}
          target="_blank"
          rel="noreferrer"
        >
          {t("独立打开", "Open")}
          <ArrowUpRight />
        </a>
        <a className="textBtn" href={sources[variant]} download>
          <Download />
          HTML
        </a>
      </div>
      <div
        role="status"
        className={
          "notice " +
          (!counts?.n ? "info" : counts.diff ? "warning" : "success")
        }
      >
        {!counts?.n
          ? t("等待可比较的图表", "Waiting for charts")
          : counts.diff
            ? t(
                "有 " + counts.diff + " 处不同，请对齐两个页面的视图后复核。",
                counts.diff +
                  " differences. Match both views and compare again.",
              )
            : t(
                "两版当前视图的 " + counts.n + " 个图形与标记用色一致。",
                "Matching paint on " + counts.n + " chart elements.",
              )}
      </div>
      <div ref={frameBox} className={"frames " + (mode ? "split" : "")}>
        {sources.map((src, i) => (
          <iframe
            key={src}
            title={names[i]}
            className={!mode && variant !== i ? "behind" : ""}
            inert={!mode && variant !== i}
            onLoad={(e) => {
              compare();
              const frame = e.currentTarget.contentWindow;
              const invalidate = () => report(null);
              frame?.addEventListener("hashchange", invalidate);
              frame?.addEventListener("change", invalidate);
              frame?.addEventListener("click", invalidate);
            }}
            src={src}
          />
        ))}
      </div>
      <p className="hint">
        {t(
          "切换或并排查看相同数据。更改筛选条件后，请将两版调到相同视图再核对颜色。",
          "Use matching filters and views before comparing again.",
        )}
      </p>
    </>
  );
}
export function Reports() {
  const t = useLabel(),
    [i, choose] = useState(0),
    samples = useSamples();
  const names = [
    t("经营周报", "Weekly"),
    t("经营月报", "Monthly"),
    t("经营诊断", "Diagnosis"),
  ];
  if (!samples?.reports.length)
    return (
      <Panel title={t("经营报告", "Reports")}>
        {t(
          "请用配套技能仓的测试样本构建。",
          "Build with companion fixtures to enable comparisons.",
        )}
      </Panel>
    );
  const kind = samples.reports[i]!.kind;
  return (
    <Panel
      title={t("经营报告", "Business reports")}
      extra={
        <Choice
          label={t("报告类型", "Reports")}
          options={names}
          value={i}
          onChoose={choose}
        />
      }
    >
      <Comparison kind={kind} key={kind} />
    </Panel>
  );
}
