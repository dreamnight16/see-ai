# 见 AI · DNDL 2.0 对象模型与页面构图

> 归档说明：本文记录 DNDL 2.0 迁移阶段的对象模型，保留作历史依据。当前界面使用 DNDL 3.0（Precision Paper），固定层、截图与验收以四语 README、`docs/DNDL-DECISIONS.md` 和 `public/vendor/dndl3/` 为准。

本文记录 see-ai 迁移到 DNDL 2.0 时的对象拆分、页面主体和组件消费关系。对象拆分仍可参考；下文固定层、token 与截图描述是 2.0 阶段的历史记录。

## 1. 消费方式

- 设计语言来源：`dreamnight-design` 的 `LANGUAGE.md`、`ADOPTION.md`、`tokens.json`、`css/dndl.css`、`js/dndl.js`、`docs/CROSS-PRODUCT.md`、`docs/ART-DIRECTION.md`。
- vendor 原文件逐字节放在 `public/vendor/dndl/`，不改品牌 token。
- `app/layout.tsx` 引 `/vendor/dndl/dndl.layer.css`。该文件只做一件事：`@import url("./dndl.css") layer(dndl);`。`app/globals.css` 首行声明 `@layer dndl;`，把 vendor 的 reset 放到 Tailwind 之前，避免未分层的 `a { color: inherit }` 覆盖产品链接色。
- 产品角色在 `:root[data-product="seeai"]` 覆盖 `--sys-*`，组件只消费 `--sys-*` 与 DNDL 语义类，不直接使用 `--ref-*`。
- 品牌不是第二个设计系统：纸面、墨色、深青主色、珊瑚次色和五个内容色都落在 DNDL 的角色位里。

## 2. 语法基座

| 维度 | see-ai 的选择 |
| --- | --- |
| Shape | 两类家族：petal（主按钮、筛选 chip、skip link）与圆角面板（shape-3 记录块、shape-5 顶部开口面板）。同一屏不超过两类。 |
| Type | Dela 用于课程标题与数字，Rounded 用于控件和标签，Noto 正文，Plex Mono 用于索引、时间、公式和证据行。日文假名只做小面积标记。 |
| Colour | `--sys-bg` 纸面，`--sys-surface` 纸白，`--sys-ink` 墨色；`--sys-primary` 深青承担行动与链接，`--sys-content-1..5` 承担轨道/分类，正文不使用状态色。正文对比度按 4.5 检查，主色对 surface-2 为 4.89。 |
| Material | 实色纸面、1.5px 墨边、硬偏移影（4–6px）；没有渐变、玻璃、模糊、内高光。代码块是唯一深色反白面。 |
| Motion | DNDL 的 press / enter / reveal；展开从触发位置出现，减少动态时全部静态。没有跨页 3D。 |
| Space | 每页一个主体，桌面是 1180px 编辑式版心，移动单列；页头 62px，章节间距 `clamp(3.4rem, 8vw, 7rem)`。 |
| Motif | 三类：超大 display 字（SEE AI / 课程标题）、SPARK（练习与结果标记）、BEAT（进度与节奏线）。没有吉祥物或装饰插画。 |

原生焦点环为 2.5px `--sys-focus`（#1e4fa3），skip link 落在 `main#main`，移动抽屉是 aria-modal 并把 Tab/Shift+Tab 限制在抽屉内。

## 3. 对象表

### 3.1 课程账本 COURSE_LEDGER

页面：`/`

| 维度 | 内容 |
| --- | --- |
| OBJECT | 课程账本。首页的主体不是营销 hero，而是一份可核对的课程清单。 |
| PROPERTY | 总课数 76；轨道数 10；章节测验 22；徽章 14；提示词 45；练习场景 12；名词 68；总时长约 14 小时；本机进度（已完成课数、等级、XP）。前七项来自仓库数据，进度来自 localStorage。 |
| RELATION | 课程属于轨道与章节；进度属于当前浏览器；首页的“继续”指向下一课；推荐入口指向 `/start`；每个数字都能回到对应页面。 |
| ACTION | 从第一课开始；四道题排序（`/start`）；打开课程表；打开任一课程；继续上次课程。 |
| SPACE | 桌面左标题、右账本的非对称双栏，下方是进度、每日任务与轨道索引；移动按标题、行动、账本、轨道的顺序单列。 |

