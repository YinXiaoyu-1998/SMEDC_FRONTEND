# 企业智脑前端

企业智脑的网页前端：一个独立构建、独立部署的静态 React 应用。
它只通过 `/api/web/v1` 的 JSON 契约访问后端，不消费任何后端渲染的 HTML。

开发时从[路由表](src/app/router.tsx)查看页面入口，从[后端网页契约](https://github.com/YinXiaoyu-1998/SME_DATA_CENTER/tree/main/packages/web-api-contract)核对接口。发布域名、Nginx 同源转发和静态版本回退见[发布手册](deploy/README.md)。

```mermaid
flowchart LR
    Browser[浏览器] --> Site[app 站点 Nginx]
    Site -->|页面与静态资源| Static[current 指向的 React 构建产物]
    Site -->|/api/web/v1/| API[后端 API]
    API --> Auth[校验会话、组织与业务权限]
```

## 界面开发入口

改页面先看[设计规范](DESIGN.md)，再按[组件选用手册](src/ui/README.md)找现成实现。想看按钮、表格、确认和冲突的真实状态，按[评审页说明](design/README.md)运行本地示例。

## 目录约定

| 路径            | 责任                                                                 |
| --------------- | -------------------------------------------------------------------- |
| `src/api/`      | HTTP 客户端；`generated/contract.ts` 由后端契约生成                  |
| `src/app/`      | 路由、布局、导航、角色跳转、错误页                                   |
| `src/i18n/`     | `[zh, en]` 文案字典与 `useText()`                                    |
| `src/ui/`       | 可复用的交互内核：按钮状态机、对话框、表格、字段、冲突对比           |
| `src/features/` | 注册与设备授权、账号与员工档案、权限、自动任务、巡检与模板、台账下载 |
| `src/styles/`   | 设计令牌与 CSS Modules                                               |

## 技术栈

| 类别   | 选择                                                           |
| ------ | -------------------------------------------------------------- |
| 框架   | React 19 + TypeScript 5.9（strict）                            |
| 构建   | Vite 7                                                         |
| 路由   | react-router 7（`createBrowserRouter`）                        |
| 数据层 | @tanstack/react-query 5                                        |
| 校验   | zod 4                                                          |
| 样式   | CSS Modules（不引入 UI 框架，按需使用 @radix-ui/react-dialog） |
| 测试   | vitest 3 + jsdom + Testing Library                             |

## 契约同步与代码生成

浏览器接口的唯一权威来源是后端仓库的 `packages/web-api-contract/contract.json`（JSON Schema 2020-12）。
本仓把契约快照与生成物一起提交，保证没有网络时也能构建、测试与校验。

```bash
# 升级时，将 backend_commit 设为已选定的后端完整提交 SHA
npm run contract:sync -- --ref "${backend_commit:?请先设置后端提交 SHA}"

# 按 contract/ref.json 里 pin 住的 commit 重新拉取
npm run contract:sync

# 只做本地校验，不联网（CI 使用）
npm run contract:sync -- --check
```

| 文件                            | 说明                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------- |
| `contract/contract.json`        | 契约快照，由 sync 写入，禁止手改                                                       |
| `contract/ref.json`             | `{ repository, ref, syncedAt, hash }`；`hash` 是 `contract.json` 的 sha256，供 CI 比对 |
| `src/api/generated/contract.ts` | 由 `contract.json` 生成的 zod schema、推导类型与 `webApiRoutes`，禁止手改              |

规则：

- 生成物第一行固定是 `// 由 npm run contract:sync 生成，禁止手改`。
- 每条路由 `id`（如 `session.login`）推导为 `sessionLoginResponseSchema` / `SessionLoginResponse`，
  并同时导出 `Body` / `Params` / `Query` / `Response` 四组；契约里没有的部分生成空对象 schema，
  调用方不必判断某组 schema 是否存在。
- 生成是确定性的：命名与顺序只由契约内容决定，写入前用 prettier 格式化，连续两次生成字节一致。
- 拉取失败（网络、HTTP 错误、非法 JSON）会直接报错退出，不会静默沿用本地旧文件。

### 为什么没有用 json-schema-to-zod

生成物需要可读、可 diff、可逐字比较，而 `json-schema-to-zod` 的输出排版与 zod3 习惯语法由库版本决定，
升级依赖会无意义地重写整份生成物。转换器（[scripts/lib/json-schema-to-zod.mjs](scripts/lib/json-schema-to-zod.mjs)）
只覆盖契约实际使用的子集：object / array / string / number / integer / boolean / null、`enum`、`const`、
`nullable`、`$defs` 与 `$ref`、`anyOf` / `oneOf` / `allOf`、`additionalProperties`。
遇到无法精确表达的结构（递归 `$ref`、`prefixItems`、`if/then` 等）会带路径报错，提示先扩展转换器与测试，
而不是悄悄生成偏松或偏紧的校验。

### CI 中的契约检查

质量门禁中的契约检查使用 `npm run contract:sync -- --check`，只读取本地文件：
它校验 `contract.json` 的 hash 与 `ref.json` 一致、`contract.json` 是 sync 的规范化格式、
`src/api/generated/contract.ts` 与 `contract.json` 逐字一致。因此契约校验无需从 GitHub 获取快照；
升级契约是显式的 `--ref` 操作，必须在同一提交里更新上述三个文件。

## 本地开发

使用 Node.js 22（与 CI 一致）和 npm。前端在开发期由 Vite 把 `/api` 代理到本地后端，浏览器视角始终是同源。
`__Host-` 会话 Cookie 要求安全上下文，因此本地必须用 `http://localhost`（不能用局域网 IP）。

```bash
npm ci
npm run contract:sync -- --check   # 校验契约快照与生成物一致（不联网）
npm run dev                        # http://localhost:5173
```

## 质量门禁

提交前运行 `npm run verify`。它和 [CI](.github/workflows/quality.yml) 使用相同入口，依次校验品牌生成物、格式、lint、类型、测试、构建和本地契约。视觉与操作体验按[设计规范](DESIGN.md)在浏览器中核对。
