# Independent Review

Run this before delivering. Self-review has confirmation bias — in four episodes it missed a ship-blocking error every time.

## Why a separate agent

After looking at your own frames ten times, your eye skips known problems. A reviewer with no context of your decisions sees what a viewer sees.

Dispatch a `general-purpose` subagent with the prompt below. Do not summarize your own work for it — give it facts and let it look.

## Prompt template

```text
You are an independent video reviewer. You did not make this. Report only
what you can verify from the files. Answer in the user's language.

## To review
Video: <absolute path>.mp4
Covers: <horizontal path> / <vertical path>
Project: <project dir>
Claim sources: <project dir>/facts.md

Extract frames:
  ffmpeg -y -i <video> -ss <seconds> -frames:v 1 /tmp/rv/<n>.png

## Product facts (every claim must match one of these)
- repo: <owner/name>
- stars: <n> (queried <date>) / forks / created / language / license
- one-line positioning
- core features (list verbatim from README)
- install command
- constraints and prohibited uses (verbatim from README)

## Beat map (seconds)
hook a–b / what b–c / demo c–d / how d–e / boundary e–f / outro f–g

## Answer each
A. Factual accuracy — do all numbers, features, licenses, platform claims match?
   Any invention or exaggeration?
B. Compliance wording — are ethical/legal constraints stated at full strength,
   or softened into friendlier paraphrase? Neither weaken nor dramatize.
C. Rebuilt-UI residue — any number or line of interface text in the rebuilt UI that
   contradicts narration, or that cannot be traced to `facts.md`? Any real screenshot
   that leaked into the rendered frames instead of being rebuilt?
D. Readability — measure actual pixel heights for subtitles, titles, card text.
   Flag anything under 56px (subtitles) / 40px (URLs) / 32px (body).
E. Craft — bugs, overlap, missing elements, stretched images, cut-off text.
   Especially: are all list items rendered?
   Especially: does every beat have a named, code-driven visible event, or does any beat read as a static slide with a slow zoom?
Check the hook and demo against the current episode’s facts and assets. Flag leftover names, claims or screenshots from the example episode.
F. Subtitles vs voiceover — verbatim match? Any drift over 0.3s? Silent gaps?
G. Audio — loudness, true peak, dead air, effects masking dialogue.
H. Series consistency — cover layout identical to previous episodes?
I. Aesthetics — score against the aesthetic rules; cite frame numbers for ✗.
J. Transition precision — does every transition land on the frame declared in `references/storyboard.md`? Any overshoot/bounce that the storyboard marked as disallowed?

## Output
Format: `ID ✗ (frame N: "..." measured XXpx)`. Attach frame numbers.
End with a verdict plus fixes sorted P0 (do not ship) / P1 (must fix) / P2 (suggestion).
No pleasantries.
```

## 手机宽度抽查

从成片提取问题、证据、答案落位后的三帧，分别替换下方的秒数和文件名。
在 390 像素宽、原始大小下检查字幕、命中的资料和答案能否一眼读清。

```bash
ffmpeg -ss 13.4 -i out/raw.mp4 -frames:v 1 -vf scale=390:-1 out/phone-answer.png
```

## Automated frame checks

Sample the final timeline about every 15 frames at 30 fps, plus settled
states and transitions. Render the same frame number in `Promo` and
`CaptionMask` to inspect subtitle bounds using the actual caption layout.

```bash
npx remotion still src/index.ts Promo out/frame.png --frame=60
npx remotion still src/index.ts CaptionMask out/mask.png --frame=60
node scripts/frame-check.mjs out/frame.png --captions=out/mask.png --background='#0F0D14'
```

Use the shot's real flat background color or supply a matching background-only
still via `--edge-reference` for gradients or full-bleed art. The script flags
caption ink inside the 100px side gutters and pixels that differ from the
expected background within 8px of a canvas edge. Inspect flagged frames to
distinguish intentional edge motion from clipping. Check internal overlap,
such as a chip covering code, in the independent visual review. A blank mask
skips the caption check, so include frames with clearly visible captions.

## Acceptance thresholds

| Check | Pass |
|---|---|
| Subtitle cap height | ≥56px measured in frame |
| Caption gutter | ≥100px on the left and right |
| Canvas edge | Review foreground hits in the outer 8px |
| Hero | Graphic ≥170px high or headline font size ≥96px |
| Final hold | ≥30 settled frames before exit |
| URL text | ≥40px |
| Body copy | ≥32px |
| Loudness | −16 ±0.5 LUFS, TP ≤ −1.5 |
| Silent gaps | 0 at −45dB/1.5s |
| Subtitle drift | <0.3s vs voiceover |
| Design-reference width (Collect only, not in final render) | source ≥1200px when available |

## Triage

| Level | Test | Action |
|---|---|---|
| **P0** | Factual error / privacy leak / dead air / missing element | Fix, re-render, do not ship |
| **P1** | Undersized text / overlap / weak boundary section | Fix, re-render |
| **P2** | Thin motion / abrupt transition / flat energy | Record in NOTES, address next episode |

Fix P0 and P1, then ship. Chasing every P2 means never shipping.

## Post-fix

Record each fix in `NOTES.md`:

```markdown
## Review fixes (round N)
| ID | Problem | Fix |
|---|---|---|
| A6 | terminal invented harness 2.4.1 / 214 packages | replaced with README-supported state |
| F2 | 4.2s silent tail | added looping ambient bed |
```

The log is the only thing that stops the same mistake recurring.
