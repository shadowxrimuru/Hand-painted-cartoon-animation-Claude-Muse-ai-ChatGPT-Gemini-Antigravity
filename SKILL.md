---
name: Hand-Painted Cartoon Animation — Claude, Muse AI, ChatGPT, Gemini & Antigravity
description: Animate hand-painted cartoons with Lidi, a stick-figure character drawn in flat wash and boiling ink — fast on a machine with no GPU. Flat-fill is the default (watercolour is an opt-in), with 28 acted emotions, drawn key views, a storyboard-first workflow, and a headless renderer that reviews every shot with contact sheets, frame strips and crops before the MP4 is written. Use when the user asks for a hand-painted cartoon, an animated short with a drawn character, a p5-style animation without a GPU, or says "use the hand-painted animation skill".
---

# Hand-Painted Cartoon Animation

Read this whole file before you draw anything. It covers how to make a
short, hand-painted cartoon, starring Lidi or any character you design:
the rules and animation principles that make it look good, the workflow
that catches mistakes, and the full reference for the character and the
engine.

The person prompting you decides **what** the video is about. This guide
decides **how** it's made. If they ask for something the rules below
forbid (a caption, a 3D spin), do what they ask.

**No design here is final.** Lidi, the emotions, the props and the
helpers are a starting point, not a limit. Change any of them, Lidi's own
design included, and add whatever new characters, props or emotions the
idea needs. Paint new things with the same tools and rules, so they
belong with the rest. (A new character gets a new file and new features —
never a re-tint of Lidi. See the Character Bible & Continuity skill, §0.)

Look at the model sheets first:

- Open `studio.html?loop=emotions`: all 28 emotions.
- Open `studio.html?loop=views`: the five key views, the motion helpers
  and the hats.

---

> **Free edition (GitHub):** this repo contains the complete
> hand-painted engine (`src/core.js`, `src/lidi.js`, `src/timeline.js`,
> `src/sheets.js`), the studio preview (`studio.html`), the headless
> renderer (`render.mjs`), the storyboard + scene templates, and this
> guide. The 10-second demo scene (`src/scenes/demo.js`,
> "Kunang-kunang"), the six real cases (`references/CASES.md`), the
> emotion acting-notes table (`references/EMOTION_LIBRARY.md`) and the
> GPU probe (`gpu_probe.mjs`) are in the complete edition on Agensi.io: https://www.agensi.io/skills/hand-painted-cartoon-animation

## The three goals

Every rule below serves one of three goals.

- **Handmade.** The video should look like someone painted it by hand,
  frame by frame. That means brush strokes, ink lines that boil, flat 2D
  and no lettering.
- **Alive.** Something is always moving and something is always
  happening. Faces act instead of snapping, and characters are big
  enough to feel.
- **One piece.** It's one short film, not a pile of clips. Plan it before
  you draw it, and link every scene to the next.

Underneath all three, the viewer has to be able to follow it. Timing
(rule 4) is the rule models get wrong most often.

## The rules

### 1. The medium is solid: brush strokes, flat 2D, boil — and flat is fast

- **Paint everything with `paint()` and `inkLine()`.** Characters get a
  flat `wash` colour plus an ink outline. Backgrounds get soft shapes,
  usually with no outline or a thin one. Never use plain canvas shapes
  (`fillRect`, `arc` + `fill`) as the look: they read as 2000s Flash.
- **Flat-fill is the default.** `PROJECT.fill = 'flat'` (in
  `src/config.js`): every watercolour `fill` renders as one flat wash.
  That is what makes this skill fast on a machine with no GPU — the
  whole point of this skill. Watercolour is an opt-in: set
  `PROJECT.fill = 'wash'`, or pass `--wash` to `render.mjs`. In wash
  mode, `fill` pools like pigment (layered translucent blobs); expect
  several times the draw cost. Measure it — the render log prints
  ms/frame — and never promise a wash render you haven't timed.
- **The linework boils.** `jit()` is reseeded 12 times a second
  (`BOIL`), so every drawing wobbles slightly, like hand-drawn
  animation. That's the look; don't fight it. For anything that must
  stay put from frame to frame (star positions, tuft heights), use
  `hash(i)`. Give each separate element its own seed with
  `boilSeed(key)`, or one moving thing makes everything drawn after it
  jitter.
- **Everything is flat 2D. Never project 3D.** Don't rotate a box in
  perspective, don't fake depth with math. Lidi turns through **drawn
  key views** (front → 3/4 → side → back 3/4 → back), exactly like a
  cartoon model sheet: see `turn()` and `spinView()`. Depth comes from
  overlap, scale and colour (farther = smaller, bluer, paler), never
  from a projection.
- **Light is the one exception.** Use `glow()` for anything that shines:
  it adds real light, under the paper grain.
- **Soft palette, no pure black or white.** Use `PAL.tinta` for black
  and `PAL.krem` or `PAL.kertas` for white. Keep colours soft and
  harmonious, and keep Lidi clearly readable against the background.

### 2. No text

- **Show it, don't write it.** Models overuse text. No captions, no
  titles, no labels on objects, no signs, no speech bubbles with words,
  no words on screens, no "ZZZ" typed in a font.
