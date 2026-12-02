import { TIMELINE, type ResolvedVo } from './timeline';

/**
 * Subtitles, derived from the script's caption track.
 *
 * No offsets live here any more. `story.ts` owns where each line starts
 * (relative to its shot); `TIMELINE` resolves that into absolute frames.
 * Change a shot's duration there and this follows.
 *
 * Text also comes from the script — never a second copy. Subtitles that drift
 * from the narration always start with two sources of truth.
 */

export const VO_LIST = TIMELINE.vo.map((v) => ({
  ...v,
  src: `audio/vo/${v.key}.mp3`,
}));

export type Cue = { from: number; to: number; text: string };

// Edge TTS can omit punctuation and spaces from WordBoundary events.
const spokenChars = (text: string) => Array.from(text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ''));
const FPS = 30;

export const splitLine = (line: ResolvedVo): Cue[] => {
  const { from: start, durFrames, text } = line;
  const parts = (text.includes('|') ? text.split('|') : text.split(/(?<=[。！？!?])(?![。！？!?])/u))
    .map((part) => part.trim())
    .filter(Boolean);
  const lengths = parts.map((part) => spokenChars(part).length);

  let count = 0;
  const words = (line.words ?? []).flatMap((word) => {
    const chars = spokenChars(word.w);
    const first = count;
    count += chars.length;
    return chars.length ? [{ ...word, chars, first, end: count }] : [];
  });
  const aligned = words.length > 0 &&
    words.flatMap((word) => word.chars).join('') === spokenChars(parts.join('')).join('') &&
    lengths.every((length) => length > 0);

  const weights = aligned ? lengths : parts.map((part) => Array.from(part).length);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let offset = 0;
  const boundaries = weights.map((weight, index) => {
    const char = offset;
    offset += weight;
    if (index === 0) return start;
    if (!aligned) return start + durFrames * char / total;
    const word = words.find((entry) => entry.end > char)!;
    const seconds = word.t + word.d * (char - word.first) / word.chars.length;
    return start + Math.min(durFrames, seconds * FPS);
  });

  return parts.map((part, index) => ({
    from: boundaries[index],
    to: boundaries[index + 1] ?? start + durFrames,
    text: part,
  }));
};

export const CUES: Cue[] = TIMELINE.vo.flatMap(splitLine).sort((a, b) => a.from - b.from);