### 3.2 课程 LESSON

页面：`/lesson/[id]`

| 维度 | 内容 |
| --- | --- |
| OBJECT | 单节课。对象字段来自 `Lesson`：`id`、`track`、`module`、`title`、`description`、`takeaway`、`difficulty`、`estimatedMinutes`、`prerequisites`、`tags`、`quizId`、`exerciseIds`。 |
| PROPERTY | 标题、导语、阅读时长、难度、所属轨道与章节、前后课、正文 Markdown、测验、可视化。 |
| RELATION | 课程按 `lessons` 数组顺序排列；同模块在左侧目录成组；前后课由数组邻接决定；测验与练习通过 id 关联。 |
| ACTION | 阅读；上一课/下一课；跳转章节；完成课程；做测验；打开练习；返回课程表。 |
| SPACE | 左侧固定章节目录 + 右侧 68ch 阅读列；移动目录折叠到内容之前，正文不进入卡片网格。课程标题是唯一视觉主体，元信息只做一条窄带。 |

### 3.3 练习场 PRACTICE

页面：`/practice`

| 维度 | 内容 |
| --- | --- |
| OBJECT | PRACTICE_SCENARIO 与 DRAFT / REVIEW。场景字段：`id`、`title`、`tag`、`track`、`situation`、`goal`、`mustHaves`、`starter`、`samplePrompt`、`closeLook`、`warning`。 |
| PROPERTY | 12 个场景；13 条本地检查规则；草稿字数；0–100 分；命中/缺失的必需要素；参考版本；下一步建议。 |
| RELATION | 每个场景属于一个轨道；`mustHaves` 对应 `lib/prompt-coach.ts` 的检测器；评分只属于当前草稿，不写回课程进度，不上传。 |
| ACTION | 选场景；写/改草稿；检查这句话；用它的开头；清空重写；查看参考版本；回到场景列表。 |
| SPACE | 左侧场景卡 + 右侧写作台的双栏工作台；结果账本在下方展开，分数、进度条、清单和“写得好的地方”同屏可读。移动改为上下顺序，按钮保持 42px 以上。 |

### 3.4 注意力可视化 ATTENTION

页面：`/visualizations#demo-attention`

| 维度 | 内容 |
| --- | --- |
| OBJECT | ATTENTION_EXAMPLE（token 序列、Q/K/V 矩阵）与 QUERY、WEIGHTS、OUTPUT。计算函数在 `lib/attention.ts`。 |
| PROPERTY | 当前查询 token；Q 第 1 维可调值；缩放系数 `1/sqrt(d_k)`；每个 key 的分数、权重、贡献；输出向量；示例切换。 |
| RELATION | 分数 = QKᵀ/√d_k；权重 = 行 softmax；输出 = 权重 × V；拖动 Q 只改当前行，K/V 不变。 |
| ACTION | 切示例；选查询 token；拖动滑块或方向键改 Q；恢复示例 Q；读权重表和输出。 |
| SPACE | 一个居中的实验台：左侧说明、右侧公式；示例选择、查询 token、滑块、权重/贡献表从上到下。移动保持同一顺序，横向表格区域可聚焦滚动。 |

### 3.5 名词表 GLOSSARY

页面：`/glossary`

| 维度 | 内容 |
| --- | --- |
| OBJECT | GLOSSARY_TERM 与 GROUP、QUERY。字段：`term`、`en`、`group`、`plain`、`analogy`、`watchOut`。 |
| PROPERTY | 68 个词；6 个分组；搜索词；分组筛选；词条展开状态。 |
| RELATION | 词属于分组；搜索匹配中英文与解释；展开的词条与列表项一一对应；不引入外部释义。 |
| ACTION | 搜索；切分组；展开/收起词条；清空筛选。 |
| SPACE | 编辑式索引：标题与计数在顶部，搜索和分组是窄工具带，词条按单列账本排列；展开内容在原位，不跳页。移动保留同一顺序。 |

### 3.6 学习数据 PROGRESS

页面：`/dashboard`

