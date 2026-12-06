'use client';

import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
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

export default function AttentionExplorer() {
  const [exampleId, setExampleId] = useState(EXAMPLES[0].id);
  const [queryIndex, setQueryIndex] = useState(1);
  const [editedQ0, setEditedQ0] = useState<{ exampleId: string; queryIndex: number; value: number } | null>(
    null,
  );

  const example = EXAMPLES.find((item) => item.id === exampleId) ?? EXAMPLES[0];
  const activeQuery = Math.min(queryIndex, example.tokens.length - 1);
  const q0 =
    editedQ0 && editedQ0.exampleId === exampleId && editedQ0.queryIndex === activeQuery
      ? editedQ0.value
      : example.Q[activeQuery][0];

  const trace = useMemo(() => {
    const Q = example.Q.map((row, index) =>
      index === activeQuery ? [q0, row[1]] : row.slice(),
    );
    return scaledDotProductAttention(Q, example.K, example.V);
  }, [example, activeQuery, q0]);

  const weights = trace.weights[activeQuery];
  const output = trace.output[activeQuery];

  return (
    <div className="card dn-rise p-5" style={{ '--dn-enter-index': 0 } as CSSProperties}>
      <div className="mb-4">
        <h3 className="font-display text-base">注意力权重：一次加权求和</h3>
        <p className="mt-1 max-w-[70ch] text-[11px] leading-relaxed text-text-secondary">
          每个查询向量先与所有键做点积，除以 √d<sub>k</sub>，再经 softmax 得到一行和为 1
          的权重，最后用这些权重混合值向量。下面的数字都是实时算出来的。
        </p>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[190px] flex-1">
          <label htmlFor="attention-example" className="mb-1 block text-xs font-semibold text-text-secondary">
            示例
          </label>
          <select
            id="attention-example"
            value={exampleId}
            onChange={(event) => {
              const next = EXAMPLES.find((item) => item.id === event.target.value) ?? EXAMPLES[0];
              setExampleId(next.id);
              setQueryIndex(Math.min(1, next.tokens.length - 1));
              setEditedQ0(null);
            }}
            className="dn-focus min-h-[44px] w-full border border-edge-strong bg-surface px-3 text-sm"
          >
            {EXAMPLES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => setEditedQ0(null)}
          className="dn-focus inline-flex min-h-[44px] items-center gap-1.5 border border-edge-strong px-3 text-xs text-text-secondary hover:bg-surface-alt hover:text-text-primary"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          恢复示例 Q
        </button>
      </div>

      <div className="mb-4">
        <p id="attention-query-label" className="mb-1 text-xs font-semibold text-text-secondary">
          选择查询 token
        </p>
        <div role="group" aria-labelledby="attention-query-label" className="flex flex-wrap gap-2">
          {example.tokens.map((token, index) => {
            const selected = index === activeQuery;
            return (
              <button
                key={token + index}
                type="button"
                aria-pressed={selected}
                onClick={() => setQueryIndex(index)}
                className={
                  'dn-focus inline-flex min-h-[44px] items-center border px-3 text-sm font-semibold ' +
                  (selected
                    ? 'border-teal bg-teal text-on-color'
                    : 'border-edge bg-surface-alt text-text-primary hover:border-edge-strong')
                }
              >
                {token}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="attention-q0" className="mb-1 block text-xs font-semibold text-text-secondary">
          查询「{example.tokens[activeQuery]}」的 Q 第 1 维：{fmt(q0)}
        </label>
        <input
          id="attention-q0"
          type="range"
          min={-2}
          max={2}
          step={0.1}
          value={q0}
          onChange={(event) =>
            setEditedQ0({
              exampleId,
              queryIndex: activeQuery,
              value: Number(event.target.value),
            })
          }
          className="dn-focus h-11 w-full accent-teal"
        />
        <p className="text-[11px] leading-relaxed text-text-secondary">
          拖动会改写这一行的查询向量并重新计算全部权重；K 和 V 不变。这个滑块用来观察
          Q 如何改变匹配结果，标准注意力公式本身没有这个可调项。
        </p>
      </div>

      <div className="mb-4 space-y-1 border border-edge bg-surface-alt p-3 font-mono text-xs leading-relaxed">
        <div>
          <span className="text-text-secondary">公式：</span>{' '}
          Attention(Q, K, V) = softmax(QK<sup>T</sup> / √d<sub>k</sub>) · V
        </div>
        <div className="text-text-secondary">
          其中 d<sub>k</sub> = {example.Q[0].length}，1/√d<sub>k</sub> = {fmt(trace.scale)}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="attention-weights-heading">
          <h4 id="attention-weights-heading" className="mb-2 text-sm font-semibold">
            查询「{example.tokens[activeQuery]}」看向谁
          </h4>
          <ul className="space-y-2">
            {example.tokens.map((token, index) => {
              const weight = weights[index];
              const percent = (weight * 100).toFixed(1);
              return (
                <li key={token + index} className="border border-edge bg-surface p-2.5">
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold">{token}</span>
                    <span className="font-mono text-text-secondary">
                      分数 {fmt(trace.scores[activeQuery][index])}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-surface-alt" aria-hidden="true">
                    <div className="h-3 bg-teal" style={{ width: percent + '%' }} />
                  </div>
                  <p className="mt-1 font-mono text-xs">
                    权重 {fmt(weight)} <span className="text-text-secondary">({percent}%)</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[11px] text-text-secondary">
            一行权重之和：{fmt(weights.reduce((sum, value) => sum + value, 0))}
          </p>
        </section>

        <section aria-labelledby="attention-output-heading">
          <h4 id="attention-output-heading" className="mb-2 text-sm font-semibold">
            加权求和后的输出
          </h4>
          <div className="mb-3 border border-edge bg-surface p-3">
            <p className="font-mono text-lg">{vectorText(output)}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
              = Σ 权重<sub>j</sub> × V<sub>j</sub>，j 取遍所有键。
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="mb-1 text-left text-[11px] text-text-secondary">
                每一项贡献相加，就是上面的输出向量
              </caption>
              <thead>
                <tr className="border-b border-edge-strong">
                  <th scope="col" className="py-1.5 pr-3 font-semibold">键</th>
                  <th scope="col" className="py-1.5 pr-3 font-semibold">权重 × V</th>
                  <th scope="col" className="py-1.5 font-semibold">贡献</th>
                </tr>
              </thead>
              <tbody>
                {example.tokens.map((token, index) => {
                  const weight = weights[index];
                  const contribution = example.V[index].map((value) => weight * value);
                  return (
                    <tr key={token + index} className="border-b border-edge last:border-0">
                      <th scope="row" className="py-1.5 pr-3 font-normal">{token}</th>
                      <td className="py-1.5 pr-3 font-mono">
                        {fmt(weight)} × {vectorText(example.V[index])}
                      </td>
                      <td className="py-1.5 font-mono">{vectorText(contribution)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <caption className="mb-1 text-left text-sm font-semibold">
            完整权重矩阵（每行和为 1）
          </caption>
          <thead>
            <tr className="border-b border-edge-strong">
              <th scope="col" className="py-1.5 pr-3 font-semibold">查询 / 键</th>
              {example.tokens.map((token) => (
                <th key={token} scope="col" className="py-1.5 pr-3 font-semibold">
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
                  (rowIndex === activeQuery ? 'bg-teal-tint font-semibold' : '')
                }
              >
                <th scope="row" className="py-1.5 pr-3 font-normal">
                  {token}
                  {rowIndex === activeQuery && <span className="sr-only">（当前查询）</span>}
                </th>
                {trace.weights[rowIndex].map((weight, columnIndex) => (
                  <td key={columnIndex} className="py-1.5 pr-3 font-mono">
                    {fmt(weight)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-text-secondary">
        示例 Q/K/V 是手工设定的小矩阵，不是模型权重；页面不请求接口，也不包含训练过程。
        矩阵乘、softmax 和加权求和由 <code className="font-mono">lib/attention.ts</code>
        在本机计算，保留 3 位小数只影响显示。
      </p>
    </div>
  );
}
