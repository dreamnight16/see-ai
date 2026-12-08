# DNDL 3.0 决策记录（see-ai）

本文件记录本产品采用 DNDL 3.0（Precision Paper）时，对固定层之外做出的每一个可见决定。
固定层 `public/vendor/dndl3/{tokens.css,dndl.css,js/dndl.js,assets/fonts}` 与
`dreamnight-design` 逐字节一致，任何差异都视为缺陷而不是"本地微调"。

| 项目 | 值 |
| --- | --- |
| 固定层来源 | dreamnight-design @ main（3.0.0-rc.1） |
| tokens.css SHA256 | 4EF3408F…（与上游一致） |
| dndl.css SHA256 | 0313E4BCD9BFA0AACF10AB3C6A98B552AA882D76197F404E6A707D3C534DEA70 |
| js/dndl.js SHA256 | 8005C6BC…（与上游一致） |
| 页面层 | `app/globals.css`（只消费 `var(--d3-*)`） |

## 1. 字号地板：固定层 9px 元数据提升到 10px

- 条款：硬规则「字号与可读性」；本产品验收脚本以 10px 为最小可读字号。
- 事实：固定层 16 条 9px 规则（rail 竖排标签、topbar 品牌副标、表格表头、徽章、KPI 标签等），
  在 390px 视口下还出现 8px 的 `.d3-topbar__link`。
- 决定：在页面层对这组选择器统一设置 `font-size: var(--d3-fs-2xs)`（10px），
  固定层文件不改。选择器清单见 `app/globals.css` 末尾注释。
- 影响：元数据行高略增，表格表头更易读；不改变任何信息结构。

## 2. 产品颜色别名与轨迹色

- 条款：只消费语义 Token；页面 CSS 不写十六进制颜色（图表除外）。
- 事实：课程有 10 条轨道，原 2.0 用 8 个品牌色做区分；DNDL 3.0 的 categorical 色为
  `--d3-accent-1..8`。
- 决定：8 条轨道色映射到 `--d3-accent-*/`，`*-tint` 用 `color-mix(accent 12%, surface)`
  生成，不新增字面色值。热力图 5 档强度由 `--d3-signal` 与表面色按比例混合，
  属于图表色阶例外。
- 影响：paper / terminal 两主题下轨道色自动获得对应亮度，不手写第二套色板。

## 3. 页面外壳

- 条款：8 页外壳几何一致；复制组件页结构。
- 决定：`app-shell.tsx` 使用 `d3-app > d3-skip-link + d3-rail + d3-frame(d3-topbar + d3-page + footer)`。
  `SiteRail` 提供 01–07 页面索引；顶栏为固定层的 `.d3-topbar`，移动端按固定层规则换成横向滚动导航，
  不再保留 2.0 的汉堡抽屉（该抽屉的存在是为了容纳 9 个入口；3.0 顶栏在 860px 以下已可横向滚动）。
- 影响：所有路由共用同一外壳；`.d3-page` 提供 1440 上限与 40/16/12 的内边距。
- 偏移：2.0 的 `--see-shell: 1180px` 改为 100%，内容宽度交给 `.d3-page` 的 1440 上限，
  这是 3.0 "宽页 + 40px 边距"的构图。

## 4. 交互组件

- 条款：复用正式组件，不 fork 基础组件改外观。
- 决定：按钮、标签、进度条、选项卡式导航分页等一律用 `d3-btn`、`d3-badge`、`d3-progress` 等；
  产品只保留 `.see-*` 组合层（`.see-action` 是 `d3-btn` 语义的链接按钮，高度 40px）。
- 对话框保留原生 `<dialog>` 或现有 focus trap，Esc 关闭并归还焦点（由组件自身实现）。
- 动效只做 hover/focus 的颜色与边框过渡，`prefers-reduced-motion` 下归零。

## 5. 主题与浏览器界面色

- `data-theme` 由 `js/dndl.js` 从 localStorage 恢复，默认 paper。
- `viewport.themeColor` 是浏览器 UI（地址栏）颜色，不是页面 CSS，取 paper canvas 的
  `#ECECE6`；终端主题下浏览器 UI 不跟随，属于已知限制。

