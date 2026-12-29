# 管理前端组件选用手册

[设计规范](../../DESIGN.md)讲布局和状态的取舍。这里按用户要完成的任务找实现。链接指向源码，参数类型以组件导出的 TypeScript 定义为准。先看表中的业务用例，再决定是否需要新增代码。

## 从页面找到组件

| 用户任务                 | 优先使用                                                                                                              | 参考和边界                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 登录、设密或设备授权     | [AuthCard / AuthCardLoading](../app/AuthCard.tsx)                                                                     | 自带品牌和语言入口。参考[登录页](../app/LoginPage.tsx)，保留旧链接和表单语义。                                                                                                                                                                                                                                                                                |
| 打开业务页或管理子页     | [AppShell](../app/AppShell.tsx)、[PageFrame](../app/PageFrame.tsx)、[PageSection](PageSection.tsx)                    | [SessionGate](../app/SessionGate.tsx) 已提供顶栏。页内填标题、导航和操作槽。新增管理子页时一起核对[路由](../app/router.tsx)、[路径](../app/paths.ts)、管理区匹配、[侧栏](../app/AdminSectionNav.tsx)和访问能力。企业经营与供应链的二级入口放进 [SectionNav](../app/SectionNav.tsx)，不要塞进顶栏。                                                            |
| 跳转、提交表单、执行操作 | 路由用 Link / NavLink，普通按钮或原生提交用 [Button](Button.tsx)，带请求状态的动作用 [ActionButton](ActionButton.tsx) | 表单只在 `onSubmit` 提交一次，避免再从点击事件提交。动作按钮绑定 `onRun`，请求状态由调用方传入。见[按钮测试](ActionButton.test.tsx)。                                                                                                                                                                                                                         |
| 选择企业、填写字段       | [Field](Field.tsx) 包一个可接收属性的输入控件                                                                         | 见[巡检副本](../features/inspections/Page.tsx)、[巡检模板](../features/inspections/TemplatesPage.tsx)和[企业资料](../features/directory/Page.tsx)。表格单元格内的行内编辑传 `hideLabel`，标签继续供读屏，视觉上下文由列标题提供。多选、搜索先查[权限控件](../features/permissions/components.tsx)，工作流内先查[字段封装](../features/workflows/Fields.tsx)。 |
| 查看列表、选择和翻页     | [DataTable](DataTable.tsx)                                                                                            | 见[账号列表](../features/account-management/AccountList.tsx)、[文档授权](../features/permissions/Documents.tsx)。筛选、请求、跨页选择与游标由调用方维护。树形或可拖动问卷保留专用交互。                                                                                                                                                                       |
| 展示卡片、状态标签、图标 | [Surface](Surface.module.css)、[StatusBadge](StatusBadge.tsx)、[AdminIcon](AdminIcon.tsx)                             | 面板用 `Surface.card`。静态状态传语义色和本地化文字，参考[账号邀请](../features/account-management/AccountList.tsx)和[巡检进度](../features/inspections/SheetEditor.tsx)。                                                                                                                                                                                    |
| 读取中、局部失败         | [LoadingStatus](LoadingStatus.tsx)、[InlineError](InlineError.tsx)、[错误映射](errors.ts)                             | 区块加载传可读文字。表格用 `loading`，按钮用 `busy`，不再叠加圆环。局部请求失败保留原内容和重试入口。见[投递记录](../features/workflows/WeeklyDeliveryResults.tsx)。                                                                                                                                                                                          |
| 核对后提交、撤下或作废   | [useConfirmFlow](useConfirmFlow.ts) + [ConfirmDialog](ConfirmDialog.tsx)                                              | 见[撤下组织技能](../features/org-skills/Page.tsx)。先只读准备，再展示本次提交的对象与版本，确认后才写入。                                                                                                                                                                                                                                                     |
| 在列表旁编辑             | [FormDrawer](../features/admin/FormDrawer.tsx) + [useDrawerExit](useDrawerExit.tsx)                                   | 见[账号管理](../features/account-management/Page.tsx)。关闭和切换对象经 `requestClose`，挂载返回的 `confirmation`。提交时拦截退出，放弃前确认。整页草稿（如[保质期管理](../features/shelf-life/Page.tsx)）同样复用它，并可用 `labels` 覆盖弹窗文案。                                                                                                          |
| 编辑有版本的资料         | [useDraft / canSaveDraft](useDraft.ts)、[ConflictPanel](ConflictPanel.tsx)                                            | 比较规范化后的有效改动，冲突时展示服务器值和草稿值。权限模块沿用 [useDraftSave](../features/permissions/useDraftSave.ts)，工作流沿用[编辑对话框](../features/workflows/WorkflowEditDialog.tsx)，不要绕过各自的预览或版本检查。                                                                                                                                |

