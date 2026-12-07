import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function lesson(id: string): string {
  return readFileSync(join(process.cwd(), "content/lessons", id + ".md"), "utf-8");
}

// These assertions cover only claims that were corrected after the content audit.
// They are not a general prose snapshot: wording elsewhere is free to change.
describe("audited lesson content", () => {
  it("describes model input as tokens, not individual Chinese characters", () => {
    const text = lesson("ai-5-1");
    expect(text).toContain("下一个 token（词元）");
    expect(text).toContain("一个 token 一个 token");
    expect(text).toContain("中文里一个字不一定等于一个 token");
    expect(text).not.toContain("一个字一个字往下猜");
  });

  it("does not claim that answering 'I do not know' is penalized by next-token training", () => {
    const text = lesson("ai-5-1");
    expect(text).not.toContain("这在训练里是扣分的");
    expect(text).toContain("后来的对话训练也更偏好有用、完整的回答");
  });

  it("uses the correct inclusion-exclusion step in the reasoning example", () => {
    const text = lesson("ai-fr-1");
    expect(text).toMatch(/38\s*\+\s*33\s*[−-]\s*45/);
    expect(text).toContain("26 人");
    expect(text).not.toContain("两科都不及格的最多能有几人");
  });

  it("does not present an unsourced agent failure rate as fact", () => {
    const text = lesson("ai-ag-1");
    expect(text).toContain("翻车并不稀奇");
    expect(text).not.toContain("十次里翻车两三次");
  });

  it("distinguishes string concatenation from numeric addition", () => {
    const text = lesson("4-1");
    expect(text).toContain("字符串拼接");
    expect(text).not.toContain("1+1 得到 11");
    expect(text).toMatch(/不是数字\s*2/);
  });
});
