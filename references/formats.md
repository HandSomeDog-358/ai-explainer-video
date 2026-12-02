# Topic Formats

Six beats every time, and every beat is code-rendered — no real screenshots in the final output. What changes by topic type is **what beats 3–5 argue** and **where the sourced facts behind the rebuild come from**.

Pick the type before writing a single line. Choosing the wrong skeleton is the most expensive mistake — it only surfaces at the demo beat, when the material doesn't support the argument.

---

## Type 1 · Open-source project

**Central question:** what does it solve, and how?

**Hook source:** a counter-intuitive capability. Not "it's a tool for X" but "it does X without Y".

| Beat | Argues | Evidence |
|---|---|---|
| 1 Hook | Counter-intuitive claim | Concept graphic |
| 2 What | Scale + positioning | Star count (sourced), UI rebuilt in code |
| 3 Demo | **The mechanism** — how it achieves the claim | UI rebuilt in code, state-driven |
| 4 How | Cost of entry | Install command |
| 5 Boundary | What it can't / shouldn't do | README limitations |
| 6 Outro | Identity | Logo, repo, license |

**Trap:** describing features instead of mechanism. "It supports A, B, C" is a spec sheet, not a video. Say *how* it does the surprising thing.

---

## Asset rebuild path (all types)

Every beat is rebuilt in code — there is no screenshot rung to fall back to. The question is only **how much of the interaction** a given beat needs to rebuild. Walk down this ladder and stop at the first rung that satisfies the beat's claim.

### Rung 1 · Gather a design reference (not used in the render)

During Collect, gather the real screenshot(s) if they exist, purely to calibrate proportions, colours and copy for the rebuild. Note the exact source of every string and number in `facts.md`. This reference is discarded before Build and never appears in the rendered output — it is not rung 1 of what to *show*, it is prep for what to *draw*.

### Rung 2 · Rebuild the static frame in code

Redraw the layout with divs/Canvas, matching the design reference's proportions and copy exactly. Use this for beats that only need to show a state, not a change in that state.

Cost: ~80–150 lines. Benefit: you control every pixel and every number, and nothing in it depends on a screenshot still existing or being readable.

### Rung 3 · Rebuild the interaction, not just the frame

The beat's claim is usually about **what changes**: an approval arrives, a status flips, a value fills. A static frame cannot argue that — this is the default rung for the Demo beat in every topic type.

Build the state machine instead:

```
initial state → trigger → transition → settled state
```

Record each transition's landing frame (and fps) in the shot's storyboard
entry (`references/storyboard.md`) before writing the component — "settled
state" is not a vague feeling, it is a specific frame number you can point to.

Worked example (mobile approval flow):

| Frame | State |
|---|---|
| 0–24 | user message types in |
| 24–44 | agent reply appears |
| 42–62 | approval card slides up |
| 54–76 | tap ripple → button turns green, label changes to 已允许 |
| 80–98 | card collapses |
| 92–143 | "Running migration…" with a progress bar |

That sequence is the whole argument. No screenshot can do it.

### What stays your responsibility at rungs 2–3

Since the UI is drawn by code, every string in it is your claim, not the project's. Cross-check each one against `facts.md` — a fabricated port number or pass count is now unattributable to the project. There is no "but that's what the screenshot showed" defence anymore.

### Choosing between rung 2 and rung 3 quickly

Ask: *is this beat about what the thing looks like, or about what it does?*

- Looks like → rebuild the static frame (rung 2)
- Does → rebuild the interaction (rung 3)

In practice, a five-of-six-beat rebuild is normal: most beats are about behaviour, not appearance.

## Type 2 · Agent skill

An agent skill is a capability package. The interesting thing is never the package — it's **what the agent could not do before**.

**Central question:** what capability does this add, and what changes because of it?

**Hook source:** a before/after gap. "Without this, the agent forgets everything between sessions."

| Beat | Argues | Evidence |
|---|---|---|
| 1 Hook | The gap that existed before | Two states, side by side |
| 2 What | What the skill is + who made it | Skill name, scope |
| 3 Demo | **Before vs after**, same task | Two runs, or a split screen |
| 4 How | Install / activation | One line, rebuilt in code |
| 5 Boundary | When it doesn't help | Docs, limits |
| 6 Outro | Identity | Name, source |

**The demo beat must be a comparison.** Showing only the "after" state is a feature list. The before state is what makes it land.

**If you can't show the before:** show the *failure mode* instead — what the agent does wrong without it. A concrete failure is stronger than an abstract claim.

---

## Type 3 · AI agent / app

**Central question:** what does it do on your behalf, and how much do you have to supervise?

**Hook source:** the delegation. "You say one sentence; it finishes the job." Or the inverse — "it stops and asks you before spending money."

| Beat | Argues | Evidence |
|---|---|---|
| 1 Hook | The delegation, or the control | One concrete task, rebuilt in code |
| 2 What | Positioning + who it's for | Product UI rebuilt in code |
| 3 Demo | **The task flow** — input → process → result | Product UI rebuilt in code, step by step |
| 4 How | Access (install / web / API) | One line, rebuilt in code |
| 5 Boundary | What it won't do unsupervised | Permission model rebuilt in code, docs |
| 6 Outro | Identity | Name, link |

**The demo beat is a journey, not a screenshot.** Show the input, at least one intermediate state (a plan, a tool call, an approval card), and the result. A single "finished" screenshot reads as fake.

**Approval and permission UI is precious material.** It answers "can I trust it" better than any claim you could write.

---

## Type 4 · Mechanism (anything you can draw)

**Central question:** why does it behave this way?

Use this for AI knowledge concepts and related mechanisms: how tokens are split, how attention weights are computed, how RAG retrieves, how MCP transports, how a cache invalidates, how a queue drains.

