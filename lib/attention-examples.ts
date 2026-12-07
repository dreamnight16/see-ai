import type { Matrix } from './attention';

export interface AttentionExample {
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
// 抽到独立模块，是为了让回归测试和页面消费同一组输入。
export const ATTENTION_EXAMPLES: readonly AttentionExample[] = [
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
