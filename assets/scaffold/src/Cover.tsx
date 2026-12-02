import React from 'react';
import { STORY } from './story';
import { CONCEPT } from './tokens';
import { SeriesCover } from './series/SeriesCover';

/**
 * Episode cover. Pass props only — the layout is shared across the series.
 * title / titleAccent: ≤4 characters per line, contrast not abstraction.
 */
export const Cover: React.FC<{ variant?: 'h' | 'v' }> = ({ variant = 'h' }) => {
  const cover = STORY.cover;
  return (
    <SeriesCover
      variant={variant}
      episode={cover?.episode ?? 'EP.001'}
      title={cover?.title ?? '第一行'}
      titleAccent={cover?.titleAccent ?? '第二行'}
      subtitle={cover?.subtitle ?? '<stars> 星 · <one-line positioning>'}
      accent={cover ? CONCEPT.tint : '#4A9EFF'}
      visual={cover?.visual && <div style={{
        width: '92%', padding: 48, boxSizing: 'border-box', background: CONCEPT.paper,
        borderRadius: 26, color: CONCEPT.ink, fontSize: 76, fontWeight: 760, lineHeight: 1.2,
      }}>{cover.visual}</div>}
    />
  );
};
