// src/timeline.js — shots, loops and transitions.
// A shot is fn(t, lt, dur): t = video time, lt = time in this shot,
// dur = shot length. Each shot paints the whole frame, background included.

'use strict';

let _shots = [];
// shots([[t0, fn], [t1, fn], ...]) — start times must be in order.
function shots(list) { _shots = list; }
function shotList() { return _shots; }

// LOOPS.name = t => {...}; LOOPS.name.len = seconds. A standalone loop
// (tests, GIFs, sheets), rendered with --loop=name.
const LOOPS = {};

// renderAt(t): draw the frame at video time t. Returns the shot index,
// or -1 when t is outside every shot.
function renderAt(t) {
  setTime(t);
  resetFlatCount();
  paper();
  let idx = -1;
  for (let i = 0; i < _shots.length; i++) {
    const t0 = _shots[i][0];
    const t1 = i + 1 < _shots.length ? _shots[i + 1][0] : PROJECT.duration;
    if (t >= t0 && t < t1) { idx = i; break; }
  }
  if (idx === -1 && _shots.length) {
    // t exactly at/past the end: hold the last shot's last frame.
    const i = _shots.length - 1;
    _shots[i][1](PROJECT.duration, PROJECT.duration - _shots[i][0], PROJECT.duration - _shots[i][0]);
    flushLetters();
    flushGrain();
    return i;
  }
  if (idx === -1) { flushLetters(); flushGrain(); return -1; }
  const t0 = _shots[idx][0];
  const t1 = idx + 1 < _shots.length ? _shots[idx + 1][0] : PROJECT.duration;
  _shots[idx][1](t, t - t0, t1 - t0);
  flushLetters();
  flushGrain();
  return idx;
}
