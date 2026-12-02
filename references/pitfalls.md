# Pitfalls

Failure modes observed across four shipped episodes. Ordered by how much damage they do.

## Ship-blocking

### Subtitles written from a second script
Symptoms: subtitle says one thing, voiceover says another; timings never converge no matter how much you nudge.
Fix: one text source, one timing source. Generate subtitles from `vo-timing.json` verbatim.

### Invented numbers on screen
Symptoms: terminal shows `v2.4.1`, `added 214 packages in 38s`, `listening on :7860` — none of which the project has.
Fix: every number traces to an API field, a README line, or a measurement. If you cannot point at the source, delete it and use a qualitative phrase.

### Stale values copied from a design reference into the rebuild
Symptoms: the reference screenshot's own status bar reads `Star 93,256`, and that stale number gets redrawn into the rebuilt UI alongside a headline that says `116,677`.
Fix: a design reference is for proportions and copy, not for numbers — re-verify every number against `facts.md` at the moment you draw it, not against what the reference happened to show on the day it was captured.

### Silent tail
Symptoms: last voiceover line ends, then 4 seconds of absolute silence (RMS −180dB). Readers think the file is broken.
Fix: loop an ambient bed at low volume across the whole timeline with fades at both ends.

### Compliance text softened
Symptoms: README says "only with its owner's permission"; your card says "only voices you have the right to use."
These are not the same claim — one is consent, the other is ownership. Paraphrasing ethical constraints into friendlier wording is a factual error.
Fix: quote the source verbatim for the constraint, and keep the English original on screen.

### React hooks inside `.map()`
Symptoms: a list renders only its first item.
Fix: hoist the hook, compute per-item timing with a plain function.

### Static image + narration reads as a slideshow
Symptoms: the viewer says "别像 PPT 一样". Five of six beats are a screenshot or a text card, each held 4–5 seconds while voiceover plays. Nothing on screen changes after the entrance.
Why it happens: the file technically has animation (fades, a 4% push), so metrics look fine — but nothing *happens*. A 4% push is not motion an audience can perceive.
Fix: per beat, name the event the viewer is watching for, then animate that event:
- a value that counts (0 → 79,725)
- a state that flips (0 agents → 1 agent, APPROVAL NEEDED → APPROVED)
- an element that arrives with consequence (card slides up, then collapses)
- a cursor that types
If you cannot name such an event, the beat is a slide — rebuild it or cut it.

Corollary: **frame-diff metrics do not measure this.** In one rebuild the mean pixel delta *fell* (3.5 → 2.9) even though every beat gained a real state change, because code-drawn UIs use small text on dark backgrounds. Judge by whether a state changes, not by how many pixels moved.

## Makes it look amateur

| Problem | Symptom | Fix |
|---|---|---|
| Animation starts at frame 0 of the segment | 0.3–0.8s of near-black right after every cut | Start entrance at −10 to −16 frames |
| Rebuilt panel's own background doesn't match the shot background | A bright/dark rectangle seam around the panel | Match the panel's background colour to the shot background, or give it an intentional border/shadow |
| Rebuilt UI text clipped at the panel edge | First letter clipped (`Check` → `heck`) | Measure text width before committing the layout — `scripts/check-copy.mjs` — don't scale a text block to fit |
| Design-reference screenshot leaks into the final render | Reviewer flags a real screenshot in a delivered frame | Design references are discarded before Build; if one appears in `out/`, it was pasted in instead of rebuilt |
| Effect running under a whole sentence | Viewer says "口播很乱"; voice is actually clean | Keep sustained effects ≤2s at vol ≤0.16, or move them into gaps. `scripts/check-mix.mjs` |
| Kick landing mid-word | A thud that reads as a glitch, not emphasis | Fire on the frame the value/logo *settles*, not when it appears |
| No breath between lines | Two sentences fuse into one; sounds rushed | ≥0.28s of speech gap; push the next line's `in` later |
| Rebuilt UI with invented strings | A port, count, or version the project never had — now your error, not theirs | Every string inside rebuilt UI comes from `facts.md` |
| Text below 32px | Body copy you want read but can't be | Subtitle ≥56px measured, URL ≥40px, body ≥32px |
| Voiceover overruns its window | Line gets cut mid-word | Measure with ffprobe; rewrite shorter rather than speeding up |
| Subtitles split on commas | 1.3s flashes | Split only on 。！？ |
| Same motion reused every beat | Whole video feels like one fade | One signature move per beat |

## Zooming and focusing

Use `transformOrigin` + `scale`. Do **not** hand-compute `translate` offsets — the direction is easy to invert, and the failure looks like "zoomed to the wrong corner."

```jsx
transformOrigin: '88% 76%',   // the thing you want centred
transform: `scale(${zoom})`,
```

## Selection traps

- **README without enough detail to rebuild from** is not usable — a topic with no citable description of its mechanism, UI labels, or states fails the asset bar even though no screenshot is needed anymore. Check `facts.md` coverage before proposing, not image count.
- **A design reference under 800px wide** makes the rebuild's proportions a guess rather than a measurement. Prefer ≥1200px references when they exist; when they don't, measure from docs/specs instead.
- **Famous projects** have been covered everywhere; the angle is the hard part, not the material.
- **Two projects in the same niche** in one batch means one gets cut — check for overlap before proposing both.
