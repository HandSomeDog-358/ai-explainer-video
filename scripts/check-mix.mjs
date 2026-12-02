#!/usr/bin/env node
/**
 * Audio mix checker — runs before rendering, not after listening.
 *
 * Why: "口播听起来很乱" is almost never a TTS problem. The voice can be
 * clean with eight clearly separated lines; the mess usually comes from a
 * keyboard effect running 3.2s underneath a 3.1s sentence at vol 0.38, or a
 * kick landing mid-word at 0.44. Both are measurable from the script.
 *
 * Checks:
 *   1. Breath between lines — gap between the end of speech and the next line
 *   2. Effects under speech — any cue whose window overlaps spoken words
 *   3. Effects that are too loud relative to the voice
 *
 * Usage:
 *   node scripts/check-mix.mjs              # reads src/story.ts + src/vo-timing.json
 *   node scripts/check-mix.mjs --json       # machine-readable
 */

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30;

/** Speech length comes from vo-timing.json (`dur`), not from the mp3 —
 *  the file carries ~0.4s of trailing silence that would mask tight gaps. */
const timing = JSON.parse(readFileSync(path.join(ROOT, 'src/vo-timing.json'), 'utf8'));

const layout = JSON.parse(
  execFileSync('node', [path.join(ROOT, 'scripts/read-story.mjs'), '--layout'], { encoding: 'utf8' }),
);

const VO_LEVEL = 0.92;
const MIN_GAP_S = 0.28;
/**
 * Exposure = overlap seconds × volume. A transition whoosh is *meant* to tail
 * into the next shot, so short overlaps are normal — what ruins intelligibility
 * is a sustained effect at audible volume. Grade by exposure, not by presence.
 */
const EXPOSURE_ERROR = 0.45; // e.g. 2s × 0.25, or 3.2s × 0.14
const EXPOSURE_WARN = 0.14; // e.g. 0.7s × 0.2 — a whoosh tail, tolerable
const SHORT_OVERLAP_S = 0.25; // below this it is a transient, ignore

const lines = [];
for (const [i, shot] of layout.shots.entries()) {
  const start = layout.starts[i];
  for (const line of shot.vo ?? []) {
    const t = timing[line.key];
    const from = start + line.in;
    const speech = Math.round((t?.dur ?? 0) * FPS);
    lines.push({ key: line.key, from, to: from + speech, speakFrames: speech, shotStart: start, shotDur: shot.dur });
  }
}
lines.sort((a, b) => a.from - b.from);

const effects = [];
for (const [i, shot] of layout.shots.entries()) {
  const start = layout.starts[i];
  for (const c of shot.sfx ?? []) {
    const lead = c.lead ?? { 'whoosh-light': 14, 'kick-001': 16, 'typing-keys-dense': 9 }[c.src] ?? 0;
    const dur = c.dur ?? { 'whoosh-light': 38, 'kick-001': 44, 'typing-keys-dense': 96 }[c.src] ?? 40;
    const from = Math.max(0, start + (c.at ?? 0) - lead);
    effects.push({ src: c.src, vol: c.vol, from, to: from + dur, note: c.note ?? shot.key });
  }
}

const problems = [];

// 1 · breath between lines
for (let i = 1; i < lines.length; i++) {
  const gap = (lines[i].from - lines[i - 1].to) / FPS;
  if (gap < MIN_GAP_S) {
    problems.push({
      level: 'warn',
      kind: 'breath',
      msg: `${lines[i - 1].key} → ${lines[i].key} 只隔 ${gap.toFixed(2)}s（建议 ≥${MIN_GAP_S}s）`,
      fix: `把 ${lines[i].key} 的 in 往后推 ${Math.ceil((MIN_GAP_S - gap) * FPS)} 帧，或缩短上一句`,
    });
  }
}

// 2 · effects under speech
for (const e of effects) {
  for (const l of lines) {
    const overlap = Math.min(e.to, l.to) - Math.max(e.from, l.from);
    if (overlap <= 2) continue;
    const sec = overlap / FPS;
    if (sec < SHORT_OVERLAP_S) continue;
    const exposure = sec * e.vol;
    if (exposure >= EXPOSURE_WARN) {
      const level = exposure >= EXPOSURE_ERROR ? 'error' : 'warn';
      problems.push({
        level,
        kind: 'under-speech',
        msg: `${e.src} 压在「${l.key}」上说 ${sec.toFixed(1)}s（vol ${e.vol}，暴露 ${exposure.toFixed(2)}）`,
        fix:
          level === 'error'
            ? '这是主因：缩短时长或把音量降到 0.15 以下'
            : exposure > 0.3
              ? '偏大：降到 0.2 以下或缩短时长'
              : '短暂尾音，可接受',
      });
      break;
    }
  }
}

// 3 · effects that should mark a moment but land inside a word
for (const e of effects) {
  if (e.src !== 'kick-001') continue;
  for (const l of lines) {
    const at = Math.max(e.from, l.from) - l.from;
    if (at > 0 && at < l.to - l.from - 4) {
      problems.push({
        level: 'warn',
        kind: 'kick-mid-sentence',
        msg: `kick-001 落在「${l.key}」句中（第 ${at} 帧）`,
        fix: '把 at 挪到数字/字标真正落定的那一帧，或降到 0.24 以下',
      });
      break;
    }
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ lines, effects, problems }, null, 2));
  process.exit(problems.some((p) => p.level === 'error') ? 1 : 0);
}

console.log('口播窗口');
for (const l of lines) {
  console.log(`  ${l.key.padEnd(8)} ${(l.from / FPS).toFixed(2)}s → ${(l.to / FPS).toFixed(2)}s  (${(l.speakFrames / FPS).toFixed(2)}s)`);
}
console.log('\n音效');
for (const e of effects) {
  console.log(`  ${e.src.padEnd(18)} ${(e.from / FPS).toFixed(2)}s → ${(e.to / FPS).toFixed(2)}s  vol ${e.vol}  [${e.note}]`);
}

console.log('');
if (problems.length === 0) {
  console.log('混音检查通过：句间有呼吸，音效没有压住人声。');
  process.exit(0);
}
for (const p of problems) {
  console.log(`${p.level === 'error' ? '✗' : '!'} ${p.msg}`);
  console.log(`   → ${p.fix}`);
}
const errors = problems.filter((p) => p.level === 'error').length;
console.log(`\n${errors} 个错误 · ${problems.length - errors} 个提醒`);
process.exit(errors > 0 ? 1 : 0);
