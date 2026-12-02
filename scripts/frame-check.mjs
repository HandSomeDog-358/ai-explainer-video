#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

const EDGE = 8;
const GUTTER = 100;
const THRESHOLD = 12;

function readFrame(path) {
  const file = resolve(path);
  const { streams: [stream] } = JSON.parse(execFileSync(process.env.FFPROBE || 'ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', file,
  ], { encoding: 'utf8' }));
  const { width, height } = stream;
  const pixels = execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-v', 'error', '-i', file, '-map', '0:v:0', '-frames:v', '1', '-pix_fmt', 'rgb24', '-c:v', 'rawvideo', '-f', 'image2pipe', 'pipe:1',
  ], { maxBuffer: width * height * 3 + 65536 });
  if (pixels.length !== width * height * 3) throw new Error(`无法读取完整静帧：${path}`);
  return { width, height, pixels };
}

function sameSize(a, b) {
  if (a.width !== b.width || a.height !== b.height) throw new Error('配对静帧的尺寸必须一致');
}

function captionBounds({ width, height, pixels }) {
  let left = width;
  let right = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 3] <= THRESHOLD) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  return { left, right };
}

function edgeHits({ width, height, pixels }, baseline) {
  const hits = { left: 0, right: 0, top: 0, bottom: 0 };
  for (let y = 0; y < height; y++) {
    const edgeRow = y < EDGE || y >= height - EDGE;
    for (let x = 0; x < width; x++) {
      if (!edgeRow && x >= EDGE && x < width - EDGE) continue;
      const i = (y * width + x) * 3;
      if (Math.abs(pixels[i] - baseline(i)) <= THRESHOLD &&
          Math.abs(pixels[i + 1] - baseline(i + 1)) <= THRESHOLD &&
          Math.abs(pixels[i + 2] - baseline(i + 2)) <= THRESHOLD) continue;
      if (x < EDGE) hits.left++;
      if (x >= width - EDGE) hits.right++;
      if (y < EDGE) hits.top++;
      if (y >= height - EDGE) hits.bottom++;
    }
  }
  return hits;
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      captions: { type: 'string' }, background: { type: 'string' }, 'edge-reference': { type: 'string' },
    },
  });
  const [file] = positionals;
  if (positionals.length !== 1 || (!values.captions && !values.background && !values['edge-reference']) ||
      (values.background && values['edge-reference'])) {
    throw new Error('用法：node scripts/frame-check.mjs frame.png [--captions=mask.png] [--background=#RRGGBB 或 --edge-reference=background.png]');
  }

  const frame = readFrame(file);
  if (frame.width <= GUTTER * 2 || frame.height <= EDGE * 2) throw new Error('静帧尺寸小于检查区域');
  let passed = true;
  if (values.captions) {
    const mask = readFrame(values.captions);
    sameSize(frame, mask);
    const { left, right } = captionBounds(mask);
    if (right < 0) {
      console.log('SKIP 此帧字幕遮罩无可见文字');
    } else {
      const safe = left >= GUTTER && right < frame.width - GUTTER;
      console.log(`${safe ? 'OK' : 'FAIL'} 字幕 x=${left}–${right}（安全区 ${GUTTER}–${frame.width - GUTTER - 1}）`);
      passed = safe && passed;
    }
  }

  if (values.background || values['edge-reference']) {
    let baseline;
    if (values.background) {
      if (!/^#[0-9a-f]{6}$/i.test(values.background)) throw new Error('--background 需要 #RRGGBB');
      const rgb = Buffer.from(values.background.slice(1), 'hex');
      baseline = (index) => rgb[index % 3];
    } else {
      const reference = readFrame(values['edge-reference']);
      sameSize(frame, reference);
      baseline = (index) => reference.pixels[index];
    }
    const hits = edgeHits(frame, baseline);
    const clear = Object.values(hits).every((count) => count === 0);
    console.log(`${clear ? 'OK' : 'FAIL'} 边缘 ${EDGE}px 内偏离背景的像素数 ${JSON.stringify(hits)}`);
    passed = clear && passed;
  }
  return passed ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
