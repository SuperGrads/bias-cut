// SLIVER drawn in code: long legs, a swallow-tail coat, a pinned stovepipe hat and giant gold shears.
// Drawn facing right with the feet at (0, 0); the caller mirrors and places her. Each hem shortens
// her coat tails and adds a red stitch to her cuff, so the hemmed reach shows on the body too.
import { liveReach } from '../moves/frames.js';
import { INK, jointed, limb, oval, poly } from './shapes.js';

const HIP = -128;
const SHOULDER = -206;

function shears(ctx, x, y, angle, length, open, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * open * 0.5);
    poly(ctx, [[0, -5], [length, 0], [0, 6]], '#e8edf2', 2);
    ctx.fillStyle = '#9aa6b2';
    ctx.fillRect(4, -1, length * 0.8, 2);
    ctx.restore();
  }
  // Handles: two gold loops behind the pivot.
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-16, side * 9, 11, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  ctx.strokeStyle = pal.metal;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-16, side * 9, 11, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  oval(ctx, 0, 0, 4, 4, pal.metal, 2);
  ctx.restore();
}

function pin(ctx, x, y, length) {
  limb(ctx, x, y, x + length, y, 5, '#dfe6ee', 2);
  oval(ctx, x + 2, y, 8, 8, '#ff4f6d', 2);
}

function tape(ctx, x, y, length, pal) {
  if (length <= 0) return;
  ctx.fillStyle = INK;
  ctx.fillRect(x, y - 9, length + 4, 18);
  ctx.fillStyle = '#f3d65a';
  ctx.fillRect(x, y - 6, length, 12);
  ctx.fillStyle = '#6b5410';
  for (let t = 10; t < length; t += 12) ctx.fillRect(x + t, y - 6, 2, t % 60 === 10 ? 9 : 5);
  ctx.fillStyle = pal.metal;
  ctx.fillRect(x + length - 4, y - 11, 10, 22);
}

