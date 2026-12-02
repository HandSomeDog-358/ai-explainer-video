import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CONCEPT_PREVIEW as demo } from '../story';
import { CONCEPT as c, FONT } from '../tokens';

const docs = ['空间导览', '开放时间', '借阅须知'];
const move = (frame: number, start: number, length: number) =>
  interpolate(frame, [start, start + length], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });

// Supply local cue starts when using this visual inside another episode.
export const S3Concept: React.FC<{ searchAt?: number; answerAt?: number }> = ({
  searchAt = demo.search.at, answerAt = demo.answer.at,
}) => {
  const f = useCurrentFrame();
  const dock = move(f, searchAt, 13);
  const transfer = move(f, answerAt, 17);
  return (
    <AbsoluteFill style={{ background: c.paper, color: c.ink, fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 72, left: 110, fontSize: 34, color: c.secondary }}>人工智能知识　/　检索增强生成</div>
      <div style={{ position: 'absolute', left: 110, right: 110, top: 142, borderTop: '2px solid ' + c.rule }} />
      <div style={{ position: 'absolute', left: 110, top: 204 + 118 * (1 - dock),
        fontSize: 76, fontWeight: 750, transformOrigin: 'top left', transform: `scale(${1 - 0.22 * dock})` }}>
        周六，图书馆几点闭馆？
      </div>
      <div style={{ position: 'absolute', left: 110, top: 370, fontSize: 34, color: c.secondary, opacity: dock }}>馆内资料</div>
      {docs.map((title, i) => {
        const appear = move(f, searchAt + 2 + i * 3, 10);
        const active = i === 1 && f >= searchAt + 10;
        return (
          <div key={title} style={{
            position: 'absolute', left: 110, top: 439 + i * 104, width: 650, height: 86,
            boxSizing: 'border-box', padding: '13px 32px', borderRadius: 14,
            border: '2px solid ' + (active ? c.active : c.rule), background: active ? c.tint : c.surface,
            fontSize: 42, color: active ? c.active : c.ink, opacity: appear,
            transform: `translateY(${14 * (1 - appear)}px)`,
          }}>{title}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 960, top: 368, opacity: transfer }}>
        <div style={{ color: c.secondary, fontSize: 34 }}>根据资料回答</div>
        <div style={{ marginTop: 32, fontSize: 72, fontWeight: 730 }}>下午六点闭馆。</div>
        <div style={{ marginTop: 48, color: c.secondary, fontSize: 32 }}>依据 · 开放时间</div>
      </div>
      <div style={{ position: 'absolute', left: 404 + transfer * 556, top: 564 + transfer * 74,
        fontSize: 34 + transfer * 12, fontWeight: 600, color: c.active,
        opacity: move(f, searchAt + 10, 5) }}>周六开放至十八时。</div>
    </AbsoluteFill>
  );
};

export const ConceptDemo: React.FC = () => (
  <AbsoluteFill>
    <S3Concept />
    {[demo.search, demo.answer].map((line) => (
      <Sequence key={line.audio} from={line.at} durationInFrames={line.frames}>
        <Audio src={staticFile(line.audio)} />
        <div style={{ position: 'absolute', bottom: 64, width: '100%', textAlign: 'center',
          fontFamily: FONT, fontSize: 62, fontWeight: 600, color: c.ink }}>{line.text}</div>
      </Sequence>
    ))}
  </AbsoluteFill>
);
