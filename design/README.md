# 企业智脑设计评审与资源维护

[设计规范](../DESIGN.md) · [组件手册](../src/ui/README.md) · [主题定义](theme.json)

## 看一遍真实组件

在管理前端仓根目录用 Node.js 22 和 npm。新检出先运行 `npm ci`，然后执行以下命令。

```sh
npm run review:build
npm run review:serve
```

打开 [评审页](http://127.0.0.1:4382/review.html)。这是独立的本地构建，模拟操作不访问业务服务。改代码后重新构建并刷新。正式站点由 `npm run build` 单独生成。

| 分区                                                                                                            | 可以怎样试                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [品牌与色彩](http://127.0.0.1:4382/review.html#identity) · [排版与间距](http://127.0.0.1:4382/review.html#type) | 对照原版标识，切换明暗、语言、密度，看高光、字号和控件边界。                                                                   |
| [按钮与反馈](http://127.0.0.1:4382/review.html#actions)                                                         | 试保存和模拟失败，观察进度、禁用、错误恢复。打开删除确认后取消。点「查看门店范围」，在进场时按 Esc，确认关闭后焦点回到原按钮。 |
| [表单与弹窗](http://127.0.0.1:4382/review.html#forms)                                                           | 先试显示模拟密码并移走焦点，再改一个字段，核对变更后取消。草稿应保留，焦点应返回。再看版本冲突时两边的值。                     |
| [导航与表格](http://127.0.0.1:4382/review.html#tables)                                                          | 切换加载和无权限状态。恢复正常后搜索不存在的门店，再清空搜索，检查行选择和翻页。                                               |
| [跨端场景](http://127.0.0.1:4382/review.html#surfaces) · [报告对照](http://127.0.0.1:4382/review.html#reports)  | 默认可试模拟登录。官网、交付物和报告需要下面的可选输入。                                                                       |

评审意见只保存在页面内存中。需要留档时，在刷新或关闭前从评审清单导出 JSON，放在仓库外。评审示例用于比较组件状态，页面切换、真实布局和业务权限还要到对应业务入口验证。

## 加载报告和交付样张

如果管理前端和 `smedc-companion-skills` 在同一父目录，安装配套仓的经营分析 Python 依赖后，回到管理前端根目录运行：

```sh
npm run review:build -- ..
npm run review:serve
```

第一个参数是包含配套仓的受信任目录。构建会执行配套仓的 Python 脚本，用周报、月报和诊断的模拟输入生成报告。目录不同可改传绝对路径。可选第二个参数指向仓外样张目录，例如 `npm run review:build -- .. /path/to/samples`。只放可公开的模拟内容，停用邮件中的真实操作链接。

| 样张         | 目录内文件                                                                                                                             |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| 必备的 HTML  | `mail.html`、`ledger.html`、`cost.html` 和各自的 `-original.html`                                                                      |
| 必备的 Excel | `ledger.xlsx`、`review.xlsx`、`cost.xlsx`、`review-original.xlsx`、`cost-original.xlsx`                                                |
| 必备的预览图 | `review/preview-1.png`、`review-original/preview-1.png`、`cost/costs.png`、`cost-original/costs.png`                                   |
| 可选         | 官网 `landing.html`。如提供 `ledger.pdf`，同时提供 `ledger-original.pdf` 和 `ledger-original.xlsx`。台账未改版时两边用同一份模拟样张。 |

表中的必备文件仅在传入第二个参数时需要。[构建脚本](../scripts/review-build.mjs)把样张复制到本地评审目录。不要提交构建产物。

## 正确理解对照结果

评审页的“原版”来自这次指定的配套仓。“新版”在它上面应用当前海马与 [report.css](report.css) 的预览样式。两者可能已经使用同一版品牌。构建只检查移除预览改动后能否还原原始 HTML。

如需确认发布前后的差异，用明确的两个生成器版本、相同模拟输入分别生成成品，注明版本。两边对齐门店、日期、图表、选区和悬停状态，再比较实际显示的数值、颜色与图例。切换下钻后重新核对。[颜色采样](../src/review/chartPaint.ts)只覆盖当前文档中匹配的图形与标记。导航箭头与数据线要分开判断，工作簿条件格式、打印效果与离线交互需打开对应文件检查。

## 更新品牌资源

各端按角色找对应值。下表用于阅读现有代码，具体色值从主题定义取，避免在各仓文档里再维护一份色表。

| 用途         | 管理端                  | [官网](https://github.com/YinXiaoyu-1998/SMEDC_LANDING_PAGE/blob/main/src/styles/theme.css) | [报告](https://github.com/YinXiaoyu-1998/smedc-companion-skills/blob/main/skills/smedc-business-analysis/assets/brand.css) |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 主操作       | `--color-accent`        | `--color-primary`                                                                           | `--brand-action`                                                                                                           |
| 悬停强调     | `--color-accent-strong` | `--color-primary-hover`                                                                     | `--brand-hover`                                                                                                            |
| 浅色选中背景 | `--color-accent-soft`   | `--color-brand-soft`                                                                        | `--brand-soft`                                                                                                             |
| 键盘焦点     | `--color-focus`         | `--color-focus`                                                                             | `--brand-focus`                                                                                                            |
| 页面底色     | `--color-bg`            | `--color-bg`                                                                                | `--brand-bg`                                                                                                               |

邮件内联样式和工作簿格式需要写入最终色值。按相同角色选色，修改生成器后打开成品核对。业务数据色保持独立。

1. 改[主题定义](theme.json)或[母版](source-seahorse.png)，核对浅深色角色、对比度、透明边缘和小尺寸图标。基础设计变化先按[设计规范](../DESIGN.md)评审。发布新版资源时更新主题版本。
2. 运行 `npm run brand:sync` 更新管理端生成的 [brand.css](../src/styles/brand.css)、海马、favicon 和触屏图标。不要手改生成文件。用 `npm run brand:sync -- --check` 核对同步结果，交付前运行 `npm run verify`。
3. 运行 `npm run brand:export`，从 `dist-review/kit` 取用 `manifest.json` 所列文件。核对版本和 SHA-256。原样复制的文件应与清单相同。官网、报告、邮件等本地映射按用途核对角色和最终渲染，名称与文件内容可以不同。
4. 各消费仓独立构建。升级时说明来源版本、使用入口和未验证项。需要回退时恢复对应仓上一版映射、图标和模板，重建模拟样例，不重发客户文件或重跑真实任务。
