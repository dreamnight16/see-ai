export interface ExerciseCheckResult {
  id: string;
  passed: boolean;
}

/**
 * 在练习页面的 iframe 里真实运行学习者的 HTML/JS，再按行为判定结果。
 *
 * 这个函数会被 toString() 注入 sandbox iframe，所以它只依赖参数 win/doc
 * 和浏览器全局对象，不引用模块级常量或导入。修改时保持这一点，
 * 否则注入后的函数会在 iframe 里找不到标识符。
 */
export async function runExerciseChecks(
  win: Window,
  doc: Document,
  exerciseId: string,
): Promise<ExerciseCheckResult[]> {
  function wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      win.setTimeout(resolve, ms);
    });
  }

  function textOf(element: Element | null): string {
    return (element && element.textContent ? element.textContent : '').trim().replace(/\s+/g, ' ');
  }

  function leafNumbers(): number[] {
    const values: number[] = [];
    const elements = doc.querySelectorAll('body *');
    for (const element of Array.from(elements)) {
      if (element.children.length > 0) continue;
      const tag = element.tagName.toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      const text = textOf(element);
      if (/^-?\d+$/.test(text)) values.push(Number(text));
    }
    return values;
  }

  async function checkH1Color(): Promise<boolean> {
    const h1 = doc.querySelector('h1');
    if (!h1) return false;
    const color = win.getComputedStyle(h1).color;
    return Boolean(color) && color !== 'rgb(51, 51, 51)';
  }

  async function checkButtonClick(): Promise<boolean> {
    const buttons = Array.from(
      doc.querySelectorAll('button, input[type="button"], input[type="submit"], [role="button"]'),
    ).slice(0, 6);
    for (const button of buttons) {
      let alerted = false;
      const originalAlert = win.alert;
      win.alert = function () {
        alerted = true;
      };
      const beforeHtml = doc.body.innerHTML;
      const beforeText = textOf(doc.body);
      try {
        (button as HTMLElement).click();
      } catch {
        win.alert = originalAlert;
        continue;
      }
      await wait(80);
      win.alert = originalAlert;
      if (alerted) return true;
      if (doc.body.innerHTML !== beforeHtml) return true;
      if (textOf(doc.body) !== beforeText) return true;
    }
    return false;
  }

  async function checkCounterIncrements(): Promise<boolean> {
    const buttons = Array.from(doc.querySelectorAll('button, [role="button"]')).slice(0, 6);
    for (const button of buttons) {
      const before = leafNumbers();
      (button as HTMLElement).click();
      await wait(80);
      const after = leafNumbers();
      const gained = after.find((value) => before.includes(value - 1));
      if (gained === undefined) continue;
      (button as HTMLElement).click();
      await wait(80);
      if (leafNumbers().includes(gained + 1)) return true;
    }
    return false;
  }

  async function checkGradient(): Promise<boolean> {
    const bodyImage = win.getComputedStyle(doc.body).backgroundImage;
    const htmlImage = win.getComputedStyle(doc.documentElement).backgroundImage;
    return /gradient\(/.test(bodyImage) || /gradient\(/.test(htmlImage);
  }

  async function checkCardBox(): Promise<boolean> {
    const card =
      doc.querySelector('.card') ??
      doc.querySelector('main > div') ??
      (doc.body.firstElementChild as Element | null);
    if (!card) return false;
    const style = win.getComputedStyle(card);
    const inlineRadius = (card.getAttribute('style') ?? '').match(/border-radius\s*:\s*([^;]+)/i);
    const computedRadius = Number.parseFloat(style.borderTopLeftRadius);
    const declaredRadius = Number.parseFloat(inlineRadius?.[1] ?? '');
    const radius = Math.max(Number.isFinite(computedRadius) ? computedRadius : 0, Number.isFinite(declaredRadius) ? declaredRadius : 0);
    return radius > 0 && style.boxShadow !== 'none';
  }

  async function checkSkillList(): Promise<boolean> {
    return doc.querySelectorAll('ul li, ol li').length >= 2;
  }

  async function checkTodoAddRemove(): Promise<boolean> {
    const input = doc.getElementById('todoInput') as HTMLInputElement | null;
    const addButton = doc.getElementById('addBtn') as HTMLElement | null;
    const list = doc.getElementById('todoList');
    if (!input || !addButton || !list) return false;

    const marker = '行为校验待办 20261206';
    // The setter must come from the input's own realm; in the sandbox that is the iframe's prototype.
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')?.set;
    setter?.call(input, marker);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));

    addButton.click();
    await wait(80);

    const item = Array.from(list.querySelectorAll('li')).find((li) => textOf(li).includes(marker));
    if (!item) return false;

    const removable = Array.from(
      item.querySelectorAll('button, a, [role="button"], span'),
    ).slice(0, 6);
    for (const control of removable) {
      (control as HTMLElement).click();
      await wait(40);
      if (!item.isConnected) return true;
    }
    return false;
  }

  function countdownValue(display: Element): number {
    const match = textOf(display).match(/-?\d+/);
    return match ? Number(match[0]) : Number.NaN;
  }

  async function startTwoSecondCountdown(): Promise<Element | null> {
    const display = doc.getElementById('display');
    const input = doc.getElementById('secondsInput') as HTMLInputElement | null;
    const start = doc.getElementById('startBtn') as HTMLElement | null;
    if (!display || !input || !start) return null;

    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')?.set;
    setter?.call(input, '2');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    start.click();
    return display;
  }

  async function checkCountdown(): Promise<boolean> {
    const display = await startTwoSecondCountdown();
    if (!display) return false;

    // 先确认开始按钮写出了 2，再等 1 和 0；否则一个从 1 开始倒数的实现也会通过。
    await wait(100);
    if (countdownValue(display) !== 2) return false;

    const deadline = Date.now() + 4000;
    while (Date.now() < deadline && countdownValue(display) !== 1) await wait(50);
    if (countdownValue(display) !== 1) return false;

    const zeroDeadline = Date.now() + 4000;
    while (Date.now() < zeroDeadline && countdownValue(display) !== 0) await wait(50);
    return countdownValue(display) === 0;
  }

  async function checkCountdownReset(): Promise<boolean> {
    const reset = doc.getElementById('resetBtn') as HTMLElement | null;
    if (!reset) return false;
    const display = await startTwoSecondCountdown();
    if (!display) return false;

    // 在第一次 tick 之前点重置，避免下一 tick 自然走到 0 被误判成重置生效。
    await wait(120);
    if (countdownValue(display) !== 2) return false;
    reset.click();
    await wait(300);
    return countdownValue(display) === 0;
  }

  const results: ExerciseCheckResult[] = [];
  const record = (id: string, passed: boolean) => {
    results.push({ id, passed });
  };

  switch (exerciseId) {
    case 'ex-3-1':
      record('h1-color-changed', await checkH1Color());
      break;
    case 'ex-3-2':
      record('button-click-observable', await checkButtonClick());
      break;
    case 'ex-4-3':
      record('counter-increments', await checkCounterIncrements());
      break;
    case 'ex-6-1':
      record('gradient-background', await checkGradient());
      record('card-box-style', await checkCardBox());
      record('skill-list', await checkSkillList());
      break;
    case 'ex-6-2':
      record('todo-add-remove', await checkTodoAddRemove());
      break;
    case 'ex-6-3':
      record('countdown-runs', await checkCountdown());
      record('countdown-resets', await checkCountdownReset());
      break;
    default:
      break;
  }

  return results;
}
