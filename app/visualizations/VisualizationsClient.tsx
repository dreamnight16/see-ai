'use client';

import VibeCodingFlow from '@/components/visualizations/VibeCodingFlow';
import TokenStream from '@/components/visualizations/TokenStream';
import DomTree from '@/components/visualizations/DomTree';
import BoxModelVisualizer from '@/components/visualizations/BoxModelVisualizer';
import AttentionExplorer from '@/components/visualizations/AttentionExplorer';
import ToolHeader from '@/components/shell/ToolHeader';

const DEMOS = [
  {
    id: 'flow',
    title: 'Vibe Coding 完整流程',
    lead: '从一句大白话到能打开的网页，中间到底发生了什么。',
    node: <VibeCodingFlow />,
  },
  {
    id: 'tokens',
    title: '代码是怎样一步步写出来的',
    lead: '模型是逐段预测下一个词，而不是先想好整段再一次性写出来。',
    node: <TokenStream />,
  },
  {
    id: 'dom',
    title: 'HTML → DOM 树',
    lead: '浏览器把标签和嵌套关系解析成一棵树，再据此决定每个元素的样子。',
    node: <DomTree />,
  },
  {
    id: 'box',
    title: 'CSS 盒模型',
    lead: '每个元素都是一个盒子：内容、内边距、边框、外边距，一层套一层。',
    node: <BoxModelVisualizer />,
  },
  {
    id: 'attention',
    title: '注意力权重怎样算出来',
    lead: '查询和键做点积、除以 √d、softmax 归一化，再用权重混合值向量。可以选查询、拖 Q 的分量，数字会重算。',
    node: <AttentionExplorer />,
  },
];

export default function VisualizationsClient() {
  return (
    <div>
      <ToolHeader
        kicker="可视化演示 · 五个概念"
        title="有些东西看一遍比读十遍清楚"
        lead="这五个演示对应课程里的关键概念。前四个可以暂停、重播，也可以只看静态结果；注意力演示直接改参数看数值变化。动画只是解释过程，不是理解的前提。"
        field="bg-violet text-on-color"
        facts={[
          { value: String(DEMOS.length), label: '个可交互演示' },
          { value: '本地计算', label: '注意力权重由页面实时算出' },
        ]}
        footnote="所有演示都在本地运行，不请求任何接口；开启「减少动态效果」时动画不会自动播放，注意力表格仍可直接读数值。"
      />

      <div className="mx-auto max-w-[var(--see-shell)] px-[var(--see-gutter)] py-10">
        <nav aria-label="演示目录" className="border-y border-edge-strong">
          <ol className="grid grid-cols-2 gap-px bg-edge sm:grid-cols-5">
            {DEMOS.map((demo, i) => (
              <li key={demo.id} className="bg-canvas">
                <a
                  href={'#demo-' + demo.id}
                  className="flex min-h-[64px] items-baseline gap-2 px-3 py-3 text-xs font-bold hover:bg-surface-alt"
                >
                  <span className="font-mono text-[11px] text-text-secondary">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{demo.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-14">
          {DEMOS.map((demo, i) => (
            <section
              key={demo.id}
              id={'demo-' + demo.id}
              aria-labelledby={'demo-heading-' + demo.id}
            >
              <div className="grid gap-4 border-t border-edge-strong pt-5 lg:grid-cols-[220px_minmax(0,1fr)]">
                <div>
                  <p className="font-mono text-[11px] font-bold text-text-secondary">
                    DEMO {String(i + 1).padStart(2, '0')} / 05
                  </p>
                  <h2
                    id={'demo-heading-' + demo.id}
                    className="mt-2 font-display text-2xl leading-tight"
                  >
                    {demo.title}
                  </h2>
                </div>
                <p className="max-w-[66ch] text-sm leading-relaxed text-text-secondary lg:pt-1">
                  {demo.lead}
                </p>
              </div>
              <div className="mt-5">{demo.node}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
