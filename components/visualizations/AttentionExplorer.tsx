'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { scaledDotProductAttention } from '@/lib/attention';
import type { Matrix } from '@/lib/attention';

interface AttentionExample {
  id: string;
  label: string;
  note: string;
  tokens: string[];
  Q: Matrix;
  K: Matrix;
  V: Matrix;
}

// 手工设定的小矩阵：用来演示分数、softmax 与加权求和的数学关系，
// 不是训练出来的模型权重，也不代表任何真实模型的行为。
const EXAMPLES: AttentionExample[] = [
  {
    id: 'cat',
    label: '猫 / 追 / 老鼠',
    note: '查询「追」时，键「猫」和「老鼠」都会分到权重；权重由点积算出来，不是手工指定。',
    tokens: ['猫', '追', '老鼠'],
    Q: [
      [1.0, 0.2],
      [0.9, 1.1],
      [0.2, 1.0],
    ],
    K: [
      [1.0, 0.1],
      [0.2, 1.0],
      [0.1, 1.0],
    ],
    V: [
      [1, 0],
      [0, 1],
      [1, 1],
    ],
  },
  {
    id: 'pronoun',
    label: '小明 / 告诉 / 小华 / 他',
    note: '代词「他」的查询向量与两个候选先行词都有点积分数，softmax 让它们在权重上竞争。',
    tokens: ['小明', '告诉', '小华', '他'],
    Q: [
      [0.8, 0.3],
      [0.4, 0.9],
      [0.3, 0.8],
      [1.5, 0.2],
    ],
    K: [
      [1.0, 0.0],
      [0.2, 1.0],
      [0.9, 0.1],
      [0.1, 0.2],
    ],
    V: [
      [1, 0],
      [0, 1],
      [1, 1],
      [0, 0],
    ],
  },
];

function fmt(value: number): string {
  const normalized = Math.abs(value) < 0.0005 ? 0 : value;
  return normalized.toFixed(3);
}

function vectorText(vector: number[]): string {
  return '[' + vector.map(fmt).join(', ') + ']';
}

const cell = 'border-b border-edge py-2 pr-3 align-top';