export function drawSliver(ctx, f, pose, pal) {
  const m = f.kit.moves;
  const lunge = pose.move === 'heavy' ? Math.max(0, pose.ext) * 34 : 0;
  // In the air the legs tuck up under the tails.
  const back = pose.air ? [-44, -34] : [-34 + pose.swing * 16 - pose.recoil, 0];
  const front = pose.air ? [30, -58] : [38 - pose.swing * 16 + lunge, 0];
  const crouch = pose.move === 'heavy' && pose.ext > 0 ? 10 : pose.crouch;
  const hipY = HIP + crouch;

  // Legs and pointed shoes.
  jointed(ctx, -8, hipY, back[0], back[1] - 8, -10, 13, pal.deep);
  jointed(ctx, 8, hipY, front[0], front[1] - 8, 10, 13, pal.deep);
  const shoe = ([x, y], toe) => poly(ctx, [[x - 10, y - 12], [x + toe, y - 4], [x + toe, y + 2], [x - 12, y + 2]], INK, 1);
  shoe(back, 22);
  shoe(front, 26);

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(pose.lean);
  ctx.translate(0, -hipY);

  // Swallow tails, shorter for every hem.
  const tail = 96 - f.hems * 16;
  poly(ctx, [[-18, hipY - 10], [14, hipY - 10], [6, hipY + tail * 0.45], [-34, hipY + tail], [-50 - pose.swing * 4, hipY + tail - 10], [-26, hipY + 18]], pal.main);
  poly(ctx, [[-26, hipY + 18], [-50 - pose.swing * 4, hipY + tail - 10], [-34, hipY + tail]], pal.dark, 0);

  // Back arm.
  const backHand = pose.win ? [-30, SHOULDER - 70] : pose.stun ? [-44, SHOULDER + 10] : [-24, hipY + 6];
  jointed(ctx, -14, SHOULDER + 8, backHand[0], backHand[1], 8, 9, pal.dark);

  // Torso, high collar, lapel, cravat, buttons.
  poly(ctx, [[-24, SHOULDER], [24, SHOULDER], [16, hipY], [-16, hipY]], pal.main);
  poly(ctx, [[0, SHOULDER], [12, SHOULDER], [8, hipY - 20]], pal.dark, 0);
  poly(ctx, [[-24, SHOULDER + 2], [-14, SHOULDER - 18], [-6, SHOULDER]], pal.dark, 2);
  poly(ctx, [[24, SHOULDER + 2], [14, SHOULDER - 18], [6, SHOULDER]], pal.dark, 2);
  poly(ctx, [[-4, SHOULDER - 2], [8, SHOULDER - 2], [2, SHOULDER + 22]], pal.accent, 2);
  ctx.fillStyle = pal.metal;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(-8, SHOULDER + 34 + i * 18, 5, 5);

  // Head and hat.
  const headY = SHOULDER - 26;
  oval(ctx, 4, headY, 13, 17, pal.skin);
  poly(ctx, [[14, headY - 6], [26, headY + 2], [14, headY + 4]], pal.skin, 2);
  ctx.fillStyle = INK;
  ctx.fillRect(9, headY - 5, 4, pose.stun ? 1.5 : 4);
  poly(ctx, [[-24, headY - 15], [30, headY - 15], [30, headY - 9], [-24, headY - 9]], pal.deep, 2);
  poly(ctx, [[-14, headY - 15], [18, headY - 15], [15, headY - 70], [-12, headY - 70]], pal.deep, 2);
  ctx.fillStyle = pal.main;
  ctx.fillRect(-13, headY - 28, 29, 9);
  for (const [px, top] of [[-6, -84], [3, -90], [11, -82]]) {
    limb(ctx, px, headY - 68, px + 2, headY + top, 2, '#dfe6ee', 1);
    oval(ctx, px + 2, headY + top, 4, 4, '#ff4f6d', 1);
  }

  // Front arm and the tool for the move.
  const sh = [14, SHOULDER + 8];
  const ext = pose.ext;
  let hand;
  if (pose.block) {
    hand = [40, SHOULDER + 14];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 12, 10, pal.main);
    shears(ctx, hand[0], hand[1], -Math.PI / 2 + 0.12, 110, 0.7, pal);
  } else if (pose.win) {
    hand = [26, SHOULDER - 88];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 10, 10, pal.main);
    shears(ctx, hand[0], hand[1], -Math.PI / 2 + 0.2, 120, 0.8, pal);
  } else if (pose.stun) {
    hand = [-6, SHOULDER + 30];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -8, 10, pal.main);
    shears(ctx, hand[0], hand[1], 2.2, 100, 0.4, pal);
  } else if (pose.move === 'air') {
    // Both blades stabbing down and forward to the cut's tip.
    hand = [42, -150];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -8, 10, pal.main);
    const dx = liveReach(f, m.air) - hand[0];
    const dy = -m.air.height - hand[1];
    const aim = pose.ext > 0.5 ? Math.atan2(dy, dx) : -0.9;
    shears(ctx, hand[0], hand[1], aim, Math.hypot(dx, dy), pose.ext > 0.5 ? 0.12 : 0.6, pal);
  } else if (pose.move === 'throw') {
    // A loop of measuring ribbon flung round the other tailor.
    const tip = m.throw.reach;
    hand = [30 + Math.max(0, pose.ext) * 30, -m.throw.height];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 10, 10, pal.main);
    if (pose.ext > 0) {
      tape(ctx, hand[0], hand[1], (tip - hand[0]) * pose.ext, pal);
      ctx.lineWidth = 14;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.ellipse(hand[0] + (tip - hand[0]) * pose.ext, hand[1], 22, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#f3d65a';
      ctx.stroke();
    }
  } else if (pose.move === 'light') {
    hand = [34 + Math.max(0, ext) * 74 + Math.min(0, ext) * 40, -168];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -6, 10, pal.main);
    pin(ctx, hand[0], hand[1], liveReach(f, m.light) - hand[0]);
  } else if (pose.move === 'heavy') {
    hand = [34 + Math.max(0, ext) * 104 + Math.min(0, ext) * 50, -150 + Math.min(0, ext) * 30];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -6, 10, pal.main);
    const open = pose.phase === 'startup' ? 0.75 : pose.phase === 'active' ? 0.04 : 0.04 + (1 - ext) * 0.3;
    shears(ctx, hand[0], hand[1], 0, liveReach(f, m.heavy) - hand[0] - lunge * 0.6, open, pal);
  } else if (pose.move === 'special') {
    hand = [44 + Math.max(0, ext) * 30, -124];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 8, 10, pal.main);
    shears(ctx, hand[0] - 10, hand[1] + 10, 1.4, 80, 0.1, pal);
    const run = pose.phase === 'startup' ? 0 : (liveReach(f, m.special) - hand[0]) * Math.max(0, ext);
    tape(ctx, hand[0], hand[1], run, pal);
  } else {
    hand = [36, -150];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -8, 10, pal.main);
    shears(ctx, hand[0], hand[1], -0.45, 104, 0.16, pal);
  }
  oval(ctx, hand[0], hand[1], 7, 7, pal.skin, 2);
  // A red stitch on the cuff for each hem.
  ctx.strokeStyle = '#ff4f6d';
  ctx.lineWidth = 3;
  for (let i = 0; i < f.hems; i += 1) {
    const t = 0.72 - i * 0.1;
    const cx = sh[0] + (hand[0] - sh[0]) * t;
    const cy = sh[1] + (hand[1] - sh[1]) * t;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 8);
    ctx.lineTo(cx + 6, cy + 8);
    ctx.stroke();
  }
  ctx.restore();
}
