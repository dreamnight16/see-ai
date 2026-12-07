# see-ai 课程内容与数学审计（task-59）

审计日期：2026-12-07
仓库：`F:\dev\repos\see-ai`
审计基线：`af298da feat: migrate see-ai to DNDL 2.0`
分支：`slice/verified-education`（只做本地提交，不 push）

## 范围与结论

本轮抽查 6 节代表性课程和 1 个交互实验，覆盖 token/文本生成、推理模型、代码排错、Agent、工具调用/MCP、Agent 风险与 attention。共修正 5 处有证据的内容错误，并修复课程页在 390px 下的真实横向裁切；attention 的手算值与页面显示值、独立 Python 复算三者一致。

仓库中没有 tokenization/embedding、训练/梯度、KV cache 课程，因此这三类没有伪造审计结论，只记录为覆盖缺口。审计课程没有附参考文献列表；涉及的法条编号只作为“精确细节容易编造”的教学例子，不作为课程事实来源。

| 课程/对象 | 覆盖点 | 结论 | 处理 |
|---|---|---|---|
| `content/lessons/ai-5-1.md` | token 与下一词元预测、幻觉 | “一个字一个字往下猜”把中文 token 等同于汉字，不准确；“答不知道在训练里是扣分的”把后训练偏好说成下一词元训练的惩罚，缺少依据 | 改为 token（词元）定义，明确中文一个字不一定等于一个 token；把训练表述改成有保留的“更偏好有用、完整的回答” |
| `content/lessons/ai-fr-1.md` | 推理模型、集合交集下限 | “两科都不及格的最多能有几人”不是求交集下限的正确一步 | 改为“至少一科及格的人最多 45 人”，再用 `38 + 33 - 45 = 26` 得到两科都及格的下限 |
| `content/lessons/4-1.md` | 代码排错、字符串与数字 | “1+1 得到 11”容易被读成数字加法错误；实际是字符串 `'1'` 与 `'1'` 拼接 | 明确输入是字符串，输出是 `'11'`，不是数字 2；保留“要预期输入/输出”的修正建议 |
| `content/lessons/ai-ag-1.md` | Agent 与聊天机器人 | “十次里翻车两三次”是没有来源的量化比例 | 改为“翻车并不稀奇”，保留定性描述 |
| `content/lessons/ai-ag-4.md` | function calling、MCP、权限风险 | 逐段核对“模型只输出文字、程序执行工具调用、MCP 是接口约定”的机制说明，未发现事实错误 | 不修改；只记录审计结论 |
| `content/lessons/ai-ag-6.md` | Agent 权限、成本、人工确认点 | 权限分类、重试烧钱、人工确认点属于风险建议而非可计算事实，未发现可证据化错误 | 不修改；只记录审计结论 |
| `/visualizations` Attention 实验 | Q/K/V、缩放点积、softmax、加权求和 | 公式和页面数值一致；三组 fixture 逐项复算通过 | 抽出 fixture 供页面与测试共用，新增回归测试与独立 Python 脚本 |

## Attention 数值复核

页面公式为 `Attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) * V`，其中 `d_k = 2`，`1 / sqrt(2) = 0.707106781`。

| 查询 | scores | weights（行和） | output |
|---|---|---|---|
| cat / 追（q0=0.9） | 0.714, 0.905, 0.841 | 0.299, 0.362, 0.339（1.000000000000） | 0.638, 0.701 |
| pronoun / 他（默认 q0=1.5） | 1.061, 0.354, 0.969, 0.134 | 0.357, 0.176, 0.326, 0.141（1.000000000000） | 0.683, 0.502 |
| pronoun / 他（滑块 q0=1.9） | 1.344, 0.410, 1.223, 0.163 | 0.387, 0.152, 0.343, 0.119（1.000000000000） | 0.729, 0.495 |

独立脚本 `scripts/audit_content_math.py` 不导入 TypeScript 实现，使用标准库重新实现矩阵乘、转置、softmax 和加权求和；输出与上表逐项一致，所有权重行的和为 1。

## 修改文件

