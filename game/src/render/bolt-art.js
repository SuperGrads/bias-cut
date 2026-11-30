// BOLT drawn in code: a round rust waistcoat on short thick legs, flat cap and moustache, a bolt of
// gold cloth strapped to his back and a black steam iron. The roll special curls him into the
// cloth bolt; the iron press glows with steam while its armour is up.
import { liveReach } from '../moves/frames.js';
import { INK, jointed, oval, poly } from './shapes.js';

const HIP = -70;
const SHOULDER = -138;

function iron(ctx, x, y, angle, pal, steam) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Sole plate points forward (+x); the handle loops over the top.
  poly(ctx, [[-30, 10], [40, 10], [30, -8], [-26, -14]], pal.metal);
  ctx.fillStyle = '#c9ced8';
  ctx.fillRect(-30, 7, 70, 4);
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.quadraticCurveTo(-10, -40, 18, -12);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2a2d3a';
  ctx.stroke();
  if (steam) {
    ctx.fillStyle = 'rgba(240,240,255,0.75)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(46 + i * 10, 4 - i * 14, 9 + i * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function clothBolt(ctx, x, y, angle, len, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  poly(ctx, [[-17, -len / 2], [17, -len / 2], [17, len / 2], [-17, len / 2]], pal.accent);
  ctx.fillStyle = 'rgba(120,52,0,0.35)';
  for (let i = -len / 2 + 10; i < len / 2; i += 18) ctx.fillRect(-17, i, 34, 6);
  oval(ctx, 0, -len / 2, 17, 6, '#ffe7a8', 2);
  ctx.restore();
}