- **Lidi's reactions are painted marks, never letters**: `!`, `?`, zzz,
  sweat, hearts, a bulb, a rain cloud. Use the emotes (see the
  reference). The zzz in this kit is three painted zig-zags, not a
  font.
- **A sign that repeats the story is the classic failure.** If Lidi
  holds a sign saying "I'm lost", the shot has failed. Show Lidi being
  lost: looking left, then right, the map upside down, a sweat drop.
- If the prompt truly needs a word (a name, a shop sign that is the
  joke), use `letter()`. Paint it into the scene, keep it to one or two
  words and use it once.

### 3. Something happens in every scene

- **Every shot needs an event:** something changes between its first
  frame and its last. Lidi wants something, finds something, tries,
  fails, reacts or gets it. "Lidi stands in a yard being cute" is not
  a shot.
- **One focal action at a time.** Stage it with a clear silhouette and
  nothing competing for attention, so it reads at a glance.
- **Cause, then reaction.** When something happens, Lidi reacts to it:
  a take, an emotion change, a turn toward it. The reaction is often
  the funniest part, so give it time.
- **Pay it off.** Whatever you set up in a shot (a door, a sandwich, a
  strange noise) gets resolved on screen, in that shot or a later one.
- **Movement follows the narration.** Every move is motivated by what
  the story says at that moment. A move with no narrative reason is a
  decoration — cut it.
- **Nothing floats.** Feet touch the ground. Held things touch the hand.
  A thrown thing leaves from the hand. Check every contact with a crop.

### 4. Timing: model the viewer

Timing turns a set of drawings into a story. It's also where generated
animation fails most often: everything moves at one brisk speed, events
pile on top of each other, and moments are over before anyone
understands them.

You know what happens because you wrote the code. The viewer doesn't:
they see it once, at full speed, for the first time. **For every moment,
ask what the viewer needs to understand and how long that will take
them, and time it for that.**

- **Write the reads.** For each shot, list in order what the viewer has
  to understand. Each item is a *read*. Every read needs time for the
  eye to find it, time to understand it, and a moment to register
  before the next thing starts. Small, distant, fast or subtle things
  take longer to find and understand than big, central, obvious ones.
- **One read at a time.** Don't start a new read while the viewer is
  still taking in the last one. When two things happen at once, the
  viewer sees only one of them. Put a cause and its reaction in
  sequence, not on top of each other.
- **Fast actions, slow meanings.** A motion can be very quick if it's
  anticipated, but what it means needs held time. Anticipation tells
  the viewer where to look before the action, and the hold after it
  lets them understand it. Move quickly through what doesn't matter to
  the story, and spend time on what does. That contrast between quick
  and held is what gives a film rhythm; one constant speed, fast or
  slow, makes it flat and hard to follow.
- **Lead the eye.** The viewer looks at whatever moves, is bright, is
  big or is being looked at. Before an important read, get their eye to
  the right place (a character looks at it, the camera moves to it, it
  moves or lights up first), and give the eye time to get there.
- **Let the reads set the length.** A shot is as long as its reads need.
  A shot with many reads can't be short, and a shot whose reads have
  all landed shouldn't be padded. That includes the last shot: its final
  read needs time to land before the video ends.

For a worked example, see how the complete edition demo
("Kunang-kunang") times its ending — its reads table is in
`templates/STORYBOARD_TEMPLATE.md`.

### 5. Alive

- **Nothing is ever still.** Every emotion has its own idle motion
  (`feel()`), cameras drift or push, grass sways, stars twinkle and the
  linework boils. A frozen frame reads as a bug.
- **Faces act, they never snap.** Change moods with `emotions()`. It
  does anticipation, a squint, a take and overshoot around every change.
  Never swap `eyes`/`mouth` by hand between two frames.
- **Move like a cartoon, not a machine.** Every move follows the
  animation principles in the next section.
- **Lidi is big.** In a medium shot, `u` is about 20–28 (Lidi is 8u
  tall). In a close-up it's 40–70. Tiny Lidis (u < 12) are for wide
  establishing shots only, and never for the whole video.
- **Everything moves on a beat.** `PROJECT.bpm` drives every idle,
  bounce and dance, so the whole film shares one pulse. Put the hits on
  beats (`pulse()`, `beatN()`), even with no music.

### 6. Transitions always

- **Every seam gets a transition:** into the first shot, between every
  pair of shots and out of the last one. Never start on a hard frame,
  and never just stop.
- **Pick a transition that belongs to the story**, and don't default to
  the same one every time. Some options:
  - a brush wipe (`brushWipe`)
  - an iris or shaped iris (`iris`, `irisShape`)
  - a whip pan with a smear
  - a match cut (the same shape or motion across the cut)
  - a cut on action (cut mid-move, and finish the move in the next shot)
  - a camera move that carries through into the next shot
  - a fade or push from paper or black
- A plain cut is fine only when it's on action or a deliberate smash cut.
- **Changes inside a shot are transitions too:** emotions go through
  `emotions()` and turns go through `turn()`. Props arrive and leave on
  arcs, never popping in.

### 7. One piece: a vision before any code

