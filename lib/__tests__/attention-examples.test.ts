import { describe, expect, it } from "vitest";
import { scaledDotProductAttention } from "../attention";
import { ATTENTION_EXAMPLES } from "../attention-examples";

function round3(values: readonly number[]): number[] {
  return values.map((value) => Number(value.toFixed(3)));
}

function traceFor(id: string, queryIndex: number, q0?: number) {
  const example = ATTENTION_EXAMPLES.find((item) => item.id === id);
  if (!example) throw new Error("unknown example: " + id);
  const Q = example.Q.map((row, index) =>
    index === queryIndex ? [q0 ?? row[0], row[1]] : row.slice(),
  );
  return { example, trace: scaledDotProductAttention(Q, example.K, example.V) };
}

describe("attention examples consumed by the page", () => {
  it("keeps the hand-checked cat example deterministic", () => {
    const { trace } = traceFor("cat", 1);
    expect(round3(trace.scores[1])).toEqual([0.714, 0.905, 0.841]);
    expect(round3(trace.weights[1])).toEqual([0.299, 0.362, 0.339]);
    expect(round3(trace.output[1])).toEqual([0.638, 0.701]);
    expect(trace.weights[1].reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
  });

  it("keeps the pronoun example and slider value consistent", () => {
    const defaultTrace = traceFor("pronoun", 3).trace;
    expect(round3(defaultTrace.scores[3])).toEqual([1.061, 0.354, 0.969, 0.134]);
    expect(round3(defaultTrace.weights[3])).toEqual([0.357, 0.176, 0.326, 0.141]);
    expect(round3(defaultTrace.output[3])).toEqual([0.683, 0.502]);

    // The attention screenshot moves the slider from 1.5 to 1.9 four steps.
    const edited = traceFor("pronoun", 3, 1.9).trace;
    expect(round3(edited.scores[3])).toEqual([1.344, 0.41, 1.223, 0.163]);
    expect(round3(edited.weights[3])).toEqual([0.387, 0.152, 0.343, 0.119]);
    expect(round3(edited.output[3])).toEqual([0.729, 0.495]);
  });

  it("normalizes every row of every example", () => {
    for (const example of ATTENTION_EXAMPLES) {
      const trace = scaledDotProductAttention(example.Q, example.K, example.V);
      expect(trace.scale).toBeCloseTo(1 / Math.sqrt(example.Q[0].length), 15);
      for (const row of trace.weights) {
        expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
        for (const weight of row) expect(weight).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
