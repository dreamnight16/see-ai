'use client';

import { useCallback, useRef, useState } from 'react';
import type { Exercise } from '@/lib/exercises';
import { runExerciseChecks } from '@/lib/exercise-checks';
import type { ExerciseCheckResult } from '@/lib/exercise-checks';
import { Play, Eye, Lightbulb, CheckCircle2, RotateCcw, TriangleAlert } from 'lucide-react';

interface CodeExerciseProps {
  exercise: Exercise;
  onComplete?: (exerciseId: string) => void;
}

const CHECK_TIMEOUT_MS = 12000;

/**
 * 在不可见、无同源权限的 iframe 中运行学习者的页面，再把检查结果发回父页。
 * 不把检查逻辑直接跑在主文档里：学习者的脚本拿不到本站的存储和 DOM。
 * iframe 留在视口内（透明且不接鼠标）：移到屏幕外会被浏览器节流，1 秒定时器可能拖到 2 秒。
 */
function runInSandbox(code: string, exerciseId: string): Promise<ExerciseCheckResult[] | null> {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    const requestId = 'check-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    let settled = false;
    let timeout = 0;

    function cleanup() {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timeout);
      iframe.remove();
    }

    function finish(value: ExerciseCheckResult[] | null) {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    }

    function onMessage(event: MessageEvent) {
      if (event.source !== iframe.contentWindow) return;
      const data = event.data as {
        source?: string;
        requestId?: string;
        results?: ExerciseCheckResult[];
      } | null;
      if (!data || data.source !== 'see-ai-exercise-check' || data.requestId !== requestId) return;
      finish(Array.isArray(data.results) ? data.results : null);
    }

    window.addEventListener('message', onMessage);
    timeout = window.setTimeout(() => finish(null), CHECK_TIMEOUT_MS);

    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.tabIndex = -1;
    iframe.title = '练习行为校验沙箱';
    iframe.style.cssText =
      'position:fixed;left:0;top:0;width:800px;height:600px;border:0;opacity:0;pointer-events:none;z-index:-1;';
    iframe.srcdoc =
      code +
      '<script>(' +
      runExerciseChecks.toString() +
      ')(' +
      'window,document,' +
      JSON.stringify(exerciseId) +
      ').then(function(results){parent.postMessage({source:"see-ai-exercise-check",requestId:' +
      JSON.stringify(requestId) +
      ',results:results},"*");}).catch(function(error){parent.postMessage({source:"see-ai-exercise-check",requestId:' +
      JSON.stringify(requestId) +
      ',results:null,error:String(error&&error.message||error)},"*");});<' +
      '/script>';
    document.body.appendChild(iframe);
  });
}

