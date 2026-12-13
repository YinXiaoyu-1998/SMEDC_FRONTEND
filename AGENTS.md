# 企业智脑网页前端

- 只经同源 `/api/web/v1` 访问服务端。按当前会话能力展示入口，旧会话缺能力视为无权限。后端核验身份与授权，以 `__Host-` HttpOnly Cookie 管理凭据。
- 草稿仅驻内存。业务脚本只可按 `src/i18n/text.ts` 持久化语言偏好。禁止持久化身份、密码、令牌或草稿，包括 IndexedDB、JS 可读 Cookie。前端限制仅减少泄露面。
- 契约变更先改 SME_DATA_CENTER 的 `packages/web-api-contract`，再跑 `npm run contract:sync -- --ref <后端提交>`。本地交付须过 `npm run verify`。发布另需授权，见[部署手册](deploy/README.md)。
- 界面用企业智脑或 SMEDC，业务专名原样显示。复用认证卡片、CSS Modules 和现有样式变量。兼容旧设备授权和密码链接。
- 提交前核对有效改动及前置条件。版本冲突先让用户比较确认，取消不提交。请求中保留按钮文案及左侧进度提示。
