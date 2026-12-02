# SMEDC 前端

独立构建、独立发布的网页前端，只通过 `/api/web/v1` 契约访问后端。后端仓库是 [SME_DATA_CENTER](https://github.com/YinXiaoyu-1998/SME_DATA_CENTER)。

## 边界

- 登录、注册、设备授权和首次设密码／重置密码共用 React 认证卡片。保留已有设备授权和设密码链接路径；认证状态始终由后端 JSON 接口核验。
- 后端域名绝不出现在前端代码里：接口一律走相对路径 `/api/web/v1`，由 Nginx 同源转发。
- 认证与授权判断只在服务端。前端按会话返回的 `canManageSettings` 与巡检读取、填写、模板维护能力显示入口。首页跳转复用 `src/app/paths.ts`，旧会话缺少可选巡检能力时按无该能力处理。
- 会话只存在于 `__Host-` HttpOnly Cookie 里。禁止把身份、密码、令牌或草稿写入 localStorage/sessionStorage；只有语言偏好可以持久化。

## 契约

- 仅 `src/api/generated/contract.ts`、`contract/contract.json` 与 `contract/ref.json` 由 `npm run contract:sync -- --ref <sha>` 生成，禁止手改。
- 后端接口变化时：先在后端仓改 `packages/web-api-contract`，再在这里重新同步并提交生成物。
- `npm run contract:sync -- --check` 在 CI 里校验生成物与 `contract.json` 一致。

## 界面约定

- 品牌文案随界面语言使用「企业智脑」或 SMEDC，遵循[主仓命名规范](https://github.com/YinXiaoyu-1998/SME_DATA_CENTER/blob/main/AGENTS.md)。

- 文案一律 `[zh, en]` 元组，默认中文；业务名称原样显示不翻译。
- 草稿只留在内存；版本冲突时保留草稿并要求显式比较与重新确认，不自动覆盖或重试。
- 按钮在无有效改动或前置条件不足时置灰；请求中保留原文案并在左侧显示圆形指示器；取消确认不提交。
- 样式用 CSS Modules + `src/styles/tokens.css`；不要引入 UI 框架或状态库。

## 命令

```bash
npm run dev                  # http://localhost:5173，/api 代理到 127.0.0.1:3000
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run contract:sync -- --check
```

## 发布

- 见 `deploy/README.md`。静态产物发布到 `/opt/smedc/app/releases/<sha>.<后缀>`，`current` 软链原子切换。
- 部署需要单独授权，按发布手册执行。仓库启用 `APP_AUTO_DEPLOY` 后，推送到 `main` 可触发自动发布；以部署作业的校验结果确认交付状态。
