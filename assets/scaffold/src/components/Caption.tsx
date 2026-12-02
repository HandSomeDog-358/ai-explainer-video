import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { CONCEPT, FONT, T } from '../tokens';
import { CUES } from '../vo';

/** Bottom subtitles. Rendered at the outermost level so frames are absolute. */
export const SubtitleBand: React.FC<{ mask?: boolean; paper?: boolean }> = ({ mask = false, paper = false }) => {
  const f = useCurrentFrame();
  const cue = CUES.find((c) => f >= c.from && f < c.to);
  if (!cue) return null;

  const p = interpolate(f, [cue.from, cue.from + 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const out = interpolate(f, [cue.to - 4, cue.to], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 100,
        right: 100,
        bottom: 54,
        display: 'flex',
        justifyContent: 'center',
        opacity: p * out,
        transform: `translateY(${(1 - p) * 8}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 62,
          fontWeight: 600,
          color: mask ? '#fff' : paper ? CONCEPT.ink : T.ink,
          textAlign: 'center',
          lineHeight: 1.3,
          letterSpacing: '-0.01em',
          textShadow: mask ? undefined : `0 2px 20px ${paper ? CONCEPT.paper : T.bg}fa, 0 0 38px ${paper ? CONCEPT.paper : T.bg}f2`,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
