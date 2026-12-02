import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Frame, useRise } from '../components/ui';
import { MONO, T } from '../tokens';

/** S4 怎么用（5s）：一行安装命令 + 三件都不会发生的事 */
const LINES: Array<{ text: string; color: string; start: number }> = [
  { text: '$ npx <your-package>@latest init', color: T.accentHi, start: 8 },
  { text: '  installing <your-package>…', color: T.muted, start: 40 },
  { text: '  ✓ ready', color: T.green, start: 62 },
];

const NOTHING = ['不用 <条件一>', '不用 <条件二>', '不用 <条件三>'];

export const S4Usage: React.FC = () => {
  const f = useCurrentFrame();

  return (
    <Frame tag="04 / 06">
      <div style={{ position: 'absolute', left: 120, top: 180 }}>
        <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: '0.2em', color: T.muted, ...useRise(-16) }}>
          GET STARTED
        </div>
        <div
          style={{
            fontSize: 66,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: T.ink,
            marginTop: 10,
            ...useRise(-10, { dist: 16, dur: 24 }),
          }}
        >
          一行命令装完
        </div>
      </div>

      {/* 终端 */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 360,
          width: 1680,
          borderRadius: 14,
          overflow: 'hidden',
          border: `1px solid ${T.line}`,
          background: '#0B0910',
          boxShadow: '0 40px 100px rgba(0,0,0,0.72)',
          opacity: interpolate(f, [-8, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            paddingLeft: 18,
            background: T.cardHi,
            borderBottom: `1px solid ${T.line}`,
          }}
        >
          {['#FF5F56', '#FFBD2E', '#27C93F'].map((c) => (
            <span key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c, opacity: 0.8 }} />
          ))}
          <span style={{ marginLeft: 14, fontFamily: MONO, fontSize: 17, color: T.muted }}>
            zsh
          </span>
        </div>
        <div style={{ padding: '30px 34px', fontFamily: MONO, fontSize: 42, lineHeight: 1.8 }}>
          {LINES.map((l, i) => {
            const typed = interpolate(
              f,
              [l.start, l.start + Math.max(10, l.text.length * 0.5)],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const shown = Math.floor(l.text.length * typed);
            if (f < l.start) return null;
            return (
              <div key={i} style={{ color: l.color, whiteSpace: 'pre', minHeight: 42 * 1.8 }}>
                {l.text.slice(0, shown)}
              </div>
            );
          })}
        </div>
      </div>

      {/* 三件"不需要"的事 */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 810,
          display: 'flex',
          gap: 22,
          ...useRise(70, { dist: 12 }),
        }}
      >
        {NOTHING.map((t, i) => (
          <div
            key={t}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 22px',
              borderRadius: 999,
              background: T.card,
              border: `1px solid ${T.line}`,
              fontSize: 26,
              color: T.ink70,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M5 5l14 14M19 5L5 19" stroke={T.red} strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            {t}
          </div>
        ))}
      </div>
    </Frame>
  );
};
