# Hand-Painted Cartoon Animation — Claude, Muse AI, ChatGPT, Gemini & Antigravity

Make a short hand-painted cartoon with Lidi, a stick-figure character drawn in flat wash and boiling ink — fast on a machine with no GPU. Flat-fill is the default (watercolour is an opt-in), with 28 acted emotions, drawn key views, a storyboard-first workflow, and a headless renderer that reviews every shot with contact sheets, frame strips and crops before the MP4 is written.

- **Format:** 1920×1080, 24 fps, any length (the default project is 10 s). Instructions are written for Indonesian text; titles and skill names are in English for discoverability.
- **Style:** handmade, alive, one piece — brush strokes, ink lines that boil 12 times a second, flat 2D, no text on screen, no 3D. Soft palette, no pure black or white. Every shot has an event; every seam has a transition.
- **Character:** Lidi — big round head (radius 1.3u), 3-stroke hair tuft, caping as the signature hat, 8u tall. 28 emotions, 24 eye types, 16 mouths, 11 hats, 19 emotes, 12 dances — every emotion a face, a colour and a beat-locked way of moving.
- **Workflow:** storyboard (with a reads timing sheet) → build one shot at a time → review loop (contact sheet per shot, strip per key motion, crop per face) → render. Stills first, then the clip.
- **Honest note:** measured on the complete edition demo (same engine): a 30-second clip renders in about 2 minutes 18 seconds on a machine without a GPU (draw ~0.7 ms/frame; wall time is dominated by Playwright screenshots, ~137 ms/frame). Renders are deterministic — the same still rendered twice is byte-identical. Music is optional: set `bpm`/`offset` and `PROJECT.audio` and the renderer muxes it in; no demo audio is included, and audio muxing was not tested end-to-end with a real song file.

## Free edition (this repo)

This is the free edition (v1). It contains the complete engine: `src/core.js` (vanilla Canvas 2D: paint, inkLine, glow, timing, motion, camera, effects, paper), `src/lidi.js` (Lidi: 28 emotions, 24 eyes, 16 mouths, 11 hats, 19 emotes, 12 dances), `src/timeline.js` (shots, loops, renderAt), `src/sheets.js` (model-sheet loops: `?loop=emotions`, `?loop=views`), the studio preview (`studio.html`), the headless renderer (`render.mjs`), the storyboard + scene templates, and this guide (`SKILL.md`).

The following are **not** in this free edition — they are in the complete edition: the 10-second demo scene (`src/scenes/demo.js`, "Kunang-kunang"), the six real cases (`references/CASES.md`), the emotion acting-notes table (`references/EMOTION_LIBRARY.md`), and the GPU probe (`gpu_probe.mjs`).

## Complete edition ($6 on Agensi.io)

The complete edition adds the demo scene, the case library, the emotion library and the GPU probe: https://www.agensi.io/skills/hand-painted-cartoon-animation

## Structure

```
├── SKILL.md                 # Workflow + operating rules (read this first)
├── README.md                # This file
├── LICENSE.md               # MIT License
├── ATTRIBUTION.md           # Credit to the adapted source (JohnHeibel, MIT)
├── .gitignore               # Ignores render output + node_modules
├── src/
│   ├── config.js            # PROJECT: duration, fps, bpm, fill, audio
│   ├── core.js              # Vanilla Canvas 2D engine
│   ├── lidi.js              # Lidi: views, emotions, eyes, mouths, hats, emotes, moves
│   ├── timeline.js          # shots(), LOOPS, renderAt()
│   └── sheets.js            # Model-sheet loops (emotions, views)
├── studio.html              # Scrubber + ?t= / ?loop= hooks for render.mjs
├── render.mjs               # Headless renderer: clip, frames, encode, sheet, strip, crop, still, loop
├── templates/
│   ├── STORYBOARD_TEMPLATE.md  # Storyboard format + worked example
│   └── SCENE_TEMPLATE.js    # Start a new video from here
└── project/
    └── package.json         # playwright dependency, npm scripts
```

## How to use

1. Install this folder as a skill in Claude, Muse AI, ChatGPT, Gemini, or Antigravity. Run `npm install` (playwright) once, plus `npx playwright install chromium`, and have `ffmpeg` ready for MP4 output.
2. Write the storyboard first (`templates/STORYBOARD_TEMPLATE.md`): logline, world, motif, Lidi's emotion arc, shots with reads. Show it to the person you're making the video for before you build.
3. Start from `templates/SCENE_TEMPLATE.js`: copy it to `src/scenes/my_video.js`, fill in the shots, add its script tag to `studio.html` (after `src/sheets.js`). Build one shot at a time — block the key poses, check them as stills, add the motion between them. There is no demo scene in this free edition — the 10-second "Kunang-kunang" demo is in the complete edition.
4. Review every shot with the review loop (`--sheet`, `--strip`, `--crop`, `--crop-at`, `--loop=emotions` / `--loop=views`), then render: `node render.mjs --clip --out=out/video.mp4`.

## Origin & credit

