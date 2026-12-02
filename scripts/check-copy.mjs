#!/usr/bin/env node
/**
 * Estimate whether a line of text fits a given width, before you render.
 *
 * Why this exists: the most repeated defect across episodes was text wrapping
 * badly — a subtitle breaking "自己" across lines, a title pushed under an
 * image, a cover subtitle splitting the last word. All of those are measurable
 * in advance; they were being caught by eye, late, at 1920px.
 *
 * This is an estimate, not a text engine. CJK ≈ 1.0em, Latin ≈ 0.56em.
 * Good enough to catch "this will not fit" before you spend a render.
 *
 * Usage:
 *   node scripts/check-copy.mjs "116,677 星 · 本地的 ElevenLabs 替代" --size=42 --width=820
 *   node scripts/check-copy.mjs --batch copy.json
 *
 * copy.json:
 *   [
 *     { "label": "cover subtitle", "text": "…", "size": 42, "width": 820 },
 *     { "label": "outro url",      "text": "…", "size": 44, "width": 900, "min": 40 }
 *   ]
 */

const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;
const LATIN = /[A-Za-z0-9]/;
const SPACE = /\s/;

function emWidth(text) {
  let w = 0;
  for (const ch of text) {
    if (SPACE.test(ch)) w += 0.28;
    else if (CJK.test(ch)) w += 1.0;
    else if (LATIN.test(ch)) w += 0.56;
    else w += 0.5; // punctuation, symbols
  }
  return w;
}

function check({ label, text, size, width, min = 0 }) {
  if (typeof text !== 'string' || !text.trim() || typeof label !== 'string' ||
      ![size, width, min].every(Number.isFinite) || size <= 0 || width <= 0 || min < 0) {
    throw new Error('文字检查需要 label、非空 text、正数 size/width 和非负 min');
  }
  const em = emWidth(text);
  const estimated = Math.round(em * size);
  const fits = estimated <= width;
  const headroom = width - estimated;
  const charsAtThisSize = Math.floor(width / size);

  const problems = [];
  if (!fits) problems.push(`溢出 ${-headroom}px`);
  if (size < min) problems.push(`字号 ${size}px 低于下限 ${min}px`);

  return {
    label,
    text,
    size,
    min,
    width,
    estimated,
    fits,
    headroom,
    charsAtThisSize,
    problems,
    status: problems.length === 0 ? 'ok' : 'fail',
  };
}

function suggest(r) {
  if (r.fits && r.problems.length === 0) return [];
  const out = [];
  if (!r.fits) {
    const ratio = r.width / r.estimated;
    const safeSize = Math.floor(r.size * ratio * 0.96);
    out.push(`把字号降到 ${safeSize}px，或删掉约 ${Math.ceil((-r.headroom) / r.size)} 个字`);
  }
  if (r.size < r.min) out.push(`字号必须 ≥ ${r.min}px（这是可读性下限）`);
  return out;
}

function report(rows) {
  let failed = 0;
  for (const r of rows) {
    const icon = r.status === 'ok' ? 'OK  ' : 'FAIL';
    console.log(`${icon} ${r.label.padEnd(18)} ${String(r.estimated).padStart(5)}px / ${String(r.width).padStart(5)}px  (${r.size}px 字号)`);
    console.log(`     "${r.text}"`);
    console.log(`     该宽度下最多 ${r.charsAtThisSize} 个中文字符`);
    for (const problem of r.problems) console.log(`     ${problem}`);
    for (const s of suggest(r)) console.log(`     → ${s}`);
    if (r.status !== 'ok') failed++;
    console.log();
  }
  console.log(failed === 0 ? `全部通过（${rows.length} 条）` : `${failed} / ${rows.length} 条不通过`);
  return failed;
}

function measure(label, raw, minimum, unit) {
  const value = Number(raw);
  if (!Number.isFinite(value) || (typeof raw !== 'string' && typeof raw !== 'number') ||
      String(raw).trim() === '' || value < 0 || (unit === '帧' && !Number.isInteger(value))) {
    throw new Error(`${label}需要有效的非负数值（${unit}）`);
  }
  const ok = value >= minimum;
  console.log(`${ok ? 'OK' : 'FAIL'} ${label} ${value}${unit}（下限 ${minimum}${unit}）`);
  return ok;
}

async function main() {
  const { parseArgs } = await import('node:util');
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      batch: { type: 'string' }, label: { type: 'string' }, size: { type: 'string' },
      width: { type: 'string' }, min: { type: 'string' }, hero: { type: 'string' },
      'hero-type': { type: 'string' }, hold: { type: 'string' }, story: { type: 'boolean' },
    },
  });

  const heroType = values['hero-type'] ?? 'graphic';
  if (!['graphic', 'text'].includes(heroType) || (values['hero-type'] && values.hero === undefined)) {
    throw new Error('--hero-type 只与 --hero 一起使用，可填 graphic 或 text');
  }
  if (positionals.length > 1 || (values.batch !== undefined && positionals.length)) {
    throw new Error('请传入一条文本，或通过 --batch 传入批量文件');
  }

  const [text] = positionals;
  let passed = true;
  if (values.hero !== undefined) {
    const label = text ? `主角「${text}」` : '主角';
    passed = measure(label, values.hero, heroType === 'text' ? 96 : 170, 'px') && passed;
  }
  if (values.hold !== undefined) {
    passed = measure('末拍停留', values.hold, 30, '帧') && passed;
  }
  if (values.story) {
    const { execFileSync } = await import('node:child_process');
    const { fileURLToPath } = await import('node:url');
    const reader = fileURLToPath(new URL('./read-story.mjs', import.meta.url));
    const shots = JSON.parse(execFileSync(process.execPath, [reader], { encoding: 'utf8' }));
    for (const { key, dur, hold } of shots) {
      if (hold === undefined || hold > dur) {
        console.log(`FAIL ${key} 的 hold 须填写且不得超过镜头时长 ${dur} 帧`);
        passed = false;
      } else {
        passed = measure(`${key} 末拍停留`, hold, 30, '帧') && passed;
      }
    }
  }

  const checkText = text !== undefined &&
    (values.hero === undefined || values.size !== undefined || values.width !== undefined || values.min !== undefined);
  if (values.batch !== undefined) {
    const fs = await import('node:fs/promises');
    const rows = JSON.parse(await fs.readFile(values.batch, 'utf8'));
    passed = report(rows.map(check)) === 0 && passed;
  }
  if (checkText) {
    const row = check({
      label: values.label ?? 'text',
      text,
      size: Number(values.size ?? 42),
      width: Number(values.width ?? 820),
      min: Number(values.min ?? 0),
    });
    passed = report([row]) === 0 && passed;
  }

  if (!checkText && values.batch === undefined && values.hero === undefined &&
      values.hold === undefined && !values.story) {
    throw new Error('用法：传入文本及 --size=42 --width=820，或使用 --batch、--hero、--hold、--story');
  }
  return passed ? 0 : 1;
}

try {
  process.exitCode = await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
