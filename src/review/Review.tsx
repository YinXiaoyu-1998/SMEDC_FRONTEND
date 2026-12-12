import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  ClipboardCheck,
  Columns2,
  Download,
  FileChartColumn,
  FormInput,
  Menu,
  MonitorSmartphone,
  Moon,
  MousePointer2,
  Palette,
  PanelLeft,
  Sun,
  Table2,
  Type,
  X,
} from "lucide-react";
import { TextContext, resolveText, type Locale } from "@/i18n/text";
import { baseMessages } from "@/i18n/messages";
import { Choice, Mark } from "./shared";
import { Identity, Scale } from "./Identity";
import { Actions, Forms, Tables } from "./Components";
import { Reports, Surfaces } from "./Surfaces";
import brand from "../../design/theme.json";

const pages = [
  [
    "identity",
    "品牌与色彩",
    "Brand & color",
    Palette,
    Identity,
    "核对海马轮廓、深浅背景、色阶与状态含义。",
    "Check the mark on light and dark surfaces and review color roles.",
  ],
  [
    "type",
    "排版与间距",
    "Type & spacing",
    Type,
    Scale,
    "检查中英文、长文本、密度与圆角。",
    "Inspect long labels, density and corner radii.",
  ],
  [
    "actions",
    "按钮与反馈",
    "Actions & feedback",
    MousePointer2,
    Actions,
    "试用提交、重试与删除，确认主次和风险层级。",
    "Try submitting, retrying and deleting.",
  ],
  [
    "forms",
    "表单与弹窗",
    "Forms & dialogs",
    FormInput,
    Forms,
    "检查校验、冲突、取消保留草稿和焦点返回。",
    "Check validation, conflict, cancel and focus.",
  ],
  [
    "tables",
    "导航与表格",
    "Navigation & tables",
    Table2,
    Tables,
    "切换范围，试用筛选、选择、分页和空状态。",
    "Switch scopes and test filters, selection and pagination.",
  ],
  [
    "surfaces",
    "跨端场景",
    "Product previews",
    MonitorSmartphone,
    Surfaces,
    "对比登录、授权、Agent、邮件和打印样张。",
    "Compare sign-in, permissions, Agent, mail and print samples.",
  ],
  [
    "reports",
    "报告对照",
    "Report comparison",
    FileChartColumn,
    Reports,
    "对比同数据新旧报告并核对图表颜色。",
    "Compare the same data and verify chart colors.",
  ],
] as const;
type Decision = { status: string; note: string };
function currentPage() {
  return Math.max(
    0,
    pages.findIndex((p) => p[0] === location.hash.slice(1)),
  );
}
export function Review() {
  const [active, setActive] = useState(currentPage);
  const [locale, setLocale] = useState<Locale>("zh");
  const [dark, setDark] = useState(false),
    [compact, setCompact] = useState(false),
    [menu, setMenu] = useState(false),
    [collapsed, setCollapsed] = useState(false);
  const [marks, setMarks] = useState<Decision[]>(() =>
    pages.map(() => ({ status: "pending", note: "" })),
  );
  const [name, setName] = useState("");
  const modal = useRef<HTMLDialogElement>(null),
    mobile = useRef<HTMLDialogElement>(null);
  const [toast, message] = useState("");
  const txt = (zh: string, en: string) => (locale === "zh" ? zh : en);
  const label = (index: number) => pages[index]![locale === "zh" ? 1 : 2];
  const [key, , , , Page] = pages[active]!;
  const count = marks.filter((m) => m.status !== "pending").length;
  const passed = marks.filter((m) => m.status === "passed").length;
  const title = txt("评审清单", "Review");
  useEffect(() => {
    const update = () => {
      setActive(currentPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.scheme = dark ? "dark" : "light";
    document.documentElement.dataset.density = compact ? "compact" : "standard";
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    document.title =
      pages[active]![locale === "zh" ? 1 : 2] +
      " · " +
      (locale === "zh" ? "企业智脑" : "SMEDC");
  }, [dark, compact, active, locale]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => message(""), 2000);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (menu) mobile.current?.showModal();
    else if (mobile.current?.open) mobile.current.close();
  }, [menu]);
  const open = () => {
    setMenu(false);
    modal.current?.showModal();
  };
  function record(i: number, changes: Partial<Decision>) {
    setMarks((list) =>
      list.map((m, j) => (j === i ? { ...m, ...changes } : m)),
    );
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            {
              version: brand.version,
              reviewer: name,
              at: new Date().toISOString(),
              passed: passed === pages.length && name.trim() !== "",
              items: marks.map((m, i) => ({ area: pages[i]![1], ...m })),
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "SMEDC-review-" + brand.version + ".json";
    a.click();
    URL.revokeObjectURL(url);
  }
  const sidebar = (
    <>
      <a
        className="word"
        href="#identity"
        aria-label="SMEDC"
        onClick={() => setMenu(false)}
      >
        <Mark height={43} />
        <div>
          <b>{txt("企业智脑", "SMEDC")}</b>
          <small>DESIGN SYSTEM</small>
        </div>
      </a>
      <nav aria-label={txt("评审导航", "Review navigation")}>
        {pages.map(([id, , , Icon], i) => (
          <div key={id}>
            {[0, 2, 5].includes(i) && (
              <h3>
                {i === 0
                  ? txt("设计基础", "Foundations")
                  : i === 2
                    ? txt("通用组件", "Components")
                    : txt("应用预览", "Applications")}
              </h3>
            )}
            <a
              className="navItem"
              href={"#" + id}
              title={label(i)}
              aria-current={active === i ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              <Icon />
              <span>{label(i)}</span>
              {marks[i]!.status === "passed" ? (
                <Check className="tick" />
              ) : marks[i]!.status === "revise" ? (
                <i className="flag" />
              ) : null}
            </a>
          </div>
        ))}
      </nav>
      <button className="progress" onClick={open} aria-label={title}>
        <span>
          <ClipboardCheck />
          {txt("评审进度", "Progress")}
          <b>
            {count} / {pages.length}
          </b>
        </span>
        <progress max={pages.length} value={count} />
      </button>
    </>
  );
  return (
    <TextContext.Provider
      value={{
        locale,
        setLocale,
        t: (key) => resolveText(baseMessages, locale, key),
      }}
    >
      <div className={"lab" + (collapsed ? " collapsed" : "")}>
        <aside className="side">{sidebar}</aside>
        <dialog
          ref={mobile}
          onClose={() => setMenu(false)}
          className="mobileNav"
          aria-label={txt("导航", "Navigation")}
        >
          <button
            className="icon close"
            onClick={() => setMenu(false)}
            aria-label={txt("关闭", "Close")}
          >
            <X />
          </button>
          {sidebar}
        </dialog>
        <div className="workspace">
          <header className="toolbar">
            <div className="row crumbs">
              <button
                className="icon collapse"
                aria-label={txt("切换侧栏", "Toggle sidebar")}
                onClick={() => setCollapsed(!collapsed)}
              >
                <PanelLeft />
              </button>
              <button
                className="icon phone"
                aria-label={txt("打开导航", "Open navigation")}
                onClick={() => setMenu(true)}
              >
                <Menu />
              </button>
              <div className="mobileWord">
                <Mark height={29} />
                {txt("企业智脑", "SMEDC")}
              </div>
              <span>
                {active < 2
                  ? txt("设计基础", "Foundations")
                  : active < 5
                    ? txt("通用组件", "Components")
                    : txt("应用预览", "Applications")}
              </span>
              <ChevronRight size={14} />
              <b>{label(active)}</b>
            </div>
            <div className="row settings">
              <button
                className="tool"
                aria-label={txt("切换密度", "Change density")}
                aria-pressed={compact}
                title={txt("切换密度", "Change density")}
                onClick={() => setCompact(!compact)}
              >
                <Columns2 />
                <span>
                  {compact ? txt("紧凑", "Compact") : txt("标准", "Standard")}
                </span>
              </button>
              <button
                className="icon"
                title={txt("切换语言", "Change language")}
                aria-label={txt("切换语言", "Change language")}
                onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
              >
                {txt("EN", "中")}
              </button>
              <button
                className="icon"
                aria-label={txt("切换明暗", "Change theme")}
                title={txt("切换明暗", "Change theme")}
                onClick={() => setDark(!dark)}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
              <i />
              <button className="strong" onClick={open}>
                <ClipboardCheck />
                {title}
              </button>
            </div>
          </header>
          <main className="content" key={key}>
            <div className="pageTitle">
              <h1>{label(active)}</h1>
              <span>v{brand.version}</span>
            </div>
            <Page notify={message} dark={dark} />
            <footer className="bottom">
              <button className="textBtn" onClick={open}>
                <BookOpen />
                {txt("记录本页评审", "Review this page")}
              </button>
              {active + 1 < pages.length && (
                <a href={"#" + pages[active + 1]![0]}>
                  {label(active + 1)}
                  <ChevronRight />
                </a>
              )}
            </footer>
          </main>
        </div>
      </div>
      <dialog className="checklist" ref={modal} aria-label={title}>
        <div className="panelHeading">
          <h2>
            {title} · {count} / 7
          </h2>
          <button
            className="icon"
            aria-label={txt("关闭", "Close")}
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <p>
          {txt(
            "独立人工评审 · 仅在当前页面保留，刷新前请导出。",
            "Review locally. Export before refreshing to keep your notes.",
          )}
        </p>
        <input
          aria-label={txt("评审人", "Reviewer")}
          placeholder={txt("评审人", "Reviewer")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {[active, ...pages.map((_, i) => i).filter((i) => i !== active)].map(
          (i) => (
            <section key={i}>
              <div className="between">
                <b>{label(i)}</b>
                <Choice
                  label={label(i)}
                  value={["pending", "passed", "revise"].indexOf(
                    marks[i]!.status,
                  )}
                  options={
                    locale === "zh"
                      ? ["待评审", "通过", "需修改"]
                      : ["Pending", "Pass", "Revise"]
                  }
                  onChoose={(n) =>
                    record(i, { status: ["pending", "passed", "revise"][n]! })
                  }
                />
              </div>
              <p>{pages[i]![locale === "zh" ? 5 : 6]}</p>
              <input
                aria-label={label(i) + txt("意见", " notes")}
                value={marks[i]!.note}
                onChange={(e) => record(i, { note: e.target.value })}
                placeholder={txt("评审意见", "Notes")}
              />
            </section>
          ),
        )}
        <div className="between export">
          <b>
            {txt("已通过", "Passed")} {passed} / 7
          </b>
          <button className="strong" onClick={download}>
            <Download />
            {txt("导出评审记录", "Export review")}
          </button>
        </div>
      </dialog>
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </TextContext.Provider>
  );
}
