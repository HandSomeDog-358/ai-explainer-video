# Assets this scaffold expects

Promo uses your episode assets. The standalone ConceptDemo includes its two Chinese narration clips in concept-demo/.

```
public/
├── img/
│   ├── overview.png       shot 2  — product / workspace overview
│   ├── demo-1.png         shot 3  — first demo station
│   ├── demo-2.png         shot 3  — second demo station
│   └── …                  any extra visuals your shots reference
└── audio/
    ├── vo/                written by scripts/tts.py
    │   └── hook.mp3 …     one file per VoLine key in story.ts
    └── sfx/
        ├── air-bed.mp3    ambient bed (required — without it the tail is silent)
        ├── whoosh-light.mp3
        ├── kick-001.mp3
        └── typing-keys-dense.mp3
```

## Missing files

`npm run dev` opens fine with nothing here — but rendering fails at the first
missing `staticFile()`. That is intentional: silent placeholders hide broken
shots. Add the files, or remove the shots that need them.

Check what you have before rendering:

```bash
bash scripts/preflight.sh
```

## Sourcing sound effects

`air-bed` is mandatory. The other three are conventional, not required:

| file | used for |
|---|---|
| `whoosh-light` | section transitions |
| `kick-001` | numbers and logo landing |
| `typing-keys-dense` | terminal typing |

Any CC0 pack works. Keep the filenames — `story.ts` refers to them by name.
