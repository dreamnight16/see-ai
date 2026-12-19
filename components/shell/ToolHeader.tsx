import type { ReactNode } from 'react';

export interface ToolFact {
  value: string;
  label: string;
}

interface ToolHeaderProps {
  kicker: string;
  title: string;
  lead: string;
  /** 保留旧调用签名；DNDL 4.0 页头统一使用令牌色条，不再按轨道换色 */
  field: string;
  facts: ToolFact[];
  footnote?: string;
  children?: ReactNode;
}

export default function ToolHeader({
  kicker,
  title,
  lead,
  facts,
  footnote,
  children,
}: ToolHeaderProps) {
  return (
    <header className="see-head">
      <div className="see-wrap">
        <div className="see-head__inner">
          <div className="see-head__main">
            <p className="see-kicker">{kicker}</p>
            <h1 className="see-head__title">{title}</h1>
            <p className="see-head__sub">{lead}</p>
            {children}
          </div>
          <dl className="see-head__facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {footnote && <p className="see-meta pb-6">{footnote}</p>}
      </div>
    </header>
  );
}
