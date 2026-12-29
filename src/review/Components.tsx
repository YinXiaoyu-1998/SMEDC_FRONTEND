import { AccountList } from "@/features/account-management/AccountList";
import { accountMessages } from "@/features/account-management/messages";
import { useLabel } from "./useLabel";
import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CircleAlert,
  Info,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Panel as EditorPanel } from "@/features/permissions/panel";
import { PasswordInput } from "@/ui/PasswordInput";
import { StatusBadge } from "@/ui/StatusBadge";
import { ActionButton } from "@/ui/ActionButton";
import { Button } from "@/ui/Button";
import { DataTable } from "@/ui/DataTable";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { ConflictPanel } from "@/ui/ConflictPanel";
import { Field } from "@/ui/Field";
import { useConfirmFlow } from "@/ui/useConfirmFlow";
import { Choice, Panel } from "./shared";

const delay = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 950));
export function Actions() {
  const t = useLabel(),
    [drawer, setDrawer] = useState(false),
    [result, setResult] = useState(""),
    [failed, fail] = useState(false),
    [busy, wait] = useState(false),
    [deleted, remove] = useState(false);
  const flow = useConfirmFlow({
    prepare: () => "周一经营周报",
    submit: delay,
    onSuccess: () => remove(true),
  });
  const save = async () => {
    wait(true);
    setResult("");
    await delay();
    wait(false);
    setResult(failed ? "failure" : "ok");
  };
  return (
    <>
      <Panel title={t("操作层级", "Hierarchy")}>
        <div className="row wrap">
          <ActionButton
            data-preview="save"
            label={t("保存设置", "Save settings")}
            busy={busy}
            onRun={() => void save()}
          />
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => {
              fail(false);
              setResult("");
              remove(false);
            }}
          >
            {t("重置示例", "Reset")}
          </Button>
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => fail(!failed)}
            aria-pressed={failed}
          >
            {failed ? <Check /> : <Plus />}
            {t("模拟失败", "Simulate failure")}
          </Button>
          <Button disabled>{t("不可用", "Disabled")}</Button>
        </div>
        <div
          role="status"
          className={
            "notice " +
            (busy
              ? "info"
              : result === "failure"
                ? "danger"
                : result
                  ? "success"
                  : "muted")
          }
        >
          {busy ? <RefreshCw /> : result === "ok" ? <CheckCircle2 /> : <Info />}
          {busy
            ? t("正在提交，请稍候", "Submitting…")
            : result === "ok"
              ? t("设置已保存", "Settings saved")
              : result === "failure"
                ? t(
                    "模拟请求失败，草稿已保留。",
                    "Simulated failure. Draft retained.",
                  )
                : failed
                  ? t("下一次保存会失败。", "Next save will fail.")
                  : t(
                      "点击保存可查看请求中和完成状态。",
                      "Save to preview loading and completion.",
                    )}
          {result === "failure" && !busy && (
            <Button
              variant="secondary"
              onClick={async () => {
                fail(false);
                wait(true);
                await delay();
                wait(false);
                setResult("ok");
              }}
            >
              {t("重试", "Retry")}
            </Button>
          )}
        </div>
      </Panel>
      <Panel title={t("危险操作", "Destructive action")}>
        <div className="between">
          <span>
            {deleted
              ? t("已删除模拟任务", "Demo removed")
              : t("周一经营周报", "Monday report")}
          </span>
          {deleted ? (
            <Button variant="secondary" onClick={() => remove(false)}>
              {t("恢复示例", "Restore")}
            </Button>
          ) : (
            <ActionButton
              variant="danger"
              data-preview="delete"
              icon={<Trash2 />}
              label={t("删除任务", "Delete task")}
              onRun={() => void flow.request()}
            />
          )}
        </div>
        <ConfirmDialog
          destructive
          flow={flow}
          title={t("删除周一经营周报？", "Delete the Monday report?")}
          description={t(
            "只影响本页的模拟任务。",
            "Only affects this local example.",
          )}
          cancelLabel={t("取消", "Cancel")}
          confirmLabel={t("确认删除", "Confirm deletion")}
        />
      </Panel>
      <Panel title={t("查看与返回", "Open and return")}>
        <Button
          data-preview="drawer"
          variant="secondary"
          onClick={() => setDrawer(true)}
        >
          {t("查看门店范围", "View store access")}
        </Button>
        <EditorPanel
          open={drawer}
          title={t("门店范围", "Store access")}
          subtitle={t("林晓 · 运营部", "Lin Xiao · Operations")}
          onRequestClose={() => setDrawer(false)}
        >
          <DataTable
            stackWhenNarrow
            label={t("可查看的门店", "Visible stores")}
            columns={[
              { id: "store", header: t("门店", "Store"), cell: (r) => r.name },
              {
                id: "scope",
                header: t("权限", "Access"),
                cell: () => t("只读", "Read only"),
              },
            ]}
            rows={rows}
            getRowId={(r) => r.id}
          />
        </EditorPanel>
      </Panel>
      <Panel title={t("状态与通知", "Feedback")}>
        <div className="row wrap">
          <StatusBadge tone="neutral">{t("已停用", "Disabled")}</StatusBadge>
          <StatusBadge tone="info">
            {t("已提交发送", "Submitted for delivery")}
          </StatusBadge>
          <StatusBadge tone="success">
            {t("已设密", "Password set")}
          </StatusBadge>
          <StatusBadge tone="warning">
            {t("发送结果待确认", "Delivery outcome unknown")}
          </StatusBadge>
          <StatusBadge tone="danger">
            {t("发送失败", "Delivery failed")}
          </StatusBadge>
        </div>
        <div className="notice success">
          <CheckCircle2 />
          {t(
            "已完成 · 两家门店的周报已生成",
            "Completed · two reports generated",
          )}
        </div>
        <div className="notice warning">
          <AlertTriangle />
          {t(
            "结果未知 · 先核对投递回执",
            "Unknown · verify the delivery receipt first",
          )}
        </div>
        <div className="notice danger">
          <CircleAlert />
          {t("生成失败 · 缺少本周营业数据", "Failed · sales data is missing")}
        </div>
        <div className="notice info">
          <Info />
          {t(
            "已受理 · 等待指定电脑执行",
            "Accepted · waiting for the assigned computer",
          )}
        </div>
      </Panel>
    </>
  );
}
export function Forms() {
  const t = useLabel(),
    [store, setStore] = useState("示例一店"),
    [name, setName] = useState(""),
    [conflict, show] = useState(false),
    [tried, trySave] = useState(false),
    [saved, setSaved] = useState("");
  const flow = useConfirmFlow({
    prepare: () => ({ name: name.trim(), store }),
    submit: delay,
    onSuccess: () => {
      setSaved(name.trim() + " · " + store);
      show(false);
    },
  });
  const submit = () => {
    trySave(true);
    if (name.trim()) void flow.request();
  };
  return (
    <>
      <Panel
        title={t("门店授权", "Store access")}
        extra={
          <span className="status info">
            <ShieldCheck />
            {t("本地模拟", "Sandbox")}
          </span>
        }
      >
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          noValidate
        >
          <div className="duo">
            <div>
              <label htmlFor="demo-password">
                {t("模拟密码", "Sample password")}
              </label>
              <PasswordInput
                id="demo-password"
                label={t("模拟密码", "Sample password")}
                defaultValue="smedc-demo"
                autoComplete="off"
              />
            </div>
            <Field
              label={t("员工姓名", "Employee")}
              required
              hint={t(
                "可留空提交，测试校验",
                "Submit blank to test validation",
              )}
              {...(tried && !name.trim()
                ? { error: t("请填写员工姓名", "Enter a name") }
                : {})}
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("输入模拟姓名", "Demo name")}
              />
            </Field>
            <div>
              <p>{t("保质期（表格内编辑）", "Shelf life (inline editing)")}</p>
              <Field
                label={t("面粉的保质期", "Shelf life for flour")}
                hideLabel
              >
                <input defaultValue={t("6个月", "6 months")} />
              </Field>
            </div>
            <Field label={t("门店范围", "Store")}>
              <select value={store} onChange={(e) => setStore(e.target.value)}>
                <option>示例一店</option>
                <option>示例二店</option>
                <option>中关村大街旗舰店 · Zhongguancun Flagship Store</option>
              </select>
            </Field>
            <Field label={t("业务企业", "Enterprise")}>
              <input value="示例餐饮管理有限公司" readOnly />
            </Field>
            <Field label={t("账号密级", "Clearance")}>
              <input value={t("不可修改", "Unavailable")} disabled />
            </Field>
          </div>
          <div className="row wrap">
            <Button type="submit">{t("核对变更", "Review changes")}</Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!name.trim()) setName("林晓");
                show(true);
              }}
            >
              {t("模拟版本冲突", "Simulate conflict")}
            </Button>
          </div>
        </form>
        {saved && (
          <p role="status" className="notice success">
            <Check />
            {t("已确认", "Confirmed")} · {saved}
          </p>
        )}
        <ConfirmDialog
          flow={flow}
          title={t("确认授权范围", "Confirm access")}
          description={t(
            "仅更新模拟记录，取消后保留草稿。",
            "This sandbox retains your draft if you cancel.",
          )}
          confirmLabel={t("确认授权", "Confirm access")}
          cancelLabel={t("取消", "Cancel")}
        >
          <b>
            {flow.prepared?.name} · {flow.prepared?.store}
          </b>
        </ConfirmDialog>
      </Panel>
      {conflict && (
        <ConflictPanel
          fields={[
            {
              key: "name",
              label: t("员工姓名", "Name"),
              draftValue: name,
              serverValue: "周文",
            },
          ]}
          onReload={() => {
            show(false);
            setName("周文");
          }}
          onResubmit={submit}
        />
      )}
      <Panel title={t("输入框对照", "Input fields")}>
        <div className="duo fieldSamples">
          <Field label={t("搜索员工姓名", "Search employee names")}>
            <input type="search" />
          </Field>
          <Field label={t("月份", "Month")}>
            <input type="month" />
          </Field>
          <Field label={t("巡检评分", "Inspection score")}>
            <input type="text" inputMode="decimal" />
          </Field>
        </div>
      </Panel>
    </>
  );
}
const stores = [
  "示例一店",
  "示例二店",
  "中关村大街旗舰店 · Zhongguancun Flagship Store",
  "望京店",
  "西直门店",
  "知春路店",
];
const rows = stores.map((name, i) => ({
  name,
  id: "S0" + (i + 1),
  status: i % 3,
}));
export function Tables() {
  return (
    <>
      <StoreTasks />
      <InvitationPreview />
    </>
  );
}

