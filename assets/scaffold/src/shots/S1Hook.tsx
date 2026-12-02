import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { Frame, Waveform, useRise } from '../components/ui';
import { MONO, T } from '../tokens';

const easeFn = Easing.bezier(0.22, 0.61, 0.24, 1);

/**
 * S1 钩子（4.5s）：克隆一个声音，不用传到任何服务器。
 * 右侧一条不断生长的波形——声音被"留在本机"的视觉隐喻。
 */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();

  const t1 = interpolate(f, [-8, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });
  const t2 = interpolate(f, [6, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });
  const waveP = interpolate(f, [4, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.33, 0, 0.2, 1),
  });
  const barP = interpolate(f, [30, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Frame tag="01 / 06">
      {/* 右侧：波形 + "本机" 标注 */}
      <div style={{ position: 'absolute', left: 850, top: 330, width: 800 }}>
        <Waveform width={800} height={260} bars={58} progress={waveP} color={T.wave} seed={5} />
        {/* 播放条 */}
        <div
          style={{
            marginTop: 30,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            opacity: barP,
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 27,
              background: T.accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 30px rgba(74,124,255,0.45)',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M8 5l12 7-12 7z" fill="#fff" />
            </svg>
          </div>
          <div style={{ flex: 1, height: 4, borderRadius: 2, background: T.line }}>
            <div
              style={{
                width: `${Math.min(100, waveP * 100)}%`,
                height: '100%',
                borderRadius: 2,
                background: T.wave,
              }}
            />
          </div>
          <div style={{ fontFamily: MONO, fontSize: 22, color: T.ink70 }}>
            0:0{Math.floor(waveP * 7)} / 0:07
          </div>
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: MONO,
            fontSize: 24,
            color: T.green,
            letterSpacing: '0.08em',
            opacity: interpolate(f, [56, 80], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          ● on your machine
        </div>
      </div>

      {/* 左侧标题 */}
      <div style={{ position: 'absolute', left: 110, top: 296, width: 800 }}>
        <div
          style={{
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 1.14,
            color: T.ink,
            opacity: t1,
            transform: `translateY(${(1 - t1) * 26}px)`,
          }}
        >
          克隆一个声音，
          <br />
          <span style={{ color: T.accent }}>不用传到服务器。</span>
        </div>
        <div
          style={{
            marginTop: 30,
            fontSize: 34,
            color: T.ink70,
            opacity: t2,
            transform: `translateY(${(1 - t2) * 14}px)`,
          }}
        >
          全部跑在你自己电脑上。
        </div>
      </div>
    </Frame>
  );
};
