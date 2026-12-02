---
name: ai-explainer-video
description: Produce short Chinese explainer videos about AI and software topics — open-source projects, agent skills, AI agents/apps, and AI knowledge concepts — entirely as code-rendered motion graphics (no live-action or real screenshot dependency). Covers topic selection by evidence, six-beat scripting, a frame-precise shot/transition storyboard, voiceover-driven subtitles with word-level timing, Remotion rendering to −16 LUFS, plus covers and publish copy. Use when asked for a short video, promo, or explainer on an AI tool, a skill, an agent, or a technical concept.
metadata:
  agent_created: true
  version: 0.1.0
---

# AI Explainer Video

Produce a short, evidence-based explainer video about an AI or software topic: one hook, one demonstration, one honest boundary. Every frame is **code-rendered** — no real screenshots, no live-action footage, no AI video-generation models. Built on Remotion (React → video), edge-tts (voiceover), and ffmpeg (loudness/color).

## 纯代码渲染视频风格

本技能基于用 Claude 生成 Remotion 视频积累的经验，采用"纯代码渲染"的视频风格：不依赖真人实拍、不依赖产品真实截图、不调用 Seedance/Runway 等视频生成模型。所有画面——图表、界面、线框、水墨/手绘动画——都用 Remotion/Canvas 组件逐帧画出来，再用 ffmpeg 合成配乐与旁白。

这种风格的核心约束——以下四条是本技能唯一的权威定义，后文其他小节（Non-negotiables、Asset bar、镜头转场分镜）提到同样的规则时只做简短引用，不重复展开：

1. **没有素材，就重建它（唯一素材规则）。** 任何需要出现在画面上的界面、数值、关系图，都用代码还原，而不是截图粘贴。截图只能作为*设计参考*留在工作文件里（用于核对真实比例和文案），不进最终渲染——这条规则没有例外，包括"操作演示"类镜头：录屏和真实截图都不直接用作画面素材，也要重建成代码动画。
2. **几何化、极简、留白。** 画面元素少而清晰：一个强调色、一组几何图形、必要的文字。避免真实 UI 的杂乱细节——重建时只保留服务叙事的部分。
3. **转场精确到帧，不说"流畅"。** 不写"让它平滑一点"这种模糊指令，而是写清楚哪一帧元素落位、有没有回弹、下一镜何时接入。例如："卡片必须在第 42 帧完全落地，不允许回弹；字幕在第 45 帧开始显现。"这类帧级描述是本风格可执行、可复核的关键。
4. **每个 beat 需要一个"可见事件"（唯一定义）。** 可见事件 = 观众能看到的具体变化，且必须由动画组件实现——计数、状态翻转、描边、飞入等。只有一个强调色的渐变、一张静态图加缓慢缩放，都不算可见事件，那是幻灯片。如果一个 beat 只能写出"展示标题"之类的静态描述，说明它需要重新设计或与相邻 beat 合并。

实践上，这意味着原来的三档素材分级（A 实拍截图 / B 截图+重建 / C 完全重建）收敛为**单一要求：全部走 Tier C（完全重建）**。保留的只是"事实来源仍需可溯源"——重建画面里出现的每一个数字、每一句界面文案，依然必须能在 `facts.md` 里找到引用（README、文档、源码、实测），只是不再允许用截图本身充当证据或画面素材。分镜表（`references/storyboard.md`）的"事实依据"列就是用来记录这条引用的，方便交付前直接核对，不用再逐条翻 `facts.md`。

## 口播与镜头叙事

每期只写中文口播，字幕沿用同一份中文稿。英文产品名、按钮名、命令和网址可在画面中保留原文，口播讲观众要做的动作和能看到的变化。例如画面高亮 `Export`，口播说"点右上角的导出，刚才那段录音就存好了"。

参考其他作品时，先说清想借鉴的手法，再从本期的事实和素材重写镜头。例如借鉴"前后对照"时，可以用同一个查询演示断网前后的结果。问题、操作、解说和画面取自自己的演示。引用第三方截图或原话时，在 `facts.md` 标出来源。脚手架里的上一期画面只作版式示例，交付前核对项目名、数据、截图与本期是否一致。

镜头切换时，新观点用硬切，连续操作用同方向横移。同一个问题或证据跨镜出现时，让观众能跟着它移动。重建出的操作演示画面，在口播提到细节时短推近，留出静止阅读时间——这是对代码重建的画面做运镜，不是对截图做运镜。AI 知识图解可用暖白、墨色、深青主题，见 `ConceptDemo` 四秒中文样片。

画面按这一拍要说明的内容选。关系或过程适合图形，短结论适合大字，证据适合原文重建后的文字版式，操作适合把界面状态变化还原成代码动画（见上文"唯一素材规则"，不直接用真实截图或录屏作画面）。关键元素需要引导视线时可短弹入，阅读原文和字幕时保持画面稳定。知识选题可在 `STORY` 为六段指定画面和本期封面。渲染前检查转场后的口播时窗，交付前按约 390 像素宽抽查问题、证据和答案。见 [知识选题模板](references/formats.md) 和 [终检](references/review.md)。

