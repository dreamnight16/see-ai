'use client';
import Glyph from '../../components/ui/Glyph';


import { useState } from 'react';
import type { SavedProject } from '@/lib/projects';
import { loadProjects, deleteProject } from '@/lib/projects';
import ExportDialog from './ExportDialog';
import Link from 'next/link';

export default function ProjectGallery() {
  const [projects, setProjects] = useState<SavedProject[]>(() => loadProjects());
  const [selected, setSelected] = useState<SavedProject | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [exportProject, setExportProject] = useState<SavedProject | null>(null);

  function handleDelete(id: string) {
    deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (selected?.id === id) setSelected(null);
  }

  function handlePreview(project: SavedProject) {
    const blob = new Blob([project.code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getCodePreview(code: string, maxLen = 150): string {
    return (
      code
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen) + '...'
    );
  }

  if (projects.length === 0) {
    return (
      <div className="border border-edge bg-surface px-6 py-14 text-center">
        <Glyph name="terminal" className="mx-auto h-12 w-11 text-text-secondary"  />
        <h2 className="font-display mt-5 text-2xl">还没有作品</h2>
        <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-text-secondary">
          去课程里打开「网页小工坊」，先做出你的第一个网页作品。卡住时，再叫助手帮一把。
        </p>
        <Link
          href="/lesson/3-1"
          className="see-action mt-6 min-h-[48px] gap-2"
        >
          <Glyph name="activity" className="h-4 w-4"  />
          开始创作
        </Link>
      </div>
    );
  }

  return (
    <div>
      <ul className="grid gap-[3px] md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => {
          const isSelected = selected?.id === project.id;
          return (
            <li
              key={project.id}
              className={
                ' flex flex-col border bg-surface ' + (isSelected ? 'border-teal' : 'border-edge')
              }
            >
              <div className="flex items-start justify-between gap-3 border-b border-edge px-4 py-3">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base leading-tight">
                    {project.title || '未命名作品'}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-text-secondary">
                    <Glyph name="clock" className="h-3 w-3"  />
                    <span className="tabular-nums">
                      {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </p>
                </div>
                {project.lessonId && (
                  <Link
                    href={`/lesson/${project.lessonId}`}
                    className=" inline-flex min-h-[36px] shrink-0 items-center bg-violet px-2.5 text-xs font-semibold text-on-color"
                  >
                    来自这一课
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelected(isSelected ? null : project)}
                aria-expanded={isSelected}
                className=" block flex-1 bg-canvas p-4 text-left hover:bg-surface-alt"
              >
                <code className="line-clamp-3 block font-mono text-xs leading-relaxed text-text-primary">
                  {getCodePreview(project.code)}
                </code>
                <span className="mt-3 inline-block text-xs font-semibold text-teal-ink">
                  {isSelected ? '收起代码摘要' : '展开完整代码摘要'}
                </span>
              </button>

              {isSelected && (
                <pre className="max-h-48 overflow-auto border-t border-edge bg-canvas p-4 font-mono text-xs leading-relaxed text-text-primary">
                  <code>{project.code.slice(0, 600)}</code>
                </pre>
              )}

              <div className="flex items-center gap-1 border-t border-edge px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => handlePreview(project)}
                  className=" inline-flex min-h-[48px] items-center gap-1.5 px-2.5 text-xs font-semibold text-text-primary hover:bg-surface-alt"
                >
                  <Glyph name="eye" className="h-3.5 w-3.5"  /> 预览
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportProject(project);
                    setShowExport(true);
                  }}
                  className=" inline-flex min-h-[48px] items-center gap-1.5 px-2.5 text-xs font-semibold text-text-primary hover:bg-surface-alt"
                >
                  <Glyph name="download" className="h-3.5 w-3.5"  /> 导出
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project.id)}
                  aria-label={`删除作品 ${project.title || '未命名作品'}`}
                  className=" ml-auto inline-flex min-h-[48px] min-w-[44px] items-center justify-center gap-1.5 px-2.5 text-xs font-semibold text-crimson-ink hover:bg-crimson-tint"
                >
                  <Glyph name="trash" className="h-3.5 w-3.5"  />
                  删除
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {showExport && exportProject && (
        <ExportDialog
          code={exportProject.code}
          title={exportProject.title}
          onClose={() => {
            setShowExport(false);
            setExportProject(null);
          }}
        />
      )}
    </div>
  );
}
