import { WebApiError } from "@/api/client";
import { useText } from "@/i18n/useText";

const messages = {
  enterprise: ["企业", "Enterprise"],
  store: ["门店", "Store"],
  date: ["巡检日期", "Inspection date"],
  choose: ["请选择", "Select"],
  chooseScope: [
    "请选择企业、门店和巡检日期。",
    "Select an enterprise, store, and inspection date.",
  ],
  retired: ["已停用", "Retired"],
  noSheetAccess: [
    "当前账号无权查看巡检卷。请确认登录的账号和企业，或联系管理员开通门店巡检权限。",
    "This account can’t view inspection sheets. Check your account and organization, or ask your administrator for store inspection access.",
  ],
  unavailable: [
    "当前范围没有可查看的巡检。",
    "Inspections are unavailable for this selection.",
  ],
  loading: ["正在加载…", "Loading…"],
  retry: ["重试", "Try again"],
  loadMore: ["加载更多", "Load more"],
  moreQuestions: ["显示更多题目", "Show more questions"],
  templates: ["适用模板", "Applicable templates"],
  sheets: ["有效巡检卷", "Active inspection sheets"],
  noTemplates: ["此门店暂无适用模板。", "No templates apply to this store."],
  existingSheets: [
    "已有巡检卷仍可查看。",
    "Open an existing sheet under Active inspection sheets.",
  ],
  noSheets: [
    "该日暂无有效巡检卷。",
    "There are no active sheets for this date.",
  ],
  historical: [
    "历史日期可按当前启用模板补建。",
    "Sheets for past dates use the template currently active.",
  ],
  targetType: ["巡检对象", "Inspection target"],
  targetId: ["对象标识", "Target ID"],
  employee: ["员工", "Employee"],
  department: ["部门", "Department"],
  chooseEmployee: ["选择员工", "Select employee"],
  chooseDepartment: ["选择部门", "Select department"],
  chooseTarget: [
    "请选择巡检对象后建卷。",
    "Select an inspection target to create a sheet.",
  ],
  employeeDenied: [
    "当前账号无法读取此门店的员工名单。请联系管理员确认目录读取权限。",
    "Your account cannot read this store's employee list. Ask an administrator to check your directory access.",
  ],
  departmentDenied: [
    "当前账号无法读取此企业的部门名单。请联系管理员确认目录读取权限。",
    "Your account cannot read this enterprise's department list. Ask an administrator to check your directory access.",
  ],
  partialEmployees: [
    "仅显示你有权限查看的在职员工。",
    "Shows active employees you have permission to view.",
  ],
  noEmployees: ["此门店暂无在职员工。", "This store has no active employees."],
  noVisibleEmployees: [
    "此门店暂无你可查看的在职员工。请联系管理员确认可见范围。",
    "You have no visible active employees in this store. Ask an administrator to check your access.",
  ],
  noDepartments: [
    "此企业暂无有效部门。",
    "This enterprise has no active departments.",
  ],
  moreEmployees: ["加载更多员工", "Load more employees"],
  targetLoadError: [
    "无法读取巡检对象名单。请重试。",
    "Could not load inspection targets. Try again.",
  ],
  targetRefresh: [
    "所选对象无法建卷，请从最新名单重新选择。",
    "The selected target is unavailable. Choose again from the refreshed list.",
  ],
  openExisting: ["打开已有卷", "Open existing sheet"],
  create: ["建卷", "Create sheet"],
  view: ["查看", "View"],
  close: ["返回列表", "Back to list"],
  createConflict: [
    "建卷设置已更新，请核对当前模板后重试。",
    "The inspection settings changed. Check the current template and try again.",
  ],
  expiredCreate: [
    "建卷请求已过期。请核对有效巡检卷后重试。",
    "The creation request expired. Check active sheets before trying again.",
  ],
  createUnavailable: [
    "无法完成建卷。模板、巡检对象或先前的卷可能已变更或不可用，请核对刷新后的列表再试。",
    "Could not create the sheet. The template, target, or previous sheet may have changed or become unavailable. Check the refreshed list and try again.",
  ],
  uncertainCreate: [
    "建卷结果待确认，请重试同一次操作。",
    "Creation result is uncertain. Retry the same request.",
  ],
  uncreated: ["未建卷", "No sheet created"],
  unfilled: ["未填写", "Unfilled"],
  incomplete: ["待补齐", "Incomplete"],
  complete: ["已填完", "Complete"],
  scored: ["已评分", "Scored"],
  points: ["分", "points"],
  subtotal: ["暂计", "Subtotal"],
  locateMissing: ["定位待补项", "Find missing answer"],
  manageSheet: ["卷信息与管理", "Sheet details and actions"],
  sheetInfo: ["卷信息", "Sheet details"],
  sheetId: ["卷编号", "Sheet ID"],
  templateVersion: ["固定模板版", "Pinned template version"],
  sheetRevision: ["卷修订", "Sheet revision"],
  missing: ["缺少 {count} 项必填答案", "{count} required answers missing"],
  required: ["必填", "Required"],
  missingRequired: ["待补", "Missing"],
  readOnly: ["只读", "Read only"],
  empty: ["未作答", "Unanswered"],
  clear: ["清空", "Clear"],
  remove: ["移除", "Remove"],
  undo: ["撤销", "Undo"],
  clearPhotos: ["清空照片", "Clear photos"],
  pendingRequired: [
    "已补 {count} 项必填答案，尚未保存。",
    "{count} required answers added but not saved.",
  ],
  pending: ["待保存", "Unsaved"],
  photo: ["照片", "Photo"],
  reusePhoto: ["复用照片", "Reuse a photo"],
  markReusePhoto: ["加入待复用照片", "Add to reusable photos"],
  markedReusePhoto: ["已加入待复用照片", "Added to reusable photos"],
  reusePhotoLimit: [
    "保留最近加入的 40 张照片。",
    "Keeps the 40 most recently added photos.",
  ],
  unnamedQuestion: ["未命名题目", "Untitled question"],
  replacementTitlesUnavailable: [
    "未能读取变更题目名称，请重新预览。",
    "Changed question titles could not be loaded. Preview the replacement again.",
  ],
  pendingPhoto: ["待挂接照片", "Unattached photo"],
  upload: ["上传照片", "Upload photo"],
  photoError: ["无法读取这张照片。", "This photo could not be loaded."],
  photoType: [
    "请选择 JPEG 或 PNG 原图，大小须在 1 字节至 10 MiB 之间。",
    "Choose a JPEG or PNG original between 1 byte and 10 MiB.",
  ],
  photoExpired: [
    "暂存照片已过期，请重新上传后保存。",
    "This upload expired. Upload it again before saving.",
  ],
  repairUpload: ["重新上传", "Upload again"],
  photoLimit: [
    "每个组件至多 20 张照片。",
    "Each component holds up to 20 photos.",
  ],
  scoreRange: [
    "输入 {min}–{max} 分，最多一位小数。",
    "Enter {min}–{max} points with up to one decimal place.",
  ],
  save: ["保存答案", "Save answers"],
  saved: ["答案已保存。", "Answers saved."],
  changesLimit: [
    "一次最多保存 50 项，请先取消部分改动。",
    "Save up to 50 changes at a time. Revert some edits to continue.",
  ],
  discardTitle: ["放弃这张巡检卷的改动？", "Discard changes to this sheet?"],
  discardImpact: [
    "未保存的答案和照片选择将丢失，已保存的内容保留。",
    "Unsaved answers and photo selections will be lost. Saved answers will remain.",
  ],
  discardUnknown: [
    "上次保存结果尚未确认。放弃本地草稿后，请重新打开巡检卷核对结果。",
    "The last save is unconfirmed. Reopen the sheet to check the result after discarding this draft.",
  ],
  keepEditing: ["继续填写", "Keep editing"],
  discard: ["取消未保存改动", "Discard unsaved edits"],
  refresh: ["重读当前卷", "Reload current sheet"],
  conflict: [
    "卷已更新，请重读并核对当前答案。草稿仍保留。",
    "The sheet changed. Reload and compare the current answers. Your draft is preserved.",
  ],
  current: ["当前已保存", "Currently saved"],
  proposed: ["我的草稿", "My draft"],
  append: ["待追加", "To append"],
  removePhotos: ["待移除", "To remove"],
  reconcile: [
    "确认以当前版本继续编辑",
    "Confirm edits against the current version",
  ],
  revisedQuestion: [
    "原题已变更。请核对后手动录入仍适用的内容。",
    "The original question changed. Review the draft and manually re-enter any applicable answers.",
  ],
  releaseDraft: ["移除此草稿", "Discard this draft"],
  cancel: ["取消", "Cancel"],
  replace: ["预览换版", "Preview version replacement"],
  noReplacement: [
    "当前没有可替换的启用版本。",
    "There is no active version available to replace this one.",
  ],
  confirmReplace: ["确认换版", "Replace version"],
  replaceDescription: [
    "仅替换当前卷。清空与移除的题目将失去当前答案及照片引用。",
    "Replace the version of this sheet only. Cleared and removed questions lose their current answers and photo references.",
  ],
  retained: ["沿用答案", "Retain answers"],
  cleared: ["清空答案", "Clear answers"],
  removed: ["移除题目", "Remove questions"],
  added: ["新增题目", "Add questions"],
  noItems: ["无", "None"],
  void: ["作废卷", "Void sheet"],
  confirmVoid: ["确认作废", "Confirm void"],
  voidDescription: [
    "作废后该卷退出日常列表，无法继续填写。",
    "The sheet will leave the active list and can no longer be edited.",
  ],
  busyScope: [
    "请等待当前操作完成。",
    "Wait for the current operation to finish.",
  ],
  stalePreview: [
    "预览已失效，请取消并重新比较。",
    "The preview is stale. Cancel and compare again.",
  ],
  blocked: [
    "当前没有访问该巡检或执行此操作的权限。",
    "This inspection or action is unavailable with your current access.",
  ],
  invalid: [
    "提交内容不符合要求。请检查分值、状态或照片后重试。",
    "Check the score, status, or photos and try again.",
  ],
  expiredOrInvalidPhoto: [
    "一张或多张待挂接的照片不可用，可重新上传或撤销后再保存。",
    "One or more pending photos are unavailable. Upload them again or remove them before saving.",
  ],
  limit: ["提交内容超过限制。", "The request exceeds a limit."],
  unavailablePhoto: [
    "原图不受支持，请选择 JPEG 或 PNG。",
    "Choose a supported JPEG or PNG original.",
  ],
  unexpected: [
    "操作未完成，请重试。",
    "The operation could not be completed. Try again.",
  ],
} as const;

export type EmployeeTextKey = keyof typeof messages;
export type EmployeeText = ReturnType<typeof useEmployeeText>;

export function useEmployeeText() {
  const { locale } = useText();
  return (key: EmployeeTextKey, values: Record<string, string | number> = {}) =>
    messages[key][locale === "zh" ? 0 : 1].replace(
      /\{(\w+)\}/g,
      (token, name: string) => String(values[name] ?? token),
    );
}

export function errorText(error: unknown): EmployeeTextKey {
  if (!(error instanceof WebApiError)) return "unexpected";
  switch (error.code) {
    case "INSPECTION_FORBIDDEN":
    case "INSPECTION_NOT_FOUND":
      return "blocked";
    case "INSPECTION_CONFLICT":
    case "INSPECTION_IDEMPOTENCY_CONFLICT":
      return "conflict";
    case "INSPECTION_INVALID":
      return "invalid";
    case "INSPECTION_LIMIT_EXCEEDED":
      return "limit";
    case "INSPECTION_MEDIA_UNSUPPORTED":
      return "unavailablePhoto";
    default:
      return "unexpected";
  }
}