- `content/lessons/ai-5-1.md`、`ai-fr-1.md`、`4-1.md`、`ai-ag-1.md`
- `lib/attention-examples.ts`（新增，页面与测试共用 fixture）
- `lib/__tests__/attention-examples.test.ts`（新增，3 个测试）
- `lib/__tests__/lesson-content.test.ts`（新增，5 个测试）
- `scripts/audit_content_math.py`（新增，独立复算）
- `app/lesson/[id]/page.tsx`（窄屏课程导航纵向堆叠）
- `app/globals.css`（窄屏 `.prose pre` 换行，避免长行被横向裁切）
- `docs/audit/*.png`（6 张审计截图）

## 验证记录

| 命令 | 工作副本 | 结果 |
|---|---|---|
| `python scripts/audit_content_math.py` | `F:\dev\repos\see-ai` | `OK: independent arithmetic matches the audited page values`，退出码 0 |
| `npm test` | `C:\Users\DreamNight\AppData\Local\Temp\see-ai-shot` | 16 个测试文件、150 个测试通过，`TEST_EXIT=0` |
| `npm run typecheck` | 同上 | 无输出，`TYPECHECK_EXIT=0` |
| `npm run build` | 同上 | 91 个静态页面生成，`BUILD_EXIT=0` |
| `python C:\Users\DreamNight\AppData\Local\Temp\see-ai-shot\responsive-check.py` | 同上 | 390px 下 `scrollWidth=390`；上一课/下一课宽 354.8px、上下堆叠；`pre` 为 `pre-wrap`；桌面为并排 216/258px；键盘 `ArrowRight` 把滑块 1.5 改为 1.6，页面显示 1.600 |

构建说明：F: 为 exFAT，`npm ci` 在此仓库多次停滞（历史任务已记录），因此测试、typecheck 与生产构建在 C: 镜像执行；构建前用 `robocopy F:\dev\repos\see-ai C:\...\see-ai-shot /E /XD node_modules .next .git` 同步源码，镜像源码与 F: 提交内容一致。

## 截图

均为 `npm run start` 生产服务、Chromium、`deviceScaleFactor=1`、页面错误为空；桌面 1440×1000，移动 390×844。截图时滚动到被审计段落，避免裁切；390px 下六页的 `document.scrollWidth` 均等于 390。

| 文件 | 视口 | 字节 | SHA-256（前 16 位） |
|---|---|---|---|
| `docs/audit/lesson-ai-5-1-desktop.png` | 1440×1000 | 186079 | `6601adc207a5f2e2` |
| `docs/audit/lesson-ai-5-1-mobile.png` | 390×844 | 82767 | `35b80fa4246385ec` |
| `docs/audit/lesson-ai-fr-1-desktop.png` | 1440×1000 | 175464 | `e6b0de63b8504f4a` |
| `docs/audit/lesson-ai-fr-1-mobile.png` | 390×844 | 57942 | `53baf9a9a5d4d0f2` |
| `docs/audit/attention-desktop.png` | 1440×1000 | 129776 | `55bad6a569209388` |
| `docs/audit/attention-mobile.png` | 390×844 | 78246 | `8dcede3d882d3a70` |

截图内容：
- `lesson-ai-5-1-*`：token 定义段与“它不是查资料的，是在接着往下写”一节；桌面和移动都显示修正后的 token 段落。
- `lesson-ai-fr-1-*`：45 人、38/33、`38 + 33 - 45 = 26` 的例题与讲解；移动端代码块按窄屏换行。
- `attention-*`：选中“他”、滑块 Q 第 1 维为 1.9 的实时分数/权重/输出；桌面与移动均显示公式和输出。

## 未验证项与边界

- 只审计了 6 节代表性课程和 1 个交互实验，不是 76 节课的全量内容审计。
- 仓库没有 tokenization/embedding、训练/梯度、KV cache 课程，这三类没有审计对象，也没有补写课程。
- 只在 Chromium 上验证；Safari、Firefox、屏幕阅读器、真实触摸设备和低端 GPU 未测试。
- 课程没有正式参考文献列表；除已核对的教学数值和公式外，没有对外部事实做逐条出处核验。
- API 路由和联网功能未在本轮审计中执行；截图和测试都使用本地静态/生产服务。
- 生产构建在 C: 镜像执行，不是 F: 原目录；F: 源的 tests/typecheck/build 未重复跑，镜像已与源码同步。