| 维度 | 内容 |
| --- | --- |
| OBJECT | LEARNER_STATE。字段来自 `lib/progress.ts`：课程完成、测验通过、XP、等级、连胜、徽章、活跃日、活动记录、能力维度。 |
| PROPERTY | 8 项统计；等级进度；XP；徽章数；活跃热力图；能力雷达；最近活动。空记录显示 0，不填充演示数据。 |
| RELATION | 课程完成产生 XP 与活动记录；活动记录汇总为热力图、等级、连胜；所有数据只来自当前浏览器。 |
| ACTION | 查看统计；查看徽章；返回课程；继续学习。 |
| SPACE | 顶部学习宣言 + 右侧数据摘要；下方是 Lv 黑块与 8 项账本，再下是热力图和能力雷达。没有排行榜。 |

### 3.7 辅助对象

| 页面 | OBJECT | 主要属性 | 关系/动作 | 空间 |
| --- | --- | --- | --- | --- |
| `/prompts` | PROMPT_TEMPLATE | `id`、`category`、`title`、`scene`、`prompt`、`tip` | 分类属于模板；复制、展开、按分类筛选 | 分类工具带 + 模板账本 |
| `/trends` | TREND_REPORT | 周次、生成时间、候选词、watchlist、条目、来源统计、失败源 | 候选词可回到名词表；报告只读 | 报告头 + 候选表 + 条目索引 |
| `/showcase` | LOCAL_WORK | 用户在本机保存的作品；标题、场景、正文、时间 | 新建、编辑、导出单文件、删除；只存本机 | 作品账本 + 编辑区 + 导出对话框 |
| `/start` | PLACEMENT_QUIZ | 四道排序题；推荐轨道与起始课 | 答题 → 推荐 → 进入课程/课程表 | 单列问答，一次一题 |

## 4. 页面主体与组件消费

| 页面 | 主体 | 消费的 DNDL 语法 | 明确不做 |
| --- | --- | --- | --- |
| 首页 | 课程账本与“SEE AI”display 字 | shell、display、petal 按钮、ledger 行、SPARK/BEAT | 不做 SaaS 功能卡片网格，不做无来源的实时统计 |
| 课程页 | 课程标题与正文 | 固定侧栏、编辑式阅读列、mono 证据行、细规则线 | 不给正文套卡片，不把课程做成视频课界面 |
| 练习场 | 场景卡与写作台 | petal 按钮、paper 面板、硬偏移、结果账本 | 不调用模型，不伪造 AI 评分 |
| Attention | 交互实验台 | 公式块、滑块、权重条、贡献表 | 不装饰成“AI 大脑”，不隐藏计算过程 |
| 名词表 | 词条索引 | 搜索、petal chip、单列账本、原位展开 | 不把解释做成营销卡片 |
| 学习数据 | 等级块与八项账本 | 黑块反白、mono 索引、热力图、雷达 | 不做排行榜，不填充演示数据 |

## 5. 交互、焦点与降级

- 所有页面先渲染真实数据；没有 API Key 时不发模型请求。练习评分与 Attention 计算都在浏览器内完成。
- 键盘：skip link 是 DOM 第一个可聚焦元素；Enter 后焦点落到 `main#main`。练习 textarea 在 Tab 序列中可达。Attention range 支持方向键，`aria-valuetext` 与输出 `aria-live` 同步。
- 移动抽屉：`aria-modal`，打开时焦点进入抽屉，Tab/Shift+Tab 在抽屉内循环，Escape 关闭并回到菜单按钮；背景滚动锁定。
- 减少动态：`prefers-reduced-motion: reduce` 下 reveal 不隐藏内容，过渡接近 0；截图验证 `mainText` 1821 字符仍完整。
- 对比度：正文与控件按 4.5 检查；主色对纸面 5.61、对 surface-2 4.89；焦点环 #1e4fa3 在纸面可见。axe-core 对 10 个桌面页和 4 个移动页的 wcag2a/2aa/21aa 扫描为 0 violations。
- 390px：首页、课程、练习、可视化、名词表、学习数据六页 `scrollWidth == innerWidth == 390`。

## 6. 验证与边界

- 生产构建：`npm run build`，91 个静态页；截图来自 `npm run start`，不是 dev server。
- 截图：1440×1000 与 390×844，Chromium；文件在 `docs/readme/`，四语 README 共用同一组图片，图注本地化。
- 已实测：Chromium 的桌面/移动布局、键盘、抽屉焦点、Attention 滑块、减少动态、axe 扫描。
- 未实测：Safari、Firefox、真机读屏与触摸手势；字体未做子集化；API 路由的联网行为不在本次视觉迁移内。