function StoreTasks() {
  const t = useLabel(),
    [scope, filter] = useState(0),
    [search, set] = useState(""),
    [page, go] = useState(0),
    [checked, choose] = useState<ReadonlySet<string>>(new Set()),
    [mode, change] = useState(0),
    [desc, sort] = useState(false);
  const list = rows.filter(
    (r) =>
      (scope === 0 || scope === r.status + 1) &&
      r.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  if (desc) list.reverse();
  const statuses = [
    { label: t("已完成", "Complete"), tone: "success" },
    { label: t("待核对", "Check"), tone: "warning" },
    { label: t("失败", "Failed"), tone: "danger" },
  ] as const;
  return (
    <Panel
      title={t("门店任务", "Store tasks")}
      extra={
        <Choice
          label={t("页面状态", "Page state")}
          value={mode}
          options={[
            t("正常", "Default"),
            t("加载中", "Loading"),
            t("无权限", "Restricted"),
          ]}
          onChoose={change}
        />
      }
    >
      <div className="tableTools">
        <Choice
          label={t("任务范围", "Status")}
          value={scope}
          options={[t("全部", "All"), ...statuses.map(({ label }) => label)]}
          onChoose={(v) => {
            filter(v);
            go(0);
          }}
        />
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label={t("搜索门店", "Search")}
            value={search}
            onChange={(e) => {
              set(e.target.value);
              go(0);
            }}
            placeholder={t("搜索门店", "Find a store")}
          />
        </label>
      </div>
      {mode === 2 ? (
        <div className="notice warning">
          <AlertTriangle />
          {t("当前账号无权查看这些门店。", "No access to these stores.")}
        </div>
      ) : (
        <>
          <div className="between tableSummary">
            <small>
              {t("已选择", "Selected")} {checked.size} / {rows.length}
            </small>
            <button
              className="textBtn"
              onClick={() => {
                sort(!desc);
                go(0);
              }}
            >
              {t("门店编号", "Store ID")} {desc ? "↓" : "↑"}
            </button>
          </div>
          <DataTable
            label={t("门店", "Stores")}
            rows={list.slice(page * 3, page * 3 + 3)}
            getRowId={(r) => r.id}
            loading={mode === 1}
            emptyLabel={t("没有符合条件的门店", "No matching stores")}
            columns={[
              { id: "id", header: t("编号", "ID"), cell: (r) => r.id },
              {
                id: "name",
                header: t("门店名称", "Store"),
                cell: (r) => r.name,
              },
              {
                id: "status",
                header: t("状态", "Status"),
                width: "5.5rem",
                cell: (r) => (
                  <StatusBadge tone={statuses[r.status]!.tone}>
                    {statuses[r.status]!.label}
                  </StatusBadge>
                ),
              },
            ]}
            selection={{
              selectedIds: checked,
              onChange: choose,
              rowLabel: (r) => r.name,
            }}
            pagination={{
              summary:
                Math.min(page + 1, Math.ceil(list.length / 3)) +
                " / " +
                Math.ceil(list.length / 3),
              previousCursor: page ? "prev" : null,
              nextCursor: (page + 1) * 3 < list.length ? "next" : null,
              onPrevious: () => go(page - 1),
              onNext: () => go(page + 1),
            }}
          />
        </>
      )}
    </Panel>
  );
}

function InvitationPreview() {
  const t = useLabel();
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const title = t("账号邀请", "Account invitations");
  return (
    <Panel
      title={title}
      extra={
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => setSubmitted(false)}
        >
          {t("重置示例", "Reset example")}
        </Button>
      }
    >
      <p className="hint">
        {t(
          "本地模拟。缩窄窗口查看字段排布，重发只更新本页状态。",
          "Local demo. Narrow the window to check the layout. Resending only changes this preview.",
        )}
      </p>
      <AccountList
        accounts={[
          {
            userAccountId: "sample",
            displayName: t("林晓", "Alex Lin"),
            email: "store-operations.south@example.test",
            role: "employee",
            clearance: 1,
            disabled: false,
            setupStatus: "pending",
            deliveryStatus: submitted ? "submitted" : "failed",
            canResend: true,
          },
        ]}
        label={title}
        text={(key) => t(...accountMessages[key])}
        loading={false}
        resendEnabled
        resendDisabled={busy}
        resendingId={busy ? "sample" : undefined}
        onResend={async () => {
          setBusy(true);
          await delay();
          setSubmitted(true);
          setBusy(false);
        }}
      />
    </Panel>
  );
}