- **Storyboard first**, in writing, before you write any scene code
  (the workflow below has the format). If you're working with a person,
  show them the storyboard and let them react before you build.
- **One world.** Pick a palette and a setting that carries through, with
  a colour arc across the video (e.g. cold night → warm gold as Lidi's
  mood lifts).
- **One thread.** The story has a beginning, a middle and an end, and
  Lidi's emotional arc follows it. Plan the emotion keys across the
  whole video, not per shot.
- **Rhyme the ending with the opening:** the same place, pose or motif,
  changed. It makes the film feel whole.
- **Link scenes:** motion continues across cuts, and screen direction
  stays consistent (if Lidi travels right, keep travelling right).
  Props and characters carry over.

---

## Animation principles

These are the classic principles of character animation, as they apply
here. Most of them fix one problem: motion written as code comes out
mechanical, because code moves every part at once, on the same curve, by
the same amount.

- **Anticipation.** Before a big move, make a small move the opposite
  way: a crouch before a jump, a wind-up before a throw, a squint before
  a take. It tells the viewer something is coming and where to look.
  `jump()` and `emotions()` build it in.
- **Squash and stretch.** Bodies squash on impact and stretch when they
  move fast, keeping their volume (`sq`).
- **Slow in, slow out.** Almost nothing moves at a constant speed.
  Things ease out of one pose and into the next. A plain `lerp` over
  time looks mechanical, so run its progress through an easing (`ease`,
  `easeIn`, `easeOut`, `backOut`).
- **Weight.** How something starts and stops says what it weighs. Heavy
  things take longer to get going and to stop, and land with little
  bounce. Light things snap into motion, bounce and flutter to rest.
- **Arcs.** Living things move on arcs, not straight lines: thrown
  props, hops, arm swings, head turns (`arcPt`).
- **Overlapping action and follow-through.** Don't move every part at
  once. The eyes lead, the body follows, and arms, hats, props and
  tufts drag behind, overshoot and settle last. Offset each part's
  timing a little from the one it hangs off (`spring`, `ring` and
  `backOut` for the settle).
- **Avoid twinning.** Code copies values, so both arms end up at the
  same angle, both eyes blink together and a crowd bounces in unison.
  Give one arm the action and the other something smaller, and offset
  timings, phases and `seed`s between characters.
- **Exaggeration.** Push poses, takes, squash and leans further than
  feels natural. In a short cartoon, subtle reads as nothing. If it
  looks like too much on the sheet, pull it back.
- **Strong key poses.** Each shot's storytelling poses should read as
  stills, with a clear silhouette and the body leaning into what it's
  doing, before any motion goes between them. If the key poses don't
  read, the motion won't fix it.
- **Show the thought.** A character notices, thinks, then acts, and the
  eyes move first. The viewer understands a choice when they see it
  being made.
- **Secondary action.** Small actions that support the main one (a hat
  bobbing, an emote popping, grass stirring) add life, but they never
  compete with it.

---

## Workflow

### 1. Storyboard

Write `STORYBOARD.md` before any scene code (template in
`templates/STORYBOARD_TEMPLATE.md`):

```
Logline: one sentence. Lidi wants ___, but ___, so ___.
World: setting, a small palette, light, how the colour changes across the video.
Motif: the thing that recurs and pays off.
Lidi's arc: the emotion keys across the whole video.
Shots:
  A  start–end  [transition in: ___]  what's seen · the EVENT · Lidi's reaction · camera
     reads:  start–end  the first thing the viewer must understand
             start–end  the next one (where is the viewer's eye when it starts?)
             ...
  B  start–end  [transition: ___]  ...
  ...
  [transition out: ___]
```

The reads are the timing sheet. Give each one a start and an end, make
sure each has time to be found and understood, and make sure no two
important reads overlap. If a shot's reads don't fit its length,
lengthen the shot or cut a read; don't squeeze them.

Check the storyboard against the rules:

- Is there an event in every shot?
- Does every read have time to land before the next one starts?
- Is there a transition at every seam?
- Is there any text anywhere?
- Does the ending rhyme with the opening?

### 2. Build

- Set `duration` (and `bpm`) in `src/config.js`.
- Put your scene in a new file (e.g. `src/scenes/my_video.js`, wrapped
  in an IIFE, and end it with `shots([...])`). In `studio.html`, add
  your scene's script tag after `src/sheets.js` (the complete
  edition demo scene, `src/scenes/demo.js`, is not in this free
  edition — see "The demo" below). Start from
  `templates/SCENE_TEMPLATE.js`.
- Build and check one shot at a time, in order.
- Within a shot, block the key poses first and check them as stills
  (`--sheet` at the key times). Add the motion between them once they
  read.