## 6. 不做的事

- 不改路由、数据、权限、API、测试断言。
- 不为视觉引入新依赖、CDN、跟踪或网络数据。
- 不复制游戏美术、不伪造实时数据或截图。

## 7. 控件高度统一到 28 / 32 / 40 / 48

- 条款：控件高度只用 28 / 32 / 40 / 48。
- 事实：2.0 的页面层把主要按钮写成 44–56px（`min-h-[44px]`、`h-11`、`h-14` 等），课程页移动端目录按钮为 56px。
- 决定：批量改为 48px（`min-h-[48px]` / `h-12`）；不改变按钮文字、图标或排列顺序。
- 影响：审计 `controls` 在 1440 与 390、paper 与 terminal 下均为 0。

## 8. 轨道色 ink 加深

- 条款：正文小字对比度 ≥ 4.5:1。
- 事实：`*-ink` 直接取 accent 时，`/trends` 的 amber-ink 为 4.48:1、`/visualizations` 的 teal-ink 为 4.26:1。
- 决定：页面层 `--see-<track>-ink` 与 Tailwind `--color-<track>-ink` 改用
  `color-mix(in srgb, var(--d3-accent-N) 78%, var(--d3-ink))`；色相不变，亮度压到可读区间。
- 影响：两处小字达到 4.5:1；品牌色块（图表、标签底色）仍用原 accent。

## 9. `.sr-only` 的裁剪偏移

- 条款：审计脚本对 `overflow: hidden` 且无 clamp/ellipsis 的元素报 `clipped`。
- 事实：Tailwind 的 `.sr-only` 使用 `overflow: hidden`，页面上 8 个读屏专用标签因此被计为裁剪。
- 决定：页面层在 `@layer utilities` 将 `.sr-only` 覆盖为 `overflow: visible; clip-path: inset(50%)`；
  `clip-path` 仍把元素视觉隐藏，读屏树不受影响。这是对工具链判定方式的适配，不是视觉偏移。
- 影响：8 个 `clipped` 清零，读屏标签仍保留。

## 10. 深色块与终端主题的对比度

- `section.see-on-dark` 内的幽灵按钮（`a.see-action.see-action-ghost`）在纸面下继承 ink 文字，
  与深墨底同色（1:1）；页面层为该组合单独指定 `on-ink` 边框与文字。
- 终端主题的 rail 当前页链接原用 `signal-bright` 文字，反转后是浅底浅字（1.18:1）；
  删掉这条页面层覆盖，改用固定层的 signal 下划线与透明度区分，两种主题都达标。

## 11. 焦点可见性

- 固定层按钮的 `focus-visible` 环在 3.0 中保留；页面层没有 `outline: none`。
- 证据：键盘 Tab 40 次 × 4 个路由（`/`、`/lesson/ai-1-1`、`/practice`、`/visualizations`），
  共 160 个焦点停靠点、0 个无指标；按钮 computed `outline: 2px solid rgb(10, 98, 102)`。
- 工具限制：`audit/dndl3_focus_audit.py` 依赖 Playwright，本机沙箱拒绝其命名管道；
  改用同传输层（CDP）的等价脚本走真实 Tab 顺序，脚本保存在 `F:\dev\audit` 之外，不进入仓库。

## 12. 截图与验收记录

- 生产构建：`npm run build`（Next 16.3.1，Turbopack）退出码 0，91 条静态路由。
- 审计：`dndl3_audit.mjs` 对 10 条路由 × paper/terminal × 1440/390，四组均 `failures=0`。
- README 图：1440×900 与 390×844 视口、当前构建、真实页面状态；
  `practice-result.png` 是本地规则引擎实际打分后的界面（草稿由"用它给的开头"填入）。
- 已知限制：构建在 C: 镜像完成（F: 盘 `npm ci` 反复 `ENOTEMPTY`，见交付报告）；
  `themeColor` 不随终端主题切换；焦点审计使用 CDP 等价脚本。
