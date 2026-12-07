import type { ReactNode } from 'react';

export interface ToolFact {
  value: string;
  label: string;
}

interface ToolHeaderProps {
  kicker: string;
  title: string;
  lead: string;
  /** 语义色名对应的 Tailwind 字面类，用于页头的短标记 */
  field: string;
  facts: ToolFact[];
  footnote?: string;
  children?: ReactNode;
}

export default function ToolHeader({
  kicker,
  title,
  lead,
  field,
  facts,
  footnote,
  children,
}: ToolHeaderProps) {
  return (
    <header className="border-b-[1.5px] border-ink">
      <div className="see-wrap grid gap-10 py-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:py-16">
        <div>
          <p className="see-kicker">{kicker}</p>
          <h1 className="mt-5 max-w-[19ch] text-balance font-display text-[clamp(2.2rem,5.4vw,4.6rem)] font-black leading-[1.03]">
            {title}
          </h1>
          <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.85] text-text-secondary">{lead}</p>
          {children}
        </div>

        <div className="self-end">
          <div className={`h-2 w-16 ${field}`} aria-hidden="true" />
          <dl className="mt-4 border-t-[1.5px] border-ink">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex items-end justify-between gap-4 border-b border-edge py-4 last:border-b-[1.5px] last:border-ink"
              >
                <dt className="max-w-[16ch] text-xs font-bold leading-snug text-text-secondary">
                  {fact.label}
                </dt>
                <dd className="font-mono text-[2rem] leading-none tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
          {footnote && (
            <p className="mt-3 max-w-[34ch] text-[11px] leading-relaxed text-text-secondary">
              {footnote}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