```js
// src/scenes/my_video.js
(() => {
  function park(t, lt, dur) {                        // t = video time, lt = time in this shot, dur = shot length
    camBegin(960 + 20 * Math.sin(lt * .6), 540, 1 + .02 * lt);   // slow drift and push: the camera is never dead
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: PAL.langit, ink: null });   // background
    paint(ellPts(960, 1150, 1400, 380, 40, 0.02), { wash: PAL.rumput, ink: null });  // ground
    const mood = emotions(lt, [[0, 'bosan'], [1.2, 'kaget'], [1.7, 'senang']]);      // acted changes

    const hop = jump(lt, 2.2, 2.7, 60);                                             // add poses that share fields
    lidi(960, 860, 26, { ...mood, dy: (mood.dy || 0) + hop.dy, sq: (mood.sq || 0) + hop.sq });

    const at = toScreen(960, 860 - 4 * 26);          // Lidi's screen position, for the iris
    camEnd();

    if (lt < .45) iris(...at, lerp(0, 1500, easeIn(lt / .45)));            // transition in
    if (lt > dur - .3) brushWipe((lt - (dur - .3)) / .6);                 // transition out (next shot finishes it)
  }

  shots([[0, park] /*, [3.5, nextShot], ... */]);
})();
```

### 3. Look at it: the review loop

You can't see motion by reading code. Render and look at every shot,
several times, at three zoom levels:

```bash
# contact sheet: the shape of the whole piece (every shot's first, middle and last frames)
node render.mjs --sheet=0.1,0.8,1.6,2.4,3.1,3.9 --cols=6 --w=320 --out=out/check/sheet.jpg

# strip: EVERY frame of a moment (turns, takes, jumps, throws, transitions)
node render.mjs --strip=2.1:2.6 --cols=6 --w=320 --out=out/check/strip.jpg

# crop: full-resolution detail (faces, hands, contacts, glows); crop=x,y,w,h in frame pixels
node render.mjs --sheet=2.3,2.4 --crop=760,420,500,400 --w=500 --out=out/check/face.jpg

# crop-at: the same, following a WORLD point through each frame's camera (a foot or a prop on a moving shot);
# x,y in world pixels, w,h in frame pixels
node render.mjs --strip=2.1:2.6 --crop-at=960,700,500,400 --out=out/check/feet.jpg
```

Open each image and actually look at it. Check:

- **Read:** is the event of each shot clear from its sheet alone? Is
  Lidi big enough, and does Lidi separate from the background?
- **Timing.** You can't judge timing from single frames, so read it like
  a viewer:
  - Render the shot as a sheet at a fixed step (every 0.1–0.15 s) and
    read it in order.
  - At each frame ask: where is the viewer looking right now, and do
    they understand it yet?
  - Count the frames each read gets (24 frames = 1 s). A read that
    flashes by in a few frames, or shares its frames with another read,
    will be missed.
  - After each important moment, is there time to take it in before the
    next thing starts?
- **Motion:** in strips, does every move have anticipation and
  follow-through? Are there any pops, jumps or snaps between frames? Do
  the parts move at different times, or all at once? Is anything moving
  at a constant speed, or mirrored left and right? Are the poses pushed
  far enough to read?
- **Boil:** in a strip, each pair of frames that share a boil drawing
  should match except where something moves. Anything still that changes
  every frame needs its own `boilSeed()`.
- **Contacts:** do feet touch the ground? Do held things touch the arm
  tips? Do thrown things leave from the hand?
- **Transitions:** check the first and last 0.5 s of every shot and
  every seam. Does it open and close with a transition?
- **Rules:** is there any text? Is there any 3D? Is there any dead
  stretch where nothing is happening?
- **Colour:** any muddy glows (use `glow()`), pure black or pure white?

Fix what you find, then look again. **Budget:** at least one sheet per
shot, a strip for every key motion and transition, and a crop for every
face that carries the story. Contact sheets run about 0.1–1 s per frame,
so this is cheap: don't skip it.

### 4. Render

```bash
node render.mjs --clip --out=out/video.mp4                      # the whole video, straight to MP4
node render.mjs --clip --repeat=3 --out=out/video30.mp4         # the same video, three times back to back (30 s test)
node render.mjs --frames --out=out/frames                       # or: PNG frames only, into out/frames …
node render.mjs --encode --out=out/video.mp4                    # … then encode them
node render.mjs --clip --wash --out=out/video-wash.mp4          # watercolour mode (opt-in, slower — time it first)
```

The renderer is sequential by design (one page, frames in order).
Flat mode is fast enough that parallel workers are not needed — see the
measured times in the build report (`LAPORAN.md`, kept with the skill's
build notes, not in this package).

---

## Engine

### Files

| file | what's in it |
|---|---|
| `src/config.js` | `PROJECT = { duration, fps, bpm, offset, fill, audio? }` |
| `src/core.js` | canvas, palette, timing and motion helpers, `paint()`, camera, full-frame effects, `glow()`, lettering, paper, render hooks |
| `src/lidi.js` | Lidi: views, emotions, eyes, mouths, hats, emotes, moves |
| `src/timeline.js` | `shots()`, `LOOPS`, `renderAt()` |
| `src/sheets.js` | the model sheets as loops (`?loop=emotions`, `?loop=views`) |
| `src/scenes/demo.js` | Complete edition only — a 10-second example ("Kunang-kunang") (Agensi.io) |
| `studio.html` | open it in Chrome to scrub the video (`?t=2.5` jumps to a time, `?loop=emotions` shows a loop) |
| `render.mjs` | headless renderer: sheets, strips, crops, stills, PNG loops, MP4 |
| `gpu_probe.mjs` | Complete edition only — shows which renderer each Chrome flag set gets (Agensi.io) |

