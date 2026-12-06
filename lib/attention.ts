export type Matrix = number[][];

export interface AttentionTrace {
  /** 缩放后的点积分数 QK^T / sqrt(d_k)。 */
  scores: Matrix;
  /** 每一行经 softmax 后的注意力权重，行和为 1。 */
  weights: Matrix;
  /** 权重与 V 相乘的结果，形状与 V 相同。 */
  output: Matrix;
  /** 1 / sqrt(d_k)。 */
  scale: number;
}

function assertMatrix(matrix: Matrix, name: string): void {
  if (matrix.length === 0) {
    throw new Error(name + ' 不能为空');
  }
  const width = matrix[0].length;
  if (width === 0) {
    throw new Error(name + ' 的每一行不能为空');
  }
  for (const row of matrix) {
    if (row.length !== width) {
      throw new Error(name + ' 的行长度不一致');
    }
    for (const value of row) {
      if (!Number.isFinite(value)) {
        throw new Error(name + ' 只能包含有限数');
      }
    }
  }
}

/**
 * 数值稳定的 softmax：先减去最大值，避免 exp(大数) 溢出。
 * 空输入会抛错，因为 softmax 没有可分配的概率质量。
 */
export function softmax(values: readonly number[]): number[] {
  if (values.length === 0) {
    throw new Error('softmax 需要至少一个元素');
  }
  let max = -Infinity;
  for (const value of values) {
    if (!Number.isFinite(value)) {
      throw new Error('softmax 只接受有限数');
    }
    if (value > max) max = value;
  }
  const exponentials = values.map((value) => Math.exp(value - max));
  let sum = 0;
  for (const value of exponentials) sum += value;
  if (!Number.isFinite(sum) || sum <= 0) {
    throw new Error('softmax 归一化失败');
  }
  return exponentials.map((value) => value / sum);
}

export function transpose(matrix: Matrix): Matrix {
  assertMatrix(matrix, 'matrix');
  return matrix[0].map((_, column) => matrix.map((row) => row[column]));
}

export function matmul(left: Matrix, right: Matrix): Matrix {
  assertMatrix(left, 'left');
  assertMatrix(right, 'right');
  if (left[0].length !== right.length) {
    throw new Error('矩阵维度不匹配：left 的列数必须等于 right 的行数');
  }
  return left.map((row) =>
    right[0].map((_, column) => {
      let sum = 0;
      for (let i = 0; i < right.length; i += 1) {
        sum += row[i] * right[i][column];
      }
      return sum;
    }),
  );
}

/**
 * 单头缩放点积注意力。Q 的每一行是一个查询，K/V 的每一行是一个键值对；
 * 返回完整中间量，便于界面把分数、权重和输出分开解释。
 */
export function scaledDotProductAttention(Q: Matrix, K: Matrix, V: Matrix): AttentionTrace {
  assertMatrix(Q, 'Q');
  assertMatrix(K, 'K');
  assertMatrix(V, 'V');

  const dk = Q[0].length;
  if (K[0].length !== dk) {
    throw new Error('Q 与 K 的维度必须相同');
  }
  if (K.length !== V.length) {
    throw new Error('K 与 V 的行数必须相同');
  }

  const scale = 1 / Math.sqrt(dk);
  const scores = matmul(Q, transpose(K)).map((row) => row.map((score) => score * scale));
  const weights = scores.map((row) => softmax(row));
  const output = matmul(weights, V);

  return { scores, weights, output, scale };
}
