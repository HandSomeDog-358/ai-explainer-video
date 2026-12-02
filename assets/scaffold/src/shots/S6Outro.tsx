import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { Frame, Logo, useFade, useRise } from '../components/ui';
import { MONO, T } from '../tokens';

const easeFn = Easing.bezier(0.22, 0.61, 0.24, 1);

/** S6 收尾（4.5s） */
export const S6Outro: React.FC = () => {
  const f = useCurrentFrame();

  const lockIn = interpolate(f, [-10, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });
  const scale = interpolate(f, [-10, 20], [0.9, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.34, 1.2, 0.64, 1),
  });

  return (
    <Frame tag="06 / 06">
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 250,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: lockIn,
          transform: `scale(${scale})`,
        }}
      >
        <Logo size={124} />
        <div
          style={{
            marginTop: 30,
            fontSize: 98,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            color: T.ink,
            textShadow: '0 10px 48px rgba(74,124,255,0.32)',
          }}
        >
          &lt;项目名&gt;
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 36,
            color: T.ink70,
            opacity: useFade(14, 20),
          }}
        >
          &lt;一句话定位&gt;
        </div>

        <div
          style={{
            marginTop: 40,
            padding: '14px 26px',
            borderRadius: 12,
            background: 'rgba(74,124,255,0.13)',
            border: '1px solid rgba(74,124,255,0.40)',
            fontFamily: MONO,
            fontSize: 44,
            color: T.accentHi,
            ...useRise(28, { dist: 12, dur: 20 }),
          }}
        >
          github.com/&lt;owner&gt;/&lt;repo&gt;
        </div>

        <div
          style={{
            marginTop: 26,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: MONO,
            fontSize: 32,
            color: T.muted,
            letterSpacing: '0.08em',
            opacity: useFade(46, 20),
          }}
        >
          <span style={{ color: T.ink70 }}>&lt;star 数&gt; ★</span>
          <span style={{ opacity: 0.45 }}>·</span>
          <span>&lt;许可&gt;</span>
          <span style={{ opacity: 0.45 }}>·</span>
          <span>&lt;一个数字&gt;</span>
        </div>
      </div>
    </Frame>
  );
};
