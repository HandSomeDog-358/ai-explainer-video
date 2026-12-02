import React from 'react';
import type { TransitionPresentation } from '@remotion/transitions';
import { linearTiming, springTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { flip } from '@remotion/transitions/flip';
import { TRANSITION_FRAMES, type TransitionPreset } from '../story';
export type { TransitionPreset } from '../story';

/**
 * Transitions.
 *
 * ⚠️ Read before enabling on a real episode:
 *
 * `TransitionSeries` makes neighbouring shots OVERLAP, so the timeline gets
 * SHORTER — five 15-frame transitions remove 75 frames. Every hard-coded
 * voiceover offset silently breaks.
 *
 * That is why `story.ts` computes the timeline from the same array that feeds
 * this component. Never hard-code offsets when transitions are on.
 *
 *   HARD CUT    time = Σ durations
 *   TRANSITION  time = Σ durations − Σ cutFrames
 */

type Def = {
  frames: number;
  kind: 'linear' | 'spring';
  make: () => TransitionPresentation<Record<string, unknown>>;
};

export const PRESETS: Record<Exclude<TransitionPreset, 'none'>, Def> = {
  fade: {
    frames: TRANSITION_FRAMES.fade,
    kind: 'linear',
    make: () => fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  },
  'slide-left': {
    frames: TRANSITION_FRAMES['slide-left'],
    kind: 'spring',
    make: () => slide({ direction: 'from-right' }) as unknown as TransitionPresentation<Record<string, unknown>>,
  },
  'slide-up': {
    frames: TRANSITION_FRAMES['slide-up'],
    kind: 'spring',
    make: () => slide({ direction: 'from-bottom' }) as unknown as TransitionPresentation<Record<string, unknown>>,
  },
  'wipe-left': {
    frames: TRANSITION_FRAMES['wipe-left'],
    kind: 'linear',
    make: () => wipe({ direction: 'from-right' }) as unknown as TransitionPresentation<Record<string, unknown>>,
  },
  'wipe-up': {
    frames: TRANSITION_FRAMES['wipe-up'],
    kind: 'spring',
    make: () => wipe({ direction: 'from-bottom' }) as unknown as TransitionPresentation<Record<string, unknown>>,
  },
  flip: {
    frames: TRANSITION_FRAMES.flip,
    kind: 'spring',
    make: () => flip({ direction: 'from-right' }) as unknown as TransitionPresentation<Record<string, unknown>>,
  },
};

/** Frames a preset consumes — the timeline math needs exactly this. */
export const cutFrames = (p?: TransitionPreset): number => {
  if (!p || p === 'none') return 0;
  const def = PRESETS[p];
  if (!def) {
    // Fail loud in dev, harmless in prod — a typo'd preset must not crash the render.
    // eslint-disable-next-line no-console
    console.warn(`[transition] unknown preset "${String(p)}" — treating as hard cut`);
    return 0;
  }
  return def.frames;
};

export type StoryShot = {
  key: string;
  dur: number;
  Comp: React.FC;
  /** transition played between the PREVIOUS shot and this one */
  enter?: TransitionPreset;
};

/**
 * Renders a story with real transitions.
 * Pair it with `buildTimeline()` from timeline.ts so voiceover stays aligned.
 */
export const Series: React.FC<{ story: StoryShot[] }> = ({ story }) => (
  <TransitionSeries>
    {story.map((s, i) => {
      const preset = i === 0 ? undefined : s.enter;
      const def = preset && preset !== 'none' ? PRESETS[preset] : undefined;
      return (
        <React.Fragment key={s.key}>
          {def ? (
            <TransitionSeries.Transition
              presentation={def.make()}
              timing={
                def.kind === 'spring'
                  ? springTiming({ config: { damping: 200 }, durationInFrames: def.frames })
                  : linearTiming({ durationInFrames: def.frames })
              }
            />
          ) : null}
          <TransitionSeries.Sequence durationInFrames={s.dur}>
            <s.Comp />
          </TransitionSeries.Sequence>
        </React.Fragment>
      );
    })}
  </TransitionSeries>
);
