// src/sheets.js — the model sheets as loops.
// Open studio.html?loop=emotions or ?loop=views to see them.
// Rendered with --loop=name (see render.mjs).

'use strict';

// All 28 emotions, in a grid. One emotion per cell, alive on the beat.
LOOPS.emotions = (t) => {
  paper();
  const cols = 7, rows = 4, cw = W / cols, ch = H / rows;
  const names = Object.keys(EMO);
  for (let i = 0; i < names.length; i++) {
    const cx = (i % cols) * cw + cw / 2;
    const cy = Math.floor(i / cols) * ch + ch / 2 + 20;
    lidi(cx, cy + 40, 26, { ...feel(names[i], t), noShadow: true });
    ctx.save();
    ctx.fillStyle = PAL.tinta;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(names[i], cx, cy + 72); // just below the feet, clear of the next row's tuft
    ctx.restore();
  }
  flushGrain();
};
LOOPS.emotions.len = 4;

// The five key views, the motion helpers and the hats.
LOOPS.views = (t) => {
  paper();
  const views = ['front', 'q', 'side', 'qback', 'back'];
  for (let i = 0; i < views.length; i++) {
    lidi(220 + i * 320, 500, 30, { view: views[i], ...feel('netral', t), noShadow: true });
    ctx.save();
    ctx.fillStyle = PAL.tinta;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(views[i], 220 + i * 320, 560);
    ctx.restore();
  }
  // hats row (two rows, clear of the views row above and the walk below)
  const hats = ['caping', 'peci', 'mahkota', 'halo', 'topi-pesta', 'kupluk', 'topi-tinggi', 'bandana', 'bunga', 'headphone', 'kuping-kucing'];
  for (let i = 0; i < hats.length; i++) {
    const cx = 140 + (i % 6) * 300, cy = 690 + Math.floor(i / 6) * 170;
    lidi(cx, cy, 16, { hat: hats[i], ...feel('senang', t), noShadow: true });
  }
  // a walk cycle, a jump and a dance, left to right — its own band at
  // the bottom, below the hats (it used to cross the hats row).
  const w = stroll(t % 2, 0, 2, 200, 1720, 18);
  lidi(w.x, 1050, 18, { ...w, ...feel('semangat', t), noShadow: true });
  flushGrain();
};
LOOPS.views.len = 4;
