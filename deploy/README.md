# app 站点发布与回滚

本仓库只管理 `app.smedatacenter.xyz` 的静态产物与该站点的 Nginx 配置。API、数据库、业务密钥、
`api` 站点与 `runtime.env` 仍由 [SME_DATA_CENTER](https://github.com/YinXiaoyu-1998/SME_DATA_CENTER) 管理。
不新增常驻服务、镜像仓库或第二个后端。

## 主机布局

| 路径                                            | 内容                                   |
| ----------------------------------------------- | -------------------------------------- |
| `/opt/smedc/app/releases/<完整提交SHA>.<后缀>/` | 每次构建的完整静态产物，只追加不覆盖   |
| `/opt/smedc/app/current`                        | 指向某个 release 的软链，Nginx 的 root |
| `/opt/smedc/app/previous-release`               | 相对于站点根目录的上一版目标，用于回滚 |
| `/etc/nginx/sites-available/smedc-app.conf`     | `deploy/nginx-app.conf`                |
| `/etc/nginx/snippets/smedc-app-security.conf`   | `deploy/security-headers.conf`         |
| `/var/www/smedc-acme`                           | Certbot webroot，与官网共用            |

公开认证页面的路径保持稳定。`/oauth/device/verify`、`/auth/password/setup` 和 `/auth/password/setup/form` 由 SPA 接管；`/api/web/v1/` 和旧版表单提交继续转发到后端。

## 首次启用（需单独授权的主机操作）

线上首次启用前确认发布窗口、前后端配对版本及上一版服务的回退点。

1. 备份现有 Nginx 配置。把 `deploy/nginx-app-bootstrap.conf` 安装为独立站点，`nginx -t` 通过后 reload。
   此站点只开放 ACME challenge。
2. 创建供部署用户写入的 `/opt/smedc/app`，确认该用户可获取 `/opt/smedc/deploy.lock`。添加并核对 `app.smedatacenter.xyz` 的 A 记录指向当前主机，确认 80/443 可达。
3. 用现有 Certbot 申请 **app 单独一张证书**（不要动 api 的证书）：
   `sudo certbot certonly --webroot -w /var/www/smedc-acme --cert-name app.smedatacenter.xyz -d app.smedatacenter.xyz`
   核对证书 SAN 与续期任务；续期后需要 `nginx -t && systemctl reload nginx` 的 deploy hook。
4. 首次启用时先不创建 `/opt/smedc/app-enabled` 标记，配置下文的 Environment，通过手动 `deploy` 交付首版。此时只检查静态包和切换软链。确认 `current/index.html` 存在。
5. 安装 `deploy/security-headers.conf` 到 `/etc/nginx/snippets/smedc-app-security.conf`，
   再用 `deploy/nginx-app.conf` 替换 bootstrap 配置（二者不能同时启用）。`nginx -t` 通过后 reload。
6. 核对 HTTPS、首页与资源后，按服务仓手册单独授权切换配对后端。使用合成账户完成下文验收（含台账 PDF 预览），再创建 root 所有的空标记 `/opt/smedc/app-enabled`。需要自动发布时再开启 `APP_AUTO_DEPLOY`。

## 验收清单

- `https://app.smedatacenter.xyz/` 返回 SPA 首页，`/assets/*` 带 `immutable` 缓存头且 200。
- 未登录打开 `/admin/<orgId>/permissions` 跳到 `/login`，登录后回到原路径。
- 接口请求走同源 `/api/web/v1/*`；响应带 `cache-control: no-store`。
- 用合成账户验证设备授权与 Launcher 轮询，以及首次设密码、重置密码和旧链接。原路径应显示 React 认证页面。
- 打开未知的页面路径，Nginx 应送回 SPA。未登录时先进入登录页，已登录时显示应用内的 404 页面。
- `api.smedatacenter.xyz/healthz` 仍为 200，MCP 与 Launcher 不受影响。

## 发布与回滚

工作流：Actions → **Deploy app site** → 选择 `main` → 操作 `deploy` 或 `rollback`。

仓库级变量 `APP_AUTO_DEPLOY=true` 允许合并到 `main` 后自动发布。发布前先运行同一提交的质量检查。手动发布和回滚仍从 `main` 触发。需要用 SSH 手工恢复时，同样从已审阅的前端版本调用 `scripts/deploy-remote.sh`，沿用工作流的参数及主机校验。脚本统一管理相对路径的版本软链和回退指针。

### GitHub Environment

在仓库设置里建 `app-production` Environment，按套餐能力限制为 `main` 并配置所需审核人。

| 类型     | 名称                  | 配置                                                                      |
| -------- | --------------------- | ------------------------------------------------------------------------- |
| Variable | `APP_DEPLOY_ENABLED`  | 完成主机准备后设为 `true`；未配置时工作流失败关闭                         |
| Variable | `APP_HOST`            | 核实目标主机与 `deploy/known_hosts` 固定的公钥匹配                        |
| Variable | `APP_SSH_USER`        | 已获准的部署用户，须能写 `/opt/smedc/app` 并获取 `/opt/smedc/deploy.lock` |
| Secret   | `APP_SSH_PRIVATE_KEY` | 从获准的密钥管理渠道配置；不要复用官网的 key                              |

主机需要 Bash、GNU tar/coreutils、flock、curl 与已有 SSH/Nginx/TLS。`deploy/known_hosts`
保留已核实的主机公钥，SSH 使用严格主机校验，不在 CI 临时信任扫描结果。

### 发布事务

1. 自动发布和手动 deploy 先运行本仓库的 `quality` 工作流（格式、lint、类型、测试、构建、契约校验）。
2. 校验本次选择的提交仍是当前 `main`，防止重跑旧工作流覆盖新版本。
3. `npm ci` + `contract:sync -- --check` + `build`，打包 `app.tar.gz`。
4. SSH 上传并按 SHA-256 校验；`scripts/deploy-remote.sh` 在主机锁内解包到
   `/opt/smedc/app/releases/<sha>.<suffix>`，验证必需文件，记录 `release-commit.txt`，原子切换 `current`。
5. 存在 `/opt/smedc/app-enabled` 标记时做公网校验，失败自动恢复原 `current` 并保留原回滚指针。
6. 校验通过后才更新 `previous-release`。

公网校验检查首页、静态资源和普通会话接口。认证入口切换后，三条原路径都应返回 SPA，
两个新会话接口都应返回明确的 **400** JSON 错误。切换前仍接受设备授权旧入口的 **400**。

### 认证入口切换

1. 先发布支持新增 JSON 认证接口的 API，保留旧 HTML 和提交路由。
2. 发布包含 React 认证页的静态产物。
3. 安装匹配的 app Nginx 配置，运行 `nginx -t` 后 reload，再完成认证验收。
4. 若需退回旧前端版本，先恢复 app Nginx 的旧路由并 reload，再回滚静态产物或 API。

### 共享技能启用

先部署支持共享技能的 API，再安装本版 `deploy/nginx-app.conf`，运行 `nginx -t` 后 reload，随后发布静态产物。静态产物发布工作流只切换前端文件，站点配置由主机运维单独更新。使用合成账户通过应用域上传一份大于 1 MiB 的有效技能 ZIP，确认发布、同名替换及下载均成功。上传的 ZIP 上限由 API 按 50 MB 校验。

### 回滚

在同一工作流选择 `main` → `rollback`：只恢复本仓库上一次成功发布前的目录并重新校验，
不运行构建、不重启服务、不回滚数据库。历史静态版本不自动删除；清理时至少保留
`current` 与 `previous-release` 指向的目录。

首次启用失败时，按服务仓手册恢复上一版后端和配套配置。已启用站点的静态版本回退使用上述前端工作流。首次发布前没有可恢复的静态版本。切换认证入口或退役旧链接仍需单独授权。

### 注册验收

网页注册分两个独立文档。安装匹配的两个站点配置后，确认官方应用域的 `/register` 允许阿里云验证码 2.0 中国内地节点（V2 接入），`/register/verify` 和 `/login` 仍使用原 CSP。公共 API 域名的 registration 前缀应返回 404。确认真实邮箱收码、建组织和重新登录后再放量。
