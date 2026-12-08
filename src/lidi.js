// src/lidi.js — Lidi: the character of this skill.
// A 2.5D stick figure with a big round head, drawn hand-painted: flat wash
// fills, boiling ink outlines, no gradients, no 3D. Lidi is Ade's own
// character (the lidi/dialog stickman of the Melek Ilmu series) — NOT
// Clawd, NOT a copy of any other character. One character, one bible,
// many serials: see the Character Bible & Continuity skill for the rules
// that keep Lidi on model.
//
// lidi(x, y, u, options): (x, y) = ground point between the feet;
// u = size unit. Lidi is 8u tall, head radius 1.3u.

'use strict';

// ------------------------------------------------------------------ sizes
// | shot      | u     | on screen                          |
// |-----------|-------|--------------------------------------|
// | wide      | 10–16 | small in the landscape               |
// | medium    | 20–28 | the usual acting size                |
// | close-up  | 40–70 | face acting                          |
// | extreme   | 90+   | camera pushed in on the eyes         |

// -------------------------------------------------------------- emotions
// 28 emotions. Each is a face, a colour and a way of moving, all locked
// to the beat. feel(name, t) returns all of it at time t. To make a new
// emotion, add an entry: eyes, mouth, optional tint/blush/gloom/emote,
// take (reaction size) and idle (its beat-locked motion).
const EMO = {
  // joy
  senang:    { eyes: 'happy',  mouth: 'senyum',  tint: null,   emote: null,     take: 0.5, idle: 'bounce' },
  semangat:  { eyes: 'wide',   mouth: 'nyengir', tint: null,   emote: 'kilau',  take: 0.8, idle: 'bounce' },
  tertawa:   { eyes: 'happy',  mouth: 'tertawa', tint: null,   emote: null,     take: 0.6, idle: 'bounce' },
  sayang:    { eyes: 'hati',   mouth: 'senyum',  tint: 'rosy', emote: 'hati',   take: 0.7, idle: 'sway' },
  bangga:    { eyes: 'normal', mouth: 'nyengir', tint: 'gold', emote: 'bintang',take: 0.7, idle: 'roof' },
  kagum:     { eyes: 'bintang',mouth: 'buka',    tint: null,   emote: 'kilau',  take: 0.9, idle: 'still' },
  usil:      { eyes: 'kedip',  mouth: 'senyum-miring', tint: null, emote: null, take: 0.4, idle: 'sway' },
  lega:      { eyes: 'tutup',  mouth: 'senyum',  tint: null,   emote: null,     take: 0.3, idle: 'bob' },
  // sly
  sombong:   { eyes: 'sipit',  mouth: 'senyum-miring', tint: null, emote: null, take: 0.4, idle: 'sway' },
  keren:     { eyes: 'kacamata', mouth: 'senyum-miring', tint: null, emote: null, take: 0.3, idle: 'bob' },
  jahil:     { eyes: ['sipit', 'lebar'], mouth: 'nyengir', tint: null, emote: null, take: 0.6, idle: 'bounce' },
  curiga:    { eyes: 'sipit',  mouth: 'datar',   tint: null,   emote: null,     take: 0.5, idle: 'still' },
  // low
  sedih:     { eyes: 'sedih',  mouth: 'cemberut', tint: 'blue', emote: null,    take: 0.5, idle: 'nod' },
  menangis:  { eyes: 'menangis', mouth: 'meraung', tint: 'blue', emote: 'keringat', take: 0.8, idle: 'tremble' },
  bosan:     { eyes: 'kosong', mouth: 'datar',   tint: null,   emote: null,     take: 0.2, idle: 'bob' },
  ngantuk:   { eyes: 'ngantuk', mouth: 'menguap', tint: null,   emote: 'zzz',    take: 0.2, idle: 'nod' },
  // hot
  marah:     { eyes: 'marah',  mouth: 'cemberut', tint: 'flush', emote: 'marah', take: 1.0, idle: 'tremble' },
  geram:     { eyes: 'merah',  mouth: 'gigi',    tint: 'flush', emote: 'uap',   take: 1.0, idle: 'tremble' },
  tekad:     { eyes: 'tekad',  mouth: 'datar',   tint: null,   emote: null,     take: 0.8, idle: 'still' },
  jijik:     { eyes: 'merem',  mouth: 'goyah',   tint: 'green', emote: null,    take: 0.7, idle: 'sway' },
  // alarm
  takut:     { eyes: 'takut',  mouth: 'o',       tint: 'pale', emote: 'keringat', take: 1.0, idle: 'tremble' },
  gugup:     { eyes: 'lihat',  mouth: 'goyah',   tint: null,   emote: 'keringat', take: 0.6, idle: 'tremble' },
  kaget:     { eyes: 'lebar',  mouth: 'O',       tint: null,   emote: '!',      take: 1.0, idle: 'still' },
  bingung:   { eyes: 'lihat',  mouth: 'goyah',   tint: null,   emote: '?',      take: 0.6, idle: 'nod' },
  // mind
  netral:    { eyes: 'normal', mouth: 'datar',   tint: null,   emote: null,     take: 0.0, idle: 'bob' },
  mikir:     { eyes: 'lihat',  mouth: 'datar',   tint: null,   emote: 'titik-titik', take: 0.3, idle: 'nod' },
  ide:       { eyes: 'bintang', mouth: 'senyum', tint: null,   emote: 'lampu',  take: 0.8, idle: 'bounce' },
  malu:      { eyes: 'lihat',  mouth: 'senyum',  tint: null,   emote: null,     take: 0.4, idle: 'sway', blush: 0.8 },
};
const TINTS = { pale: '#E8E0D0', flush: '#E0785A', blue: '#9AB4D8', rosy: '#F2A0A8', green: '#A8C686', gold: '#FFE27A' };

