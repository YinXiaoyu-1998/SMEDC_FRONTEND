export const accountMessages = {
  subtitle: [
    "查看本组织的账号和开通进度。",
    "View accounts and setup progress for your organization.",
  ],
  createTitle: ["开通新账号", "Open a new account"],
  permissionsHint: [
    "新账号的业务授权为空。请在权限设置中配置。",
    "New accounts start with no business access. Grant access in Permissions.",
  ],
  emailInvalid: ["请输入有效的邮箱地址。", "Enter a valid email address."],
  formUnavailable: [
    "账号邀请暂未开放。",
    "Account invitations are currently unavailable.",
  ],
  displayName: ["显示名", "Display name"],
  email: ["邮箱", "Email"],
  role: ["功能角色", "Role"],
  employee: ["员工", "Employee"],
  admin: ["管理员", "Administrator"],
  adminHint: [
    "管理员也可以为本组织开通账号。",
    "Administrators can also open accounts for this organization.",
  ],
  clearance: ["账号密级", "Clearance"],
  clearanceLevel: ["级", ""],
  selectRole: ["选择功能角色", "Select a role"],
  selectClearance: ["选择账号密级", "Select a clearance level"],
  accountStatus: ["账号状态", "Account status"],
  active: ["有效", "Active"],
  inactive: ["已停用", "Disabled"],
  setupStatus: ["首次设密", "Password setup"],
  missing: ["缺少登录身份", "No login identity"],
  pending: ["待设密", "Awaiting setup"],
  set: ["已设密", "Password set"],
  disabled: ["登录身份已停用", "Login identity disabled"],
  deliveryStatus: ["邀请邮件", "Invitation email"],
  submitted: ["已提交发送", "Submitted for delivery"],
  failed: ["发送失败", "Delivery failed"],
  unknown: ["发送结果待确认", "Delivery outcome unknown"],
  actions: ["操作", "Actions"],
  create: ["开通账号", "Open account"],
  resend: ["重发邮件", "Resend email"],
  list: ["组织账号", "Organization accounts"],
  refresh: ["刷新名单", "Refresh accounts"],
  conflictReview: ["核对账号变更", "Review account changes"],
  previousSnapshot: ["提交时", "When submitted"],
  latestSnapshot: ["最新名单", "Latest account list"],
  authorizationVersion: ["组织权限版本", "Organization permission version"],
  accountNotListed: [
    "此邮箱在名单中没有账号",
    "No account in the list for this email",
  ],
  latestUnavailable: [
    "暂时无法读取最新名单。",
    "The latest account list is unavailable.",
  ],
  confirmVersion: [
    "我已核对账号信息。",
    "I have reviewed the account details.",
  ],
  confirmCreate: ["确认开通账号", "Confirm account creation"],
  confirmResend: ["确认重发邮件", "Confirm resending email"],
  cancelReview: ["取消本次操作", "Cancel this action"],
  createSubmitted: [
    "账号已创建，邮件已提交发送。",
    "The account was created and the email was submitted for delivery.",
  ],
  createFailed: [
    "账号已创建，邮件发送失败。",
    "The account was created. Email delivery failed.",
  ],
  createUnknown: [
    "账号已创建，发送结果待确认。",
    "The account was created. The email delivery outcome is unknown.",
  ],
  resendSubmitted: [
    "邮件已提交发送。",
    "The email was submitted for delivery.",
  ],
  resendFailed: ["邮件发送失败。", "Email delivery failed."],
  resendUnknown: ["发送结果待确认。", "The email delivery outcome is unknown."],
  listFailed: [
    "无法刷新账号名单，请重试。",
    "Could not refresh the account list. Try again.",
  ],
  versionConflict: [
    "组织权限版本已变化。请查看最新账号名单并核对待提交的信息。",
    "Organization permissions changed. Review the latest account list and check the details before submitting.",
  ],
  sameOrgDuplicate: [
    "此邮箱在本组织已有账号，请查看账号名单。",
    "This email already has an account in this organization. Check the account list.",
  ],
  emailUnavailable: [
    "该邮箱暂无法用于创建账号。",
    "This email is currently unavailable for account creation.",
  ],
  notEligible: [
    "该账号当前无法重发邀请，请查看最新账号状态。",
    "The invitation cannot be resent for this account. Check the latest account status.",
  ],
  resendRate: [
    "重发过于频繁，请稍后再试。",
    "Too many resend attempts. Try again later.",
  ],
  uncertain: [
    "无法确认这次操作的结果。请在重新提交前刷新名单，查看账号和邮件状态。",
    "The result could not be confirmed. Refresh the list and check the account and email status before submitting again.",
  ],
} satisfies Record<string, readonly [string, string]>;

export type AccountMessage = keyof typeof accountMessages;
export type AccountText = (key: AccountMessage) => string;