Original work, written from scratch by Ade Nurcahya Dandika (© 2026, MIT). The pattern is adapted from **ClaudeAnimationBase** by **JohnHeibel** (https://github.com/JohnHeibel/ClaudeAnimationBase, MIT License, Copyright (c) 2026 John Heibel) — the original code and text were NOT copied; the pattern (guide structure, character function with views and emotions, shots as pure functions of time, headless renderer with sheets/strips/crops, studio scrubber) was adapted, and the core fix is ours: flat-fill is the default, so it renders fast without a GPU. The original MIT license text is reproduced in `ATTRIBUTION.md`.

## License

MIT License — Copyright (c) 2026 Ade Nurcahya Dandika. See `LICENSE.md`.

## More Skills from the Same Creator

- **Stickman World Unstoppable Shorts — Claude, Muse AI, ChatGPT & Gemini** (free) — vertical 9:16 animated shorts with cute 3D stickman characters, a stylized 3D cartoon world, and professional camera moves. https://github.com/shadowxrimuru/Melek-ilmu-stickman-shorts-claude
- **Oyen Stick Figure Shorts — Claude, Muse AI, ChatGPT & Gemini** (free) — vertical 9:16 stick-figure Shorts: a thin-line blue figure under a full moon, a minimalist house, and big bilingual text (Indonesian + English). https://github.com/shadowxrimuru/Oyen-stick-figure-shorts-Claude-Muse-ai-cgpt-Gemini-
- **Stickman World Unstoppable Shorts — Claude, Muse AI, ChatGPT & Gemini** ($2) — the complete edition on Agensi.io. https://www.agensi.io/skills/stickman-world-unstoppable-shorts
- **Oyen Stick Figure Shorts — Claude, Muse AI, ChatGPT & Gemini** ($2) — the complete edition on Agensi.io. https://www.agensi.io/skills/oyen-stick-figure-shorts-claude-muse-ai-chatgpt-gemini
- **Animated Short Film Studio — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — make a vertical 9:16 animated short film from a raw idea to a finished MP4: character sheets, story bible, keyframes, shot plans, Indonesian TTS narration, ffmpeg assembly. https://github.com/shadowxrimuru/Animated-short-film-studio-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **YouTube Chapter Clipper — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — turn a YouTube video into meaningful chapter clips: semantic chapter map, frame-accurate cuts, batch English → Indonesian subtitles, bilingual SRT, burned subtitles. https://github.com/shadowxrimuru/YouTube-chapter-clipper-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Animated Short Film Studio — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the technical notes (CATATAN-TEKNIS.md) not in the free version. https://www.agensi.io/skills/animated-short-film-studio-claude-muse-ai-chatgpt-gemini-antigravity
- **YouTube Chapter Clipper — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the technical notes (CATATAN-TEKNIS.md) not in the free version. https://www.agensi.io/skills/youtube-chapter-clipper-claude-muse-ai-chatgpt-gemini-antigravity
- **Horror Village Video AI Portrait — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — Indonesian village horror videos in 9:16: 8 characters, 3-layer scenes, jumpscare timing, blood-drip titles, TAMAT ending with aqidah correction. https://github.com/shadowxrimuru/Horror-village-video-ai-portrait-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Horror Village Video AI Landscape — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — Indonesian village horror videos in 16:9: 8 characters, 3-layer scenes, jumpscare timing, blood-drip titles, TAMAT ending with aqidah correction, for long-form YouTube. https://github.com/shadowxrimuru/Horror-village-video-ai-landscape-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Horror Village Video AI Portrait — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete asset libraries (70 buildings, 7 vegetation, 6 PNG assets) and the complete 107-movement vocabulary. https://www.agensi.io/skills/horror-village-video-ai-portrait
- **Horror Village Video AI Landscape — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete asset libraries (70 buildings, 7 vegetation, 6 PNG assets) and the complete 107-movement vocabulary. https://www.agensi.io/skills/horror-village-video-ai-landscape
- **Animated Story Shorts 3D World — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — a ~60 s vertical animated story short in the "2D characters in a colourful 3D world" style, rendered with three.js inside Remotion: Indonesian village world, stickman characters, measured look values, look-match loop. https://github.com/shadowxrimuru/Animated-story-shorts-3d-world-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Animated Story Shorts 3D World — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete audio synthesis system (templates/audio) not in the free version. https://www.agensi.io/skills/animated-story-shorts-3d-world
- **Kinetic Typography Reels — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — kinetic typography reels for Reels and Shorts: Indonesian syllable karaoke, three original WebGL layers, shape-continuity transitions, music from the same timeline, rendered with three.js inside Remotion. https://github.com/shadowxrimuru/Kinetic-typography-reels-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Kinetic Typography Reels — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the complete audio synthesis system (templates/audio) not in the free version. https://www.agensi.io/skills/kinetic-typography-reels
- **Character Bible & Continuity — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — keep a recurring character recognizably the same across every shot of a series: layered bible with Locked / Flexible / Story-changing tolerances, per-shot continuity ledger with a Python validator, 5-paragraph prompt bundle, reference pack guide. https://github.com/shadowxrimuru/Character-bible-continuity-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Character Bible & Continuity — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($2) — the complete edition on Agensi.io, with the worked horror bibles (Agus, Mbah Kamil, Siti starter) and the worked 12-row ledger from the "Pohon Pisang" series not in the free version. https://www.agensi.io/skills/character-bible-continuity
- **Hand-Painted Cartoon Animation — Claude, Muse AI, ChatGPT, Gemini & Antigravity** (free) — hand-painted cartoon animation with a fast flat-fill engine: 28 emotions, headless rendering, contact sheets, and studio preview — no GPU needed. https://github.com/shadowxrimuru/Hand-painted-cartoon-animation-Claude-Muse-ai-ChatGPT-Gemini-Antigravity
- **Hand-Painted Cartoon Animation — Claude, Muse AI, ChatGPT, Gemini & Antigravity** ($6) — the complete edition on Agensi.io, with the 10-second demo scene ("Kunang-kunang"), the six real cases, the emotion acting-notes table, and the GPU probe not in the free version. https://www.agensi.io/skills/hand-painted-cartoon-animation