// ------------------------------------------------------------------- eyes
// Eyes are drawn in head-local units (head radius 1.3u). kind may be a
// pair [left, right] for mismatched eyes, e.g. ['sipit', 'lebar'].
// lookX/lookY aim the pupils (-1..1); squint closes the eyes from any shape.
function drawEye(kind, cx, cy, r, lookX = 0, lookY = 0, squint = 0) {
  const sy = 1 - squint * 0.7;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, sy);
  ctx.lineWidth = 0.09;
  ctx.strokeStyle = PAL.tinta;
  ctx.fillStyle = PAL.tinta;
  ctx.lineCap = 'round';
  const px = lookX * r * 0.35, py = lookY * r * 0.35;
  switch (kind) {
    case 'normal': case 'lihat':
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fill();
      ctx.fillStyle = PAL.kertas;
      ctx.beginPath(); ctx.arc(px + r * 0.18, py - r * 0.18, r * 0.16, 0, TAU); ctx.fill();
      break;
    case 'lebar': case 'takut':
      ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.fill();
      ctx.fillStyle = PAL.kertas;
      ctx.beginPath(); ctx.arc(px + r * 0.22, py - r * 0.22, r * 0.2, 0, TAU); ctx.fill();
      break;
    case 'happy':
      ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 0.7, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
      break;
    case 'tutup': case 'merem':
      ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.lineTo(r * 0.6, 0); ctx.stroke();
      break;
    case 'ngantuk':
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2);
      ctx.quadraticCurveTo(0, r * 0.35, r * 0.6, -r * 0.2); ctx.stroke();
      break;
    case 'kedip':
      ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.1);
      ctx.quadraticCurveTo(0, -r * 0.5, r * 0.6, r * 0.1); ctx.stroke();
      break;
    case 'sipit':
      ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(r * 0.7, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(-r * 0.3, -r * 0.35); ctx.stroke();
      break;
    case 'marah':
      ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.4); ctx.lineTo(r * 0.7, r * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py + r * 0.1, r * 0.42, 0, TAU); ctx.fill();
      break;
    case 'tekad':
      ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.35); ctx.lineTo(r * 0.7, -r * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, r * 0.5, 0, TAU); ctx.fill();
      break;
    case 'sedih':
      ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.5); ctx.lineTo(r * 0.7, -r * 0.15); ctx.stroke();
      break;
    case 'berair':
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fill();
      ctx.fillStyle = PAL.langit;
      ctx.beginPath(); ctx.arc(0, r * 0.75, r * 0.22, 0, TAU); ctx.fill();
      break;
    case 'menangis':
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2);
      ctx.quadraticCurveTo(0, r * 0.5, r * 0.6, -r * 0.2); ctx.stroke();
      ctx.fillStyle = PAL.langit;
      ctx.beginPath(); ctx.arc(-r * 0.3, r * 0.7, r * 0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.35, r * 0.85, r * 0.16, 0, TAU); ctx.fill();
      break;
    case 'bersinar': case 'bintang':
      paint(starPts(0, 0, r * 0.7, 0.45, 4), { wash: PAL.kunang, ink: PAL.tinta, sw: 0.07 });
      break;
    case 'kosong':
      ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, TAU); ctx.stroke();
      break;
    case 'merah':
      ctx.fillStyle = '#C0392B';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fill();
      break;
    case 'hati':
      paint(heartPts(0, 0, r * 0.8), { wash: PAL.mawar, ink: PAL.tinta, sw: 0.07 });
      break;
    case 'silang':
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.5); ctx.lineTo(r * 0.5, r * 0.5);
      ctx.moveTo(r * 0.5, -r * 0.5); ctx.lineTo(-r * 0.5, r * 0.5);
      ctx.stroke();
      break;
    case 'pusing':
      ctx.beginPath();
      for (let a = 0; a < TAU * 1.8; a += 0.3) {
        const rr = r * 0.15 + a * r * 0.09;
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    case 'titik':
      ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, TAU); ctx.fill();
      break;
    case 'kacamata':
      ctx.strokeStyle = PAL.tinta;
      ctx.lineWidth = 0.1;
      ctx.strokeRect(-r * 0.75, -r * 0.4, r * 1.5, r * 0.8);
      ctx.beginPath(); ctx.moveTo(r * 0.75, 0); ctx.lineTo(r * 1.1, -r * 0.2); ctx.stroke();
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ mouths
// Mouths are drawn in head-local units. null = none (Lidi's resting face).
function drawMouth(kind, cx, cy, s) {
  if (!kind) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 0.09;
  ctx.strokeStyle = PAL.tinta;
  ctx.fillStyle = PAL.tinta;
  ctx.lineCap = 'round';
  switch (kind) {
    case 'o':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, TAU); ctx.fill(); break;
    case 'O':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, TAU); ctx.fill(); break;
    case 'senyum':
      ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.55, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); break;
    case 'nyengir':
      ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.6, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.05); ctx.lineTo(s * 0.45, -s * 0.05); ctx.stroke();
      break;
    case 'datar':
      ctx.beginPath(); ctx.moveTo(-s * 0.4, 0); ctx.lineTo(s * 0.4, 0); ctx.stroke(); break;
    case 'goyah':
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, 0);
      ctx.quadraticCurveTo(-s * 0.15, -s * 0.18, s * 0.1, 0);
      ctx.quadraticCurveTo(s * 0.3, s * 0.18, s * 0.45, 0);
      ctx.stroke(); break;
    case 'kucing':
      ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.1);
      ctx.quadraticCurveTo(0, s * 0.25, s * 0.4, -s * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, s * 0.08); ctx.lineTo(0, s * 0.28); ctx.stroke();
      break;
    case 'cemberut':
      ctx.beginPath(); ctx.arc(0, s * 0.35, s * 0.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); break;
    case 'senyum-miring':
      ctx.beginPath(); ctx.arc(s * 0.15, -s * 0.15, s * 0.5, Math.PI * 0.15, Math.PI * 0.8); ctx.stroke(); break;
    case 'tertawa':
      ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.55, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.5, 0, Math.PI); ctx.fill();
      break;
    case 'buka':
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.32, s * 0.45, 0, 0, TAU); ctx.fill(); break;
    case 'meraung':
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.55, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = PAL.mawar;
      ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.2, s * 0.25, 0, 0, TAU); ctx.fill();
      break;
    case 'gigi':
      ctx.beginPath(); ctx.rect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.4); ctx.fill();
      ctx.strokeStyle = PAL.kertas; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(-s * 0.13, -s * 0.2); ctx.lineTo(-s * 0.13, s * 0.2);
      ctx.moveTo(s * 0.13, -s * 0.2); ctx.lineTo(s * 0.13, s * 0.2); ctx.stroke();
      break;
    case 'lidah':
      ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.45, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.fillStyle = PAL.mawar;
      ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.22, s * 0.35, 0, 0, TAU); ctx.fill();
      break;
    case 'manyun':
      ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.3, 0, TAU); ctx.fill(); break;
    case 'menguap':
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.5, 0, 0, TAU); ctx.fill(); break;
    default:
      ctx.beginPath(); ctx.moveTo(-s * 0.4, 0); ctx.lineTo(s * 0.4, 0); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------- lidi