function rolling(ctx, f, pal) {
  const spin = f.moveFrame * 0.55;
  oval(ctx, 0, -58, 58, 58, pal.accent);
  ctx.save();
  ctx.translate(0, -58);
  ctx.rotate(spin);
  ctx.strokeStyle = 'rgba(120,52,0,0.55)';
  ctx.lineWidth = 8;
  for (let r = 14; r < 56; r += 14) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 1.6);
    ctx.stroke();
  }
  oval(ctx, 30, 0, 14, 14, pal.main, 2);
  oval(ctx, -26, -20, 12, 12, pal.skin, 2);
  ctx.restore();
  // Dust kicked up behind the roll.
  ctx.fillStyle = 'rgba(210,190,160,0.45)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-60 - i * 22, -10 - i * 6, 12 - i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBolt(ctx, f, pose, pal) {
  const m = f.kit.moves;
  if (pose.move === 'special' && pose.phase !== 'recovery') {
    if (pose.phase === 'active') {
      rolling(ctx, f, pal);
      return;
    }
  }
  const armour = pose.move === 'heavy' && pose.phase === 'startup' && !f.armorUsed;
  const back = pose.air ? [-48, -26] : [-38 + pose.swing * 12 - pose.recoil, 0];
  const front = pose.air ? [40, -34] : [36 - pose.swing * 12, 0];
  const squat = pose.move === 'heavy' && pose.phase !== 'startup' ? 8 : pose.move === 'special' ? 16 : pose.crouch;
  const hipY = HIP + squat;

  if (armour) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(f.moveFrame * 0.9);
    oval(ctx, 0, -100 + squat, 74, 96, 'rgba(255,214,130,0.35)', 0);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffd27a';
    ctx.stroke();
    ctx.restore();
  }

  jointed(ctx, -16, hipY, back[0], back[1] - 8, -12, 20, pal.deep);
  jointed(ctx, 16, hipY, front[0], front[1] - 8, 12, 20, pal.deep);
  poly(ctx, [[back[0] - 18, back[1] - 14], [back[0] + 18, back[1] - 14], [back[0] + 20, back[1] + 2], [back[0] - 18, back[1] + 2]], INK, 1);
  poly(ctx, [[front[0] - 14, front[1] - 14], [front[0] + 24, front[1] - 14], [front[0] + 26, front[1] + 2], [front[0] - 14, front[1] + 2]], INK, 1);

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(pose.lean * 0.8);
  ctx.translate(0, -hipY);

  clothBolt(ctx, -44, SHOULDER + 34 + squat, -0.35, 124, pal);

  // Back arm: the thimble jab is a cross with this hand, drawn over the body.
  const jab = pose.move === 'light';
  const backHand = jab
    ? [24 + Math.max(0, pose.ext) * 54 + Math.min(0, pose.ext) * 30, -118]
    : pose.win ? [-34, SHOULDER - 66] : pose.stun ? [-56, SHOULDER + 6] : [-30, SHOULDER + 60];
  // The heave draws both its own arms.
  if (!jab && pose.move !== 'throw') jointed(ctx, -26, SHOULDER + 12, backHand[0], backHand[1], 10, 16, pal.dark);

  // Round waistcoat body.
  oval(ctx, 0, -100 + squat, 52, 58, pal.main);
  poly(ctx, [[-6, SHOULDER + 2 + squat], [14, SHOULDER + 2 + squat], [4, -60 + squat]], '#f2e6d0', 0);
  ctx.fillStyle = '#d9dde6';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(12, -112 + i * 20 + squat, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffd24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -84 + squat);
  ctx.quadraticCurveTo(30, -70 + squat, 40, -88 + squat);
  ctx.stroke();

  // Head, flat cap, moustache.
  const headY = SHOULDER - 22 + squat;
  oval(ctx, 8, headY, 23, 22, pal.skin);
  poly(ctx, [[-16, headY - 6], [-12, headY - 24], [20, headY - 28], [44, headY - 14], [42, headY - 8]], pal.dark, 2);
  poly(ctx, [[12, headY + 6], [36, headY + 4], [34, headY + 12], [14, headY + 12]], INK, 1);
  ctx.fillStyle = INK;
  ctx.fillRect(22, headY - 4, 5, pose.stun ? 1.5 : 5);

  if (jab) {
    jointed(ctx, -10, SHOULDER + 14, backHand[0], backHand[1], 8, 16, pal.dark);
    const thimbleTip = backHand[0] + (liveReach(f, m.light) - 78);
    poly(ctx, [[backHand[0] - 4, backHand[1] - 13], [thimbleTip, backHand[1] - 10], [thimbleTip, backHand[1] + 10], [backHand[0] - 4, backHand[1] + 13]], '#d9dde6', 2);
    ctx.fillStyle = '#9aa0ae';
    for (let x = backHand[0] + 6; x < thimbleTip - 4; x += 8) ctx.fillRect(x, backHand[1] - 6, 3, 12);
  }

  // Front arm with the iron.
  const sh = [28, SHOULDER + 16 + squat];
  if (pose.block) {
    const hand = [50, SHOULDER - 4];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 12, 17, pal.dark);
    iron(ctx, hand[0] + 6, hand[1], -Math.PI / 2, pal, false);
  } else if (pose.win) {
    const hand = [20, SHOULDER - 80];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 10, 17, pal.dark);
    iron(ctx, hand[0], hand[1] - 16, -0.3, pal, true);
  } else if (pose.stun) {
    const hand = [-4, SHOULDER + 2];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -10, 17, pal.dark);
    iron(ctx, hand[0] - 10, hand[1] - 10, 2.6, pal, false);
  } else if (pose.move === 'air') {
    // The iron held out flat below, dropping on whatever is under it.
    const reach = liveReach(f, m.air) - 36;
    const hand = pose.ext > 0.5 ? [reach, -m.air.height - 22] : [30, SHOULDER - 56];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -10, 17, pal.dark);
    iron(ctx, hand[0], hand[1] + 8, pose.ext > 0.5 ? 0.35 : -0.5, pal, pose.ext > 0.5);
  } else if (pose.move === 'throw') {
    // Both arms out to take the other tailor like a bundle of cloth.
    const reach = 40 + (m.throw.reach - 40) * Math.max(0, pose.ext);
    jointed(ctx, -10, SHOULDER + 12, reach - 10, -m.throw.height - 26, -10, 16, pal.dark);
    jointed(ctx, sh[0], sh[1], reach, -m.throw.height + 18, 10, 17, pal.dark);
    oval(ctx, reach - 8, -m.throw.height - 26, 13, 13, pal.skin, 3);
    oval(ctx, reach + 2, -m.throw.height + 18, 13, 13, pal.skin, 3);
  } else if (pose.move === 'heavy') {
    let hand;
    let angle;
    if (pose.phase === 'startup') {
      hand = [40 - pose.t * 30, SHOULDER - pose.t * 80];
      angle = -0.9 * pose.t;
    } else {
      const reach = liveReach(f, m.heavy) - 40;
      hand = [40 + (reach - 40) * pose.ext, -110 + 20 * pose.ext];
      angle = 0.35 * pose.ext;
    }
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], -8, 17, pal.dark);
    iron(ctx, hand[0], hand[1], angle, pal, pose.phase !== 'startup');
  } else {
    const hand = [54, -96 + squat];
    jointed(ctx, sh[0], sh[1], hand[0], hand[1], 10, 17, pal.dark);
    iron(ctx, hand[0] + 8, hand[1] - 4, 0, pal, false);
  }
  // Red stitches on the waistcoat for each hem.
  ctx.strokeStyle = '#ff4f6d';
  ctx.lineWidth = 4;
  for (let i = 0; i < f.hems; i += 1) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 8, -70 + squat);
    ctx.lineTo(38 + i * 8, -54 + squat);
    ctx.stroke();
  }
  ctx.restore();
}