### Frames are pure functions of time

- **Frames render in parallel and out of order.** A shot is `fn(t, lt,
  dur)` and must draw the same frame for the same `t`, every time. No
  state carried between frames, no counters, no `Math.random()`, no
  physics that integrates frame by frame. Compute everything from `t`,
  in closed form (the helpers below do this for you).
- Randomness: `hash(i)` for stable per-object values, and `jit(a)` for
  boil (it changes 12 times a second).
- **Seed each element with `boilSeed(key)`.** Each boil drawing holds
  for two frames, so anything that isn't moving must draw the same in
  both. But a moving thing uses a different amount of randomness each
  frame, which shifts the stream for everything drawn after it, and all
  of that re-boils every frame and looks jittery.
  - `boilSeed(key)` restarts the stream from the boil frame and a key
    that stays the same every frame (any string or number, unique within
    the frame).
  - Call it before each separate element: each background layer, prop
    and effect.
  - `lidi()` seeds itself and each of its parts, then reseeds when it's
    done, so nothing drawn after it depends on its pose. Its key is its
    call order; set `boilKey` if characters come and go mid-shot.
- **Each shot paints the whole frame,** background included. The paper
  texture is under everything and the grain is multiplied over the top,
  so leaving paper showing is a valid look.
- **Canvas:** 1920×1080, origin top-left, y down.
- `LOOPS.name = t => {...}; LOOPS.name.len = 4;` makes a standalone loop
  (tests, GIFs, sheets), rendered with `--loop=name`.

### Painting

`paint(pts, o)` paints one shape from a point list `[[x, y], ...]`:

| option | meaning |
|---|---|
| `wash, washOp` | flat colour (opacity 0–255, default 255). For characters, props, anything solid. **This is the default look — fast.** |
| `fill, fillOp, bleed, tex` | watercolour fill with pooling pigment. For skies, hills, shading and shadows. In flat mode (`PROJECT.fill === 'flat'`, the default) this is downgraded to a flat wash automatically, and the render log counts how many fills were flattened. In wash mode it draws layered translucent blobs. |
| `hatch: { d, a, o, c, w }` | hatching (distance, angle, opacity, colour, weight). Texture, sparingly. |
| `ink, sw, br` | outline colour (default `PAL.tinta`), weight (~0.1–2 in u units), brush. **`ink: null` means no outline.** |
| `curv` | 0–1: smooth the outline through the points. |

- **Lines:** `inkLine(pts, sw, colour, brush = 'ink', curvature)`. The
  brushes are `'ink'`, `'inkfine'` and `'dry'` (bristly: three offset
  strokes at low alpha).
- **Shapes:**
  - `rectPts(x, y, w, h, jitter)`
  - `ellPts(cx, cy, rx, ry, n, jitter, rot)`
  - `rrPts(x, y, w, h, r, jitter)`: a rounded rectangle
  - `starPts(cx, cy, r, inner, n, rot)`
  - `heartPts(cx, cy, r)`
  - `through(P)`: a smooth curve through the points
  - `ribbon(P, w0, w1)`: a tapered ribbon along a path, as one outline.
    Use it for tails, trails, vines and noodly arms.
- **One shape, one outline.** Build a creature or prop from as few
  outlines as you can, so it doesn't look like glued-on stickers: a tail
  is one `ribbon`, not five circles.
- **Light:** `glow(x, y, r, colour, a)`. It's additive, so it stays warm
  on dark grounds and barely shows on light ones (as real light would).
  Draw it before the things that sit in front of the light.
- **Palette** `PAL`: `kertas, krem, tinta, tanah, tanahDk, tanahLt,
  malam, nila, mawar, oker, getah, rumput, teal, ungu, langit, kunang`.
  `mixCol(a, b, k)` mixes two hex colours in RGB. Any hex colour works:
  pick a small palette per video.
- **Cost is the number of shapes and strokes:** hundreds are fine,
  thousands are not. The render log prints ms/frame — if a frame is
  slow, count the shapes in it first. In wash mode, every `fill` costs
  several blob draws; in flat mode it costs one.

### Time and motion (all pure functions of t)

- **Progress and keys:**
  - `seg(t, a, b)`: 0..1 progress through [a, b]
  - `kf(t, [[t0, v0], [t1, v1], ...], ease)`: keyframes; values may be arrays
  - `lerp`, `clamp`, `frac`, `wob(t, freq, phase)`, `TAU`
- **Easing:** `ease`, `easeIn`, `easeOut`, `backOut` (overshoot) and
  `elasticOut`.
- **Rhythm:** `BEAT` (seconds per beat), `bpOf(t)` (beat position),
  `beatN(t)` (beat number), and `pulse(t, k)` / `pulse2(t, k)`, which are
  1 on each beat (or eighth) and then decay.
