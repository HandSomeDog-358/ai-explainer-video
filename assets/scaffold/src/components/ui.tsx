import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { EASE, FONT, MONO, T } from '../tokens';

const easeFn = Easing.bezier(EASE[0], EASE[1], EASE[2], EASE[3]);

export const useRise = (
  start: number,
  { dur = 24, dist = 24 }: { dur?: number; dist?: number } = {},
) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
};

export const useFade = (start: number, dur = 22) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });
};

/** 系列外框（角标位置与前三期一致） */
export const Frame: React.FC<{
  children: React.ReactNode;
  ep?: string;
  tag?: string;
  /** Series label in the top-left badge. Change once per series, not per episode. */
  series?: string;
}> = ({ children, ep = 'EP.001', tag, series = 'AI 科普' }) => (
  <AbsoluteFill style={{ background: T.bg, fontFamily: FONT }}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(920px 640px at 14% 4%, rgba(74,124,255,0.16) 0%, rgba(15,13,20,0) 62%)',
      }}
    />
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(820px 600px at 88% 90%, rgba(232,121,249,0.12) 0%, rgba(15,13,20,0) 64%)',
      }}
    />
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, rgba(15,13,20,0) 56%, rgba(15,13,20,0.80) 80%, rgba(15,13,20,0.96) 100%)',
      }}
    />

    <div
      style={{
        position: 'absolute',
        left: 120,
        top: 88,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        fontFamily: MONO,
        fontSize: 21,
        letterSpacing: '0.2em',
        color: T.muted,
      }}
    >
      <span style={{ display: 'flex', gap: 5 }}>
        <span style={{ width: 7, height: 7, borderRadius: 4, background: T.accent }} />
        <span style={{ width: 7, height: 7, borderRadius: 4, background: T.line }} />
        <span style={{ width: 7, height: 7, borderRadius: 4, background: T.line }} />
      </span>
      <span style={{ color: T.ink70 }}>{series}</span>
      <span style={{ opacity: 0.45 }}>·</span>
      <span>{ep}</span>
    </div>

    {tag ? (
      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 88,
          fontFamily: MONO,
          fontSize: 19,
          letterSpacing: '0.16em',
          color: T.muted,
        }}
      >
        {tag}
      </div>
    ) : null}
    {children}
  </AbsoluteFill>
);

export const Chip: React.FC<{
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, color = T.accent, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '7px 15px',
      borderRadius: 999,
      background: `${color}1F`,
      border: `1px solid ${color}5C`,
      fontFamily: MONO,
      fontSize: 19,
      color,
      letterSpacing: '0.1em',
      ...style,
    }}
  >
    {children}
  </div>
);

/** 波形条：S1 用，确定性生成 */
export const Waveform: React.FC<{
  width: number;
  height: number;
  bars?: number;
  progress?: number;
  color?: string;
  seed?: number;
}> = ({ width, height, bars = 64, progress = 1, color = T.wave, seed = 7 }) => {
  const gap = 3;
  const bw = (width - gap * (bars - 1)) / bars;
  const heights = Array.from({ length: bars }, (_, i) => {
    const x = i / bars;
    // 确定性的伪随机：正弦叠加
    const v =
      0.35 +
      0.42 * Math.abs(Math.sin(i * 1.7 + seed)) +
      0.23 * Math.abs(Math.sin(i * 0.6 + seed * 2));
    return Math.max(0.08, Math.min(1, v * (0.55 + 0.45 * Math.sin(x * Math.PI))));
  });

  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {heights.map((h, i) => {
        const revealed = i / bars <= progress;
        const bh = h * height;
        return (
          <rect
            key={i}
            x={i * (bw + gap)}
            y={(height - bh) / 2}
            width={bw}
            height={bh}
            rx={bw / 2}
            fill={revealed ? color : T.line}
            opacity={revealed ? 0.95 : 0.5}
          />
        );
      })}
    </svg>
  );
};

/** 示例字标（声波符号简化为四根竖条）——换成自己的 logo 时只改这里 */
export const Logo: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.26,
      background: 'linear-gradient(150deg, #5B8CFF 0%, #4A7CFF 52%, #8B5CF6 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 14px 40px rgba(74,124,255,0.45)',
      flexShrink: 0,
    }}
  >
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
      {[
        { x: 5, h: 10 },
        { x: 9.5, h: 16 },
        { x: 14, h: 20 },
        { x: 18.5, h: 12 },
      ].map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={12 - b.h / 2}
          width={2.4}
          height={b.h}
          rx={1.2}
          fill="#fff"
          opacity={0.92}
        />
      ))}
    </svg>
  </div>
);