## 镜头转场脚本分镜（Storyboard）

在写 Remotion 代码之前，先把六段脚本拆成逐镜头的转场分镜表，固定格式见 `references/storyboard.md`。分镜表至少包含以下列：

| 列 | 说明 |
| --- | --- |
| 镜号 | 顺序编号，如 B1-01、B1-02（beat 编号-镜头序号） |
| 对应 beat | 六段脚本中的哪一段 |
| 画面描述 | 这一镜要重建出什么画面（组件、元素、状态） |
| 可见事件 | 观众看到的具体变化（计数到多少、哪个状态翻转、什么飞入） |
| 转场方式 | 进入本镜的转场类型：硬切 / 叠化 / 横移推拉 / 擦除 / 定格保持 |
| 落位帧 | 转场完成、元素稳定的具体帧号（如"第 42 帧落地，禁止回弹"）——帧号以 `story.ts`/Remotion Composition 配置的 fps 为准，填表前先确认本期用的 fps |
| 时长 | 本镜持续帧数/秒数 |
| 口播对应句 | 这一镜覆盖的口播原文片段 |
| 音效/配乐线索 | 本镜是否有音效触发点（如翻转音、提示音）或配乐转折，对应 `story.ts` 里的 sfx 时间戳；多数镜头可留空 |

分镜表写完后再开工：它是 Build 阶段的输入，而不是渲染后补写的文档。任何转场帧号的调整都要回写分镜表，保持与 `buildTimeline()` 实际输出一致，不能让分镜表和代码各说各话。

## Four topic types

The six-beat skeleton stays the same; what changes is where evidence comes from and what beats 3–5 argue. Read `references/formats.md` for each type's beat plan.

| Type                               | Central question                | Evidence source                       |
| ----------------------------------- | -------------------------------- | -------------------------------------- |
| **Open-source project**            | What does it solve?             | README text/diagrams rebuilt in code, API fields |
| **Agent skill**                    | What capability does it add?    | Before/after usage rebuilt in code, skill docs |
| **AI agent / app**                 | What does it do on your behalf? | Product UI rebuilt in code, official demo described |
| **Mechanism (any drawable topic)** | Why does it behave this way?    | Diagrams you draw, code, measurements |

## When to use

- "把 xx 做成视频 / 做个科普 / 出一期"
- Explaining a tool, a skill, an agent, or a technical concept to a general developer audience
- Continuing a serialized format (e.g. one topic per day)

Do **not** use for: long-form tutorials, screen-recorded walkthroughs, or anything requiring the target software to be installed and run, or anything that must show unaltered live-action/real-screen footage.

## The six phases