- **Acting:**
  - `jump(t, t0, t1, h)`: crouch, stretch, arc and squash-land. Returns `{dy, sq}`.
  - `take(t, t0, amt)`: a surprise take, returns `{sq, dy}`.
  - `stroll(t, t0, t1, x0, x1, u)`: an eased walk. Returns `{x, walk, view, flip, dy}`.
  - `spring(t, t0, k, w)`: a damped wobble after an event, for settles and follow-through.
  - `ring(t, [t0, t1, ...])`: one `spring` kick per event time.
  - `arcPt(p0, p1, h, k)`: a point on a thrown arc.
  - `onTwos(t)`: holds each drawing for two frames. Wrap a shot's `t` in it for a snappier, hand-drawn feel.
- **Camera:**
  - `camBegin(cx, cy, zoom, rot)` … `camEnd()`: world point (cx, cy) lands at screen centre. One level only; always pair them.
  - `toScreen(x, y)`: world → screen while a camera is active. Use it to aim an iris at a character.
  - `screenOf(x, y)`: world → screen using the LAST camera of the frame (usable after `camEnd()`, e.g. for `--crop-at`).
  - `shakeXY(t, amount)`: [dx, dy] to add to the camera on impacts.
- **Full-frame effects** (screen space, after `camEnd()`):
  - `brushWipe(p, [c1, c2])`: fat strokes cover the frame (p 0 → .5) and then drag off (.5 → 1). Cut under full cover.
  - `iris(cx, cy, r, colour)` and `irisShape(pts, colour)`: shaped reveals.
  - `flash(k, colour)`: a full-frame flash.
- **Lettering** (only if you must, see "No text"):
  - `letter(txt, x, y, size, colour, {pop, rot, alpha, screen})`
  - `sfx(txt, x, y, size, colour, age)`
  - Both are composited at `flushLetters()`, after the shot. If a wipe or iris must cover them, call it yourself first.

---

## Lidi

Lidi is Ade's stick-figure character: a big round head (radius 1.3u),
a 3-stroke hair tuft, a stick body, stick arms and legs. Lidi is 8u
tall. The head is flat cream wash (`PAL.krem`) with a boiling ink
outline; the limbs are ink lines. That's the whole design — keep it
that way within one video, with the same shape and features in every
shot. (The bible that locks this down lives in the Character Bible &
Continuity skill.)

```js
lidi(x, y, u, options)   // (x, y) = ground point between the feet; u = size unit
```

**Sizes:** Lidi is 8u tall.

| shot | u | on screen |
|---|---|---|
| wide | 10–16 | small in the landscape |
| medium | 20–28 | the usual acting size |
| close-up | 40–70 | face acting |
| extreme close-up | 90+ | camera pushed in on the eyes |

### Options

| group | options |
|---|---|
| pose | `dx`, `dy` (in u; −dy = up), `sq` (squash; negative stretches), `rot` (pivots at the feet), `flip`, `walk` (leg phase), `noLegs`, `noShadow`, `aL`, `aR` (arm angle: 0 = straight out, + = up, − = down; ±1.5 is vertical) |
| view | `view`: front, q, side, qback, back. `smear` 0..1 for fast moves |
| face | `eyes`, `mouth`, `lookX`/`lookY` (−1..1), `squint` 0..1, `blush` 0..1, `gloom` 0..1, `seed` (blink timing) |
| colour | `tint` (pale, flush, blue, rosy, green, gold, or any hex) + `tintK`, or `col` directly |
| extras | `hat`, `emote` + `emoteK` (0..1 pop) + `emoteAge`, `draw(u, sw)`, `armL(u, sw)`, `armR(u, sw)` |
| boil | `boilKey`: a stable id for its boil seeds (default: call order) |

Options compose by spreading: `lidi(x, y, u, { ...feel('senang', t), ...turn(t, 1, 1.15, 0, .25), hat: 'caping' })`. Later spreads win, so put the emotion first and the pose after it. If both an emotion and a pose move the same field (`dy`, `sq`), add them together rather than letting one silently replace the other.

### Views and turns

These are drawn key views. Every view faces screen-right; add `flip: true` to face left.

| view | what you see |
|---|---|
| `front` | the face, both arms, both legs |
| `q` | 3/4: the face shifted toward the heading, the far eye smaller |
| `side` | profile: one eye near the leading edge, one arm, legs in profile |
| `qback` | 3/4 from behind: no face, tuft visible |
| `back` | no face, tuft visible |

- **Turn with `turn(t, t0, t1, a0, a1)`.** Headings are in turns: 0 =
  front, .25 = facing right, .5 = back, −.25 = facing left. It steps
  through the key views over 0.12–0.25 s with smears, like a drawn turn.
  For a single heading, use `spinView(a)`.
- **Walks across the screen** read best in `side` view with `walk`
  driving the legs. `stroll()` gives `q`; override it with
  `view: 'side'` for a trot.
- **Facing right, `aR` is the near arm** (drawn in front of the body),
  and the far arm is behind and darker.

### Emotions

28 emotions. Each is a face, a colour and a way of moving, all locked
to the beat. `feel(name, t, over)` returns all of it at time t. The full
table with acting notes (`references/EMOTION_LIBRARY.md`) is in the
complete edition on Agensi.io; the emotion data itself lives in `EMO`
in `src/lidi.js`, and you can see all 28 live at
`studio.html?loop=emotions`.

