import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { Frame, useRise } from '../components/ui';
import { FONT, MONO, T } from '../tokens';

/** S5 边界（5.5s）：三条，照 README 的 limitations / responsible use 原文写 */
const BOUNDS = [
  { k: '<限制一>', v: '<README 里写明的第一条限制，照原文写>', c: T.red },
  { k: '<限制二>', v: '<第二条限制：做不到、不该做的部分>', c: T.amber },
  { k: '<限制三>', v: '<许可或适用范围上的限制>', c: T.ink70 },
];

export const S5Limit: React.FC = () => {
  const f = useCurrentFrame();
  const riseAt = (start: number, dist = 16, dur = 22) => {
    const p = interpolate(f, [start, start + dur], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 0.61, 0.24, 1),
    });
    return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
  };

  return (
    <Frame tag="05 / 06">
      <div style={{ position: 'absolute', left: 120, top: 170 }}>
        <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: '0.2em', color: T.muted, ...useRise(-16) }}>
          RESPONSIBLE USE
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginTop: 12,
            ...useRise(-10, { dist: 16, dur: 24 }),
          }}
        >
          <span style={{ width: 6, height: 58, borderRadius: 3, background: T.red, flexShrink: 0 }} />
          <span
            style={{
              fontFamily: FONT,
              fontSize: 56,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: T.ink,
            }}
          >
            这三条是硬约束
          </span>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 120, top: 396, width: 1680 }}>
        {BOUNDS.map((b, i) => (
          <div
            key={b.k}
            style={{
              padding: '22px 32px',
              marginBottom: 16,
              borderRadius: 14,
              background: T.card,
              border: `1px solid ${T.line}`,
              ...riseAt(-2 + i * 9),
            }}
          >
            <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 900, color: b.c, lineHeight: 1.3 }}>
              {b.k}
            </div>
            <div style={{ marginTop: 8, fontSize: 33, color: T.ink70, lineHeight: 1.45 }}>
              {b.v}
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
};
