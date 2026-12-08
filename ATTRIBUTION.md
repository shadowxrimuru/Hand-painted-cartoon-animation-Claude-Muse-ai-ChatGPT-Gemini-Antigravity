# Attribution

## This skill

Hand-Painted Cartoon Animation v1 — written from scratch for this skill.
Copyright (c) 2026 Ade Nurcahya Dandika (MIT, see `LICENSE.md`).

## Pattern adapted from JohnHeibel/ClaudeAnimationBase (MIT)

The PATTERN of this skill — the guide structure (three goals, seven
rules, animation principles, storyboard-first workflow, contact-sheet
review loop), the shape of the API (character function with views and
emotions, `paint`/`inkLine`/`glow`, shots as pure functions of time,
headless renderer with sheets/strips/crops, studio scrubber, GPU probe)
— is adapted from `JohnHeibel/ClaudeAnimationBase`
(https://github.com/JohnHeibel/ClaudeAnimationBase, 3,515 stars, MIT).

What is adapted is the pattern, not the code:

- **All code in this package is written from scratch** in vanilla Canvas
  2D. There is no p5.js and no p5.brush in this skill; the engine
  (`src/core.js`, `src/lidi.js`, `src/timeline.js`, `render.mjs`) shares
  no code with the source kit.
- **The character is not Clawd.** Lidi is Ade's own stick-figure
  character (round head, 3-stroke tuft, caping); the 28 emotions, the
  eyes, mouths, hats and emotes are drawn and named by us.
- **The demo is not the source demo.** "Kunang-kunang" (Lidi and the
  fireflies, in the complete edition on Agensi.io) is an original
  story; the source demo ("The fallen star") was never copied — its
  story, night sky, hills, star and shot structure were not reused.
- **The core fix is ours:** flat-fill is the default (`PROJECT.fill =
  'flat'`), so renders are fast on a machine with no GPU; watercolour
  fills are an opt-in (`'wash'`). The source kit's own README warns
  that watercolour fills take seconds per frame without a GPU.

The source kit's MIT license is reproduced below, as its terms require.

## MIT License — JohnHeibel/ClaudeAnimationBase

```
MIT License

Copyright (c) 2026 John Heibel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