```js
lidi(x, y, u, feel('senang', t));                                   // one emotion, alive
lidi(x, y, u, feel('sedih', t, { view: 'q', lookX: -1 }));          // with overrides
lidi(x, y, u, emotions(t, [[0, 'bosan'], [1.9, 'kaget', { lookX: .8 }], [2.5, 'ide']]));   // acted changes
```

| family | emotions |
|---|---|
| joy | senang, semangat, tertawa, sayang, bangga, kagum, usil, lega |
| sly | sombong, keren, jahil, curiga |
| low | sedih, menangis, bosan, ngantuk |
| hot | marah, geram, tekad, jijik |
| alarm | takut, gugup, kaget, bingung |
| mind | netral, mikir, ide, malu |

- **`emotions(t, keys)`** is how moods change in a shot. Around each
  key it squints and squashes just before the change (anticipation),
  swaps the face under the squint, and fires a take sized to the new
  emotion. The body then settles into the new motion with overshoot,
  colour cross-fades and the new emote pops in.
  - `emotions(t, keys, { take: .5 })` scales every take.
  - The third element of a key overrides fields for that stretch (e.g.
    `{ lookX: .8, emote: 'musik' }`).
- To make a new emotion, add an entry to `EMO` in `lidi.js`. It needs
  eyes, mouth, optional tint/blush/gloom/emote, `take` (reaction size)
  and `idle` (its beat-locked motion: bounce, sway, tremble, nod, roof,
  bob, still).

### Parts

- **Eyes:** normal, lihat, lebar, happy, tutup, ngantuk, kedip, sipit,
  marah, tekad, sedih, berair, menangis, merem, bersinar, takut,
  kosong, merah, hati, silang, pusing, titik, kacamata.
  - A pair gives mismatched eyes, e.g. `['sipit', 'lebar']`.
  - `lookX`/`lookY` aim the pupils, and `squint` closes the eyes from
    any shape.