export default function AttentionExplorer() {
  const [exampleId, setExampleId] = useState(EXAMPLES[0].id);
  const [queryIndex, setQueryIndex] = useState(1);
  const [editedQ0, setEditedQ0] = useState<{
    exampleId: string;
    queryIndex: number;
    value: number;
  } | null>(null);

  const example = EXAMPLES.find((item) => item.id === exampleId) ?? EXAMPLES[0];
  const activeQuery = Math.min(queryIndex, example.tokens.length - 1);
  const q0 =
    editedQ0 && editedQ0.exampleId === exampleId && editedQ0.queryIndex === activeQuery
      ? editedQ0.value
      : example.Q[activeQuery][0];

  const trace = useMemo(() => {
    const Q = example.Q.map((row, index) => (index === activeQuery ? [q0, row[1]] : row.slice()));
    return scaledDotProductAttention(Q, example.K, example.V);
  }, [example, activeQuery, q0]);

  const weights = trace.weights[activeQuery];
  const output = trace.output[activeQuery];

  return (
    <div className="see-panel p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-edge-strong pb-4">
        <div>
          <p className="see-kicker text-text-secondary">ATTENTION LAB / 01</p>
          <h3 className="mt-1 font-display text-2xl leading-tight">注意力权重：一次加权求和</h3>
        </div>
        <p className="font-mono text-[11px] leading-relaxed text-text-secondary">
          QKᵀ / √d<sub>k</sub>
          <br />
          softmax → V
        </p>
      </header>

      <p className="mt-4 max-w-[78ch] text-[13px] leading-relaxed text-text-secondary">
        每个查询向量先与所有键做点积，除以 √d<sub>k</sub>，再经 softmax 得到一行和为 1 的权重，
        最后用这些权重混合值向量。下面的数字都在本机实时计算。
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <label
            htmlFor="attention-example"
            className="mb-1.5 block text-xs font-bold text-text-secondary"
          >
            示例
          </label>
          <div className="flex flex-wrap gap-2">
            <select
              id="attention-example"
              value={exampleId}
              onChange={(event) => {
                const next = EXAMPLES.find((item) => item.id === event.target.value) ?? EXAMPLES[0];
                setExampleId(next.id);
                setQueryIndex(Math.min(1, next.tokens.length - 1));
                setEditedQ0(null);
              }}
              className="min-h-[46px] min-w-[190px] flex-1 border border-edge-strong bg-surface px-3 text-sm"
            >
              {EXAMPLES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setEditedQ0(null)}
              className="see-action see-action-ghost min-h-[46px] gap-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              恢复示例 Q
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">{example.note}</p>
        </div>

        <div>
          <p id="attention-query-label" className="mb-1.5 text-xs font-bold text-text-secondary">
            选择查询 token
          </p>
          <div
            role="group"
            aria-labelledby="attention-query-label"
            className="flex flex-wrap gap-2"
          >
            {example.tokens.map((token, index) => {
              const selected = index === activeQuery;
              return (
                <button
                  key={token + index}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setQueryIndex(index)}
                  className={
                    'see-chip min-h-[44px] px-3.5 text-sm ' +
                    (selected
                      ? 'border-primary bg-primary text-on-color'
                      : 'bg-surface hover:bg-surface-alt')
                  }
                >
                  {token}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 grid items-center gap-4 border border-edge-strong bg-surface p-4 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <label htmlFor="attention-q0" className="block text-xs font-bold text-text-secondary">
            查询「{example.tokens[activeQuery]}」的 Q 第 1 维
          </label>
          <input
            id="attention-q0"
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={q0}
            aria-valuetext={`Q 第 1 维 ${fmt(q0)}`}
            aria-describedby="attention-q0-note"
            onChange={(event) =>
              setEditedQ0({
                exampleId,
                queryIndex: activeQuery,
                value: Number(event.target.value),
              })
            }
            className="mt-2 h-11 w-full accent-teal"
          />
          <p
            id="attention-q0-note"
            className="mt-1 max-w-[64ch] text-xs leading-relaxed text-text-secondary"
          >
            拖动会改写这一行的查询向量并重算全部权重；K 和 V 不变。这是观察用的可调项，
            标准注意力公式本身没有这个滑块。
          </p>
        </div>
        <p className="font-mono text-4xl leading-none tabular-nums md:text-right">{fmt(q0)}</p>
      </div>

      <div className="see-code mt-4 px-4 py-3 font-mono text-xs leading-relaxed">
        <div>
          <span className="opacity-70">公式：</span> Attention(Q, K, V) = softmax(QK<sup>T</sup> /
          √d<sub>k</sub>) · V
        </div>
        <div className="opacity-70">
          其中 d<sub>k</sub> = {example.Q[0].length}，1/√d<sub>k</sub> = {fmt(trace.scale)}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section
          aria-labelledby="attention-weights-heading"
          className="border border-edge-strong bg-surface p-4"
        >
          <h4 id="attention-weights-heading" className="text-sm font-bold">
            查询「{example.tokens[activeQuery]}」看向谁
          </h4>
          <ul className="mt-3 space-y-2.5">
            {example.tokens.map((token, index) => {
              const weight = weights[index];
              const percent = (weight * 100).toFixed(1);
              return (
                <li
                  key={token + index}
                  className="border-b border-edge pb-2.5 last:border-0 last:pb-0"
                >
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold">{token}</span>
                    <span className="font-mono text-text-secondary">
                      分数 {fmt(trace.scores[activeQuery][index])}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-surface-alt" aria-hidden="true">
                    <div className="h-3 bg-teal" style={{ width: percent + '%' }} />
                  </div>
                  <p className="mt-1 font-mono text-xs tabular-nums">
                    权重 {fmt(weight)} <span className="text-text-secondary">({percent}%)</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 font-mono text-[11px] text-text-secondary">
            一行权重之和：{fmt(weights.reduce((sum, value) => sum + value, 0))}
          </p>
        </section>

        <section
          aria-labelledby="attention-output-heading"
          className="border border-edge-strong bg-surface p-4"
        >
          <h4 id="attention-output-heading" className="text-sm font-bold">
            加权求和后的输出
          </h4>
          <div className="mt-3 border border-edge bg-surface-alt p-3">
            <p aria-live="polite" aria-atomic="true" className="font-mono text-lg tabular-nums">
              {vectorText(output)}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
              = Σ 权重<sub>j</sub> × V<sub>j</sub>，j 取遍所有键。
            </p>
          </div>
          <div
            className="mt-3 overflow-x-auto"
            role="region"
            aria-label="每一项对输出向量的贡献，可横向滚动"
            tabIndex={0}
          >
            <table className="w-full border-collapse text-left text-xs">
              <caption className="mb-1 text-left text-[11px] text-text-secondary">
                每一项贡献相加，就是上面的输出向量
              </caption>
              <thead>
                <tr className="border-b border-edge-strong">
                  <th scope="col" className="py-1.5 pr-3 font-bold">
                    键
                  </th>
                  <th scope="col" className="py-1.5 pr-3 font-bold">
                    权重 × V
                  </th>
                  <th scope="col" className="py-1.5 font-bold">
                    贡献
                  </th>
                </tr>
              </thead>
              <tbody>
                {example.tokens.map((token, index) => {
                  const weight = weights[index];
                  const contribution = example.V[index].map((value) => weight * value);
                  return (
                    <tr key={token + index} className="border-b border-edge last:border-0">
                      <th scope="row" className={cell + ' font-normal'}>
                        {token}
                      </th>
                      <td className={cell + ' font-mono'}>
                        {fmt(weight)} × {vectorText(example.V[index])}
                      </td>
                      <td className={cell + ' font-mono'}>{vectorText(contribution)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div
        className="mt-4 overflow-x-auto border border-edge-strong bg-surface p-4"
        role="region"
        aria-label="完整注意力权重矩阵，可横向滚动"
        tabIndex={0}
      >
        <table className="w-full border-collapse text-left text-xs">
          <caption className="mb-2 text-left text-sm font-bold">完整权重矩阵（每行和为 1）</caption>
          <thead>
            <tr className="border-b border-edge-strong">
              <th scope="col" className="py-1.5 pr-3 font-bold">
                查询 / 键
              </th>
              {example.tokens.map((token) => (
                <th key={token} scope="col" className="py-1.5 pr-3 font-bold">
                  {token}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {example.tokens.map((token, rowIndex) => (
              <tr
                key={token + rowIndex}
                className={
                  'border-b border-edge last:border-0 ' +
                  (rowIndex === activeQuery ? 'bg-teal-tint font-bold' : '')
                }
              >
                <th scope="row" className={cell + ' font-normal'}>
                  {token}
                  {rowIndex === activeQuery && <span className="sr-only">（当前查询）</span>}
                </th>
                {trace.weights[rowIndex].map((weight, columnIndex) => (
                  <td key={columnIndex} className={cell + ' font-mono tabular-nums'}>
                    {fmt(weight)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 border-t border-edge pt-3 text-[11px] leading-relaxed text-text-secondary">
        示例 Q/K/V 是手工设定的小矩阵，不是模型权重；页面不请求接口，也不包含训练过程。
        矩阵乘、softmax 和加权求和由 <code className="font-mono">lib/attention.ts</code>{' '}
        在本机计算， 保留 3 位小数只影响显示。
      </p>
    </div>
  );
}
