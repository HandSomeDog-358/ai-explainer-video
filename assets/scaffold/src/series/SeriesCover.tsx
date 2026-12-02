import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT, MONO, S } from './tokens';

/**
 * 系列封面模板 · 每期只换 props，版式骨架不变。
 *
 * 【不变的骨架】深色底 / 系列角标位置 / 标题位置 / 星数位置 / 字体
 * 【每期可换】episode 期号 / title+titleAccent 标题 / subtitle 副标 /
 *             accent 强调色 / stat 星数 / visual 项目视觉
 *
 * 用法（横版）：
 *   <SeriesCover episode="EP.001" title="<标题>" titleAccent="<强调>"
 *     subtitle="<一句话副标，不换行>"
 *     accent="#FF6363" stat="<star 数>" visual={<MyVisual/>} />
 *
 * 竖版传 variant="v"。
 */

export type SeriesCoverProps = {
  episode: string;          // 'EP.001'
  title: string;            // 第一行，白色
  titleAccent: string;      // 第二行，强调色
  subtitle: string;         // 副标一句话
  accent?: string;          // 本期强调色，默认 S.accent
  stat?: string;            // 例 '11.2 万星'
  /** Series label in the badge. Set once per series. */
  series?: string;          // 例 'AI 科普'
  visual?: React.ReactNode; // 右侧/下方的项目视觉
  variant?: 'h' | 'v';
};

export const SeriesCover: React.FC<SeriesCoverProps> = ({
  episode,
  title,
  titleAccent,
  subtitle,
  accent = S.accent,
  stat,
  series,
  visual,
  variant = 'h',
}) => {
  const isH = variant === 'h';
  const titleSize = isH ? 176 : 168;
  const subSize = isH ? 42 : 40;

  /** 强调色的氛围光（半径/位置固定，只换色） */
  const glow = (pos: string, color: string, size: string, op: number, at: string) => (
    <AbsoluteFill
      style={{
        background: `radial-gradient(${size} at ${at}, ${color}${Math.round(op * 255).toString(16).padStart(2, '0')} 0%, ${S.bg}00 62%)`,
      }}
    />
  );

  return (
    <AbsoluteFill style={{ background: S.bg, fontFamily: FONT, overflow: 'hidden' }}>
      {/* 三团氛围光：色由 accent 派生，保证每期主色统一又不呆板 */}
      {glow('a', accent, isH ? '900px 640px' : '760px 620px', 0.2, isH ? '14% 2%' : '10% 2%')}
      {glow('b', '#4DA3FF', isH ? '880px 620px' : '720px 600px', 0.22, isH ? '94% 6%' : '92% 8%')}
      {glow('c', '#B388FF', isH ? '820px 600px' : '700px 580px', 0.17, isH ? '62% 104%' : '58% 106%')}

      {/* ── 项目视觉区：右侧（横）/ 下方（竖） ── */}
      <div
        style={{
          position: 'absolute',
          left: isH ? 950 : 110,
          top: isH ? 210 : 700,
          width: isH ? 900 : 860,
          height: isH ? 640 : 620,
          transform: isH ? 'scale(0.93)' : 'none',
          transformOrigin: 'left top',
        }}
      >
        {visual}
      </div>

      {/* ── 系列角标：位置固定，只换期号 ── */}
      <div
        style={{
          position: 'absolute',
          left: isH ? 110 : 90,
          top: isH ? 66 : 62,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontFamily: MONO,
          fontSize: isH ? 21 : 20,
          letterSpacing: '0.2em',
          color: S.series,
        }}
      >
        <span style={{ display: 'flex', gap: 5 }}>
          <span style={{ width: 7, height: 7, borderRadius: 4, background: accent }} />
          <span style={{ width: 7, height: 7, borderRadius: 4, background: S.muted }} />
          <span style={{ width: 7, height: 7, borderRadius: 4, background: S.muted }} />
        </span>
        <span style={{ color: S.ink70 }}>{series ?? 'AI 科普'}</span>
        <span style={{ opacity: 0.45 }}>·</span>
        <span>{episode}</span>
      </div>

      {/* ── 标题区 ── */}
      <div
        style={{
          position: 'absolute',
          left: isH ? 110 : 90,
          top: isH ? 300 : 190,
          width: isH ? 820 : 900,
        }}
      >
        <div
          style={{
            fontSize: titleSize,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.02,
            color: S.ink,
            textShadow: '0 10px 60px rgba(0,0,0,0.6)',
          }}
        >
          {title}
          <br />
          <span style={{ color: accent }}>{titleAccent}</span>
        </div>

        <div
          style={{
            marginTop: isH ? 34 : 28,
            fontSize: subSize,
            fontWeight: 600,
            color: S.ink70,
            lineHeight: 1.45,
            maxWidth: isH ? 800 : 880,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* ── 星数：位置固定（右下/底部），有值才显示 ── */}
      {stat ? (
        <div
          style={{
            position: 'absolute',
            left: isH ? 110 : 90,
            bottom: isH ? 62 : 58,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: MONO,
            fontSize: isH ? 26 : 24,
            color: S.muted,
            letterSpacing: '0.06em',
          }}
        >
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.4 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z"
              fill={accent}
              opacity="0.9"
            />
          </svg>
          <span style={{ color: S.ink70 }}>{stat}</span>
        </div>
      ) : null}

      {/* 右下角装饰光斑：位置固定，色随 accent */}
      <div
        style={{
          position: 'absolute',
          right: isH ? -140 : -120,
          top: 0,
          width: 460,
          height: 460,
          borderRadius: '50%',
          background: `conic-gradient(from 210deg, ${accent}38, #4DA3FF38, #FFD02E28, ${accent}38)`,
          filter: 'blur(70px)',
          opacity: 0.9,
        }}
      />
    </AbsoluteFill>
  );
};