| Phase               | Output                                                               | Gate                                                                                                                |
| ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 1. **Select**       | 2–3 candidates with numbers, assets, hook, risk                      | Ask the user to choose when the topic is open. A request to make a video about a named topic already selects it.    |
| 2. **Collect**      | Sourced facts in `facts.md` (no screenshots carried into render)      | Verify claims and interface details before writing narration — every fact must be citable even without a screenshot |
| 3. **Script**       | Six beats with voiceover copy and durations                          | `references/playbook.md` §3                                                                                         |
| 4. **Storyboard**   | Shot-by-shot transition storyboard (frame-precise)                   | `references/storyboard.md` — every shot has an entry before any Remotion code is written                            |
| 5. **Build**        | Hook and first demo station preview, then finish the remaining shots | Check sample readability and direction first. See [the playbook](references/playbook.md#sample-two-key-beats-first) |
| 6. **Deliver**      | MP4 + cover (H+V) + `PUBLISH-EPxxx.md`                                | `references/review.md` before shipping                                                                              |

## Non-negotiables

1. **Subtitles come from the voiceover, not from a second script.** One text source, one timing source. Violating this guarantees permanent drift that no amount of nudging fixes.
2. **Every number on screen must trace to a source** — an API field, a README line, or a measured value. No invented version numbers, package counts, or ports. This still applies after moving to pure code rendering: a rebuilt UI is not an excuse to invent its content.
3. **No real screenshots or live-action footage in the final render** — see the 唯一素材规则 above (section "纯代码渲染视频风格", rule 1). Reference screenshots may sit in the working folder for design calibration only.
4. **Check the mix before rendering.** `node scripts/check-mix.mjs` flags effects sitting under speech and lines with no breath between them. "The voiceover sounds messy" is usually a mixing defect, not a TTS one.
5. **Check text width before rendering.** `scripts/check-copy.mjs "<copy>" --size=42 --width=820` estimates whether a line fits. Bad wraps are the most repeated defect and they are measurable in advance.
6. **Sample two key beats first.** Check the hook and first demo station before polishing the other four beats.
7. **One definition, three tracks.** `story.ts` holds shots, captions, and sound cues together; `buildTimeline()` resolves them. Never keep a second table of voiceover offsets or sfx timestamps — that duplication is what breaks whenever a duration changes.
8. **Transitions change the timeline — and must be specified to the frame.** If you enable `TransitionSeries`, shots overlap and total length shrinks. Derive voiceover offsets from `buildTimeline()` — never hard-code them. Every transition entry in the storyboard (`references/storyboard.md`) states the exact landing frame and whether any overshoot/bounce is allowed; "make it smooth" is not an acceptable spec.
9. **Every beat needs a "可见事件"** — see the definition above (section "纯代码渲染视频风格", rule 4). Frame-diff metrics do not catch a slide dressed up as motion; only a named, code-driven event does.
10. **Run an independent review** with a fresh-context subagent before delivering. Self-review has confirmation bias; this has caught ship-blocking errors in every episode produced so far.

## Asset bar (fail fast)

Reject a topic up front when it cannot clear this:

- A citable description of the mechanism — README, docs, source, or a spec. Without it the narration can only say empty things.
- Enough sourced detail to **rebuild in code** a 4.5-second demo beat — no real screenshot is used as the visual itself, so the rebuild must be detailed enough to read as the real thing (exact labels, exact values, exact states).

### Single tier: full code rebuild

Every visual element — product UI, diagrams, charts, data states — is redrawn in Remotion/Canvas components, per the 唯一素材规则 above. There is no "real capture" or "capture + rebuilt parts" tier anymore: a screenshot, even a sharp one, reads as a slide the moment the narration claims something is *changing*, so the skill defaults straight to a rebuild for every beat.

This raises the sourcing bar, not lowers it: every number and every line of interface text inside the rebuilt UI must be traceable in `facts.md` to README text, docs, source code, or a measurement you ran — screenshots may still be gathered during Collect as a design reference, but they are discarded before Build and never appear in the rendered output.

For concept videos where no product UI exists, this was already the default — the discipline on sourcing facts is unchanged, documented in `references/pitfalls.md`.

## Remotion specifics

This skill covers narrative and production flow, not Remotion API detail. When unsure about markup, captions components, or rendering flags, prefer the official `remotion-dev/skills` (`npx skills add remotion-dev/skills`) or the live docs over memory — APIs move.

Remotion's licence is **not** MIT: free for individuals, non-profits, and for-profit companies with ≤3 employees; larger organisations need a company licence. Surface this whenever the output may be used commercially.

## Environment

Portable by default. Detect, don't assume:

```bash
bash scripts/preflight.sh      # checks node, ffmpeg, python, edge-tts
```

Override paths via env vars when needed: `FFMPEG=/path/to/ffmpeg`, `FFPROBE=...`.
Never hardcode a home-directory path into a project.

## Bundled resources

| Path                      | Use                                                                                                                                                                                                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `references/playbook.md`  | Full production flow: beats, timings, code contract, render commands                                                                                                                                                                                                       |
| `references/formats.md`   | Beat plans for the four topic types                                                                                                                                                                                                                                        |
| `references/storyboard.md`| Shot/transition storyboard template — frame-precise, filled in before Build                                                                                                                                                                                               |
| `references/interface-story.md` | Worked example for interface shots: four-layer structure, state-driven rendering, a filled storyboard, sourcing discipline |
| `references/pitfalls.md`  | Failure modes seen in production, ordered by severity                                                                                                                                                                                                                      |
| `references/review.md`    | Independent review prompt + acceptance thresholds                                                                                                                                                                                                                          |
| `references/publish.md`   | Title/description rules per platform                                                                                                                                                                                                                                       |
| `assets/scaffold/`        | Remotion skeleton: `components/diagram.tsx` (structure), `components/motion.tsx` (camera/drawer/burst/stream), `components/transition.tsx` + `story.ts` (transitions with auto-recomputed timeline), worked beats `S3Concept` / `S3Motion`, and a `TransitionDemo` sampler |
| `assets/series-kit/`      | Cover template with locked layout — do not restyle per episode                                                                                                                                                                                                             |
| `scripts/tts.py`          | Voiceover synthesis + word-level timing export                                                                                                                                                                                                                             |
| `scripts/check-copy.mjs`  | Check copy width, hero size and settled hold before rendering                                                                                                                                                                                                              |
| `scripts/frame-check.mjs` | Check caption bounds and edge pixels in rendered stills                                                                                                                                                                                                                    |
| `scripts/check-mix.mjs`   | Check SFX sitting under speech, and lines with no breath between them, before rendering                                                                                                                                                                                     |
| `scripts/preflight.sh`    | Dependency check                                                                                                                                                                                                                                                           |

## Length

Choose a runtime by what the viewer needs to understand.

- **25–35s** for one feature, one comparison, or one small concept.
- **40–55s** for one AI concept with a complete example.
- **55–75s** for multi-step reasoning, source comparison, or meaningful limitations.

Treat these ranges as planning guidance. Use six beats by default and allocate time to each based on the narration and what the viewer needs to read. Use an explicit runtime from the user or publishing destination when one applies. See [format guidance](references/formats.md#length-by-content).

## Series identity

Recurring episodes share: badge position, cover template, six-beat skeleton, subtitle style, outro structure, and the pure-code-rebuild visual language. Only content, accent colour, and hero visual change per episode.

The badge label (`series` prop, default `AI 科普`) describes the **channel**, not the topic type. Do not label a series after one of its four topic types — a series that starts on GitHub projects and later covers a protocol should not carry a "GitHub" badge.
