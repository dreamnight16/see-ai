import type { SVGProps } from 'react';

export type GlyphName =
  | 'arrow-right' | 'arrow-up-right' | 'chevron-down' | 'chevron-right' | 'chevron-left'
  | 'close' | 'search' | 'check' | 'alert' | 'info' | 'menu' | 'plus' | 'minus'
  | 'copy' | 'filter' | 'download' | 'upload' | 'more' | 'external' | 'settings'
  | 'file' | 'terminal' | 'layers' | 'grid' | 'sliders' | 'activity' | 'book'
  | 'list' | 'clock' | 'lock' | 'user' | 'edit' | 'trash' | 'refresh' | 'play'
  | 'pause' | 'shield' | 'package' | 'eye' | 'link';

type GlyphProps = Omit<SVGProps<SVGSVGElement>, 'name'> & { name: GlyphName };

export default function Glyph({ name, className, ...rest }: GlyphProps) {
  return (
    <svg
      className={className ? `see-icon ${className}` : 'see-icon'}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <use href={`/vendor/dndl4/assets/icons.svg#i-${name}`} />
    </svg>
  );
}
