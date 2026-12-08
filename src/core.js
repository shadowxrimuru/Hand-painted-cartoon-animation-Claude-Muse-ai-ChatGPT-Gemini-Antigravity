// src/core.js — painting, timing, motion, camera, light, paper.
// Vanilla Canvas 2D. No p5.js, no p5.brush, no dependency: the engine is
// written from scratch for this skill. The PATTERN (rules, workflow, API
// shape, review loop) is adapted from JohnHeibel/ClaudeAnimationBase (MIT);
// every line of code below is ours.
//
// Frames are pure functions of time: a shot is fn(t, lt, dur) and must draw
// the same frame for the same t, every time. No state carried between
// frames, no counters, no Math.random(), no physics that integrates frame
// by frame. Compute everything from t, in closed form.

'use strict';

// ---------------------------------------------------------------- canvas
const W = 1920, H = 1080;          // canvas size, origin top-left, y down
let ctx = null;                    // set by studio.html / render hook
let _paperPat = null;              // grain pattern, built once (seeded)
let _flatCount = 0;                // watercolour fills flattened this frame

function setCtx(c) { ctx = c; }

// ------------------------------------------------------------------- rng
// mulberry32: small, fast, seedable. hash(i): stable 0..1 from an integer.
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash(i) {
  let h = (i | 0) * 2654435761;
  h ^= h >>> 13; h = Math.imul(h, 1597334677); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
}

// The linework boils: jit() is reseeded 12 times a second (BOIL), so every
// drawing wobbles slightly, like hand-drawn animation. For anything that
// must stay put frame to frame (star positions, tuft heights), use hash(i).
// Give each separate element its own seed with boilSeed(key), or one moving
// thing makes everything drawn after it jitter.
const BOIL = 12;
let _boilFrame = -1, _rng = mulberry32(1);
function boilSeed(key) {
  const bf = Math.floor(_t * BOIL);
  const kh = typeof key === 'number' ? key : hashStr(String(key));
  _rng = mulberry32((bf * 374761393 + Math.floor(kh * 668265263)) | 0);
}
function jit(a) { return (_rng() - 0.5) * 2 * a; }

// Current video time (seconds), set by the frame dispatcher before each shot.
let _t = 0;
function setTime(t) { _t = t; _boilFrame = Math.floor(t * BOIL); }

