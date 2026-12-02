import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { KnowledgeSymbol, KnowledgeVisual } from '../story';
import { CONCEPT as c, FONT } from '../tokens';
import { TIMELINE } from '../timeline';
import { springify } from '../components/motion';

const inkPaths: Record<KnowledgeSymbol, string> = {
  question: 'M38 38 C38 22 66 22 66 39 C66 50 51 50 51 61 M51 74 h.1',
  spark: 'M50 22 Q56 45 78 50 Q56 56 50 78 Q44 56 22 50 Q44 45 50 22Z',
  book: 'M50 34 Q40 26 24 29 V66 Q40 63 50 72 Q60 63 76 66 V29 Q60 26 50 34 V72',
  search: 'M58 58 L75 75 M63 46 A17 17 0 1 1 29 46 A17 17 0 1 1 63 46Z',
  check: 'M30 51 L44 65 L72 36',
  warning: 'M50 34 V57 M50 68 h.1',
};

const SymbolMark: React.FC<{ symbol: KnowledgeSymbol; size: number }> = ({ symbol, size }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
    {symbol === 'warning' ? <path d="M50 7 L96 86 Q98 92 90 92 H10 Q2 92 4 86Z" fill="#F4DEC1" />
      : symbol === 'spark' ? <path d="M50 3 L97 50 L50 97 L3 50Z" fill="#EADFCB" />
      : <circle cx="50" cy="50" r="47" fill={c.tint} />}
    <path d={inkPaths[symbol]} fill="none" stroke={c.active} strokeWidth="6"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const KnowledgeShot: React.FC<{ visual: KnowledgeVisual; shotStart: number }> = ({ visual, shotStart }) => {
  const frame = useCurrentFrame();
  const reveal = (at: number, length = 12) => interpolate(frame, [at, at + length], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  const pop = (at: number): React.CSSProperties => {
    const spring = springify(reveal(at, 19));
    return {
      opacity: reveal(at, 7),
      transform: `translateY(${(1 - spring) * 42}px) scale(${0.72 + spring * 0.28})`,
    };
  };

  if (visual.kind === 'retrieval') {
    const cue = (key: string) => {
      const line = TIMELINE.vo.find((item) => item.key === key);
      if (!line) throw new Error(`找不到检索图解的口播键 ${key}`);
      return line.from - shotStart;
    };
    const cardXs = [240, 535, 830];
    const search = cue(visual.searchCue);
    const answerAt = cue(visual.answerCue);
    const scan = reveal(search + 12, 20);
    const selected = reveal(search + 31, 8);
    const transfer = reveal(answerAt, 19);
    const matchX = cardXs[visual.match];
    const lensX = 190 + (matchX - 190) * scan;
    return (
      <AbsoluteFill style={{ background: c.paper, color: c.ink, fontFamily: FONT, padding: '92px 115px' }}>
        <div style={{ fontSize: 86, fontWeight: 800, ...pop(0), transformOrigin: 'left center' }}>{visual.question}</div>
        {visual.sources.map((source, index) => {
          const active = index === visual.match && selected > 0;
          return (
            <div key={index} style={{
              position: 'absolute', left: cardXs[index] - 118, top: 328, width: 236,
              textAlign: 'center', ...pop(search + index * 5),
            }}>
              <svg aria-hidden="true" width="152" height="170" viewBox="0 0 152 170">
                <path d="M18 4 H99 L140 44 V152 Q140 165 127 165 H18 Q5 165 5 152 V18 Q5 4 18 4Z"
                  fill={active ? c.tint : c.surface} stroke={active ? c.active : c.rule} strokeWidth="5" />
                <path d="M99 4 V44 H140 M34 70 H109 M34 96 H109 M34 122 H84" fill="none"
                  stroke={active ? c.active : c.secondary} strokeWidth="5" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: 52, fontWeight: 720, color: active ? c.active : c.ink }}>{source}</div>
            </div>
          );
        })}
        <div style={{
          position: 'absolute', left: lensX - 64, top: 220 + 82 * scan, ...pop(search + 9),
          opacity: reveal(search + 9, 7) * (1 - reveal(answerAt)),
        }}><SymbolMark symbol="search" size={128} /></div>
        <svg aria-hidden="true" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
          <path d={`M${matchX} 575 Q${matchX} 650 ${matchX + 170} 650 H1100 Q1170 650 1170 560`}
            fill="none" stroke={c.active} strokeWidth="5" strokeLinecap="round"
            pathLength="1" strokeDasharray="1" strokeDashoffset={1 - transfer} opacity={transfer} />
        </svg>
        <div style={{ position: 'absolute', left: 1230, right: 102, top: 305, ...pop(answerAt + 11) }}>
          <SymbolMark symbol="check" size={150} />
          <div style={{ color: c.secondary, fontSize: 49, marginTop: 18 }}>根据资料回答</div>
          <div style={{ fontSize: 74, fontWeight: 800, marginTop: 12 }}>{visual.answer}</div>
        </div>
        <div style={{
          position: 'absolute', left: 115 + 1115 * transfer, right: 94, top: 748 - 64 * transfer,
          fontSize: 56, fontWeight: 740, color: c.active, opacity: selected,
        }}>{visual.evidence}</div>
      </AbsoluteFill>
    );
  }

  if (visual.kind === 'statement') {
    return (
      <AbsoluteFill style={{
        background: c.paper, color: c.ink, fontFamily: FONT, padding: '120px 115px 200px',
        display: 'flex', justifyContent: 'center',
      }}>
        <div style={{ width: visual.symbol ? 1120 : '100%' }}>
          <div style={{ fontSize: 110, fontWeight: 800, lineHeight: 1.12 }}>{visual.title}</div>
          {visual.detail && <div style={{ marginTop: 43, color: c.active, fontSize: 72, fontWeight: 650 }}>{visual.detail}</div>}
        </div>
        {visual.symbol && (
          <div style={{ position: 'absolute', left: 1300, top: 292, ...pop(7) }}>
            <SymbolMark symbol={visual.symbol} size={390} />
          </div>
        )}
      </AbsoluteFill>
    );
  }

  const hasSymbols = visual.cards.some((card) => card.symbol);
  return (
    <AbsoluteFill style={{ background: c.paper, color: c.ink, fontFamily: FONT, padding: hasSymbols ? '105px 115px' : '185px 115px' }}>
      <div style={{ fontSize: 100, fontWeight: 800 }}>{visual.title}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${visual.cards.length}, 1fr)`, gap: 35, marginTop: 100 }}>
        {visual.cards.map((card, index) => (
          <div key={index}>
            {hasSymbols && (
              <div style={{ height: 220, ...pop(7 + index * 8) }}>
                {card.symbol && <SymbolMark symbol={card.symbol} size={220} />}
              </div>
            )}
            <div style={{ color: c.secondary, fontSize: 54, fontWeight: 650, marginTop: hasSymbols ? 30 : 0 }}>{card.label}</div>
            <div style={{ marginTop: 10, fontSize: 73, fontWeight: 780 }}>{card.text}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