- **Mouths:** o, O, senyum, nyengir, datar, goyah, kucing, cemberut,
  senyum-miring, tertawa, buka, meraung, gigi, lidah, manyun, menguap.
  Use `null` for none (Lidi's resting face).
- **Hats:** caping, peci, mahkota, halo, topi-pesta, kupluk, topi-tinggi,
  bandana, bunga, headphone, kuping-kucing. Face pieces: draw them with
  `draw()` (e.g. kumis, dasi-kupu).
- **Emotes** are painted marks that pop in by the head: `!` `?` `!!`
  `!?` zzz, keringat, kilau, hati, hati-hati, marah, uap, lampu,
  titik-titik, coretan, musik, pusaran, bintang, awan.
  - `emoteK` is the 0..1 pop and `emoteAge` drives the looping ones;
    `emotions()` sets both.
  - `emote(kind, x, y, s, k, age)` draws one anywhere, for example over
    a prop.
- **Body colour:**
  - `tint` shifts it with the mood: pale (fear), flush (anger), blue
    (sadness), rosy (love), green (disgust), gold (pride).
  - `gloom` adds a dark forehead with hanging lines, and `blush` adds
    cheeks.

### Hooks: props and accessories

- **`draw(u, sw)`** paints in body-local space, on top of everything
  else on the body (face, hat, near arm). It squashes, flips and
  rotates with Lidi. Front-view coordinates:
  - the body spans x −1..1u and y −8u..0 (feet at 0)
  - the eyes are at (±0.55u, −6.7u)
  - the mouth is near (0, −6.05u)
- **`armL(u, sw)` / `armR(u, sw)`** are called at the arm tip, in arm
  space (+x runs outward along the arm), so a held prop just draws
  around (0, 0) and follows the arm automatically:

```js
lidi(x, y, 24, { ...feel('bangga', t), aR: 1.2, armR: (u, sw) => paint(starPts(u * .8, 0, u * 1.4, .5, 5), { wash: '#FFE27A', sw }) });
```

- Anything the arms can't carry, like a big object overhead, is drawn
  separately at a point computed from the same pose. (In the complete
  edition demo, the firefly landing on Lidi's palm does this.) Make
  sure it touches: check it with a crop.

### Dances

`move(style, t, seed)` returns beat-locked pose offsets. The styles are
bounce, hop, roof (arms up), sway, spin (a drawn spin through the key
views once a bar), wave, walk, run, idle, stomp and shimmy. `mix`
changes style every two bars. `dancer(x, y, u, style, t, extra)` is
`lidi` + `move`. You can combine a dance with a face:
`{ ...move('bounce', t), eyes: 'happy', mouth: 'nyengir' }`.

---

## Music (optional)

The kit doesn't need music, but it's built for it:

1. Set `bpm` to the song's tempo in `src/config.js`, and set `offset`
   to the time of its first downbeat in seconds. Every idle, dance and
   `pulse()` then locks to the song.
2. Put the audio in `assets/` and set `PROJECT.audio` in
   `src/config.js`. `--clip` and `--encode` mux it in.
3. Land hits, cuts and takes on beats (`beatN`, `pulse`). Cut on bar
   lines for big changes, and give each musical phrase its own visual.
4. **Lyrics are not text.** Don't put words on screen. Act the meaning
   of a line instead.

## Common failures

These are the things that make a Lidi video look generated. Check your
storyboard and sheets against them:

- signs, captions, labels or speech bubbles with words
- Lidi standing still and smiling while nothing happens
- everything moving at one brisk speed, with events stacked on top of
  each other and no holds
- moments that are over before the viewer understands them
- a tiny Lidi in a big empty landscape for the whole video
- faces that snap from one expression to another
- mechanical motion: linear moves, every part moving at once, both arms
  or several characters in sync
- timid poses and takes that barely read
- jittery linework: still things re-boiling every frame because
  something moving before them shifted the random stream (`boilSeed`)
- hard cuts everywhere, or a video that just starts and stops
- 3D rotation, perspective boxes or projected turns
- plain canvas shapes, gradients or digital glows mixed into the paint
  (use `paint`/`inkLine`/`glow`)
- muddy green-grey glows from painting yellow over blue
- props floating near a hand instead of touching it
- every shot a different world with nothing linking them
- watercolour fills left on in flat mode's name only: if you asked for
  wash, you pay for wash — time it before you promise it

## The demo (complete edition)

The 10-second demo scene (`src/scenes/demo.js`, "Kunang-kunang") — an
acted emotion timeline, a drawn turn, a trot, a jump, a pickup on an
arc, `glow`, a brush wipe and an iris in and out — is in the complete
edition on Agensi.io. **It's one idea, not a template.** Don't reuse
its story, night yard, firefly or shot structure. Start from the
prompt and your own storyboard, and add your scene's script tag in
`studio.html` (see Workflow §2).

The timing lesson from the demo's ending still applies, and its full
reads table is kept in `templates/STORYBOARD_TEMPLATE.md` (labelled as
the complete edition demo's worked example): the last shot gives each
read time to land — the firefly circles in (7.1–7.5), lands (7.5–8.0),
Lidi is happy (8.0–8.8), loves it (8.8–9.4), iris out with a hold
(9.4–10.0). The first version packed all of this into about 1.3 s, and
nobody could tell what had happened.

---

## What is in this package

- `SKILL.md` — this guide
- `LICENSE.md` — MIT © 2026 Ade Nurcahya Dandika
- `ATTRIBUTION.md` — JohnHeibel/ClaudeAnimationBase (MIT), pattern only
- `src/config.js` — PROJECT: duration 10 s, fps 24, bpm 96, fill 'flat'
- `src/core.js` — vanilla Canvas 2D engine (no p5.js): paint, inkLine,
  glow, timing, motion, camera, effects, paper
- `src/lidi.js` — Lidi: 28 emotions, 24 eye types, 16 mouths, 11 hats,
  19 emotes, 12 dances
- `src/timeline.js` — shots, LOOPS, renderAt
- `src/sheets.js` — model-sheet loops (emotions, views)
- `src/scenes/demo.js` — Complete edition only: "Kunang-kunang", 10 s, 4 shots (Agensi.io)
- `studio.html` — scrubber + `?t=` / `?loop=` hooks for render.mjs
- `render.mjs` — headless renderer (clip, frames, encode, sheet, strip,
  crop, crop-at, still, loop)
- `gpu_probe.mjs` — Complete edition only: which renderer each Chrome flag set gets (Agensi.io)
- `references/EMOTION_LIBRARY.md` — Complete edition only: the 28 emotions with acting notes (Agensi.io)
- `references/CASES.md` — Complete edition only: six real cases from Ade's series (Agensi.io)
- `templates/STORYBOARD_TEMPLATE.md` — storyboard format + worked example
- `templates/SCENE_TEMPLATE.js` — start a new video from here
- `project/package.json` — `playwright` dependency, npm scripts

## Gotchas

- **No p5.js in this skill.** The engine is vanilla Canvas 2D. If a
  model tries to `import p5` or call p5.brush functions, it is reading
  the wrong kit — point it at `src/core.js`.
- **`PROJECT.fill` is read at paint time**, so `--wash` works by setting
  it after page load. A scene that caches a fill decision at load time
  will ignore the flag.
- **A near arm raised past ~1.0 rad goes behind the head** (the hand
  would land inside the head circle). Hold the hand out to the side
  (`aR` 0.3–0.6) if the hand itself must stay visible — e.g. a firefly
  landing on the palm.
- **Screenshots dominate wall time.** The render log prints draw
  ms/frame (the engine) and wall ms/frame (engine + screenshot). Judge
  the engine by the draw number, the pipeline by the wall number.
- **A NaN in a point list breaks the canvas** (`Failed to construct
  'OffscreenCanvas'` is the classic symptom in the source kit; here it
  surfaces as a page error in the render log). Guard geometry that can
  degenerate (`Math.acos` of a ratio > 1, division by a zero length).
- **Outline weight is in world units**, so it grows with the camera's
  zoom: a fine outline on a small shape becomes a dark blob in a
  close-up. Scale `sw` down with the zoom for small shapes.
- **Shapes much bigger than the canvas can lose their outline** — draw
  long edges as `inkLine`s no bigger than the canvas.

## License

MIT © 2026 Ade Nurcahya Dandika. See `LICENSE.md`. Pattern adapted from
JohnHeibel/ClaudeAnimationBase (MIT) — see `ATTRIBUTION.md`.
