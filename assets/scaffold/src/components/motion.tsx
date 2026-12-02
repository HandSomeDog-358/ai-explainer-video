import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { FONT, MONO, T } from '../tokens';

/**
 * Motion primitives — the spatial layer.
 *
 * `diagram.tsx` holds static structure (boxes, arrows, stacks).
 * This file holds movement: camera, panels, dispersal, flow.
 *
 * All take `progress` 0→1 (or derive it from the frame) so they stay
 * deterministic and seekable — required for frame-accurate rendering.
 */

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.33, 0, 0.2, 1);

/**
 * Run a 0→1 progress value through a spring curve.
 *
 * Why: bezier easing reads mechanical because velocity starts and stops
 * abruptly. A spring has inertia — it arrives, settles, and on some configs
 * overshoots slightly. That single change is most of the difference between
 * "clean" and "alive".
 *
 * The public components still take `progress` 0→1, so call sites don't change.
 * Pick the config by intent:
 *   ENTER   — things appearing (slight overshoot is welcome)
 *   SETTLE  — things sliding into place (no overshoot, must not misalign)
 *   BURST   — spreading (accelerate then decelerate, never bounce)
 */
export const SPRING = {
  ENTER: { damping: 16, mass: 0.7, stiffness: 130 },
  SETTLE: { damping: 26, mass: 0.9, stiffness: 150 },
  BURST: { damping: 200, mass: 1, stiffness: 120 },
} as const;

export const springify = (
  progress: number,
  config: { damping: number; mass: number; stiffness: number } = SPRING.ENTER,
  durationInFrames = 30,
): number =>
  spring({
    frame: interpolate(progress, [0, 1], [0, durationInFrames], clamp),
    fps: 30,
    config,
  });

/** Camera push: wraps children, dollies in toward a point. Gives flat layouts depth. */
export const CameraPush: React.FC<{
  children: React.ReactNode;
  progress: number;          // 0 → 1
  from?: number;             // start scale
  to?: number;               // end scale
  origin?: string;           // '50% 50%' — the point you push toward
  drift?: [number, number];  // optional pan in px at the end
}> = ({ children, progress, from = 1, to = 1.18, origin = '50% 50%', drift = [0, 0] }) => {
  const p = springify(progress, SPRING.SETTLE);
  const s = from + (to - from) * p;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `scale(${s}) translate(${drift[0] * p}px, ${drift[1] * p}px)`,
        transformOrigin: origin,
      }}
    >
      {children}
    </div>
  );
};

/** Drawer: a panel slides in from an edge, with a scrim behind it. */
export const Drawer: React.FC<{
  open: number;              // 0 closed → 1 open
  side?: 'right' | 'left' | 'bottom';
  width?: number;
  height?: number;
  children: React.ReactNode;
  title?: string;
  accent?: string;
}> = ({ open, side = 'right', width = 520, height = 420, children, title, accent = T.accent }) => {
  const p = springify(open, SPRING.SETTLE);
  const offset =
    side === 'right' ? width : side === 'left' ? -width : height;

  const pos: React.CSSProperties =
    side === 'right'
      ? { right: 0, top: 0, bottom: 0, width }
      : side === 'left'
        ? { left: 0, top: 0, bottom: 0, width }
        : { left: 0, right: 0, bottom: 0, height };

  return (
    <>
      {/* scrim */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(8,7,11,0.62)',
          opacity: p * 0.85,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          ...pos,
          background: T.bg2,
          borderLeft: side === 'right' ? `1px solid ${T.line}` : undefined,
          borderRight: side === 'left' ? `1px solid ${T.line}` : undefined,
          borderTop: side === 'bottom' ? `1px solid ${T.line}` : undefined,
          boxShadow: '0 0 80px rgba(0,0,0,0.8)',
          transform: side === 'bottom' ? `translateY(${(1 - p) * offset}px)` : `translateX(${(1 - p) * (side === 'right' ? offset : -offset)}px)`,
          padding: 30,
          fontFamily: FONT,
        }}
      >
        {title ? (
          <div
            style={{
              fontFamily: MONO,
              fontSize: 19,
              letterSpacing: '0.16em',
              color: accent,
              marginBottom: 18,
            }}
          >
            {title}
          </div>
        ) : null}
        <div style={{ opacity: p }}>{children}</div>
      </div>
    </>
  );
};

/** Burst: points radiate from a centre. Use for "spreads / broadcasts / fans out". */
export const Burst: React.FC<{
  cx: number;
  cy: number;
  progress: number;
  count?: number;
  radius?: number;
  color?: string;
  spread?: number;           // degrees; 360 = full circle
  rotate?: number;           // rotation offset
  dot?: number;              // dot size
  lines?: boolean;           // draw trails instead of dots
}> = ({
  cx,
  cy,
  progress,
  count = 18,
  radius = 220,
  color = T.accent,
  spread = 360,
  rotate = 0,
  dot = 6,
  lines = false,
}) => {
  const p = springify(progress, SPRING.BURST);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = ((i / count) * spread + rotate) * (Math.PI / 180);
        const stagger = interpolate(p, [i / count * 0.5, 0.5 + i / count * 0.5], [0, 1], clamp);
        const r = radius * stagger;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        const o = stagger * (lines ? 0.55 : 0.9);
        return lines ? (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke={color}
            strokeWidth={2}
            opacity={o}
          />
        ) : (
          <circle key={i} cx={x} cy={y} r={dot} fill={color} opacity={o} />
        );
      })}
    </svg>
  );
};