// lidi(x, y, u, options). (x, y) = ground point between the feet.
// Options compose by spreading: lidi(x, y, u, { ...feel('senang', t),
// ...turn(t, 1, 1.15, 0, .25), hat: 'caping' }). Later spreads win, so
// put the emotion first and the pose after it. If both move the same
// field (dy, sq), add them together rather than letting one replace it.
function lidi(x, y, u, o = {}) {
  const view = o.view || 'front';
  const flip = !!o.flip;
  const sq = o.sq || 0, rot = o.rot || 0;
  const dx = (o.dx || 0) * u, dy = (o.dy || 0) * u;
  const walk = o.walk || 0;
  const sw = 0.16;                       // body line weight, in u
  ctx.save();
  ctx.translate(x + dx, y + dy);
  if (flip) ctx.scale(-1, 1);
  if (rot) ctx.rotate(rot);
  if (sq) ctx.scale(1 + sq * 0.25, 1 - sq * 0.25);
  ctx.scale(u, u);                       // from here, 1 unit = u pixels
  boilSeed('lidi-' + (o.boilKey || '0'));

  // shadow
  if (!o.noShadow) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = PAL.tanahDk;
    ctx.beginPath(); ctx.ellipse(0, 0.12, 1.7, 0.28, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  const hipY = -2.6, shoulderY = -4.8, headY = -6.6, headR = 1.3;
  const headX = view === 'q' ? 0.35 : view === 'side' ? 0.45 : 0;
  const nearEnd = armEnd('near', o);
  // A near arm raised past ~1.0 rad puts the hand inside the head circle.
  // Draw it BEFORE the head then, so it reads as going behind the head
  // instead of scratching across the face. (Hold the hand out to the
  // side, aR 0.3–0.6, if the hand itself must stay visible.)
  const handInHead = Math.hypot(nearEnd[0] - headX, nearEnd[1] - headY) < headR + 0.15;
  function drawNearArm() {
    boilSeed('lidi-arm-near');
    inkLine([[0, shoulderY], nearEnd], sw, PAL.tinta, 'ink', 0);
    // held prop, drawn at the arm tip in arm space — it follows the arm
    if (o.armR) o.armR(1, sw);
    if (o.armL) o.armL(1, sw);
  }

  // ---- far arm (behind the body, darker)
  const armFar = armEnd('far', o);
  boilSeed('lidi-arm-far');
  inkLine([[0, shoulderY], armFar], sw * 0.9, mixCol(PAL.tinta, PAL.kertas, 0.35), 'ink', 0);
  if (handInHead) drawNearArm(); // behind the head (see above)

  // ---- legs (walk phase lifts alternate feet; feet touch the ground)
  const liftL = Math.max(0, Math.sin(walk)) * 0.55;
  const liftR = Math.max(0, Math.sin(walk + Math.PI)) * 0.55;
  boilSeed('lidi-legs');
  if (!o.noLegs) {
    if (view === 'side') {
      inkLine([[0, hipY], [-0.5, -1.3 + liftL * 0.4], [-0.95, -liftL]], sw, PAL.tinta, 'ink', 0);
      inkLine([[0, hipY], [0.55, -1.2 + liftR * 0.4], [1.0, -liftR]], sw, PAL.tinta, 'ink', 0);
    } else {
      inkLine([[0, hipY], [-0.55, -1.3 + liftL * 0.4], [-0.9, -liftL]], sw, PAL.tinta, 'ink', 0);
      inkLine([[0, hipY], [0.55, -1.3 + liftR * 0.4], [0.9, -liftR]], sw, PAL.tinta, 'ink', 0);
    }
    // feet ticks
    inkLine([[-0.9, -liftL], [-0.6, -liftL]], sw, PAL.tinta, 'ink', 0);
    inkLine([[0.9, -liftR], [0.6, -liftR]], sw, PAL.tinta, 'ink', 0);
  }

  // ---- body: one stick, slightly curved — one outline, not stickers
  boilSeed('lidi-body');
  const bodyCol = o.col || PAL.tinta;
  inkLine(through([[0, hipY], [0.08, -3.7], [0, shoulderY]], 6), sw * 1.15, bodyCol, 'ink', 0);

  // ---- head (with smear ghosts on fast turns)
  const smear = o.smear || 0;
  if (smear > 0.05) {
    ctx.save();
    ctx.globalAlpha = 0.25 * smear;
    ctx.fillStyle = PAL.krem;
    ctx.beginPath(); ctx.arc(headX - 0.9 * smear, headY, headR, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(headX + 0.9 * smear, headY, headR, 0, TAU); ctx.fill();
    ctx.restore();
  }
  boilSeed('lidi-head');
  paint(ellPts(headX, headY, headR, headR, 36, 0.03), {
    wash: o.tint ? mixCol(PAL.krem, TINTS[o.tint] || o.tint, o.tintK == null ? 0.35 : o.tintK) : PAL.krem,
    ink: PAL.tinta, sw: sw * 0.9, curv: 0.5,
  });
  // hair tuft (3 strokes on top — Lidi's one fixed feature)
  boilSeed('lidi-tuft');
  inkLine([[headX - 0.25, headY - headR + 0.15], [headX - 0.35, headY - headR - 0.45]], sw * 0.8, PAL.tinta, 'dry', 0);
  inkLine([[headX, headY - headR + 0.1], [headX + 0.05, headY - headR - 0.55]], sw * 0.8, PAL.tinta, 'dry', 0);
  inkLine([[headX + 0.28, headY - headR + 0.15], [headX + 0.45, headY - headR - 0.4]], sw * 0.8, PAL.tinta, 'dry', 0);

  // ---- face (front / q / side only; back views have no face)
  if (view === 'front' || view === 'q' || view === 'side') {
    const eyes = o.eyes == null ? 'normal' : o.eyes;
    const mouth = o.mouth === undefined ? 'datar' : o.mouth;
    const lookX = o.lookX || 0, lookY = o.lookY || 0, squint = o.squint || 0;
    const eL = Array.isArray(eyes) ? eyes[0] : eyes;
    const eR = Array.isArray(eyes) ? eyes[1] : eyes;
    boilSeed('lidi-face');
    if (view === 'side') {
      drawEye(eR, headX + 0.62, headY - 0.08, 0.3, lookX, lookY, squint);
      drawMouth(mouth, headX + 0.85, headY + 0.55, 0.5);
    } else {
      const shift = view === 'q' ? 0.28 : 0;
      drawEye(eL, headX - 0.55 + shift, headY - 0.08, 0.3, lookX, lookY, squint);
      drawEye(eR, headX + 0.55 + shift, headY - 0.08, view === 'q' ? 0.24 : 0.3, lookX, lookY, squint);
      drawMouth(mouth, headX + shift, headY + 0.55, 0.55);
    }
    // blush (hatched when above .6)
    const blush = o.blush || 0;
    if (blush > 0.05) {
      ctx.save();
      ctx.globalAlpha = blush * 0.7;
      ctx.fillStyle = PAL.mawar;
      ctx.beginPath(); ctx.ellipse(headX - 0.95, headY + 0.3, 0.28, 0.16, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(headX + 0.95, headY + 0.3, 0.28, 0.16, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // gloom: dark forehead with hanging lines
    const gloom = o.gloom || 0;
    if (gloom > 0.05) {
      ctx.save();
      ctx.globalAlpha = gloom * 0.55;
      ctx.fillStyle = PAL.tinta;
      ctx.beginPath(); ctx.ellipse(headX, headY - headR + 0.35, 0.9, 0.3, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  // ---- near arm (in front of the body, unless it goes behind the head)
  if (!handInHead) drawNearArm();
  // custom body-local drawing (face pieces, chest marks)
  if (o.draw) o.draw(1, sw);

  // ---- hat
  if (o.hat) drawHat(o.hat, headX, headY - headR, headR);

  // ---- emote (painted mark by the head, pops in)
  if (o.emote && (o.emoteK == null || o.emoteK > 0.05)) {
    emote(o.emote, headX + 2.0, headY - 2.2, 1.1, o.emoteK == null ? 1 : o.emoteK, o.emoteAge || 0);
  }
  ctx.restore();
}
// arm endpoint from angle: 0 = straight out, + = up, − = down (±1.5 vertical).
function armEnd(side, o) {
  const a = side === 'near' ? (o.aR == null ? -0.5 : o.aR) : (o.aL == null ? -0.9 : o.aL);
  const len = 2.2;
  return [Math.cos(a) * len, -4.8 + Math.sin(a) * len * -1];
}

// ------------------------------------------------------------------- hats
// Hats sit on the head. Face pieces (kumis, dasi-kupu) are drawn with draw().
function drawHat(kind, hx, hy, r) {
  boilSeed('hat-' + kind);
  const ink = PAL.tinta;
  switch (kind) {
    case 'caping': { // farmer hat: wide cone + brim — Lidi's signature
      paint(through([[hx - r * 1.7, hy + 0.25], [hx, hy - r * 1.15], [hx + r * 1.7, hy + 0.25]], 8),
        { wash: PAL.oker, ink, sw: 0.12, curv: 0.5 });
      inkLine([[hx - r * 1.7, hy + 0.25], [hx + r * 1.7, hy + 0.25]], 0.12, ink, 'ink', 0);
      inkLine([[hx - r * 0.8, hy - 0.25], [hx, hy - r * 0.85]], 0.07, ink, 'ink', 0);
      inkLine([[hx + r * 0.8, hy - 0.25], [hx, hy - r * 0.85]], 0.07, ink, 'ink', 0);
      break;
    }
    case 'peci':
      paint(through([[hx - r * 0.85, hy + 0.3], [hx - r * 0.8, hy - r * 0.55], [hx + r * 0.8, hy - r * 0.55], [hx + r * 0.85, hy + 0.3]], 6),
        { wash: PAL.tinta, ink, sw: 0.1, curv: 0.5 });
      break;
    case 'mahkota':
      paint([[hx - r * 0.8, hy + 0.3], [hx - r * 0.8, hy - r * 0.5], [hx - r * 0.4, hy - r * 0.1],
             [hx, hy - r * 0.75], [hx + r * 0.4, hy - r * 0.1], [hx + r * 0.8, hy - r * 0.5], [hx + r * 0.8, hy + 0.3]],
        { wash: PAL.kunang, ink, sw: 0.1 });
      break;
    case 'halo':
      ctx.save();
      ctx.strokeStyle = PAL.kunang; ctx.lineWidth = 0.14;
      ctx.beginPath(); ctx.ellipse(hx, hy - r * 0.55, r * 0.85, r * 0.22, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      break;
    case 'topi-pesta':
      paint(through([[hx - r * 0.7, hy + 0.2], [hx, hy - r * 1.2], [hx + r * 0.7, hy + 0.2]], 8),
        { wash: PAL.mawar, ink, sw: 0.1, curv: 0.5 });
      paint(ellPts(hx, hy - r * 1.25, 0.22, 0.22, 16), { wash: PAL.kunang, ink, sw: 0.08 });
      break;
    case 'kupluk':
      paint(through([[hx - r * 0.9, hy + 0.3], [hx - r * 0.85, hy - r * 0.7], [hx + r * 0.85, hy - r * 0.7], [hx + r * 0.9, hy + 0.3]], 8),
        { wash: PAL.teal, ink, sw: 0.1, curv: 0.6 });
      paint(ellPts(hx, hy - r * 0.75, 0.25, 0.22, 16), { wash: PAL.krem, ink, sw: 0.07 });
      break;
    case 'topi-tinggi':
      paint(rectPts(hx - r * 0.55, hy - r * 1.35, r * 1.1, r * 1.35, 0.03),
        { wash: PAL.tinta, ink, sw: 0.1, curv: 0.2 });
      paint(ellPts(hx, hy + 0.05, r * 1.05, r * 0.18, 24), { wash: PAL.tinta, ink, sw: 0.1 });
      break;
    case 'bandana':
      paint(through([[hx - r * 0.95, hy - r * 0.35], [hx + r * 0.95, hy - r * 0.35], [hx + r * 0.9, hy + 0.1], [hx - r * 0.9, hy + 0.1]], 6),
        { wash: PAL.mawar, ink, sw: 0.09, curv: 0.4 });
      inkLine([[hx + r * 0.9, hy - r * 0.1], [hx + r * 1.3, hy + r * 0.35]], 0.09, ink, 'ink', 0);
      inkLine([[hx + r * 0.9, hy - r * 0.1], [hx + r * 1.25, hy - r * 0.05]], 0.09, ink, 'ink', 0);
      break;
    case 'bunga':
      paint(ellPts(hx + r * 0.85, hy - r * 0.6, 0.3, 0.3, 16), { wash: PAL.mawar, ink, sw: 0.07 });
      paint(ellPts(hx + r * 0.85, hy - r * 0.6, 0.12, 0.12, 12), { wash: PAL.kunang, ink: null });
      break;
    case 'headphone':
      ctx.save();
      ctx.strokeStyle = ink; ctx.lineWidth = 0.14;
      ctx.beginPath(); ctx.arc(hx, hy - r * 0.2, r * 1.05, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = PAL.nila;
      ctx.beginPath(); ctx.ellipse(hx - r * 1.0, hy - r * 0.15, 0.22, 0.34, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + r * 1.0, hy - r * 0.15, 0.22, 0.34, 0, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    case 'kuping-kucing':
      paint([[hx - r * 0.7, hy - r * 0.5], [hx - r * 0.85, hy - r * 1.25], [hx - r * 0.15, hy - r * 0.75]],
        { wash: PAL.tinta, ink, sw: 0.08 });
      paint([[hx + r * 0.7, hy - r * 0.5], [hx + r * 0.85, hy - r * 1.25], [hx + r * 0.15, hy - r * 0.75]],
        { wash: PAL.tinta, ink, sw: 0.08 });
      break;
    default: break;
  }
}

// ------------------------------------------------------------------ emotes
// Painted marks that pop in by the head. k = 0..1 pop, age drives looping ones.
function emote(kind, x, y, s, k, age) {
  if (k <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  const pop = 0.6 + 0.4 * backOut(clamp(k, 0, 1));
  ctx.scale(pop, pop);
  ctx.lineWidth = 0.12;
  ctx.strokeStyle = PAL.tinta;
  ctx.fillStyle = PAL.tinta;
  ctx.lineCap = 'round';
  switch (kind) {
    case '!':
      inkLine([[0, -s * 0.6], [0, s * 0.25]], 0.16, PAL.tinta, 'ink', 0);
      ctx.beginPath(); ctx.arc(0, s * 0.55, 0.14, 0, TAU); ctx.fill();
      break;
    case '?':
      ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.4, Math.PI * 1.1, Math.PI * 1.95); ctx.stroke();
      inkLine([[s * 0.3, -s * 0.05], [0, s * 0.3]], 0.14, PAL.tinta, 'ink', 0);
      ctx.beginPath(); ctx.arc(0, s * 0.55, 0.13, 0, TAU); ctx.fill();
      break;
    case '!!':
      inkLine([[-s * 0.3, -s * 0.6], [-s * 0.3, s * 0.25]], 0.15, PAL.tinta, 'ink', 0);
      inkLine([[s * 0.3, -s * 0.6], [s * 0.3, s * 0.25]], 0.15, PAL.tinta, 'ink', 0);
      ctx.beginPath(); ctx.arc(-s * 0.3, s * 0.55, 0.12, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.3, s * 0.55, 0.12, 0, TAU); ctx.fill();
      break;
    case '!?':
      inkLine([[-s * 0.35, -s * 0.6], [-s * 0.35, s * 0.25]], 0.15, PAL.tinta, 'ink', 0);
      ctx.beginPath(); ctx.arc(-s * 0.35, s * 0.55, 0.12, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.25, s * 0.35, Math.PI * 1.1, Math.PI * 1.95); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.3, s * 0.55, 0.11, 0, TAU); ctx.fill();
      break;
    case 'zzz': { // three painted zig-zag z's, rising (no font, no letters)
      for (let i = 0; i < 3; i++) {
        const zx = -s * 0.45 + i * s * 0.45, zy = -s * 0.35 - i * s * 0.32 + Math.sin(age * 2 + i) * s * 0.06;
        inkLine([[zx - s * 0.16, zy - s * 0.14], [zx + s * 0.16, zy - s * 0.14], [zx - s * 0.16, zy + s * 0.14], [zx + s * 0.16, zy + s * 0.14]], 0.09, PAL.nila, 'ink', 0);
      }
      break;
    }
    case 'keringat': // sweat drop
      paint(through([[0, -s * 0.7], [s * 0.45, s * 0.1], [0, s * 0.55], [-s * 0.45, s * 0.1]], 8),
        { wash: PAL.langit, ink: PAL.tinta, sw: 0.08, curv: 0.5 });
      break;
    case 'kilau':
      paint(starPts(0, 0, s * 0.7, 0.35, 4), { wash: PAL.kunang, ink: PAL.tinta, sw: 0.08 });
      break;
    case 'hati':
      paint(heartPts(0, 0, s * 0.7), { wash: PAL.mawar, ink: PAL.tinta, sw: 0.08 });
      break;
    case 'hati-hati':
      paint(heartPts(-s * 0.35, s * 0.15, s * 0.45), { wash: PAL.mawar, ink: PAL.tinta, sw: 0.07 });
      paint(heartPts(s * 0.35, -s * 0.25, s * 0.45), { wash: PAL.mawar, ink: PAL.tinta, sw: 0.07 });
      break;
    case 'marah':
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        inkLine([[Math.cos(a) * s * 0.2, Math.sin(a) * s * 0.2], [Math.cos(a) * s * 0.65, Math.sin(a) * s * 0.65]], 0.14, '#C0392B', 'ink', 0);
      }
      break;
    case 'uap':
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.4, s * 0.5);
        ctx.quadraticCurveTo(i * s * 0.4 + s * 0.25, 0, i * s * 0.4, -s * 0.5);
        ctx.stroke();
      }
      break;
    case 'lampu':
      ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.45, 0, TAU);
      ctx.fillStyle = PAL.kunang; ctx.fill();
      ctx.strokeStyle = PAL.tinta; ctx.lineWidth = 0.1; ctx.stroke();
      inkLine([[-s * 0.2, s * 0.3], [s * 0.2, s * 0.3]], 0.12, PAL.tinta, 'ink', 0);
      inkLine([[-s * 0.15, s * 0.45], [s * 0.15, s * 0.45]], 0.12, PAL.tinta, 'ink', 0);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.5;
        inkLine([[Math.cos(a) * s * 0.65, -s * 0.15 + Math.sin(a) * s * 0.65],
                 [Math.cos(a) * s * 0.85, -s * 0.15 + Math.sin(a) * s * 0.85]], 0.08, PAL.kunang, 'ink', 0);
      }
      break;
    case 'titik-titik':
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.arc(i * s * 0.4, Math.sin(age * 3 + i) * s * 0.1, 0.12, 0, TAU); ctx.fill();
      }
      break;
    case 'coretan':
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, -s * 0.3);
      ctx.lineTo(-s * 0.2, s * 0.2); ctx.lineTo(s * 0.1, -s * 0.35); ctx.lineTo(s * 0.5, s * 0.1);
      ctx.stroke();
      break;
    case 'musik':
      ctx.beginPath(); ctx.ellipse(-s * 0.15, s * 0.3, s * 0.22, s * 0.16, -0.4, 0, TAU); ctx.fill();
      inkLine([[s * 0.05, s * 0.3], [s * 0.05, -s * 0.6]], 0.1, PAL.tinta, 'ink', 0);
      inkLine([[s * 0.05, -s * 0.6], [s * 0.5, -s * 0.4]], 0.1, PAL.tinta, 'ink', 0);
      break;
    case 'pusaran':
      ctx.beginPath();
      for (let a = 0; a < TAU * 1.6; a += 0.3) {
        const rr = s * 0.12 + a * s * 0.1;
        const x = Math.cos(a + age) * rr, y = Math.sin(a + age) * rr;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    case 'bintang':
      paint(starPts(0, 0, s * 0.7, 0.5, 5), { wash: PAL.kunang, ink: PAL.tinta, sw: 0.08 });
      break;
    case 'awan':
      paint(ellPts(-s * 0.3, 0, s * 0.4, s * 0.3, 16), { wash: PAL.krem, ink: PAL.tinta, sw: 0.08 });
      paint(ellPts(s * 0.3, 0, s * 0.4, s * 0.3, 16), { wash: PAL.krem, ink: PAL.tinta, sw: 0.08 });
      paint(ellPts(0, -s * 0.25, s * 0.45, s * 0.3, 16), { wash: PAL.krem, ink: PAL.tinta, sw: 0.08 });
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ acting
// feel(name, t, over): one emotion, alive — face + colour + beat-locked idle.
function feel(name, t, over = {}) {
  const e = EMO[name] || EMO.netral;
  const b = bpOf(t);
  const idle = idleMove(e.idle, b);
  return {
    eyes: e.eyes, mouth: e.mouth,
    tint: e.tint, tintK: 0.35, blush: e.blush || 0,
    emote: e.emote, emoteK: e.emote ? 1 : 0, emoteAge: t,
    dy: idle.dy, sq: idle.sq, rot: idle.rot,
    ...over,
  };
}
function idleMove(kind, b) {
  switch (kind) {
    case 'bounce': return { dy: -0.12 * Math.max(0, Math.sin(b * Math.PI * 2)), sq: 0.06 * Math.max(0, Math.sin(b * Math.PI * 2)), rot: 0 };
    case 'sway': return { dy: 0, sq: 0, rot: 0.04 * Math.sin(b * Math.PI) };
    case 'tremble': return { dy: -0.03 * Math.sin(b * Math.PI * 8), sq: 0, rot: 0.02 * Math.sin(b * Math.PI * 8) };
    case 'nod': return { dy: -0.05 * Math.max(0, Math.sin(b * Math.PI)), sq: 0, rot: 0.05 * Math.sin(b * Math.PI) };
    case 'roof': return { dy: -0.15 * Math.max(0, Math.sin(b * Math.PI)), sq: 0.05, rot: 0 };
    case 'bob': return { dy: -0.06 * Math.max(0, Math.sin(b * Math.PI * 2)), sq: 0, rot: 0 };
    default: return { dy: 0, sq: 0, rot: 0 }; // still
  }
}
// emotions(t, keys): acted changes. Around each key it squints and squashes
// just before the change (anticipation), swaps the face under the squint,
// and fires a take sized to the new emotion. The body settles with overshoot.
function emotions(t, keys, o = {}) {
  let idx = 0;
  for (let i = 0; i < keys.length; i++) if (t >= keys[i][0]) idx = i;
  const [t0, name, over] = keys[idx];
  const next = keys[idx + 1];
  const takeScale = o.take == null ? 1 : o.take;
  let squint = 0, extra = {};
  if (next) {
    const dt = next[0] - t;
    if (dt > 0 && dt < 0.18) {           // anticipation: squint + squash
      const k = 1 - dt / 0.18;
      squint = k;
      extra.sq = (extra.sq || 0) + 0.18 * k;
    }
  }
  const since = t - t0;
  const e = EMO[name] || EMO.netral;
  if (since >= 0 && since < 0.45) {      // the take, right after the change
    const k = Math.sin((since / 0.45) * Math.PI) * e.take * takeScale;
    extra.sq = (extra.sq || 0) - 0.22 * k;
    extra.dy = (extra.dy || 0) - 0.25 * k;
  }
  const base = feel(name, t, over || {});
  return { ...base, squint, dy: (base.dy || 0) + (extra.dy || 0), sq: (base.sq || 0) + (extra.sq || 0) };
}

// ------------------------------------------------------------------- turns
// Turn with turn(t, t0, t1, a0, a1). Headings are in turns: 0 = front,
// .25 = facing right, .5 = back, −.25 = facing left. It steps through the
// key views over 0.12–0.25 s with smears, like a drawn turn.
function turn(t, t0, t1, a0, a1) {
  const p = seg(t, t0, t1);
  const a = lerp(a0, a1, ease(p));
  const v = spinView(a);
  v.smear = Math.sin(p * Math.PI) * 0.6;
  v.smearDir = a1 > a0 ? 1 : -1;
  return v;
}
// spinView(a): a single heading → {view, flip}.
function spinView(a) {
  let h = ((a + 0.5) % 1 + 1) % 1 - 0.5;   // to (-0.5, 0.5]
  const s = Math.abs(h);
  if (s < 0.125) return { view: 'front', flip: false };
  if (s < 0.375) return { view: 'q', flip: h < 0 };
  return { view: 'qback', flip: h < 0 };
}

// ------------------------------------------------------------------ dances
// move(style, t, seed): beat-locked pose offsets. Combine with a face:
// { ...move('bounce', t), eyes: 'happy', mouth: 'nyengir' }.
function move(style, t, seed = 0) {
  const b = bpOf(t) + seed * 0.13;
  switch (style) {
    case 'bounce': return { dy: -0.35 * Math.max(0, Math.sin(b * TAU)), sq: 0.1 * Math.max(0, Math.sin(b * TAU)), aL: 0.6, aR: 0.6 };
    case 'hop': return { dy: -0.7 * Math.max(0, Math.sin(b * TAU)), sq: 0.12, walk: b * TAU * 2 };
    case 'roof': return { dy: -0.15 * Math.max(0, Math.sin(b * TAU)), aL: 1.4, aR: 1.4 };
    case 'sway': return { rot: 0.08 * Math.sin(b * Math.PI), aL: 0.4 * Math.sin(b * Math.PI), aR: -0.4 * Math.sin(b * Math.PI) };
    case 'spin': { const v = spinView(b % 1); return { ...v, smear: 0.5 }; }
    case 'wave': return { aR: 1.3 + 0.3 * Math.sin(b * TAU * 2), aL: -0.4 };
    case 'walk': return { walk: b * TAU * 2 };
    case 'run': return { walk: b * TAU * 4, dy: -0.1 * Math.abs(Math.sin(b * TAU * 2)), aL: 0.8, aR: -0.8 };
    case 'stomp': return { dy: -0.2 * Math.max(0, Math.sin(b * TAU * 2)), sq: 0.15 * Math.max(0, Math.sin(b * TAU * 2)) };
    case 'shimmy': return { rot: 0.1 * Math.sin(b * TAU * 2), aL: 0.9, aR: 0.9 };
    case 'idle': return { dy: -0.05 * Math.max(0, Math.sin(b * Math.PI * 2)) };
    case 'mix': { // changes style every two bars
      const styles = ['bounce', 'sway', 'roof', 'wave', 'stomp', 'shimmy'];
      return move(styles[Math.floor(b / 2) % styles.length], t, seed);
    }
    default: return {};
  }
}
function dancer(x, y, u, style, t, extra = {}) {
  lidi(x, y, u, { ...move(style, t, extra.seed || 0), ...extra });
}