// ---------------------------------------------------------------- palette
// Soft palette, no pure black or white. Use PAL.tinta for black and
// PAL.kertas / PAL.krem for white. Keep colours soft and harmonious, and
// keep the character clearly readable against the background.
const PAL = {
  kertas:  '#F7F0DC',   // paper
  krem:    '#FBF6E9',   // cream
  tinta:   '#2B2620',   // ink (soft black)
  tanah:   '#C96F4A',   // terracotta clay
  tanahDk: '#9A4A2E',
  tanahLt: '#E8A87C',
  malam:   '#1E2A4A',   // night blue
  nila:    '#3B4A8C',   // indigo
  mawar:   '#E0788A',   // rose
  oker:    '#D9A441',   // ochre
  getah:   '#5E8C61',   // sap green
  rumput:  '#7A9E5C',
  teal:    '#2E7F86',
  ungu:    '#7A5EA8',   // violet
  langit:  '#A8C8E0',   // sky blue
  kunang:  '#FFE27A',   // firefly yellow
};
function mixCol(a, b, k) {           // mix two hex colours in RGB
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
  const g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
  const bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
  return '#' + ((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0');
}

// ---------------------------------------------------------------- shapes
// All shape helpers return point lists [[x, y], ...] for paint()/inkLine().
// jitter: boil wobble in world units (0 = exact geometry).
function rectPts(x, y, w, h, jitter = 0) {
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  return jitter ? p.map(([px, py]) => [px + jit(jitter), py + jit(jitter)]) : p;
}
function ellPts(cx, cy, rx, ry, n = 40, jitter = 0, rot = 0) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    const xr = x * Math.cos(rot) - y * Math.sin(rot);
    const yr = x * Math.sin(rot) + y * Math.cos(rot);
    p.push([cx + xr + (jitter ? jit(jitter) : 0), cy + yr + (jitter ? jit(jitter) : 0)]);
  }
  return p;
}
function rrPts(x, y, w, h, r, jitter = 0) {
  const p = [];
  const corners = [
    [x + w - r, y, x + w, y + r, 0], [x + w, y + h - r, x + w - r, y + h, Math.PI / 2],
    [x + r, y + h, x, y + h - r, Math.PI], [x, y + r, x + r, y, Math.PI * 1.5],
  ];
  for (const [cx, cy, ex, ey, a0] of corners) {
    for (let i = 0; i <= 6; i++) {
      const a = a0 + (i / 6) * Math.PI / 2;
      p.push([cx + Math.cos(a) * r + (jitter ? jit(jitter) : 0),
              cy + Math.sin(a) * r + (jitter ? jit(jitter) : 0)]);
    }
  }
  return p;
}
function starPts(cx, cy, r, inner = 0.5, n = 5, rot = -Math.PI / 2) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * inner;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return p;
}
function heartPts(cx, cy, r) {
  const p = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(a), 3);
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    p.push([cx + x * r / 16, cy - y * r / 16]);
  }
  return p;
}
// through(P): a smooth curve through the points, sampled (Catmull-Rom).
function through(P, samples = 8) {
  if (P.length < 3) return P.slice();
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < samples; j++) {
      const t = j / samples, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(P[P.length - 1].slice());
  return out;
}
// ribbon(P, w0, w1): a tapered ribbon along a path, as one outline.
// Use it for tails, trails, vines and noodly arms.
function ribbon(P, w0, w1) {
  const sm = through(P, 6);
  const left = [], right = [];
  for (let i = 0; i < sm.length; i++) {
    const a = sm[Math.max(0, i - 1)], b = sm[Math.min(sm.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * (i / (sm.length - 1))) / 2;
    left.push([sm[i][0] - dy / len * w, sm[i][1] + dx / len * w]);
    right.push([sm[i][0] + dy / len * w, sm[i][1] - dx / len * w]);
  }
  return left.concat(right.reverse());
}

// ---------------------------------------------------------------- painting
// paint(pts, o) paints one shape from a point list. One shape, one outline:
// build a creature or prop from as few outlines as you can, so it doesn't
// look like glued-on stickers.
function _trace(pts, curv = 0) {
  ctx.beginPath();
  if (curv > 0 && pts.length > 2) {
    ctx.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    }
    ctx.closePath();
  } else {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
}
function paint(pts, o = {}) {
  if (!pts || pts.length < 3) return;
  const curv = o.curv || 0;
  // Flat wash: the default. Fast, and the look this skill is built on.
  if (o.wash) {
    ctx.save();
    ctx.globalAlpha = (o.washOp == null ? 255 : o.washOp) / 255;
    ctx.fillStyle = o.wash;
    _trace(pts, curv);
    ctx.fill();
    ctx.restore();
  }
  // Watercolour fill: layered translucent blobs that pool like pigment.
  // SLOW on a machine without a GPU. In flat mode (PROJECT.fill === 'flat',
  // the default) it is downgraded to a flat wash automatically — see §1.
  if (o.fill) {
    if (PROJECT.fill === 'flat') {
      _flatCount++;
      ctx.save();
      ctx.globalAlpha = (o.fillOp == null ? 255 : o.fillOp) / 255;
      ctx.fillStyle = o.fill;
      _trace(pts, curv);
      ctx.fill();
      ctx.restore();
    } else {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const n = Math.max(4, Math.min(12, Math.round(((x1 - x0) * (y1 - y0)) / 90000)));
      ctx.save();
      ctx.globalAlpha = ((o.fillOp == null ? 255 : o.fillOp) / 255) * 0.55;
      ctx.fillStyle = o.fill;
      _trace(pts, curv);
      ctx.fill();
      ctx.restore();
      // pigment blobs, seeded so the same frame always looks the same
      const seed = Math.floor(hashStr(pts.length + ':' + Math.round(x0) + ',' + Math.round(y0)) * 1e9);
      const r = mulberry32(seed + _boilFrame);
      ctx.save();
      _trace(pts, curv);
      ctx.clip();
      for (let i = 0; i < n; i++) {
        const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0);
        const br = 40 + r() * 160;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, o.fill);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.10 + r() * 0.12;
        ctx.fillStyle = g;
        ctx.fillRect(bx - br, by - br, br * 2, br * 2);
      }
      ctx.restore();
    }
  }
  // Hatching: parallel lines clipped to the shape. Texture, sparingly.
  if (o.hatch) {
    const h = o.hatch;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    ctx.save();
    _trace(pts, curv);
    ctx.clip();
    ctx.strokeStyle = h.c || PAL.tinta;
    ctx.globalAlpha = h.o == null ? 0.5 : h.o;
    ctx.lineWidth = h.w || 1.5;
    const a = (h.a || 45) * Math.PI / 180, d = h.d || 14;
    const diag = Math.hypot(x1 - x0, y1 - y0) + d;
    for (let s = -diag; s < diag; s += d) {
      ctx.beginPath();
      ctx.moveTo(x0 + s * Math.cos(a) - (y1 - y0) * Math.sin(a) / 2, y0 + s * Math.sin(a));
      ctx.lineTo(x0 + s * Math.cos(a) + (y1 - y0) * Math.sin(a) / 2, y0 + s * Math.sin(a) + (y1 - y0) * Math.cos(a));
      ctx.stroke();
    }
    ctx.restore();
  }
  // Outline. ink: null means no outline.
  if (o.ink) {
    inkLine(pts, o.sw == null ? 2 : o.sw, o.ink, o.br || 'ink', curv, true);
  }
}
// inkLine(pts, sw, colour, brush, curv, closed). Brushes: 'ink' (solid),
// 'inkfine' (thin solid), 'dry' (bristly: 3 offset strokes, low alpha).
function inkLine(pts, sw = 2, colour = PAL.tinta, brush = 'ink', curv = 0, closed = false) {
  if (!pts || pts.length < 2) return;
  const passes = brush === 'dry'
    ? [[0, 0, 0.55], [1.2, 0.8, 0.35], [-1, 1.4, 0.3]]
    : [[0, 0, 1]];
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [ox, oy, al] of passes) {
    ctx.globalAlpha = al;
    ctx.lineWidth = brush === 'inkfine' ? Math.max(0.6, sw * 0.5) : sw;
    ctx.beginPath();
    const P = pts.map(([x, y]) => [x + ox, y + oy]);
    if (curv > 0 && P.length > 2) {
      ctx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
      for (let i = 1; i < P.length - 1; i++) {
        ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
      }
      if (closed) ctx.closePath();
    } else {
      ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
      if (closed) ctx.closePath();
    }
    ctx.stroke();
  }
  ctx.restore();
}
// glow(x, y, r, colour, a): real additive light, under the paper grain.
// Draw it before the things that sit in front of the light.
function glow(x, y, r, colour, a = 0.6) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// ------------------------------------------------------------------ time
// All pure functions of t. Progress and keys:
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const frac = v => v - Math.floor(v);
function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
// kf(t, [[t0, v0], [t1, v1], ...], ease): keyframes; values may be arrays.
function kf(t, keys, easeFn) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const k = easeFn ? easeFn(seg(t, t0, t1)) : seg(t, t0, t1);
      if (Array.isArray(v0)) return v0.map((v, j) => lerp(v, v1[j], k));
      return lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}
