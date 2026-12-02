export const TRANSITION_FRAMES = {
  none: 0, fade: 12, 'slide-left': 16, 'slide-up': 16,
  'wipe-left': 14, 'wipe-up': 16, flip: 18,
} as const;
export type TransitionPreset = keyof typeof TRANSITION_FRAMES;

/**
 * The script — single source of truth for three tracks.
 *
 *   shot track      what you see, how long
 *   caption track   what is said, and when (relative to its shot)
 *   rhythm track    what is heard underneath
 *
 * Both the renderer and the audio read from here. Change a shot's `dur` and the
 * captions and effects follow — no second table to keep in sync. That was the
 * one structural idea worth keeping from earlier builds: three tracks, one
 * definition.
 *
 * DATA ONLY. Do not import shot components here, or you create a cycle
 * (shots → vo → story → shots). Promo.tsx maps keys to components.
 */

export type VoLine = {
  /** matches public/audio/vo/<key>.mp3 — written by scripts/tts.py */
  key: string;
  /** spoken text, with optional | marks for subtitle breaks */
  text: string;
  /** frames from the start of the owning shot */
  in: number;
};

export type SfxName = 'whoosh-light' | 'kick-001' | 'typing-keys-dense';

export type SfxCue = {
  src: SfxName;
  /** frames from the start of the owning shot; omit to anchor on the cut */
  at?: number;
  vol: number;
  /** peak latency of the sample; placed so the peak lands on `at` */
  lead?: number;
  dur?: number;
  note?: string;
};

export type KnowledgeSymbol = 'question' | 'spark' | 'book' | 'search' | 'check' | 'warning';

export type KnowledgeVisual =
  | { kind: 'statement'; title: string; detail?: string; symbol?: KnowledgeSymbol }
  | { kind: 'cards'; title: string; cards: { label: string; text: string; symbol?: KnowledgeSymbol }[] }
  | {
      kind: 'retrieval';
      question: string;
      sources: [string, string, string];
      match: 0 | 1 | 2;
      evidence: string;
      answer: string;
      searchCue: string;
      answerCue: string;
    };

export type Shot = {
  key: string;
  dur: number;
  /** transition played between the previous shot and this one */
  enter?: TransitionPreset;
  /** Frames the final visual stays settled before exit begins. */
  hold?: number;
  visual?: KnowledgeVisual;
  vo?: VoLine[];
  sfx?: SfxCue[];
};

export type Story = {
  shots: Shot[];
  cover?: { episode: string; title: string; titleAccent: string; subtitle: string; visual?: string };
  /** ambient bed looped across the whole timeline */
  bed?: { src: string; vol: number };
};

// Shared by Remotion and the narration checker.
export const layoutShots = (shots: Shot[], transitions = true) => {
  let cursor = 0;
  let overlap = 0;
  const starts = shots.map((shot, index) => {
    const cut = index && transitions ? (TRANSITION_FRAMES[shot.enter ?? 'none'] ?? 0) : 0;
    cursor -= cut;
    overlap += cut;
    const from = cursor;
    cursor += shot.dur;
    return from;
  });
  return { starts, total: cursor, overlap };
};

/** Edit this. Everything downstream recomputes. */
export const STORY: Story = {
  bed: { src: 'air-bed', vol: 0.055 },
  shots: [
    {
      key: 'hook',
      dur: 150,
      vo: [{ key: 'hook', text: '<观众会遇到的具体问题>？|<画面能验证的结果>。', in: 4 }],
      sfx: [{ src: 'whoosh-light', vol: 0.3 }],
    },
    {
      key: 'what',
      dur: 150,
      vo: [{ key: 'what', text: '<用中文说明它解决什么问题>。', in: 4 }],
      sfx: [
        { src: 'whoosh-light', vol: 0.32, note: 'hook→what' },
        { src: 'kick-001', at: 46, vol: 0.44, note: '数字落定' },
      ],
    },
    {
      key: 'demo',
      dur: 285,
      enter: 'slide-left',
      vo: [
        { key: 'demo1', text: '<演示站 1>', in: 4 },
        { key: 'demo2', text: '<演示站 2>', in: 146 },
      ],
      sfx: [
        { src: 'whoosh-light', vol: 0.3, note: 'what→demo' },
        { src: 'whoosh-light', at: 142, vol: 0.26, note: '站间' },
      ],
    },
    {
      key: 'usage',
      dur: 150,
      enter: 'slide-left',
      vo: [{ key: 'usage', text: '<用中文讲清操作和结果>。', in: 4 }],
      sfx: [
        { src: 'whoosh-light', vol: 0.3, note: 'demo→usage' },
        { src: 'typing-keys-dense', at: 20, vol: 0.38, note: '终端打字' },
      ],
    },
    {
      key: 'limit',
      dur: 165,
      vo: [
        { key: 'limit1', text: '<限制 1>。', in: 4 },
        { key: 'limit2', text: '<限制 2>。', in: 70 },
      ],
      sfx: [{ src: 'whoosh-light', vol: 0.28, note: 'usage→limit' }],
    },
    {
      key: 'outro',
      dur: 135,
      vo: [{ key: 'outro', text: '<用中文说明什么情况下值得用>。', in: 4 }],
      sfx: [
        { src: 'whoosh-light', vol: 0.3, note: 'limit→outro' },
        { src: 'kick-001', at: 22, vol: 0.42, note: '字标落定' },
      ],
    },
  ],
};

// 独立四秒图解：画面、录音和字幕共用起点。
export const CONCEPT_PREVIEW = {
  duration: 120,
  search: { at: 12, frames: 38, text: '先找相关资料。', audio: 'concept-demo/search.wav' },
  answer: { at: 57, frames: 39, text: '再根据资料回答。', audio: 'concept-demo/answer.wav' },
};
