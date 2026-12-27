import { browserAuthMessages } from "@/features/browser-auth/messages";
import { registrationMessages } from "@/features/registration/messages";
import { ledgerMessages } from "@/features/ledger/messages";
import { permissionsMessages } from "@/features/permissions/messages";
import { shelfLifeMessages } from "@/features/shelf-life/messages";
import { storeProfileMessages } from "@/features/store-profile/messages";
import { workforceMessages } from "@/features/workforce/messages";
import type { TextDictionary } from "@/i18n/text";

// 这里只放跨业务复用的通用 UI 文案；业务文案由各 feature 通过 mergeText 合并进字典
export const baseMessages = {
  ...registrationMessages,
  ...browserAuthMessages,
  "app.brand": ["企业智脑", "SMEDC"],
  "app.skipToContent": ["跳到主要内容", "Skip to main content"],
  "app.loading": ["正在加载", "Loading"],
  "nav.primary": ["主导航", "Main navigation"],
  "nav.openMenu": ["展开导航", "Open navigation"],
  "nav.closeMenu": ["收起导航", "Close navigation"],
  "nav.management": ["管理设置", "Administration"],
  "nav.permissions": ["权限设置", "Permissions"],
  "nav.directory": ["企业资料", "Enterprise directory"],
  "nav.integrations": ["第三方接入", "Third-party integrations"],
  "nav.workflows": ["自动任务", "Automations"],
  "nav.accounts": ["账号管理", "Account management"],
  "nav.inspectionSections": ["巡检子导航", "Inspection sections"],
  "nav.inspectionSheets": ["巡检副本", "Inspection sheets"],
  "nav.inspectionTemplates": ["巡检模板", "Inspection templates"],
  "nav.operations": ["企业经营", "Operations"],
  "nav.operationsSections": ["企业经营子导航", "Operations sections"],
  "nav.storeInspections": ["门店巡检", "Store inspections"],
  "nav.storeProfiles": ["门店资料", "Store profiles"],
  "nav.orgSkills": ["共享技能", "Shared skills"],
  "nav.ledger": ["台账下载中心", "Ledger downloads"],
  "nav.supplyChain": ["供应链", "Supply chain"],
  "nav.supplyChainSections": ["供应链子导航", "Supply chain sections"],
  "nav.shelfLife": ["保质期管理", "Shelf life"],
  "nav.logout": ["退出登录", "Sign out"],
  "nav.logoutFailed": [
    "退出失败，请重试",
    "Sign-out failed. Please try again.",
  ],
  "language.label": ["语言", "Language"],
  "language.zh": ["中文", "中文"],
  "language.en": ["English", "English"],
  "session.identity": ["当前身份", "Signed in as"],
  "login.title": ["登录企业智脑", "Sign in to SMEDC"],
  "login.email": ["邮箱", "Email"],
  "login.password": ["密码", "Password"],
  "login.submit": ["登录", "Sign in"],
  "login.expired": [
    "登录状态已过期，请重新登录",
    "Your session has expired. Sign in again.",
  ],
  "login.error.connection": [
    "暂时无法登录。请检查网络，稍后重试。",
    "Couldn’t sign in. Check your connection and try again.",
  ],
  "login.error.generic": [
    "邮箱或密码不正确，请重试",
    "Incorrect email or password. Please try again.",
  ],
  "login.error.emailRequired": ["请输入邮箱", "Enter your email address."],
  "login.error.emailInvalid": [
    "请输入有效的邮箱地址",
    "Enter a valid email address.",
  ],
  "login.error.passwordRequired": ["请输入密码", "Enter your password."],
  "login.error.passwordTooLong": [
    "密码长度不能超过 128 个字符",
    "Password must be no more than 128 characters.",
  ],
  "accountActivation.title": [
    "您的账号尚未激活",
    "Your account is not activated yet",
  ],
  "accountActivation.description": [
    "账号激活后，请重新登录。",
    "After your account is activated, sign in again.",
  ],
  "accountActivation.contact": [
    "激活，购买服务及技术支持请联系",
    "Contact us for activation, purchases, and technical support",
  ],
  "accountActivation.phone": ["电话/微信：", "Phone/WeChat: "],
  "accountActivation.wechat": ["（微信同号）", " (Same number on WeChat)"],
  "accountActivation.email": ["邮箱：", "Email: "],
  "accountActivation.login": ["返回登录", "Back to sign in"],
  "pages.content": ["内容区域", "Content"],
  "pages.permissions.title": ["权限设置", "Permissions"],
  "pages.workflows.title": ["自动任务", "Automations"],
  "pages.ledger.title": ["台账下载中心", "Ledger downloads"],
  "pages.shelfLife.title": ["保质期管理", "Shelf life"],
  "pages.inspections.title": ["门店巡检", "Store inspections"],
  "pages.storeProfiles.title": ["门店资料", "Store profiles"],
  "pages.inspectionTemplates.title": ["巡检模板", "Inspection templates"],
  "errors.notFound.title": ["页面不存在", "Page not found"],
  "errors.notFound.description": [
    "你访问的地址不存在或已被移除。",
    "The address does not exist or has been removed.",
  ],
  "errors.forbidden.title": ["无访问权限", "No access"],
  "errors.forbidden.description": [
    "当前账号没有权限查看该内容。",
    "Your account does not have permission to view this content.",
  ],
  "errors.forbidden.retry": ["重试", "Try again"],
  "errors.session.title": ["无法读取登录状态", "Unable to load your session"],
  "errors.session.description": [
    "请检查网络连接后重试。",
    "Check your network connection and try again.",
  ],
  "errors.session.retry": ["重新加载", "Reload"],
  "errors.boundary.title": [
    "页面暂时无法显示",
    "This page is temporarily unavailable",
  ],
  "errors.boundary.description": [
    "发生了意外错误，请重试。",
    "Something went wrong. Please try again.",
  ],
  "errors.boundary.retry": ["重试", "Try again"],
  "errors.home": ["返回首页", "Go home"],
  "errors.action.generic": [
    "操作失败，请重试",
    "The action failed. Please try again.",
  ],
  "errors.action.network": [
    "无法连接服务器，请检查网络后重试",
    "Unable to reach the server. Check your network and try again.",
  ],
  "errors.action.internal": [
    "服务器暂时无法处理该操作，请稍后重试",
    "The server could not complete the action. Please try again later.",
  ],
  "errors.action.invalidResponse": [
    "服务器返回了无法解析的响应，请重试",
    "The server returned a response that could not be read. Please try again.",
  ],
  "errors.action.invalidRequest": [
    "提交的内容无效，请检查后重试",
    "The submitted content is invalid. Check it and try again.",
  ],
  "errors.action.invalidCredentials": [
    "邮箱或密码不正确，请重试",
    "Incorrect email or password. Please try again.",
  ],
  "errors.action.security": [
    "安全校验失败，请重新加载页面后重试",
    "The security check failed. Reload the page and try again.",
  ],
  "errors.action.sessionExpired": [
    "登录状态已过期，请重新登录",
    "Your session has expired. Sign in again.",
  ],
  "errors.action.versionConflict": [
    "配置已在你编辑期间更新，请比较后再提交",
    "The configuration changed while you were editing. Compare the versions before submitting.",
  ],
  "ui.conflict.title": ["版本冲突", "Version conflict"],
  "ui.conflict.description": [
    "服务器上的配置已被更新。请比较下列字段，再选择是重新加载还是用你的改动重新提交。",
    "The configuration on the server has changed. Compare the fields below, then reload or resubmit your changes.",
  ],
  "ui.conflict.field": ["字段", "Field"],
  "ui.conflict.server": ["服务器最新值", "Latest on server"],
  "ui.conflict.draft": ["我的草稿", "My draft"],
  "ui.conflict.reload": ["重新加载", "Reload"],
  "ui.conflict.resubmit": ["用我的改动重新提交", "Resubmit my changes"],
  "ui.table.selectAll": ["全选当前页", "Select all on this page"],
  "ui.table.selectRow": ["选择行", "Select row"],
  "ui.table.empty": ["暂无数据", "No data"],
  "ui.table.loading": ["正在加载", "Loading"],
  "ui.table.previous": ["上一页", "Previous page"],
  "ui.table.next": ["下一页", "Next page"],
  "ui.table.pagination": ["分页", "Pagination"],
  // 台账下载中心的业务文案由 feature 自带的元组补充
  ...ledgerMessages,
  // 权限设置页的业务文案由 feature 自带的元组补充
  ...permissionsMessages,
  // 保质期管理页的业务文案由 feature 自带的元组补充
  ...shelfLifeMessages,
  // 门店资料页与详情抽屉的业务文案由 feature 自带的元组补充
  ...storeProfileMessages,
  ...workforceMessages,
} as const satisfies TextDictionary;