function wob(t, freq, phase = 0) { return Math.sin((t * freq + phase) * TAU); }
// Easing: almost nothing moves at a constant speed. A plain lerp over time
// looks mechanical, so run its progress through an easing.
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const easeIn = k => k * k * k;
const easeOut = k => 1 - Math.pow(1 - k, 3);
const backOut = k => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const elasticOut = k => k === 0 ? 0 : k === 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3)) + 1;

// Rhythm: PROJECT.bpm drives every idle, bounce and dance, so the whole
// film shares one pulse. Put the hits on beats, even with no music.
const BEAT = () => 60 / PROJECT.bpm;
const bpOf = t => (t - PROJECT.offset) / BEAT();
const beatN = t => Math.floor(bpOf(t));
const pulse = (t, k = 4) => Math.pow(Math.max(0, 1 - frac(bpOf(t)) * k), 2);
const pulse2 = (t, k = 4) => Math.pow(Math.max(0, 1 - frac(bpOf(t) * 2) * k), 2);

// ---------------------------------------------------------------- acting
// jump(t, t0, t1, h): crouch, stretch, arc and squash-land. Returns {dy, sq}.
function jump(t, t0, t1, h) {
  const p = seg(t, t0, t1);
  if (p <= 0 || p >= 1) return { dy: 0, sq: 0 };
  const arc = 4 * p * (1 - p);
  const sq = p < 0.15 ? -0.25 * (1 - p / 0.15) : p > 0.85 ? 0.3 * ((p - 0.85) / 0.15) : 0.12 * arc;
  return { dy: -h * arc, sq };
}
// take(t, t0, amt): a surprise take. Returns {sq, dy}.
function take(t, t0, amt = 1) {
  const p = t - t0;
  if (p < 0 || p > 0.5) return { sq: 0, dy: 0 };
  const k = Math.sin((p / 0.5) * Math.PI);
  return { sq: -0.2 * amt * k, dy: -6 * amt * k };
}
// stroll(t, t0, t1, x0, x1, u): an eased walk. Returns {x, walk, view, flip, dy}.
function stroll(t, t0, t1, x0, x1, u) {
  const p = ease(seg(t, t0, t1));
  const walk = Math.sin(p * (t1 - t0) * 8) * (p > 0 && p < 1 ? 1 : 0);
  return { x: lerp(x0, x1, p), walk, view: 'side', flip: x1 < x0, dy: -Math.abs(walk) * u * 0.06 };
}
// spring(t, t0, k, w): a damped wobble after an event, for settles.
function spring(t, t0, k = 6, w = 2.5) {
  const p = t - t0;
  if (p < 0) return 0;
  return Math.exp(-k * p) * Math.sin(p * w * TAU);
}
function ring(t, evts, k = 6, w = 2.5) {
  let s = 0;
  for (const e of evts) s += spring(t, e, k, w);
  return s;
}
// arcPt(p0, p1, h, k): a point on a thrown arc (k 0..1 along the throw).
function arcPt(p0, p1, h, k) {
  return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - h * 4 * k * (1 - k)];
}
// onTwos(t): holds each drawing for two frames (12 fps steps) — a snappier,
// hand-drawn feel. Wrap a shot's t in it.
function onTwos(t) { return Math.floor(t * 12) / 12; }

