import { describe, it, expect } from "vitest";
import {
  matmul,
  scaledDotProductAttention,
  softmax,
  transpose,
} from "../attention";

// 来自 cpp-transformer/data/golden/ops.ctf 的 softmax 夹具。
// 该文件由独立 PyTorch 参考实现生成（见仓库 docs/numerics.md），
// C++ 侧的 tests/test_ops.cpp 用 atol=rtol=1e-6 对拍。
const CPP_SOFTMAX_INPUT = [
  [1, 2, 0.5, -1, 3],
  [0, 0, 0, 0, 0],
];
const CPP_SOFTMAX_EXPECTED = [
  [0.08439385890960693, 0.22940629720687866, 0.051187463104724884, 0.011421467177569866, 0.6235909461975098],
  [0.2, 0.2, 0.2, 0.2, 0.2],
];

/** 与 softmax 不同的独立公式：二分类时 softmax([s, 0]) 等于 sigmoid(s)。 */
function sigmoid(value: number): number {
  return 1 / (1 + Math.exp(-value));
}

describe("attention", () => {
  it("matches the cpp-transformer golden softmax within 1e-6", () => {
    for (let row = 0; row < CPP_SOFTMAX_INPUT.length; row += 1) {
      const actual = softmax(CPP_SOFTMAX_INPUT[row]);
      for (let column = 0; column < actual.length; column += 1) {
        expect(Math.abs(actual[column] - CPP_SOFTMAX_EXPECTED[row][column])).toBeLessThan(1e-6);
      }
    }
  });

  it("keeps softmax stable when scores are large", () => {
    const shifted = softmax([1000, 1001, 1002]);
    const centered = softmax([0, 1, 2]);
    for (let i = 0; i < shifted.length; i += 1) {
      expect(Math.abs(shifted[i] - centered[i])).toBeLessThan(1e-12);
    }
    expect(shifted.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
  });

  it("computes a 2x2 attention by hand", () => {
    const Q = [
      [1, 0],
      [0, 1],
    ];
    const K = [
      [1, 0],
      [0, 1],
    ];
    const V = [
      [1, 2],
      [3, 4],
    ];

    const trace = scaledDotProductAttention(Q, K, V);
    const s = 1 / Math.sqrt(2);
    const w0 = sigmoid(s);
    const w1 = 1 - w0;

    expect(trace.scale).toBeCloseTo(s, 15);
    expect(trace.scores[0][0]).toBeCloseTo(s, 15);
    expect(trace.scores[0][1]).toBeCloseTo(0, 15);
    expect(trace.weights[0][0]).toBeCloseTo(w0, 15);
    expect(trace.weights[0][1]).toBeCloseTo(w1, 15);
    expect(trace.weights[1][0]).toBeCloseTo(w1, 15);
    expect(trace.weights[1][1]).toBeCloseTo(w0, 15);

    expect(trace.output[0][0]).toBeCloseTo(w0 * 1 + w1 * 3, 15);
    expect(trace.output[0][1]).toBeCloseTo(w0 * 2 + w1 * 4, 15);
    expect(trace.output[1][0]).toBeCloseTo(w1 * 1 + w0 * 3, 15);
    expect(trace.output[1][1]).toBeCloseTo(w1 * 2 + w0 * 4, 15);
  });

  it("normalizes every attention row", () => {
    const trace = scaledDotProductAttention(
      [
        [1, 0.5],
        [0.2, 1],
        [0.7, 0.3],
      ],
      [
        [1, 0],
        [0, 1],
        [0.5, 0.5],
      ],
      [
        [1, 0],
        [0, 1],
        [1, 1],
      ],
    );
    for (const row of trace.weights) {
      expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
      for (const weight of row) {
        expect(weight).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("multiplies and transposes matrices", () => {
    expect(
      matmul(
        [
          [1, 2],
          [3, 4],
        ],
        [
          [5, 6],
          [7, 8],
        ],
      ),
    ).toEqual([
      [19, 22],
      [43, 50],
    ]);
    expect(
      transpose([
        [1, 2, 3],
        [4, 5, 6],
      ]),
    ).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });

  it("rejects invalid shapes and values", () => {
    expect(() => softmax([])).toThrow();
    expect(() => softmax([Number.NaN])).toThrow();
    expect(() => matmul([[1, 2]], [[1, 2]])).toThrow();
    expect(() =>
      scaledDotProductAttention([[1, 2]], [[1, 2, 3]], [[1]]),
    ).toThrow();
  });
});
