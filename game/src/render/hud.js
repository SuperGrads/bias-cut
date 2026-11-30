// The fight's heads-up: garment (health) bars with a damage trail, names with a CPU tag, round
// pips, the pincushion clock, thread-spool meters, hem counts, the speaker icon, and control hints
// through the first round.
import { ROUNDS_TO_WIN, VIEW } from '../tuning.js';
import { INK } from './shapes.js';
import { label } from './type.js';

const BAR = { w: 520, h: 40, y: 26, inset: 40 };

function barX(slot) {
  return slot === 0 ? BAR.inset : VIEW.w - BAR.inset - BAR.w;
}

function garmentBar(ctx, f) {
  const x = barX(f.slot);
  const share = f.hp / f.kit.garment;
  const trail = Math.max(share, f.trail / f.kit.garment);
  ctx.fillStyle = INK;
  ctx.fillRect(x - 4, BAR.y - 4, BAR.w + 8, BAR.h + 8);
  ctx.fillStyle = '#3a1820';
  ctx.fillRect(x, BAR.y, BAR.w, BAR.h);
  const fill = (s) => (f.slot === 0 ? [x + BAR.w * (1 - s), BAR.w * s] : [x, BAR.w * s]);
  let [fx, fw] = fill(trail);
  ctx.fillStyle = '#ffe9e0';
  ctx.fillRect(fx, BAR.y, fw, BAR.h);
  [fx, fw] = fill(share);
  ctx.fillStyle = share < 0.25 ? '#ff4f6d' : f.kit.colors.main;
  ctx.fillRect(fx, BAR.y, fw, BAR.h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(fx, BAR.y, fw, 8);
  // Stitch marks every tenth of the garment.
  ctx.fillStyle = 'rgba(11,10,18,0.55)';
  for (let i = 1; i < 10; i += 1) ctx.fillRect(x + (BAR.w * i) / 10 - 1, BAR.y + 6, 2, BAR.h - 12);
  const pct = `${Math.ceil(share * 100)}%`;
  label(ctx, pct, f.slot === 0 ? x + 14 : x + BAR.w - 14, BAR.y + 32, 32, '#ffffff', { align: f.slot === 0 ? 'left' : 'right' });
}

function nameplate(ctx, f, isCpu) {
  const x = f.slot === 0 ? BAR.inset : VIEW.w - BAR.inset;
  const align = f.slot === 0 ? 'left' : 'right';
  const tag = isCpu ? 'CPU' : `P${f.slot + 1}`;
  label(ctx, `${tag}  ${f.kit.name}`, x, BAR.y + BAR.h + 44, 42, f.kit.colors.bright, { align, outline: 8 });
  if (f.hems > 0) {
    const hx = f.slot === 0 ? x + 232 : x - 232;
    label(ctx, `HEMMED ×${f.hems}`, hx, BAR.y + BAR.h + 42, 30, '#ff4f6d', { align, outline: 7 });
  }
}

function spoolMeter(ctx, f) {
  const w = 240;
  const h = 16;
  const x = f.slot === 0 ? BAR.inset : VIEW.w - BAR.inset - w;
  const y = BAR.y + BAR.h + 58;
  const cost = f.kit.moves.special.cost;
  const ready = f.spool >= cost;
  ctx.fillStyle = INK;
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#231d33';
  ctx.fillRect(x, y, w, h);
  const s = f.spool / 100;
  ctx.fillStyle = ready ? '#ffe066' : '#a99bd6';
  if (f.slot === 0) ctx.fillRect(x, y, w * s, h);
  else ctx.fillRect(x + w * (1 - s), y, w * s, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w / 2 - 1, y - 3, 2, h + 6);
  const tx = f.slot === 0 ? x + w + 12 : x - 12;
  label(ctx, ready ? `${f.kit.moves.special.name} READY` : 'SPOOL', tx, y + 16, 22, ready ? '#ffe066' : '#d5c9ff', { align: f.slot === 0 ? 'left' : 'right', outline: 6 });
}

function roundPips(ctx, match) {
  for (let slot = 0; slot < 2; slot += 1) {
    for (let i = 0; i < ROUNDS_TO_WIN; i += 1) {
      const x = slot === 0 ? 576 : 704;
      const y = 32 + i * 30;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = match.wins[slot] > i ? '#ffe066' : '#3b3450';
      ctx.fill();
    }
  }
}

function clock(ctx, match) {
  const seconds = Math.max(0, Math.ceil(match.clock / 60));
  ctx.beginPath();
  ctx.arc(640, 58, 48, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(640, 58, 43, 0, Math.PI * 2);
  ctx.fillStyle = '#c8323f';
  ctx.fill();
  // Pincushion segments and a couple of pins.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640, 58);
    ctx.lineTo(640 + Math.cos((i * Math.PI) / 3) * 43, 58 + Math.sin((i * Math.PI) / 3) * 43);
    ctx.stroke();
  }
  label(ctx, String(seconds), 640, 76, 52, '#ffffff');
}

export function drawSpeaker(ctx, muted) {
  const x = VIEW.w - 64;
  const y = VIEW.h - 58;
  ctx.fillStyle = 'rgba(11,10,18,0.7)';
  ctx.fillRect(x - 8, y - 8, 56, 48);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x, y + 10);
  ctx.lineTo(x + 10, y + 10);
  ctx.lineTo(x + 22, y);
  ctx.lineTo(x + 22, y + 32);
  ctx.lineTo(x + 10, y + 22);
  ctx.lineTo(x, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = muted ? '#ff4f6d' : '#ffffff';
  ctx.lineWidth = 3;
  if (muted) {
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 6);
    ctx.lineTo(x + 40, y + 26);
    ctx.moveTo(x + 40, y + 6);
    ctx.lineTo(x + 28, y + 26);
    ctx.stroke();
  } else {
    for (const r of [8, 15]) {
      ctx.beginPath();
      ctx.arc(x + 24, y + 16, r, -0.8, 0.8);
      ctx.stroke();
    }
  }
}

export function drawHud(ctx, world, opts) {
  for (const f of world.fighters) {
    garmentBar(ctx, f);
    nameplate(ctx, f, opts.cpu && f.slot === 1);
    spoolMeter(ctx, f);
  }
  roundPips(ctx, world.match);
  clock(ctx, world.match);
  const foot = VIEW.h - 4;
  // The keys stay up for the opening round; after that the table is left to the reach lanes.
  if (opts.hints && world.match.round === 1) {
    label(ctx, 'A D MOVE · S BLOCK · F G H CUT', 24, foot, 22, '#ffffff', { align: 'left', outline: 6 });
    if (!opts.cpu) label(ctx, '← → MOVE · ↓ BLOCK · 1 2 3 CUT', VIEW.w - 96, foot, 22, '#ffffff', { align: 'right', outline: 6 });
  }
  // The shop's name is lettered across the window, giving way to the HEMMED! stamp.
  if (!world.effects.items.some((p) => p.text === 'HEMMED!')) {
    label(ctx, `BIAS CUT · ROUND ${world.match.round}`, 640, 212, 36, '#17131f', { outline: 7, stroke: '#fff7e0' });
  }
  drawSpeaker(ctx, opts.muted);
}