## 写法一：企业选择和查询

下例只展示控件组合。外层提供翻译好的标签、当前账号有权选择的企业与查询状态。切换企业时，调用方先处理未保存的草稿，再清除旧门店、勾选项和游标。自动任务的单企业直达逻辑见 [EnterprisePicker](../features/workflows/EnterprisePicker.tsx)，不要为统一外观强行增加一步选择。

```tsx
import { ActionButton } from "@/ui/ActionButton";
import { Field } from "@/ui/Field";

export function EnterpriseQuery(props: {
  label: string;
  placeholder: string;
  searchLabel: string;
  options: readonly { enterpriseKey: string; enterpriseName: string }[];
  value: string;
  busy: boolean;
  onSelect: (key: string) => void;
  onSearch: () => void;
}) {
  return (
    <>
      <Field label={props.label}>
        <select
          value={props.value}
          disabled={props.busy}
          onChange={(event) => props.onSelect(event.currentTarget.value)}
        >
          <option value="">{props.placeholder}</option>
          {props.options.map(({ enterpriseKey, enterpriseName }) => (
            <option key={enterpriseKey} value={enterpriseKey}>
              {enterpriseName}
            </option>
          ))}
        </select>
      </Field>
      <ActionButton
        label={props.searchLabel}
        disabled={!props.value}
        busy={props.busy}
        onRun={props.onSearch}
      />
    </>
  );
}
```

- 外层布局决定列宽与对齐。巡检沿用 [InspectionFrame.module.css](../features/inspections/InspectionFrame.module.css) 的 `filters`，参照 [Templates.module.css](../features/inspections/Templates.module.css) 将按钮与选择框底边对齐。不要给每个下拉框重写边框和高度。
- `Field` 把标签、提示、错误和必填属性关联到唯一子控件。把 `div` 包在子控件外面会把属性传给错误的元素。自定义控件要把这些属性转交给真正接收焦点的元素。
- 搜索、月份和单行文本直接在 `Field` 下放 `<input type="search">`、`<input type="month">` 或 `<input type="text">`。沿用组件的控件高度、圆角和边距，保留浏览器原生清空与月份选择功能。可在[表单评审页](../../design/README.md)对照三种输入框。
- `ActionButton` 的 `disabledReason` 只提供读屏说明。用户需要知道下一步时，在可见位置说明缺少什么。组件不会自动等待异步回调，提交互斥和结果核对仍由操作流程负责。

## 写法二：撤下前确认

`primary` 用于下一步，`secondary` 用于取消和并列次操作，`ghost` 用于低强调的工具动作，`danger` 用于有风险的动作。确认对话框传 `destructive` 即可复用危险样式。以下示例展示如何在打开时固定待操作对象。

```tsx
import { ActionButton } from "@/ui/ActionButton";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { InlineError } from "@/ui/InlineError";
import { useConfirmFlow } from "@/ui/useConfirmFlow";

type Target = { id: string; revision: string; name: string };

export function WithdrawAction(props: {
  target: Target;
  label: string;
  cancelLabel: string;
  describeImpact: (name: string) => string;
  withdraw: (target: Target) => Promise<void>;
  refresh: () => void;
}) {
  const flow = useConfirmFlow({
    prepare: () => ({ ...props.target }),
    submit: props.withdraw,
    onSuccess: props.refresh,
  });

  return (
    <>
      <ActionButton
        label={props.label}
        variant="danger"
        busy={flow.isPreparing}
        onRun={() => void flow.request()}
      />
      {!flow.open && <InlineError error={flow.error} />}
      <ConfirmDialog
        flow={flow}
        title={props.label}
        destructive
        confirmLabel={props.label}
        cancelLabel={props.cancelLabel}
      >
        {flow.prepared && <p>{props.describeImpact(flow.prepared.name)}</p>}
      </ConfirmDialog>
    </>
  );
}
```

