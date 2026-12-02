import { layoutShots, STORY, type SfxName, type Story } from './story';
import timing from './vo-timing.json';

const DEFAULT_LEAD: Record<SfxName, number> = {
  'whoosh-light': 14,
  'kick-001': 16,
  'typing-keys-dense': 9,
};

const DEFAULT_DUR: Record<SfxName, number> = {
  'whoosh-light': 38,
  'kick-001': 44,
  'typing-keys-dense': 96,
};

export type Mode = 'cut' | 'transition';

export type ResolvedVo = {
  key: string;
  text: string;
  from: number;
  /** speech length in frames, from the synthesized file — not the beat window */
  durFrames: number;
  words?: Array<{ t: number; d: number; w: string }>;
};

export type ResolvedSfx = {
  src: SfxName;
  from: number;
  vol: number;
  dur: number;
  note: string;
};

export type Timeline = {
  starts: Record<string, number>;
  total: number;
  overlap: number;
  vo: ResolvedVo[];
  sfx: ResolvedSfx[];
};

type Timing = Record<string, { dur: number; text: string; words?: Array<{ t: number; d: number; w: string }> }>;
const TIMING = timing as Timing;

/**
 * Layout, exactly as TransitionSeries does it:
 *   start[0] = 0
 *   start[i] = start[i-1] + dur[i-1] − cut[i]
 */
export const buildTimeline = (story: Story = STORY, mode: Mode = 'transition'): Timeline => {
  const starts: Record<string, number> = {};
  const vo: ResolvedVo[] = [];
  const sfx: ResolvedSfx[] = [];
  const layout = layoutShots(story.shots, mode === 'transition');

  story.shots.forEach((s, i) => {
    const cursor = layout.starts[i];
    starts[s.key] = cursor;

    for (const line of s.vo ?? []) {
      const t = TIMING[line.key];
      vo.push({
        key: line.key,
        // caption text comes from the script, never a second file
        text: line.text,
        from: cursor + line.in,
        durFrames: Math.round(Math.max(0.6, t?.dur ?? 0) * 30),
        words: t?.text?.replace(/\|/g, '') === line.text.replace(/\|/g, '') ? t.words : undefined,
      });
    }

    for (const cue of s.sfx ?? []) {
      const lead = cue.lead ?? DEFAULT_LEAD[cue.src];
      const at = cue.at ?? 0;
      sfx.push({
        src: cue.src,
        from: Math.max(0, cursor + at - lead),
        vol: cue.vol,
        dur: cue.dur ?? DEFAULT_DUR[cue.src],
        note: cue.note ?? s.key,
      });
    }

  });

  return { starts, total: layout.total, overlap: layout.overlap, vo, sfx };
};

/** Hard cut keeps durations intact — useful when comparing against transitions. */
export const TIMELINE = buildTimeline(STORY, 'transition');
export const TIMELINE_CUT = buildTimeline(STORY, 'cut');
export const TOTAL_FRAMES = TIMELINE.total;