/** Converge: points travel inward to a centre. The inverse of Burst. */
export const Converge: React.FC<{
  cx: number;
  cy: number;
  progress: number;
  count?: number;
  radius?: number;
  color?: string;
}> = ({ cx, cy, progress, count = 14, radius = 240, color = T.wave }) => {
  const p = springify(progress, SPRING.BURST);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const r = radius * (1 - p * 0.92);
        return (
          <circle
            key={i}
            cx={cx + Math.cos(angle) * r}
            cy={cy + Math.sin(angle) * r}
            r={5}
            fill={color}
            opacity={0.2 + p * 0.7}
          />
        );
      })}
    </svg>
  );
};

/** Stream: packets travel along a path. Use for requests, tokens, queue messages. */
export const Stream: React.FC<{
  path: Array<[number, number]>;
  progress: number;
  count?: number;
  color?: string;
  size?: number;
  trail?: number;            // how many trailing dots per packet
}> = ({ path, progress, count = 3, color = T.accent, size = 9, trail = 4 }) => {
  const p = interpolate(progress, [0, 1], [0, 1], clamp);

  // sample the polyline at t ∈ [0,1]
  const at = (t: number): [number, number] => {
    const segs = path.length - 1;
    const scaled = Math.min(0.9999, Math.max(0, t)) * segs;
    const i = Math.floor(scaled);
    const local = scaled - i;
    const [x1, y1] = path[i];
    const [x2, y2] = path[i + 1];
    return [x1 + (x2 - x1) * local, y1 + (y2 - y1) * local];
  };

  const d = path.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`).join(' ');

  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
      <path d={d} fill="none" stroke={T.line} strokeWidth={3} strokeLinecap="round" />
      {Array.from({ length: count }).map((_, i) => {
        const t = (p * 1.6 + i / count) % 1;
        return (
          <g key={i}>
            {Array.from({ length: trail }).map((__, k) => {
              const tt = Math.max(0, t - k * 0.022);
              const [x, y] = at(tt);
              return (
                <circle
                  key={k}
                  cx={x}
                  cy={y}
                  r={size * (1 - k * 0.18)}
                  fill={color}
                  opacity={(1 - k / trail) * 0.9}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

/** Scan: a light band sweeps across, brightening whatever it passes. */
export const Scan: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  progress: number;
  vertical?: boolean;
  color?: string;
}> = ({ x, y, w, h, progress, vertical = false, color = T.accent }) => {
  const p = interpolate(progress, [0, 1], [0, 1], clamp);
  const band = vertical ? { width: w, height: 70 } : { width: 70, height: h };
  const bx = vertical ? x : x + (w - 70) * p;
  const by = vertical ? y + (h - 70) * p : y;
  const fade = Math.sin(p * Math.PI);

  return (
    <div
      style={{
        position: 'absolute',
        left: bx,
        top: by,
        ...band,
        background: `linear-gradient(${vertical ? 180 : 90}deg, transparent, ${color}55, transparent)`,
        opacity: fade * 0.9,
        pointerEvents: 'none',
      }}
    />
  );
};

/** FlipCard: 3D flip between two faces. Use for "before → after" of one object. */
export const FlipCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  progress: number;          // 0 front, 1 back
  front: React.ReactNode;
  back: React.ReactNode;
}> = ({ x, y, w, h, progress, front, back }) => {
  const p = springify(progress, SPRING.SETTLE);
  const angle = p * 180;
  const showBack = p > 0.5;

  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1200 }}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${angle}deg)`,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            borderRadius: 14,
            background: T.card,
            border: `1.5px solid ${T.line}`,
            display: showBack ? 'none' : 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {front}
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            borderRadius: 14,
            background: `${T.accent}14`,
            border: `1.5px solid ${T.accent}88`,
            display: showBack ? 'flex' : 'none',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {back}
        </div>
      </div>
    </div>
  );
};

/** Spotlight: dims everything except a circle. Use to isolate one stage of a flow. */
export const Spotlight: React.FC<{
  cx: number;
  cy: number;
  radius: number;
  open: number;              // 0 no dim → 1 full dim outside
}> = ({ cx, cy, radius, open }) => {
  const p = interpolate(open, [0, 1], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle ${radius}px at ${cx}px ${cy}px, transparent 0%, transparent 55%, rgba(8,7,11,${0.86 * p}) 100%)`,
        pointerEvents: 'none',
      }}
    />
  );
};