`prepare` 失败时弹窗尚未打开，错误要在原位置显示。提交失败时弹窗默认保留并展示错误。如果版本失效或写入结果未知，按业务回执核实，必要时用 `confirmDisabled` 阻止重复确认。触发按钮会随删除而消失时，用 `returnFocusRef` 指向仍在页面上的合理位置。

## 列表和编辑容易漏掉的细节

- `DataTable` 传 `label`、`columns`、`rows` 和稳定的 `getRowId`。不要用数组下标当身份。表头全选作用于当前页，`selection.onChange` 接收新的集合。切换范围时重新核对选择，`pagination` 按真实游标翻页。参考[表格测试](DataTable.test.tsx)。
- 草稿只保存在内存。未修改时不提交，发现版本冲突时先让用户决定。取消一次提交确认和确认丢弃整个草稿是两种操作。参考[草稿测试](useDraft.test.tsx)及[确认测试](ConfirmDialog.test.tsx)。
- 新增公共能力时，给调用方提供业务含义明确的参数，保留原有默认值。把实例放进[评审页](../review/Components.tsx)的相应分区，直接调用真实组件。已有实例覆盖变更时直接复测，避免再复制一份演示样式。

## 让状态变化在原地说清楚

- 请求按钮使用 `busy`，图标走 `ActionButton.icon` 或 `Button.leadingIcon`。提交期间进度占用原图标位置，纯文字按钮用左内边距。保留动词、按钮宽度与相邻控件位置，提交函数仍须防重。成功和异常用可读文字，颜色与旋转只作辅助。
- [密码输入框](PasswordInput.tsx)配一个独立的 `label htmlFor`。传入相同的 `id`、本地化 `label` 和正确的 `autoComplete`。焦点离开整组后自动隐藏。验证码、一次性授权码和密钥继续遵守各自的输入规范。
- [StatusBadge](StatusBadge.tsx) 接收文字，如 `<StatusBadge tone="info">{text("submitted")}</StatusBadge>`。用 `neutral` 表示停用等静态状态，`info` 表示已提交或只读，`success` 表示已确认，`warning` 表示待处理，`danger` 表示失败。无结果保留「—」。异步消息由原有 `role="status"` 或 `role="alert"` 负责，避免逐行播报。
- 目录表保留稳定的列顺序、唯一行键、完整列标题和本地化行操作。首列放名称，操作列用 `id="actions"`。按照实际容器宽度选择排布。带 `selection` 的表始终按列展示，多选、分页和跨页勾选沿用原逻辑。

| 用法                     | 场景                                                                                                       | 窄屏行为                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 默认                     | 逐列比较或多选                                                                                             | 保留表头，在表格内横向滚动                                                                                            |
| `stackWhenNarrow`        | [员工档案](../features/directory/Page.tsx)、权限目录                                                       | 容器不超过 39rem 时，名称独占一行，其余字段随内容换行                                                                 |
| `stackWhenNarrow="wide"` | [账号列表](../features/account-management/AccountList.tsx)、[门店资料](../features/store-profile/Page.tsx) | 容器不超过 58rem 时改为四列字段，42rem 及以下用三列，34rem 及以下用两列。第二个字段留给邮箱或地址，操作随本条记录显示 |

在[导航与表格](http://127.0.0.1:4382/review.html#tables)缩窄窗口，对比上方的多选表与下方的账号邀请。试一次重发，确认按钮保留文字、请求期间禁用，状态从「发送失败」变为「已提交发送」。示例只在本页模拟。

- 侧边编辑使用 `Panel` 或 `FormDrawer`，确认用 `ConfirmDialog`。保持组件挂载并通过 `open` 关闭，必要时在 `onClosed` 释放编辑对象。二次确认固定原对象、企业和版本，危险动作默认聚焦取消。弹层关闭后返回原控件，避免滚动页面。受保护的草稿用 `useDrawerExit` 同时接管关闭、切换范围和站内跳转。
- 在[按钮与反馈](http://127.0.0.1:4382/review.html#actions)试连续提交、失败恢复、删除取消和门店抽屉。用[表单与弹窗](http://127.0.0.1:4382/review.html#forms)检查密码可见性、草稿与焦点。减少动态效果时应能从文字判断状态。
