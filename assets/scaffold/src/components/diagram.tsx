import React from 'react';
import { interpolate } from 'remotion';
import { SPRING, springify } from './motion';
import { FONT, MONO, T } from '../tokens';

/**
 * Explanatory diagram primitives.
 *
 * Every primitive takes `progress` (0→1) so a diagram builds as the
 * narration advances. The rule for explanatory videos: if nothing on screen
 * changes for more than ~3 seconds, it has become a slideshow.
 *
 * Keep primitives dumb — layout is the shot's job.
 */

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** A labelled box. `state` colours it by role rather than decoration. */
export const Node: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  progress?: number;
  state?: 'idle' | 'active' | 'done' | 'warn';
  mono?: boolean;
}> = ({ x, y, w = 200, h = 76, label, sub, progress = 1, state = 'idle', mono }) => {
  const p = springify(progress, SPRING.ENTER);
  const colour =
    state === 'active' ? T.accent : state === 'done' ? T.green : state === 'warn' ? T.amber : T.ink70;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 12,
        background: state === 'active' ? `${T.accent}1F` : T.card,
        border: `1.5px solid ${colour}${state === 'idle' ? '55' : 'aa'}`,
        boxShadow: state === 'active' ? `0 0 ${28 * p}px ${T.accent}44` : 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
        fontFamily: mono ? MONO : FONT,
      }}
    >
      <div style={{ fontSize: 25, fontWeight: 700, color: state === 'idle' ? T.ink : colour }}>
        {label}
      </div>
      {sub ? <div style={{ fontSize: 18, color: T.muted, fontFamily: MONO }}>{sub}</div> : null}
    </div>
  );
};

/** Horizontal or vertical arrow that draws itself. */
export const Arrow: React.FC<{
  from: [number, number];
  to: [number, number];
  progress?: number;
  color?: string;
  dashed?: boolean;
  label?: string;
}> = ({ from, to, progress = 1, color = T.ink70, dashed, label }) => {
  const p = interpolate(progress, [0, 1], [0, 1], clamp);
  const [x1, y1] = from;
  const [x2, y2] = to;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      <line
        x1={x1}
        y1={y1}
        x2={ex}
        y2={ey}
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray={dashed ? '8 7' : undefined}
        opacity={0.9}
      />
      {p > 0.92 ? (
        <g transform={`translate(${x2},${y2}) rotate(${angle})`}>
          <path d="M0,0 L-13,-6 L-13,6 Z" fill={color} opacity={0.9} />
        </g>
      ) : null}
      {label && p > 0.5 ? (
        <text
          x={(x1 + x2) / 2}
          y={(y1 + y2) / 2 - 12}
          fill={T.muted}
          fontSize={17}
          fontFamily={MONO}
          textAnchor="middle"
          opacity={(p - 0.5) * 2}
        >
          {label}
        </text>
      ) : null}
    </svg>
  );
};

/** Highlight ring that pulses on the node currently being narrated. */
export const Pulse: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  on: number; // 0..1 intensity
  color?: string;
}> = ({ x, y, w = 200, h = 76, on, color = T.accent }) => {
  if (on <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 8,
        top: y - 8,
        width: w + 16,
        height: h + 16,
        borderRadius: 16,
        border: `2px solid ${color}`,
        opacity: on * 0.85,
        boxShadow: `0 0 ${34 * on}px ${color}66`,
      }}
    />
  );
};

/** Two-column comparison — the backbone of contrast-type videos. */
export const Compare: React.FC<{
  left: { title: string; body: React.ReactNode; tone?: 'bad' | 'good' };
  right: { title: string; body: React.ReactNode; tone?: 'bad' | 'good' };
  x: number;
  y: number;
  w: number;
  h: number;
  progress?: number;
}> = ({ left, right, x, y, w, h, progress = 1 }) => {
  const p = interpolate(progress, [0, 1], [0, 1], clamp);
  const tone = (t?: 'bad' | 'good') => (t === 'bad' ? T.red : t === 'good' ? T.green : T.ink70);

  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', gap: 22 }}>
      {[left, right].map((col, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            borderRadius: 14,
            background: T.card,
            border: `1.5px solid ${tone(col.tone)}66`,
            padding: 24,
            opacity: interpolate(p, [0, 0.6 + i * 0.2], [0, 1], clamp),
            transform: `translateY(${(1 - p) * 16}px)`,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: '0.12em', color: tone(col.tone), marginBottom: 14 }}>
            {col.title}
          </div>
          <div style={{ fontSize: 26, color: T.ink, lineHeight: 1.5, fontFamily: FONT }}>{col.body}</div>
        </div>
      ))}
    </div>
  );
};

/** Vertical stack for layered concepts (call stack, cache tiers, protocol layers). */
export const Stack: React.FC<{
  x: number;
  y: number;
  w: number;
  layers: Array<{ label: string; sub?: string; color?: string }>;
  progress?: number;
  gap?: number;
}> = ({ x, y, w, layers, progress = 1, gap = 10 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap }}>
    {layers.map((l, i) => {
      const lp = interpolate(progress, [i / layers.length, (i + 1) / layers.length], [0, 1], clamp);
      return (
        <div
          key={i}
          style={{
            height: 62,
            borderRadius: 10,
            background: l.color ? `${l.color}1C` : T.card,
            border: `1.5px solid ${l.color ?? T.line}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 22px',
            opacity: lp,
            transform: `translateX(${(1 - lp) * -14}px)`,
            fontFamily: FONT,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 700, color: T.ink }}>{l.label}</span>
          {l.sub ? <span style={{ fontSize: 19, color: T.muted, fontFamily: MONO }}>{l.sub}</span> : null}
        </div>
      );
    })}
  </div>
);

/** Counter / value readout — the cheapest honest way to show change. */
export const Readout: React.FC<{
  x: number;
  y: number;
  label: string;
  value: string;
  accent?: string;
  progress?: number;
}> = ({ x, y, label, value, accent = T.accent, progress = 1 }) => {
  const p = interpolate(progress, [0, 1], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: '0.14em', color: T.muted }}>{label}</div>
      <div style={{ fontSize: 40, fontWeight: 800, color: accent, fontFamily: MONO, letterSpacing: '-0.02em' }}>
        {value}
      </div>
    </div>
  );
};