No product to show. Every visual is one you draw, using `assets/scaffold/src/components/diagram.tsx`. This type is the most demanding on motion design and the easiest to make boring.

**Hook source:** a **misconception**. Not "let me explain X" but "you probably think X works like this — it doesn't."

| Beat | Argues | Evidence |
|---|---|---|
| 1 Hook | The misconception, stated plainly | A wrong diagram |
| 2 What | The correct model in one sentence | A corrected diagram |
| 3 Demo | **The mechanism, step by step** | Animated diagram + code |
| 4 How | Where you actually meet it | A real code snippet or config |
| 5 Boundary | When it doesn't apply / the cost | Numbers, trade-offs |
| 6 Outro | Recap in one line | Text only |

**Rules for mechanism videos:**
- The hook must name a belief the viewer holds, then break it
- Beat 3 needs **visible state change** — a value moving, a request travelling, a table filling. Static diagrams with narration are a slideshow.
- Beat 5 must include a real cost or trade-off. Mechanisms without costs sound like advertising.
- Budget extra time: hand-drawn diagrams take 2–3× longer than screenshot layouts.

**Diagram primitives** (`components/diagram.tsx`): `Node`, `Arrow`, `Pulse`, `Compare`, `Stack`, `Readout`. Static structure — each takes `progress` 0→1 so the diagram builds with the narration.

**Motion primitives** (`components/motion.tsx`): `CameraPush` (dolly toward a point), `Drawer` (panel slides in over a scrim), `Burst` (one event fans out), `Converge` (many inputs collapse), `Stream` (packets travel a path), `Scan` (light band sweeps), `FlipCard` (3D before/after), `Spotlight` (isolate one stage).

Two worked examples ship in the scaffold, openable as `ConceptDemo` and `MotionDemo`:
- `shots/S3Concept.tsx` — four-second retrieval example on warm paper. The question docks and the matching sentence moves under the answer. Pass local narration cue starts as `searchAt` and `answerAt` when reusing the visual
- `shots/S3Motion.tsx` — camera push + stream + burst + drawer on one story

**Layering order that works:** background → path → packets → nodes → drawer → spotlight. Keep the camera push around the *diagram only*; move the headline outside it, or the push will crop your text.

**Density rule:** a static diagram with narration is a slide. Something must change at least every 3–4 seconds — a packet moving, a value counting, a node lighting, a panel arriving.

### Capacity limit — the most common way these fail

One 30–45s video holds **one core idea**. Not three.

```
1 core concept + 1 analogy + 1 piece of evidence
```

If you find yourself introducing a second concept to explain the first, you have two videos, not one. Split them.

Signal you've overfilled: the narration needs "也就是说" or "换句话说" more than once. Each of those is a concept that didn't fit.

### Analogies must be falsifiable

Analogies are how mechanisms become graspable — and how they become wrong.

Every analogy has a boundary where it stops holding. Beat 5 must say where:

| Analogy | Where it holds | Where it breaks |
|---|---|---|
| Attention as "focus" | It weights some inputs more | It is not selective looking; nothing is ignored, weights are a weighted sum |
| Context window as "memory" | Recent items are available | Nothing is remembered between calls; it is rebuilt each time |
| Embedding as "coordinates" | Similar meanings sit close | Distance is not semantic truth, only learned proximity |

**Rule:** if you cannot state where the analogy fails, you do not yet understand the mechanism well enough to teach it. Write the boundary first, then the explanation.

---

## Choosing between types

A topic can be ambiguous. Decide by **what you can actually show**:

| If you can show… | Use |
|---|---|
| A tool's mechanism, rebuilt in code | Type 1 |
| Two runs of the same task, rebuilt in code | Type 2 |
| A task completing step by step, rebuilt in code | Type 3 |
| Nothing but diagrams | Type 4 |

When a topic straddles two, pick the one whose demo beat you can *actually produce*. A partly-faked demo is worse than a narrower claim.

---

## Length by content

| Content | Typical runtime | What needs time |
|---|---|---|
| One feature, comparison, or small concept | 25–35s | A clear before/after or one concrete example |
| One AI concept with a complete example | 40–55s | The question, the mechanism, and the result |
| Multi-step reasoning, source comparison, or important limitations | 55–75s | Each step, the evidence, and its implications |

Use the six-beat outline to budget the first cut. Leave time after the evidence or answer lands so viewers can read it. Split a longer narration into natural blocks and check the final timeline after changing shot durations.

---

## Series mixing

A series can mix types — but keep the **skeleton** identical:

- Same badge position, same beat count, same subtitle style, same outro structure
- Only the accent colour and hero visual change

Viewers recognise the format before they recognise the topic. That's the asset.


### 用主片模板制作知识选题

在 `src/story.ts` 的 `STORY` 中为六段分别填写 `visual` 和全中文 `vo`。
`statement` 呈现一个问题或结论，`cards` 用于两到三项对照，`retrieval`
用三张来源卡和一条证据展示检索过程。让 `searchCue`、`answerCue` 分别引用
本镜头中两句口播的 `key`。首屏问题、来源名、证据句和答案都来自本期脚本。陈述和对照的 `symbol`
可选，省略时直接显示文字。检索图解用文档、定位和连线解释证据如何参与回答。
有可核对的原文时，让原文占主位。讲实际界面操作时，把界面状态变化重建成
代码动画（做法与分镜范例见 [界面类镜头样例](interface-story.md)），不截图、不录屏。需要引导视线时
让关键元素短弹入，长文字留出静止阅读时间。

填写 `cover` 生成同一期横竖封面。标题两行尽量各四字，`visual` 可放一句短问题。
纯知识图解可以直接用这三种版式和本期口播，按需增加背景音乐和音效。
可从 [完整知识样例](knowledge-story.md) 复制配置。
