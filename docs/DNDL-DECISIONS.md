# DNDL 4.0 迁移决策记录（see-ai）

日期：2026-12-19
基线提交：`96ce6af`（`dndl-4.0` 分支迁移前）
设计固定层：`F:/dev/repos/dreamnight-design` `dndl-4.0` 分支提交 `44ae52b`（初版 `5a03c98`；`44ae52b` 仅修复 `dndl.css` 抽屉头部按钮底色与悬停，只读消费，未修改其中任何文件）

## 1. 目标与范围

把 see-ai 全部 10 个路由、共享外壳、客户端组件与 README 从随仓库复制的旧版设计层迁到 DNDL 4.0（明日方舟界面语言）。保留课程内容（76 课 Markdown）、数据、API、localStorage 进度逻辑与测试断言；视觉层整批替换，不做只换颜色的表面迁移。

## 2. 固定层接入

- 旧版 vendor 目录整目录删除；`public/vendor/dndl4/` 接收固定层完整字节拷贝：`tokens.css`、`dndl.css`、`js/dndl.js`、`assets/icons.svg`、`assets/mark.svg`、`assets/favicon.svg`、`assets/fonts/{noto-sans-sc-sub.woff2,saira-var.ttf,plex-mono.woff2,Saira-OFL.txt}`。
- 固定层数值一律不改；源文件与 `dndl-4.0` 提交 `44ae52b` 逐字节一致（`dndl.css` SHA-256 `CDA01DD2A4ED6D01903EBDD8DBE315F8796F58C682C1B96A26F600B6B605042D`）。
- `app/layout.tsx` 只在 `<head>` 加载一次 `/vendor/dndl4/tokens.css` 与 `/vendor/dndl4/dndl.css`（`<link rel="stylesheet">`），在 `<body>` 末尾加载一次 `/vendor/dndl4/js/dndl.js`（`defer`）；SPA 路由切换不重复初始化。
- 固定层不提供的旧令牌（`--dndl-signal*`、`--dndl-shadow-overlay` 等）在项目源码中零引用，浮层不再有投影；`prefers-reduced-motion` 下关闭位移动画。

## 3. 样式架构

- `app/globals.css` 重写：Tailwind v4 `@theme inline` 只把既有工具类颜色映射到 `--dndl-*` 语义令牌（`surface/surface-alt/surface-raised/edge/edge-strong/ink/canvas/on-color/on-ink/code/success/warning/danger/text-*` 等），从而不新增第二套颜色来源；页面布局类使用 `see-` 前缀。
- 删除旧版令牌变量、旧纸面/终端主题切换脚本逻辑与旧顶栏/侧栏样式；全仓旧类名前缀与旧令牌引用清零。
- 圆角统一 0；无阴影、无渐变、无发光、无模糊；旧首页 `::before` 径向渐变点阵与面板 `box-shadow` 移除。间距与控件高度走 `--dndl-space-*` 与 `--dndl-control-*`；中文未小于 12px（清理全部 `text-[9/10/11px]`）。
- 固定层的 `a` / `a:hover` 写在级联层之外，会压过 Tailwind 工具类与 `@layer components`。`globals.css` 末尾用层外同选择器接管 `a.see-action`、`a.see-action-ghost`、`a.see-link`、`a.see-card`、`a.see-ledger__total`、`a.see-ledger__cell` 以及 `text-on-*` / `text-text-*` / `hover:text-text-primary` 等链接颜色与下划线；链接主操作改用 `--dndl-primary` + `--dndl-on-primary`（`see-action` 或 `bg-primary text-on-primary`），避免白字落在 `--dndl-accent` 上对比度不足。
- 固定层 `dndl.css` 在层外且晚于应用样式加载，其元素级 reset（标题与段落 `margin: 0`、列表 `padding: 0` 与无项目符号、表单控件 `font: inherit; color: inherit`、`img, svg { display: block }`）会压过 Tailwind 工具类与 `@layer components`。`globals.css` 末尾用更高特异性的层外规则 `body :is(...):not([class^="dndl-"], [class*=" dndl-"])` 对 `margin`、列表 `padding/list-style`、控件 `color/font`、`img/svg` 的 `display` 声明 `revert-layer`：工具类与组件层重新生效，没有对应规则时回落到 Tailwind preflight 的基础值；以 `dndl-` 开头的固定层组件与引用 `--dndl-*` 变量的任意值工具类不受影响。
- 既有工具类别名 `--color-teal` / `--color-cyan` 映射到 `--dndl-primary`（原映射 `--dndl-accent` 会让白字落在 #0098dc 上，对比度仅 3.22:1）；纸面下实色底配 `--dndl-on-primary` 对比度 5.4:1，墨面 `[data-surface="ink"]` 下主色为 #18d1ff、主色前景为 #000。`--dndl-accent` 只保留给信号、描边与色条。
- 顶栏等级徽标 `.see-topbar-stat__level` 改用 `--dndl-primary` 底 + `--dndl-on-primary` 字（墨面顶栏内为青底黑字）；课程页阅读提示条底色由 `bg-surface-alt` 改为 `bg-surface`，使 `see-link` 达到 4.5:1；`TokenStream` 的「用户输入」kicker 与暗色代码区等待文字分别改用 `--dndl-link-hover` 与 `--dndl-code-comment`；`Quiz` 未通过结果块使用 `bg-amber text-on-yellow`，不再用白字压在黄底上。
- 对比度实测：对 11 个路由在 1440×900 以 CDP 遍历可见文字并计算相对亮度对比度（正文 4.5:1、大字 3:1）。修整后全部页面通过；唯一剩余项是固定层自带的 `.dndl-skip-link`（白字 #fff 配 `--dndl-accent` #0098dc = 3.22:1，位于视口外、仅键盘聚焦时出现），属于固定层组件，未在消费层覆盖，按要求记录为已知缺口。

