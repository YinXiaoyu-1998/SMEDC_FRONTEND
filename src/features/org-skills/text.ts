import { WebApiError } from "@/api/client";
import { useText } from "@/i18n/useText";
import { resolveText, type TextDictionary } from "@/i18n/text";
import { errorKeyFor } from "@/ui/errors";

const messages = {
  subtitle: [
    "搜索和下载本组织成员共享的技能与企业智脑的官方推荐技能。",
    "Find and download skills shared by your organization or recommended by SMEDC.",
  ],
  search: ["搜索", "Search"],
  searchLabel: ["按名称或描述搜索", "Search by name or description"],
  dismiss: ["关闭提示", "Dismiss"],
  unconfirmed: [
    "未能确认操作结果。请关闭窗口，核对目录中的技能和更新时间后再操作。",
    "The result is unknown. Close this window and check the skill and its update time in the directory before trying again.",
  ],
  emptyZip: [
    "所选文件为空，请选择技能 ZIP。",
    "The file is empty. Choose a skill ZIP.",
  ],
  clearSearch: ["清除搜索", "Clear search"],
  loading: ["正在加载共享技能…", "Loading shared skills…"],
  retry: ["重新加载", "Reload"],
  empty: [
    "本组织还没有共享技能。",
    "No skills have been shared in your organization yet.",
  ],
  noMatches: ["没有找到符合搜索条件的技能。", "No skills match your search."],
  organization: ["组织共享", "Organization shared"],
  official: ["官方推荐", "Official recommendation"],
  publisher: ["发布者", "Published by"],
  updated: ["更新时间", "Updated"],
  previousUpdated: ["原更新时间", "Previous update"],
  latestUpdated: ["当前更新时间", "Latest update"],
  download: ["下载 ZIP", "Download ZIP"],
  upload: ["上传技能", "Upload skill"],
  replace: ["替换", "Replace"],
  replaceTitle: ["替换技能包", "Replace skill package"],
  replaceDescription: [
    "请上传同名技能的新 ZIP。通过格式校验后，新包将用于后续下载。",
    "Upload a new ZIP for the same skill name. Once it passes validation, future downloads will use the new package.",
  ],
  uploading: ["上传并共享", "Upload and share"],
  replacing: ["确认替换", "Confirm replacement"],
  remove: ["撤下", "Remove"],
  removeTitle: ["撤下共享技能", "Remove shared skill"],
  removeDescription: [
    "确认后，此技能将从目录移除并停止提供新下载。已下载的本机副本可继续使用。",
    "This will remove the skill from the directory and stop new downloads. Existing local copies will still work.",
  ],
  removing: ["确认撤下", "Confirm removal"],
  cancel: ["取消", "Cancel"],
  file: ["技能 ZIP", "Skill ZIP"],
  fileHint: [
    "将 SKILL.md 放在 ZIP 根目录，或放在与技能 name 同名的唯一顶层文件夹中。名称和描述取自 SKILL.md。ZIP 上限为 50 MB。",
    "Place SKILL.md at the root of the ZIP or in a single folder matching the skill name. The directory uses the name and description in SKILL.md. The ZIP limit is 50 MB.",
  ],
  fileTooLarge: [
    "所选 ZIP 为 {size} 字节，上限为 {limit} 字节。请选择较小的 ZIP。",
    "This ZIP is {size} bytes. The limit is {limit} bytes. Choose a smaller ZIP.",
  ],
  downloadInvalid: [
    "下载内容未通过完整性校验，请重新下载。",
    "The download failed its integrity check. Download the ZIP again.",
  ],
  uploaded: [
    "格式校验通过，技能已共享。",
    "Format validation passed. Skill shared.",
  ],
  replaced: [
    "格式校验通过，技能包已替换。",
    "Format validation passed. Skill package replaced.",
  ],
  removed: ["技能已撤下。", "Skill removed."],
  stale: [
    "此条目已发生变化。请关闭对话框，核对刷新后的目录，再重新操作。",
    "This entry has changed. Close this dialog and review the refreshed directory before trying again.",
  ],
  invalid: [
    "技能包格式校验失败。",
    "The skill package failed format validation.",
  ],
  limit: ["技能包超出上传限制。", "The skill package exceeds an upload limit."],
  conflict: ["此名称的技能已存在。", "A skill with this name already exists."],
  forbidden: [
    "没有权限执行此操作。",
    "You do not have permission to perform this action.",
  ],
  missing: ["此技能已无法获取。", "This skill is no longer available."],
} as const satisfies TextDictionary;

export function useOrgSkillsText() {
  const { locale, t } = useText();
  return {
    locale,
    label: (key: keyof typeof messages) => resolveText(messages, locale, key),
    errorText: (error: unknown) => t(errorKeyFor(error)),
  };
}

const issueLabels = {
  ORG_SKILL_DOWNLOAD_VERIFY_FAILED: "downloadInvalid",
  ORG_SKILL_INVALID: "invalid",
  ORG_SKILL_LIMIT: "limit",
  ORG_SKILL_CONFLICT: "conflict",
  ORG_SKILL_FORBIDDEN: "forbidden",
  ORG_SKILL_NOT_FOUND: "missing",
} as const;

export function skillIssue(error: unknown) {
  if (!(error instanceof WebApiError)) return null;
  if (!Object.hasOwn(issueLabels, error.code)) return null;
  return issueLabels[error.code as keyof typeof issueLabels];
}

export function isStaleSkill(error: unknown): boolean {
  const issue = skillIssue(error);
  return issue === "conflict" || issue === "missing";
}

export function isUnconfirmedWrite(error: unknown): boolean {
  return (
    error instanceof WebApiError &&
    (error.status === 0 ||
      error.status >= 500 ||
      (error.status >= 200 && error.status < 300))
  );
}
