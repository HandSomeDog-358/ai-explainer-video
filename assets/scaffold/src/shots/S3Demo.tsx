import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { Frame } from '../components/ui';
import { TIMELINE } from '../timeline';
import { splitLine } from '../vo';
import { MONO, T } from '../tokens';

const easeFn = Easing.bezier(0.22, 0.61, 0.24, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// The second subtitle block can point out the detail to inspect.
const focusFrame = (key: string, fallback: number) => {
  const line = TIMELINE.vo.find((v) => v.key === key);
  return line ? (splitLine(line)[1]?.from ?? line.from) : fallback;
};
const demoStart = TIMELINE.starts.demo;
const stationTwo = TIMELINE.vo.find((v) => v.key === 'demo2')?.from ?? demoStart + 142;
const firstFocus = focusFrame('demo1', demoStart);
const secondFocus = focusFrame('demo2', stationTwo);

/**
 * S3 演示（9.5s）两站，界面全部由代码画出 —— 没有截图。
 *
 * 站1：输入 → 列表筛选 → 计数变化（打字、行淡出、计数翻转，三个可见事件）
 * 站2：待确认 → 按下 → 已确认 → 收起并跑进度（状态翻转是这一拍的论点）
 *
 * 每拍只演口播动词对应的那一步：说"要问你一句"就停在已确认前的按钮态，
 * 说"允许后才动"才补上收起与进度。
 */

const ROWS = ['<条目甲>', '<条目乙>', '<条目丙>', '<条目丁>', '<条目戊>'];
const QUERY = 'ab';

const StationOne: React.FC<{ f: number }> = ({ f }) => {
  const inP = interpolate(f, [-14, 10], [0, 1], { ...clamp, easing: easeFn });
  const typed = QUERY.slice(0, Math.floor(interpolate(f, [22, 46], [0, QUERY.length], clamp)));
  const filtered = interpolate(f, [52, 74], [0, 1], { ...clamp, easing: easeFn });
  const kept = 5 - 3 * filtered;
  const countP = interpolate(f, [56, 78], [0, 1], { ...clamp, easing: easeFn });

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 300,
          top: 150,
          width: 1320,
          height: 700,
          borderRadius: 16,
          background: T.card,
          border: `1.5px solid ${T.line}`,
          boxShadow: '0 44px 110px rgba(0,0,0,0.76)',
          opacity: inP,
          transform: `translateY(${(1 - inP) * 24}px)`,
          padding: '26px 30px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 搜索框：真的在打字 */}
        <div
          style={{
            height: 66,
            borderRadius: 12,
            border: `1.5px solid ${typed ? T.accent : T.line}`,
            background: T.cardHi,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 20,
            gap: 10,
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 22, color: T.muted }}>{'>'}</span>
          <span style={{ fontFamily: MONO, fontSize: 24, color: T.ink }}>{typed}</span>
          <span
            style={{
              width: 2,
              height: 24,
              background: T.accent,
              opacity: typed.length < QUERY.length || Math.sin(f / 5) > 0 ? 0.9 : 0.1,
            }}
          />
          <span style={{ marginLeft: 'auto', marginRight: 20, fontFamily: MONO, fontSize: 18, color: T.muted }}>
            {Math.round(kept)} / 5
          </span>
        </div>

        {/* 列表：筛选时行往下走并淡出 */}
        <div style={{ marginTop: 18, flex: 1 }}>
          {ROWS.map((r, i) => {
            const appear = interpolate(f, [4 + i * 6, 20 + i * 6], [0, 1], { ...clamp, easing: easeFn });
            const dropFade = interpolate(f, [52 + i * 4, 68 + i * 4], [1, 0], clamp);
            const p = appear * dropFade;
            const keep = i === 1 || i === 3;
            if (filtered > 0.9 && !keep) return null;
            return (
              <div
                key={r}
                style={{
                  height: 74,
                  marginBottom: 12,
                  borderRadius: 12,
                  border: `1px solid ${keep && countP > 0.5 ? `${T.accent}66` : T.line}`,
                  background: keep && countP > 0.5 ? `${T.accent}12` : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 22,
                  opacity: p,
                  transform: `translateY(${(1 - appear) * 16 + (1 - dropFade) * 10}px) scale(${1 - (1 - dropFade) * 0.02})`,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: keep && countP > 0.5 ? T.accent : T.muted,
                    marginRight: 16,
                  }}
                />
                <span style={{ fontSize: 26, color: T.ink }}>{r}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

const StationTwo: React.FC<{ f: number }> = ({ f }) => {
  const inP = interpolate(f, [-14, 10], [0, 1], { ...clamp, easing: easeFn });
  const card = interpolate(f, [18, 40], [0, 1], { ...clamp, easing: easeFn });
  const tap = interpolate(f, [52, 68], [0, 1], { ...clamp, easing: easeFn });
  const done = interpolate(f, [62, 78], [0, 1], { ...clamp, easing: easeFn });
  const collapse = interpolate(f, [82, 100], [0, 1], { ...clamp, easing: easeFn });
  const progress = interpolate(f, [92, 143], [0, 1], clamp);

  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 250, width: 800, opacity: inP }}>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: '0.2em', color: T.amber }}>{'<状态标签>'}</div>
        <div style={{ marginTop: 16, fontSize: 60, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.26, color: T.ink }}>
          {'<这一拍要观众相信的那句话>'}
        </div>
        <div style={{ marginTop: 24, fontSize: 28, color: T.ink70, lineHeight: 1.6 }}>{'<补充一句边界或条件>'}</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1010,
          top: 180,
          width: 560,
          borderRadius: 18,
          background: T.card,
          border: `1.5px solid ${done > 0.5 ? T.green : T.line}`,
          boxShadow: `0 40px 100px rgba(0,0,0,0.76), 0 0 ${30 * done}px ${T.green}44`,
          padding: 26,
          opacity: inP * (1 - collapse * 0.15),
          transform: `translateY(${(1 - inP) * 24 + (1 - card) * 20 - collapse * 8}px) scale(${1 - collapse * 0.03})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 5,
              background: done > 0.5 ? T.green : T.amber,
              opacity: 0.7 + 0.3 * Math.sin(f / 5),
            }}
          />
          <span style={{ fontFamily: MONO, fontSize: 15, letterSpacing: '0.12em', color: done > 0.5 ? T.green : T.amber }}>
            {done > 0.5 ? 'CONFIRMED' : 'NEEDS CONFIRMATION'}
          </span>
        </div>

        <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700, color: T.ink, lineHeight: 1.35 }}>{'<要做的那件事>'}</div>
        <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 20, color: T.accentHi }}>{'<命令或参数>'}</div>

        <div style={{ position: 'relative', marginTop: 22 }}>
          <div
            style={{
              height: 54,
              borderRadius: 11,
              background: done > 0.5 ? T.green : T.accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontSize: 24,
              fontWeight: 700,
              color: done > 0.5 ? '#0B1A12' : '#fff',
              transform: `scale(${1 - 0.05 * Math.sin(tap * Math.PI)})`,
            }}
          >
            {done > 0.5 ? '已确认' : '<确认按钮>'}
          </div>
          {tap > 0 && tap < 1 ? (
            <span
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 72,
                height: 72,
                marginLeft: -36,
                marginTop: -36,
                borderRadius: 36,
                border: '3px solid rgba(255,255,255,0.9)',
                opacity: (1 - tap) * 0.9,
                transform: `scale(${1 + tap * 1.5})`,
              }}
            />
          ) : null}
        </div>

        <div
          style={{
            marginTop: 12,
            height: 46,
            borderRadius: 11,
            border: `1px solid ${T.line}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            color: T.ink70,
            opacity: 1 - done * 0.5,
          }}
        >
          {'<取消>'}
        </div>
      </div>

      {/* 确认后：跑起来 */}
      <div style={{ position: 'absolute', left: 1010, top: 470, width: 560, opacity: collapse }}>
        <div style={{ borderRadius: 14, background: `${T.green}12`, border: `1px solid ${T.green}44`, padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: T.green, opacity: 0.6 + 0.4 * Math.sin(f / 4) }} />
            <span style={{ fontFamily: MONO, fontSize: 16, color: T.green }}>running…</span>
          </div>
          <div style={{ marginTop: 12, height: 6, borderRadius: 3, background: `${T.green}22`, overflow: 'hidden' }}>
            <div style={{ width: `${progress * 100}%`, height: '100%', background: T.green, opacity: 0.9 }} />
          </div>
        </div>
      </div>
    </>
  );
};

export const S3Demo: React.FC = () => {
  const f = useCurrentFrame();
  const absolute = demoStart + f;
  const isFirst = absolute < stationTwo;
  const local = isFirst ? f : absolute - stationTwo;

  return (
    <Frame tag="03 / 06">
      {isFirst ? <StationOne f={local} /> : <StationTwo f={local} />}

      {/* 站点进度 */}
      <div style={{ position: 'absolute', right: 120, top: 132, display: 'flex', gap: 8 }}>
        {[0, 1].map((i) => {
          const idx = isFirst ? 0 : 1;
          return (
            <div
              key={i}
              style={{
                width: 5,
                height: 40,
                borderRadius: 3,
                background: i <= idx ? T.accent : T.line,
                opacity: i === idx ? 1 : i < idx ? 0.5 : 0.8,
              }}
            />
          );
        })}
      </div>
    </Frame>
  );
};
