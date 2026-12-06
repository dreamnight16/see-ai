import { afterEach, describe, expect, it, vi } from "vitest";
import { getExerciseById } from "../exercises";
import { runExerciseChecks } from "../exercise-checks";

/** 把整页 HTML 放进当前 jsdom 文档，并像浏览器一样执行其中的脚本。 */
function mount(html: string): void {
  document.body.innerHTML = html;
  const scripts = Array.from(document.querySelectorAll("script"));
  for (const script of scripts) {
    const source = script.textContent ?? "";
    script.remove();
    window.eval(source);
  }
}

function templateOf(id: string): string {
  const exercise = getExerciseById(id);
  if (!exercise) throw new Error("missing exercise " + id);
  return exercise.templateCode;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("runExerciseChecks", () => {
  it("fails the untouched h1 template and passes a changed computed color", async () => {
    mount(templateOf("ex-3-1"));
    const before = await runExerciseChecks(window, document, "ex-3-1");
    expect(before).toEqual([{ id: "h1-color-changed", passed: false }]);

    mount(templateOf("ex-3-1").replace("color: #333;", "color: #e85d3a;"));
    const after = await runExerciseChecks(window, document, "ex-3-1");
    expect(after).toEqual([{ id: "h1-color-changed", passed: true }]);
  });

  it("does not accept a keyword-only button", async () => {
    mount("<button>点击</button>");
    const results = await runExerciseChecks(window, document, "ex-3-2");
    expect(results).toEqual([{ id: "button-click-observable", passed: false }]);

    // jsdom 不实现 alert，改用真实 DOM 变更验证点击处理器；检查器同样接受 alert。
    mount("<button onclick=\"this.textContent='已点击'\">点击</button>");
    const working = await runExerciseChecks(window, document, "ex-3-2");
    expect(working).toEqual([{ id: "button-click-observable", passed: true }]);
  });

  it("requires the same button to increment twice", async () => {
    mount(`
      <div id="count">0</div>
      <button id="inc">加一</button>
      <script>
        document.getElementById('inc').onclick = function () {
          var node = document.getElementById('count');
          node.textContent = String(Number(node.textContent) + 1);
        };
      </script>
    `);
    const results = await runExerciseChecks(window, document, "ex-4-3");
    expect(results).toEqual([{ id: "counter-increments", passed: true }]);
  });

  it("checks computed styles and the skill list", async () => {
    mount(templateOf("ex-6-1"));
    const before = await runExerciseChecks(window, document, "ex-6-1");
    expect(before.every((item) => !item.passed)).toBe(true);

    mount(`
      <style>
        body { background: linear-gradient(#fff, #000); }
      </style>
      <div class="card" style="border-radius: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.2);">
        <ul><li>HTML</li><li>CSS</li></ul>
      </div>
    `);
    const after = await runExerciseChecks(window, document, "ex-6-1");
    expect(after.every((item) => item.passed)).toBe(true);
  });

  it("adds a todo through the real controls and removes it", async () => {
    mount(`
      <input id="todoInput">
      <button id="addBtn">添加</button>
      <ul id="todoList"></ul>
      <script>
        document.getElementById('addBtn').onclick = function () {
          var input = document.getElementById('todoInput');
          var item = document.createElement('li');
          item.textContent = input.value;
          var remove = document.createElement('button');
          remove.textContent = '删除';
          remove.onclick = function () { item.remove(); };
          item.appendChild(remove);
          document.getElementById('todoList').appendChild(item);
          input.value = '';
        };
      </script>
    `);
    const results = await runExerciseChecks(window, document, "ex-6-2");
    expect(results).toEqual([{ id: "todo-add-remove", passed: true }]);
  });

  it("runs the countdown on timers and resets it", async () => {
    vi.useFakeTimers();
    mount(`
      <div id="display">00</div>
      <input id="secondsInput" type="number">
      <button id="startBtn">开始</button>
      <button id="resetBtn">重置</button>
      <script>
        var timer;
        document.getElementById('startBtn').onclick = function () {
          var remaining = Number(document.getElementById('secondsInput').value) || 0;
          clearInterval(timer);
          document.getElementById('display').textContent = String(remaining);
          timer = setInterval(function () {
            remaining -= 1;
            document.getElementById('display').textContent = String(remaining);
            if (remaining <= 0) clearInterval(timer);
          }, 1000);
        };
        document.getElementById('resetBtn').onclick = function () {
          clearInterval(timer);
          document.getElementById('display').textContent = '00';
        };
      </script>
    `);
    const pending = runExerciseChecks(window, document, "ex-6-3");
    await vi.advanceTimersByTimeAsync(7000);
    const results = await pending;
    expect(results).toEqual([
      { id: "countdown-runs", passed: true },
      { id: "countdown-resets", passed: true },
    ]);
  });

  it("does not pass the reset check when reset does nothing", async () => {
    vi.useFakeTimers();
    mount(`
      <div id="display">00</div>
      <input id="secondsInput" type="number">
      <button id="startBtn">开始</button>
      <button id="resetBtn">重置</button>
      <script>
        var timer;
        document.getElementById('startBtn').onclick = function () {
          var remaining = Number(document.getElementById('secondsInput').value) || 0;
          clearInterval(timer);
          document.getElementById('display').textContent = String(remaining);
          timer = setInterval(function () {
            remaining -= 1;
            document.getElementById('display').textContent = String(remaining);
            if (remaining <= 0) clearInterval(timer);
          }, 1000);
        };
      </script>
    `);
    const pending = runExerciseChecks(window, document, "ex-6-3");
    await vi.advanceTimersByTimeAsync(7000);
    const results = await pending;
    expect(results).toEqual([
      { id: "countdown-runs", passed: true },
      { id: "countdown-resets", passed: false },
    ]);
  });

  it("keeps the runner self-contained after toString serialization", async () => {
    mount('<h1 style="color: #e85d3a">标题</h1>');
    const source = runExerciseChecks.toString();
    const factory = new Function("return (" + source + ")")() as typeof runExerciseChecks;
    const results = await factory(window, document, "ex-3-1");
    expect(results).toEqual([{ id: "h1-color-changed", passed: true }]);
  });
});
