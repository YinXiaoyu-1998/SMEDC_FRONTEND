# 企业智脑网页前端

- 浏览器通过同源 `/api/web/v1` 访问服务端。以当前会话能力决定展示入口，旧会话缺少能力时按无权限处理。用户身份和授权由后端核验。
- 会话凭据由后端 `__Host-` HttpOnly Cookie 维护。业务脚本不得持久化身份、密码、令牌或草稿（包括 IndexedDB 与 JS 可读 Cookie）；业务脚本只允许按 `src/i18n/text.ts` 的约定持久化语言偏好。前端存储限制只减少泄露面，不构成完整安全边界。
- 契约变更先进入 SME_DATA_CENTER 的 `packages/web-api-contract`，再运行 `npm run contract:sync -- --ref <后端提交>`。本地交付门禁用 `npm run verify`。
- 界面语言用企业智脑或 SMEDC，业务专名原样显示。复用认证卡片、CSS Modules 和现有样式变量。旧设备授权及密码链接继续可用。
- 草稿只驻留内存。版本冲突时让用户比较后确认；取消确认不提交。提交前核对有效改动和前置条件，请求中保留按钮文案及左侧进度提示。
- 发布需要单独授权，操作见 [部署手册](deploy/README.md)。
