// templates/SCENE_TEMPLATE.js — start a new video from here.
// Copy this file to src/scenes/my_video.js, fill in the shots, and add its
// script tag to studio.html (after src/sheets.js). Build and check one
// shot at a time, in order. Within a shot, block the key poses first and
// check them as stills (--sheet at the key times); add the motion between
// them once they read.

(() => {
  // Set duration (and bpm) in src/config.js first.

  function shotA(t, lt, dur) {
    // t = video time, lt = time in this shot, dur = shot length
    camBegin(960 + 20 * Math.sin(lt * 0.6), 540, 1 + 0.02 * lt); // slow drift and push: the camera is never dead
    // background FIRST (each shot paints the whole frame):
    // paint(rectPts(-200, -200, W + 400, H + 400), { wash: PAL.langit, ink: null });
    // ground:
    // paint(ellPts(960, 1150, 1400, 380, 40, 0.02), { wash: PAL.rumput, ink: null });

    // acted emotion changes (anticipation → squint-swap → take → settle):
    // const mood = emotions(lt, [[0, 'netral'], [1.2, 'kaget'], [1.7, 'senang']]);

    // a jump, sharing fields with the mood (add, don't replace):
    // const hop = jump(lt, 2.2, 2.7, 60);
    // lidi(960, 860, 26, { ...mood, dy: (mood.dy || 0) + hop.dy, sq: (mood.sq || 0) + hop.sq });

    // aim an effect at the character (screen position, camera still on):
    // const at = toScreen(960, 860 - 4 * 26);
    camEnd();

    // transition in (first 0.45 s):
    // if (lt < 0.45) iris(...at, lerp(0, 1500, easeIn(lt / 0.45)));
    // transition out (last 0.3 s — the next shot finishes the wipe):
    // if (lt > dur - 0.3) brushWipe((lt - (dur - 0.3)) / 0.6);
  }

  // function shotB(t, lt, dur) { /* ... */ }

  shots([[0, shotA] /*, [3.5, shotB], ... */]);
})();