## 4. 构图与外壳

- 顶栏：`header.see-header` 为墨色表面（`data-surface="ink"`），品牌标记使用固定层 `assets/mark.svg`；主导航为 7 个路由，当前路由带 `aria-current="page"` 与 3px 蓝线；窄屏用 `<dialog class="dndl-drawer">` + `data-dndl-drawer-open`，Esc 关闭并归还焦点。主题切换按钮删除（4.0 默认纸面，无终端主题切换）。
- 侧栏：原 200px `SiteRail` 在桌面保留为章节/路径导航的 `dndl-doc-nav`-风格列；Small screen 抽屉承载同一导航。`app/app-shell.tsx` 去掉旧版外壳类，保留 `BadgeUnlock` 队列与 `PWAPrompt`。
- 首页：`see-hero`（纸面 + 墨色块层级）+ 课程账本 `see-ledger` + 学习进度/DailyTask + 推荐 + 三张重点课程卡与 7 条轨道目录 + 墨色 CTA 带。账本数字来自仓库课程数据，不写死。
- 课程页：档案式阅读列（左章节目录 200px / 右正文 max 900px），元信息面板、Markdown `.prose`（蓝色 4px 标题条、1px 细线、蓝色方块列表），代码练习、测验、聊天与提示词实验室均改为 `see-card`/固定层组件。
- 其余路由（`/practice`、`/prompts`、`/glossary`、`/trends`、`/showcase`、`/dashboard`、`/start`、`/visualizations`）统一 `ToolHeader`：纸面页头 + kicker 蓝条 + 大标题 + 右侧事实 `dl`；内容区改为固定层表格/卡片/空状态/统计条语法。
- 学习数据页：`dndl-stat-grid`、`see-card` 面板重排 StatsGrid、Heatmap、SkillRadar；等级与连续学习数字来自 localStorage。
- 通用页脚 `SiteFooter` 改为墨色 `dndl-footer` 语法，声明 DNDL 4.0 与本地存储限制。
- 错误页与 404 使用固定层 `dndl-empty`/`see-card`，文案说明原因与下一步操作。

## 5. 图标

- 删除 `lucide-react` 全部引用；`components/ui/Glyph.tsx` 统一输出 `<svg><use href="/vendor/dndl4/assets/icons.svg#i-..."/></svg>`，仅使用固定层 40 个线性符号。装饰性/语义重复图标删除，纯图标按钮补 `aria-label`。
- 状态一律文字 + 形状（方点/徽章）表达，不只靠颜色；黄色只用于填充与状态（如提示词候选标记），红色只用于错误/删除。

## 6. 文案

