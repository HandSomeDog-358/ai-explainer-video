# Production Playbook

Full flow for one episode. Read this after selection is confirmed.

## 1. Timing model

Choose a target using [length by content](formats.md#length-by-content). The beat timings below describe a compact episode. For a longer topic, allocate additional frames to the explanation, source material and settled reading time.

Chinese voiceover at `rate=+25%` runs about **5.0 characters/second**. Budget before writing:

```
4.5s beat  →  ≤22 chars
5.0s beat  →  ≤25 chars
9.5s (2 stations) → ≤23 chars each
```

Overshooting a window means rewriting the line. Do not squeeze text in — edge-tts `rate` is not reliably linear for Chinese.

## 2. Project skeleton

```bash
# Set skill_dir to the absolute path of the installed skill.
mkdir my-episode && cd my-episode
cp -R "$skill_dir/assets/scaffold/." .
cp -R "$skill_dir/scripts" .
mkdir -p src/series out
cp -R "$skill_dir/assets/series-kit/." src/series/
npm install
```

### Record evidence before writing

Create `facts.md` at the project root. Record the exact field, link or local
artifact, and destination for each factual claim. Date changing metrics and
check that screenshot language, numbers and visible UI match the narration.

| Fact | Verified value | Source | Used in |
|---|---|---|---|
| GitHub stars | Value at collection time | Repository API `stargazers_count` and collection date | S2, cover, publish copy |
| License | SPDX identifier | License file or repository API `license.spdx_id` | S6 and publish copy |
| Demo screen | Confirmed feature and UI language | Local screenshot and original URL | S3 station 1 |

### Sample two key beats first

After scripting all six beats and filling in the shot/transition storyboard
(`references/storyboard.md` — every shot needs an entry, with a frame-precise
landing frame and fps noted, before any Remotion code is written), build the
hook and the first demo station.
Use `TIMELINE.starts` and the first station's local range to select frame
ranges from `Promo`. Render each range with `npx remotion render src/index.ts
Promo out/sample-hook.mp4 --frames=START-END` (inclusive bounds). Use the
actual footage, typography, subtitle timing, and audio for those ranges.
Check framing, rebuilt-UI edges, wrapping, and whether the demo supports
the hook. Fix the sample before polishing the other four beats or the second
station. Share the sample for feedback when the user requested a review.

## 3. Six beats

| # | Beat | Length | Job | Visual |
|---|---|---|---|---|
| 1 | Hook | 4.5–5s | A question or result the demo can verify. | Concept graphic you draw |
| 2 | What | 5s | Star count + one-line positioning | Rebuilt in code from sourced numbers |
| 3 | Demo | 9–9.5s | **The core.** Two stations, 4.5s each | UI rebuilt in code, state-driven |
| 4 | How | 5s | Install command + one usage line | Terminal typing |
| 5 | Boundary | 5.5–6s | 2–3 real limits from README | Text cards |
| 6 | Outro | 4–4.5s | Name + repo + license | Logo lockup (redrawn, not a logo screenshot) |

Rules:
- One idea per beat
- Any given motion technique stars in exactly one beat
- **Voiceover covers every beat** — no silent stretches
- Hook states a counter-intuitive conclusion, not a familiar problem

## 3.5 Assets: always rebuild in code

Every beat's visual is built in Remotion/Canvas components — there is no
"use the screenshot as-is" option. A real screenshot may still be gathered
during Collect as a *design reference* (to match proportions, colours and
copy), but it never appears in the rendered output, including beats that are
"just showing what it looks like."

The only per-beat decision is **how much of the interaction to rebuild**:

> Is this beat about a static state, or about something *changing*?

静态状态 → 重建静止帧即可（见下方四层结构），但依然是代码画出来的，不是截图。
发生变化 → 必须重建交互/状态机（见 `formats.md` 的分级说明），因为静止帧证明不了「变化」。

### 重建一个界面：四层结构

```tsx
// 1. 外壳：窗口 / 手机，给出版式边界
<div style={{ borderRadius: 16, background: T.card, border: `1px solid ${T.line}` }}>
  <div /* 标题栏 */ />

  // 2. 侧栏：列表项错时滑入
  {ITEMS.map((it, i) => <Row key={it.id} p={interp(f, [6 + i * 9, 24 + i * 9])} />)}

  // 3. 主区：状态由变量驱动，不由 CSS 过渡驱动
  <Main state={f < 74 ? 'pending' : f < 92 ? 'approved' : 'running'} />

  // 4. 底部锚点：输入框 / 状态条，防止下半屏发空
  <Composer />
</div>
```

**「状态由变量驱动」是关键。** 不要用 CSS transition 做审批变绿——那在 Remotion 里不可控、不可 seek。写成：

```tsx
const allowed = interp(f, [62, 76], [0, 1]);
background: allowed > 0.5 ? T.green : T.accent
label:      allowed > 0.5 ? '已允许' : 'Allow once'
```

一帧一值，渲染确定。

### 一个界面要演到哪一步

只演「这一拍的口播动词」对应的那一步，不要演完整流程。

| 口播说 | 画面演到 |
|---|---|
| 「它要动数据库，得先问你一句」 | 卡升起 + 指尖按下 + 变绿（停在已允许） |
| 「你点允许它才动」 | 再加一步：卡片收起 → 进度条开始 |

多演一步是浪费，少演一步观众不信。

### 时间预算

一座界面 ≈ 250 行、2–3 小时。六个镜头全重建 ≈ 一天。先做最像 PPT 的那两段，通常回报最高。

## 4. Voiceover → subtitles (single source)

```
scripts/tts.py  →  src/vo-timing.json  (per-line duration + word boundaries + text)
                        ↓
                   src/vo.ts  (merges offsets → CUES)
                        ↓
              SubtitleBand (absolute frames, text = voiceover verbatim)
```

`scripts/tts.py` emits word boundaries from edge-tts. **Use them.** Character-proportional splitting drifts 0.4–0.5s late within a line.

Edit `vo.text` in `src/story.ts`, then run `python3 scripts/tts.py` from
the copied project after installing its dependencies. Use `|` to set
manual breaks, such as `关掉网络，|还能查到刚才那份资料吗？`.
Aim for ≤16 characters per cue and use a natural spoken boundary. The
separator adds neither speech nor a pause. Without it, cues split on
sentence-final punctuation. Cue text retains the punctuation and spaces
from the script. If the word stream cannot align with that text, cues use
proportional timing. Listen for drift before delivery.

TTS checks the earlier of the current shot's end and the next voiceover start
on the final timeline. After changing a transition, voiceover start, or using
your own audio, run `python3 scripts/tts.py --check`. It measures the stored
MP3 files with ffprobe. `npm run render` runs the same check before rendering.

Subtract trailing silence when computing cue end: mp3 files typically carry 0.4–0.5s of padding, which otherwise makes every subtitle hang past its line.

## 5. Sound

```text
whoosh-light      transitions          vol 0.18–0.26   dur 38
kick-001          numbers/logo landing vol 0.20–0.26   dur 30–44
typing-keys-dense terminal typing      vol 0.12–0.16   dur ≤52
air-bed           ambient bed, looped  vol 0.055, fade in/out at both ends
```

`air-bed` is mandatory. Without it the tail after the last voiceover line is absolute silence (RMS −180dB) and reads as a broken file.

### 混音：口播是基准，音效是背景

「口播听着很乱」几乎从来不是 TTS 的问题。常见的一次是：人声干净、八句分明，乱的是混音——一段键盘音在 3.1 秒的句子上跑了 3.2 秒（vol 0.38），一颗打点落在句中（vol 0.44）。

三条硬规则：

1. **音效不许长时间压在字上。** 转场 whoosh 可以尾进句首（那是转场的功能），但持续型音效（键盘、打字机）必须短于 2 秒、音量 ≤0.16，或者干脆挪到句间空白。
2. **打点对准「落定」那一帧，不是「出现」那一帧。** 数字滚完、字标定住的位置才是 kick 该响的地方；早 0.1 秒听起来就是撞了一下。
3. **句间留呼吸。** 相邻两句的语音间隔 ≥0.28 秒。低于这个值，两句会连成一个长句。

用暴露量判断，而不是「有没有重叠」：

```
暴露量 = 重叠秒数 × 音量
> 0.45  错误，必须改
0.14–0.45  可接受（转场尾音）
< 0.14  忽略
```

跑一遍就知道：

```bash
node scripts/check-mix.mjs
```

它读 `story.ts` + `vo-timing.json`，报出每句的窗口、每个音效的落点，以及压住人声的那几条。**渲染前跑，不要等听完再猜。**

诊断顺序：先渲一版 `--props='{"sfx":false}'` 的纯人声版。纯人声清楚 → 问题在混音；纯人声也糊 → 降语速重跑 `tts.py --rate=+15%`。

## 5.5 Transitions (optional, and they change your timeline)

Two modes, pick one per series and never mix:

| Mode | Timeline | Use when |
|---|---|---|
| **Hard cut** | `Σ durations` | Voiceover is anchored to absolute frames; simplest |
| **TransitionSeries** | `Σ durations − Σ cutFrames` | You want real overlaps (slide / wipe / flip) |

`@remotion/transitions` makes neighbouring shots **overlap**. Five 15-frame
transitions silently remove 75 frames — and every hard-coded voiceover offset
breaks. That is why `src/timeline.ts` computes the layout instead of you doing it:

```ts
const timeline = buildTimeline(STORY, 'transition');
// timeline.starts = { hook: 0, what: 150, … }
// timeline.total = 1003 with the bundled story
```

Voiceover anchors are then **shot-relative**, not absolute:

```ts
const voiceover = timeline.vo;  // resolved from each shot's vo entries
```

Add or lengthen a shot and the narration follows. Hard-coded offsets do not.

**Picking a transition language:** choose one and repeat it. A series that
slides into one shot, flips into the next, and clock-wipes into a third has no
identity — the cut becomes noise. Recommended pairing:

| Beat change | Transition |
|---|---|
| A new claim, limitation or conclusion | Hard cut |
| Consecutive steps in one process | `slide-left` (16 frames) |
| The same question or source spans both views | Keep the object visible and reposition it |

Open the `TransitionDemo` composition to feel each one before committing.

## 6. Three tracks, one definition

`src/story.ts` holds the whole script. Every track derives from it:

```
STORY.shots[]  ─┬─ dur, enter        → shot track   (via TransitionSeries)
                ├─ vo[{key,text,in}] → caption track (via TIMELINE.vo → CUES)
                └─ sfx[{src,at,vol}] → rhythm track  (via TIMELINE.sfx)
```

```ts
const STORY = {
  bed: { src: 'air-bed', vol: 0.055 },
  shots: [
    {
      key: 'hook',
      dur: 150,
      hold: 36,                      // settled frames before the exit begins
      enter: 'slide-left',
      vo: [{ key: 'hook', text: '…', in: 4 }],      // ← …and these follow
      sfx: [{ src: 'whoosh-light', vol: 0.3 }],
    },
  ],
};
```

`buildTimeline()` resolves shot-relative frames into absolute ones:

```ts
TIMELINE = {
  starts: { hook: 0, what: 150, … },   // after transition overlap
  total: 1003,                          // not 1035 — two slides overlap by 32 frames
  vo:     [{ key: 'hook', from: 4, text: '…', durFrames: 128 }],
  sfx:    [{ src: 'whoosh-light', from: 0, vol: 0.3 }],
}
```

**Why it matters:** with the old layout, changing one shot's `dur` meant
hand-editing `VO_OFFSETS` and every `Sfx` target — and one of them always got
missed. Now `dur` is the only place a duration lives.

`vo.text` is the caption **source**. Do not add a second copy anywhere;
`scripts/tts.py` reads the same strings.

## 7. Code contract

```tsx
// Promo.tsx
<AbsoluteFill>
  <Audio loop src="audio/sfx/air-bed.mp3" volume={f => /* fade at both ends */} />
  <SfxTrack />
  {VO_LIST.map(v => <Sequence from={v.from}><Audio src={v.src} volume={0.92} /></Sequence>)}
  <Series story={RENDER_STORY} />   {/* transitions included */}
  <SubtitleBand />   {/* outermost, absolute frames */}
</AbsoluteFill>
```

```ts
// vo.ts
export const CUES = TIMELINE.vo.flatMap(splitLine).sort((a, b) => a.from - b.from);
```

## 7.1 Render and master

```bash
FFMPEG=${FFMPEG:-ffmpeg}
FFPROBE=${FFPROBE:-ffprobe}

# 1 render
npx remotion render src/index.ts <CompId> out/raw.mp4 --codec=h264 --crf=18

# 2 measure loudness (feed the measured_* values into step 3)
$FFMPEG -hide_banner -vn -i out/raw.mp4 \
  -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null -

# 3 master
$FFMPEG -y -i out/raw.mp4 \
  -vf "scale=in_range=pc:out_range=tv" \
  -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=<i>:measured_TP=<tp>:measured_LRA=<lra>:measured_thresh=<th>:offset=0.10:linear=false" \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart out/final.mp4

# 4 verify
$FFPROBE -v error -show_entries format=duration:stream=width,height,pix_fmt,color_space,sample_rate \
  -of default=noprint_wrappers=1 out/final.mp4
$FFMPEG -i out/final.mp4 -af "silencedetect=noise=-45dB:d=1.5" -f null - 2>&1 | grep -c silence_start
```

`-ar 48000` must be explicit — loudnorm resets the sample rate otherwise.

## 7.5 Pre-flight the copy

Before the first render, measure every line that must not wrap:

```bash
node scripts/check-copy.mjs --batch copy.json
```

```json
[
  { "label": "cover subtitle", "text": "本地跑的语音克隆，一句话就能用",       "size": 42, "width": 820 },
  { "label": "outro url",      "text": "github.com/owner/repo",              "size": 44, "width": 900, "min": 40 },
  { "label": "boundary card",  "text": "只克隆获得本人许可的声音",            "size": 42, "width": 1100, "min": 32 }
]
```

It reports estimated width against the container and how many characters fit at
that size. Fix here, not after seeing a broken line in a rendered frame.

Measure the focal visual at its settled size and run:

```bash
node scripts/check-copy.mjs --hero=170 "主图形"
node scripts/check-copy.mjs --hero=96 --hero-type=text "大字"
node scripts/check-copy.mjs --hold=32
node scripts/check-copy.mjs --story
```

Use 170px for graphic height and 96px for headline font size. For each shot,
set `hold` in `src/story.ts` to the actual settled interval before the exit
or outgoing transition. Aim for 30–45 frames at 30 fps. `--story` validates
all declared holds against the minimum and the shot duration. Confirm the
declared interval matches the rendered animation during review.

Real case: a cover subtitle estimated at 969px in an 820px box was shipped
anyway — the word 「自己」 split across lines and had to be re-rendered.

## 8. Cover

Use `assets/series-kit/SeriesCover.tsx`. Pass props only; never restyle.

```
title ≤4 chars per line, titleAccent ≤4 chars
subtitle single line, fits without wrapping
accent = project's own brand colour
```

Avoid abstract noun phrases. Use contrast or a concrete action:
- Good: 「不读源码 / 也能重造」,「克隆声音 / 不上传」
- Bad: 「口袋里的 / AI 开发机」

## 9. Delivery set

```
<project>.mp4
封面-EPxxx-<slug>-横版.png   1920×1080
封面-EPxxx-<slug>-竖版.png   1080×1440
PUBLISH-EPxxx.md              titles + description + first comment
<ep>-promo/NOTES.md           sources, structure, pitfalls, metrics
```

## 10. Metrics that must hold

| Item | Target |
|---|---|
| Duration | Fits the topic and the agreed runtime or platform limit |
| Resolution | 1920×1080, yuv420p, bt709, tv range |
| Audio | 48 kHz, −16 ±0.5 LUFS, TP ≤ −1.5 dBTP |
| Silent gaps | **0** (silencedetect −45dB/1.5s) |
| Subtitle height | ≥56px measured in the rendered frame |