// ---------------------------------------------------------------- camera
// camBegin(cx, cy, zoom, rot) … camEnd(): world point (cx, cy) lands at
// screen centre. One level only; always pair them.
let _cam = null;
let _lastCam = null;   // last camera of the current frame (survives camEnd)
function camBegin(cx, cy, zoom = 1, rot = 0) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.rotate(rot);
  ctx.translate(-cx, -cy);
  _cam = { cx, cy, zoom, rot };
  _lastCam = _cam;
}
function camEnd() { ctx.restore(); _cam = null; }
function toScreen(x, y) {
  if (!_cam) return [x, y];
  const dx = x - _cam.cx, dy = y - _cam.cy;
  const c = Math.cos(_cam.rot), s = Math.sin(_cam.rot);
  return [W / 2 + (dx * c - dy * s) * _cam.zoom, H / 2 + (dx * s + dy * c) * _cam.zoom];
}
// screenOf(x, y): world → screen using the LAST camera of the frame
// (usable after camEnd, e.g. for --crop-at). Null when no camera ran.
function screenOf(x, y) {
  if (!_lastCam) return null;
  const dx = x - _lastCam.cx, dy = y - _lastCam.cy;
  const c = Math.cos(_lastCam.rot), s = Math.sin(_lastCam.rot);
  return [W / 2 + (dx * c - dy * s) * _lastCam.zoom, H / 2 + (dx * s + dy * c) * _lastCam.zoom];
}
function shakeXY(t, amount) {
  boilSeed('shake');
  return [jit(amount), jit(amount)];
}