export default function CodeExercise({ exercise, onComplete }: CodeExerciseProps) {
  const [code, setCode] = useState(exercise.templateCode);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [results, setResults] = useState<ExerciseCheckResult[] | null>(null);
  const runIdRef = useRef(0);

  const checkCompletion = useCallback(async () => {
    if (checking) return;
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setChecking(true);
    setCheckError(null);
    setResults(null);

    try {
      const output = await runInSandbox(code, exercise.id);
      if (runIdRef.current !== runId) return;
      if (!output) {
        setCheckError(
          `检查没有返回结果。可能是脚本报错、页面卡住，或运行超过 ${CHECK_TIMEOUT_MS / 1000} 秒；先用「预览」确认页面本身能打开。`,
        );
        return;
      }
      const normalized: ExerciseCheckResult[] = exercise.checks.map((check) => ({
        id: check.id,
        passed: output.some((item) => item.id === check.id && item.passed === true),
      }));
      setResults(normalized);
      const allPassed = normalized.every((item) => item.passed);
      if (allPassed && !completed) {
        setCompleted(true);
        onComplete?.(exercise.id);
      }
    } catch {
      if (runIdRef.current === runId) {
        setCheckError('检查过程出错，未记录完成。请用「预览」确认页面能运行后重试。');
      }
    } finally {
      if (runIdRef.current === runId) setChecking(false);
    }
  }, [checking, code, exercise.checks, exercise.id, completed, onComplete]);

  function handlePreview() {
    setShowPreview(true);
  }

  function showNextHint() {
    if (hintsRevealed < exercise.hints.length) {
      setHintsRevealed((h) => h + 1);
    }
  }

  function reset() {
    runIdRef.current += 1;
    setCode(exercise.templateCode);
    setHintsRevealed(0);
    setCompleted(false);
    setChecking(false);
    setCheckError(null);
    setResults(null);
  }

  const missing = results
    ? exercise.checks.filter(
        (check) => !results.some((item) => item.id === check.id && item.passed),
      )
    : [];
  const passedCount = results ? exercise.checks.length - missing.length : 0;

  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-teal text-on-color">
            <Play className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h4 className="font-display text-lg">{exercise.title}</h4>
            <p className="text-xs text-text-secondary">{exercise.description}</p>
          </div>
        </div>
        {completed && (
          <span className="inline-flex shrink-0 items-center gap-1.5 bg-emerald px-3 py-1.5 text-xs font-semibold text-on-color">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            完成
          </span>
        )}
      </div>

      <div className="border border-edge bg-surface-alt p-3.5 text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">目标：</span>
        {exercise.expectedBehavior}
      </div>

      <div className="relative">
        <textarea
          value={code}
          onChange={(e) => {
            runIdRef.current += 1;
            setCode(e.target.value);
            setChecking(false);
            setResults(null);
            setCheckError(null);
          }}
          aria-label={exercise.title + ' 代码编辑区'}
          className=" h-64 w-full resize-y border border-edge-strong bg-surface-alt p-4 font-mono text-sm"
          spellCheck={false}
        />
        {/* 常驻挂载、只切 opacity：未完成时对读屏隐藏且不拦鼠标。 */}
        <div
          aria-hidden={!completed}
          className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-emerald-tint/70 transition-opacity duration-[380ms] ease-[var(--motion-press)] ${
            completed ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="shadow-[4px_4px_0_var(--sys-ink)] inline-flex items-center gap-2 bg-emerald px-4 py-3 font-semibold text-on-color">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            完成！
            <span className="text-xs font-normal">所有检查点都通过了</span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={handlePreview}
          className=" inline-flex min-h-[44px] items-center gap-1.5 bg-teal px-3.5 text-sm font-semibold text-on-color"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          预览
        </button>
        <button
          onClick={() => void checkCompletion()}
          disabled={checking}
          aria-busy={checking}
          className=" inline-flex min-h-[44px] items-center gap-1.5 border border-edge-strong px-3.5 text-sm text-text-primary transition-colors hover:bg-surface-alt disabled:cursor-wait disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {checking ? '运行检查…' : '检查'}
        </button>
        <button
          onClick={showNextHint}
          disabled={hintsRevealed >= exercise.hints.length}
          className=" inline-flex min-h-[44px] items-center gap-1.5 border border-edge-strong px-3.5 text-sm text-text-primary transition-colors hover:border-amber hover:bg-amber-tint hover:text-amber-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          提示 {hintsRevealed > 0 && `(${hintsRevealed}/${exercise.hints.length})`}
        </button>
        <button
          onClick={reset}
          className=" ml-auto inline-flex min-h-[44px] items-center gap-1.5 border border-edge-strong px-3.5 text-sm text-text-secondary transition-colors hover:bg-surface-alt hover:text-text-primary"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          重置
        </button>
      </div>

      {checkError && (
        <p
          role="alert"
          className="flex items-start gap-2.5 border-l-[3px] border-crimson bg-crimson-tint p-3 text-sm text-text-primary"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-crimson-ink" aria-hidden="true" />
          <span>{checkError}</span>
        </p>
      )}

      {results && missing.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 border-l-[3px] border-amber bg-amber-tint p-3 text-sm text-text-primary"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-ink" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              还没通过：{passedCount}/{exercise.checks.length} 项
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {missing.map((check) => (
                <li key={check.id}>{check.label}</li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-text-secondary">
              这些判定来自在沙箱里真实运行页面：计算样式、点击后的 DOM
              变化和连续点击行为，不匹配源码关键词。
            </p>
          </div>
        </div>
      )}

      {results && missing.length === 0 && (
        <p role="status" aria-live="polite" className="text-sm text-emerald-ink">
          全部 {exercise.checks.length} 项行为检查通过。
        </p>
      )}

      {hintsRevealed > 0 && (
        <div className="space-y-2">
          {exercise.hints.slice(0, hintsRevealed).map((hint, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 border-l-[3px] border-amber bg-amber-tint p-3 text-sm text-text-primary"
            >
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-ink" aria-hidden="true" />
              <span>{hint}</span>
            </div>
          ))}
        </div>
      )}

      {showPreview && (
        <div className="overflow-hidden border border-edge">
          <div className="flex items-center justify-between gap-3 border-b border-edge bg-surface-alt px-3 py-0.5">
            <span className="text-xs font-medium text-text-secondary">
              预览 · 沙箱运行，页面不能读取本站数据
            </span>
            <button
              onClick={() => setShowPreview(false)}
              className=" inline-flex min-h-[44px] items-center px-3 text-xs text-text-secondary transition-colors hover:bg-surface hover:text-text-primary"
            >
              收起
            </button>
          </div>
          <iframe
            srcDoc={code}
            className="h-[400px] w-full border-0"
            sandbox="allow-scripts"
            title="exercise-preview"
          />
        </div>
      )}
    </div>
  );
}