- 删除装饰性英文 kicker、伪编号、"AI 入门课 · 不配 API Key 也能学完" 等堆叠副标题（保留真实课程信息）、旧设计语言名称，以及 AI 宣传词（赋能/驱动/重塑/打造/一站式/无缝/沉浸式/智能化/下一代等）。
- 保留真实名称、课程数、单元名、文件名、版本与本地存储说明；演示/静态数据（热词候选、示例作品）明确标注来源与快照日期。
- 不写入《明日方舟》世界观术语。

## 7. 未改动项

- `content/lessons/*.md` 全部 76 课内容、`data/` 数据、`lib/` 评分/进度/课程解析逻辑与 16 个 vitest 测试文件（150 用例）未改动；`app/api/` 路由未改动。
- `middleware.ts` 的 CSP/CSRF 逻辑未改动，仅更新注释中的设计语言版本。
- 课程正文与练习题里的十六进制颜色/var() 示例属于教学内容，保留不改（审计中的 `code-hex`/`code-color-fn` 警告为预期）；`app/layout.tsx` 的 `themeColor` 为浏览器 UI 元数据，保留纸面底值 `#f5f5f5`。
- 未修改 `F:/dev/repos/test` 或其他仓库。

## 8. 旧文档归档

- 旧截图与审计产物移入 `docs/archive/dndl-3-readme/`（迁移前基线）、`docs/archive/dndl-3-audit/`；`docs/dndl-2.0-object-model.md` 移入 `docs/archive/`。当前 README 只引用 `docs/screenshots/dndl4/` 新截图。

## 9. 验证

以下结果在迁移完成后于 C 盘镜像工作树 `C:/Users/DreamNight/AppData/Local/Temp/see-ai-build`（与仓库源码逐文件同步）上复跑取得：

- `tsc --noEmit`：退出码 0
- `eslint .`：退出码 0，0 error / 10 warning（9 个 `CSSProperties` 未使用、1 个固定层 `dndl.js` 参数未使用，均为既有告警）
- `vitest run`：退出码 0，16 个测试文件 / 150 用例全部通过
- `next build`（Next.js 16.3.1）：退出码 0，产出 91 个静态页面
- `node F:/dev/tools/audit-dndl4.mjs F:/dev/repos/see-ai`：退出码 0，0 ERROR / 18 WARN；18 条告警全部是课程练习数据与浏览器 UI 元数据中的颜色示例（`code-hex` 14 条：`app/layout.tsx:18` 的 `themeColor` 与 `lib/exercises.ts` 课程代码示例；`code-color-fn` 4 条：`lib/exercise-checks.ts:45` 与 `lib/exercises.ts` 示例）。未出现旧前缀、旧 vendor、硬编码色、圆角、阴影、渐变、模糊、`!important`、小字号、旧文档引用或文案词告警。
- 对比度 CDP 实测：11 个路由纸面态全部可见文字 ≥ 4.5:1（大字 ≥ 3:1），仅固定层 `.dndl-skip-link` 例外（见第 3 节）
- 生产构建（`next start`）启动后，以 `F:/dev/tools/shot.mjs` 在 1440×900 与 390×844 实拍 15 张（6 张 README 引用图：`home-1440`、`lesson-1440`、`dashboard-1440`、`practice-1440`、`home-390`、`lesson-390`；其余 9 张覆盖 prompts、glossary、trends、showcase、start、visualizations、not-found 与 390 学习数据/练习），全部字体加载成功、无 404、无控制台错误、页面无横向溢出（仅 dashboard-390 热力图位于有意的横向滚动容器内 12 个元素，页面本身 `scrollWidth=390`），逐张查看后保存于 `docs/screenshots/dndl4/`。

## 10. 已知缺口（未改动）

- `components/gamification/GamificationStatus.tsx` 挂载时会遍历全部已获得徽章并逐个触发弹窗，刷新页面会重放已有徽章提示；属于迁移前既有逻辑，按「不改业务逻辑」约束保留并在此记录。
- 学习数据页 390px 下的热力图 SVG 宽 740px，位于有意的 `overflow-x-auto` 横向滚动容器内，并已加「左右滑动查看全年」提示；页面本身无横向溢出。
- 固定层 `.dndl-skip-link`（跳到主要内容）聚焦时白字配 `#0098dc` 底色，对比度 3.22:1；按「固定层不改」约束未在消费层覆盖，待固定层统一处理。