// ------------------------------------------------------- full-frame effects
// Screen space, after camEnd().
// brushWipe(p, [c1, c2]): fat strokes cover the frame (p 0→.5) then drag off
// (.5→1). Cut under full cover.
function brushWipe(p, cols = [PAL.tinta, PAL.tanah]) {
  if (p <= 0 || p >= 1) return;
  boilSeed('wipe');
  ctx.save();
  const cover = p < 0.5 ? easeOut(p / 0.5) : 1 - easeIn((p - 0.5) / 0.5);
  for (let i = 0; i < 7; i++) {
    const y = (i + 0.5) * (H / 7) + jit(30);
    const x0 = -100, x1 = W * cover + 200;
    ctx.fillStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(x0, y - 90);
    ctx.lineTo(x1, y - 70 + jit(20));
    ctx.lineTo(x1, y + 70 + jit(20));
    ctx.lineTo(x0, y + 90);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
// iris(cx, cy, r, colour) and irisShape(pts, colour): shaped reveals.
function iris(cx, cy, r, colour = PAL.kertas) {
  if (r <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.arc(cx, cy, r, 0, TAU, true);
  ctx.fillStyle = colour;
  ctx.fill('evenodd');
  ctx.restore();
}
function irisShape(pts, colour = PAL.kertas) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  _trace(pts, 0.6);
  ctx.fillStyle = colour;
  ctx.fill('evenodd');
  ctx.restore();
}
function flash(k, colour = '#FFFFFF') {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(k, 0, 1);
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// --------------------------------------------------------------- lettering
// Only if you must (see "No text" in the guide). Paint words into the
// scene, keep it to one or two words and use it once.
let _letters = [];
function letter(txt, x, y, size, colour, o = {}) {
  _letters.push({ txt, x, y, size, colour, pop: o.pop || 0, rot: o.rot || 0, alpha: o.alpha == null ? 1 : o.alpha, screen: !!o.screen });
}
function sfx(txt, x, y, size, colour, age) {
  _letters.push({ txt, x, y, size, colour, pop: 1, rot: 0, alpha: Math.max(0, 1 - age), screen: false });
}
function flushLetters() {
  ctx.save();
  for (const L of _letters) {
    ctx.globalAlpha = L.alpha;
    ctx.translate(L.x, L.y);
    ctx.rotate(L.rot + (L.pop ? Math.sin(_t * 6) * 0.05 : 0));
    ctx.font = `bold ${L.size}px "Comic Sans MS", "Chalkboard SE", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, L.size / 12);
    ctx.strokeStyle = PAL.tinta;
    ctx.strokeText(L.txt, 0, 0);
    ctx.fillStyle = L.colour;
    ctx.fillText(L.txt, 0, 0);
    ctx.restore();
    ctx.save();
  }
  ctx.restore();
  _letters = [];
}

// ------------------------------------------------------------------- paper
// The paper texture is under everything and the grain is multiplied over
// the top, so leaving paper showing is a valid look.
function _buildGrain() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const r = mulberry32(20261208);
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + Math.floor(r() * 55);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  _paperPat = ctx.createPattern(c, 'repeat');
}
function paper() {
  ctx.save();
  ctx.fillStyle = PAL.kertas;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function flushGrain() {
  if (!_paperPat) _buildGrain();
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = _paperPat;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
// How many watercolour fills were flattened to flat wash this frame
// (flat mode). 0 in wash mode. The render log prints it.
function flatCount() { return _flatCount; }
function resetFlatCount() { _flatCount = 0; }
