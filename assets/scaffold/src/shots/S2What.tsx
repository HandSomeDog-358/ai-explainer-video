import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { Frame, useRise } from '../components/ui';
import { MONO, T } from '../tokens';

const easeFn = Easing.bezier(0.22, 0.61, 0.24, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * S2 是什么（5s）—— 界面全部由代码画出，不使用任何截图。
 *
 * 每一拍都有可命名的可见事件：
 *   - 侧栏三条记录错时滑入
 *   - 三个数字从 0 滚到目标值
 *   - 折线从左到右被"画"出来（stroke-dashoffset）
 *   - 窗口整体缓慢推近
 *
 * 换成自己的产品时：改 ROWS / STATS 的文案与数值，别换结构。
 */

const ROWS = [
  { name: '<条目一>', meta: 'ready', color: T.green },
  { name: '<条目二>', meta: 'processing', color: T.accent },
  { name: '<条目三>', meta: 'queued', color: T.muted },
];

const STATS = [
  { label: '<指标一>', to: 126 },
  { label: '<指标二>', to: 48 },
  { label: '<指标三>', to: 7 },
];

/** 折线：按点数生成路径，再用 dashoffset 逐帧"画"出来 */
const Sparkline: React.FC<{ p: number }> = ({ p }) => {
  const pts = [18, 34, 28, 46, 40, 58, 52, 72, 66, 88];
  const d = pts
    .map((y, i) => `${i === 0 ? 'M' : 'L'} ${(i / (pts.length - 1)) * 100} ${100 - y}`)
    .join(' ');
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: 150 }}>
      <path
        d={d}
        fill="none"
        stroke={T.accent}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={320}
        strokeDashoffset={320 * (1 - p)}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

export const S2What: React.FC = () => {
  const f = useCurrentFrame();
  const winIn = interpolate(f, [-16, 12], [0, 1], { ...clamp, easing: easeFn });
  const cam = interpolate(f, [0, 150], [1, 1.035], clamp);
  const spark = interpolate(f, [36, 96], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });

  return (
    <Frame tag="02 / 06">
      {/* 左侧：数字 + 定位 */}
      <div style={{ position: 'absolute', left: 120, top: 238, width: 520 }}>
        <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: '0.2em', color: T.muted, ...useRise(-6) }}>
          GITHUB STARS
        </div>
        <div
          style={{
            fontSize: 122,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            color: T.ink,
            marginTop: 8,
            ...useRise(-4, { dist: 20, dur: 24 }),
          }}
        >
          {Math.round(116677 * interpolate(f, [2, 34], [0, 1], clamp)).toLocaleString('en-US')}
        </div>
        <div style={{ marginTop: 14, fontSize: 30, color: T.accent, fontFamily: MONO, ...useRise(10, { dist: 12 }) }}>
          {'<一句话定位>'}
        </div>
        <div style={{ marginTop: 30, fontSize: 34, lineHeight: 1.6, color: T.ink70, ...useRise(20, { dist: 16, dur: 24 }) }}>
          {'<它替观众解决的那件事>'}
        </div>
      </div>

      {/* 右侧：代码重建的产品窗口 */}
      <div
        style={{
          position: 'absolute',
          left: 700,
          top: 210,
          width: 1100,
          height: 720,
          borderRadius: 16,
          background: T.card,
          border: `1.5px solid ${T.line}`,
          boxShadow: '0 44px 110px rgba(0,0,0,0.76)',
          overflow: 'hidden',
          opacity: winIn,
          transform: `scale(${cam}) translateY(${(1 - winIn) * 20}px)`,
          transformOrigin: '50% 40%',
        }}
      >
        <div
          style={{
            height: 44,
            background: T.cardHi,
            borderBottom: `1px solid ${T.line}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            paddingLeft: 18,
          }}
        >
          {['#FF5F56', '#FFBD2E', '#27C93F'].map((c) => (
            <span key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c, opacity: 0.75 }} />
          ))}
          <span style={{ marginLeft: 16, fontFamily: MONO, fontSize: 16, color: T.muted }}>{'<产品名>'}</span>
        </div>

        <div style={{ display: 'flex', height: 676 }}>
          <div style={{ width: 350, borderRight: `1px solid ${T.line}`, padding: '20px 16px' }}>
            <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: '0.16em', color: T.muted, paddingLeft: 6 }}>ITEMS</div>
            {ROWS.map((r, i) => {
              const p = interpolate(f, [8 + i * 10, 26 + i * 10], [0, 1], { ...clamp, easing: easeFn });
              return (
                <div
                  key={r.name}
                  style={{
                    marginTop: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: i === 1 ? `${T.accent}18` : 'transparent',
                    border: `1px solid ${i === 1 ? `${T.accent}55` : 'transparent'}`,
                    opacity: p,
                    transform: `translateX(${(1 - p) * -20}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 4,
                        background: r.color,
                        opacity: i === 1 ? 0.6 + 0.4 * Math.sin(f / 6) : 1,
                      }}
                    />
                    <span style={{ fontSize: 21, color: T.ink, fontWeight: 600 }}>{r.name}</span>
                  </div>
                  <div style={{ marginTop: 6, marginLeft: 16, fontFamily: MONO, fontSize: 13, color: r.color, letterSpacing: '0.1em' }}>
                    {r.meta}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ flex: 1, padding: '22px 26px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: T.ink }}>{'<条目二>'}</div>

            <div style={{ marginTop: 18, display: 'flex', gap: 14 }}>
              {STATS.map((s, i) => {
                const p = interpolate(f, [16 + i * 8, 44 + i * 8], [0, 1], { ...clamp, easing: easeFn });
                return (
                  <div
                    key={s.label}
                    style={{
                      flex: 1,
                      padding: '14px 16px',
                      borderRadius: 12,
                      background: T.cardHi,
                      opacity: p,
                      transform: `translateY(${(1 - p) * 14}px)`,
                    }}
                  >
                    <div style={{ fontFamily: MONO, fontSize: 14, color: T.muted, letterSpacing: '0.1em' }}>{s.label}</div>
                    <div style={{ marginTop: 6, fontSize: 38, fontWeight: 800, color: T.ink }}>{Math.round(s.to * p)}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 20, flex: 1, borderRadius: 12, border: `1px solid ${T.line}`, padding: '16px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: MONO, fontSize: 15, color: T.muted, letterSpacing: '0.12em' }}>TREND</span>
                <span style={{ fontFamily: MONO, fontSize: 15, color: T.green }}>+{Math.round(18 * spark)}%</span>
              </div>
              <Sparkline p={spark} />
            </div>

            <div
              style={{
                marginTop: 14,
                height: 58,
                borderRadius: 12,
                border: `1px solid ${T.line}`,
                background: T.cardHi,
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 18,
                gap: 10,
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 18, color: T.muted }}>{'<输入框占位>'}</span>
              <span style={{ width: 2, height: 20, background: T.accent, opacity: Math.sin(f / 5) > 0 ? 0.9 : 0.15 }} />
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
};
