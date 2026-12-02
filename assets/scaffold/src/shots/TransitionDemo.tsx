import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Series, type StoryShot } from '../components/transition';
import { FONT, MONO, T } from '../tokens';

/**
 * Transition sampler — five cards, four different transitions.
 * Open the `TransitionDemo` composition in the Studio to feel each cut.
 *
 * Use this to pick a transition *language* for the series, then apply the same
 * one consistently. Mixing slide / flip / clock per episode destroys recognition.
 */

const Card: React.FC<{ n: string; title: string; hue: string }> = ({ n, title, hue }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: T.bg, fontFamily: FONT, alignItems: 'center', justifyContent: 'center' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at 50% 42%, ${hue}2A 0%, ${T.bg} 68%)`,
        }}
      />
      <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: '0.3em', color: T.muted }}>
        SHOT {n}
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 96,
          fontWeight: 800,
          color: T.ink,
          letterSpacing: '-0.03em',
          transform: `translateY(${Math.sin(f / 28) * 6}px)`,
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 20, color: hue }}>
        {hue.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

/** Order matters: each `enter` names the transition arriving into that shot. */
export const TRANSITION_STORY: StoryShot[] = [
  { key: 'a', dur: 55, Comp: () => <Card n="01" title="开场" hue="#4A7CFF" /> },
  { key: 'b', dur: 55, Comp: () => <Card n="02" title="滑动" hue="#3DDC97" />, enter: 'slide-left' },
  { key: 'c', dur: 55, Comp: () => <Card n="03" title="擦除" hue="#FFB84D" />, enter: 'wipe-up' },
  { key: 'd', dur: 55, Comp: () => <Card n="04" title="翻转" hue="#E879F9" />, enter: 'flip' },
  { key: 'e', dur: 55, Comp: () => <Card n="05" title="淡入" hue="#FF6B6B" />, enter: 'fade' },
];

export const TransitionDemo: React.FC = () => <Series story={TRANSITION_STORY} />;
