// The fight's heads-up: garment (health) bars with a damage trail, thread-spool meters under them,
// names with a CPU tag and hem count, round pips, the pincushion clock over the round number, the
// speaker icon, and control hints through the first round.
import { ROUNDS_TO_WIN, VIEW } from '../tuning.js';
import { SPEAKER_BOX } from '../ui/buttons.js';
import { INK } from './shapes.js';
import { label } from './type.js';

const BAR = { w: 520, h: 44, y: 18, inset: 24 };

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
  label(ctx, pct, f.slot === 0 ? x + 14 : x + BAR.w - 14, BAR.y + 36, 36, '#ffffff', { align: f.slot === 0 ? 'left' : 'right' });
}

function nameplate(ctx, f, isCpu) {
  const x = f.slot === 0 ? BAR.inset : VIEW.w - BAR.inset;
  const align = f.slot === 0 ? 'left' : 'right';
  const tag = isCpu ? 'CPU' : `P${f.slot + 1}`;
  label(ctx, `${tag}  ${f.kit.name}`, x, BAR.y + BAR.h + 52, 40, f.kit.colors.bright, { align, outline: 8 });
  if (f.hems > 0) {
    const hx = f.slot === 0 ? x + 222 : x - 222;
    label(ctx, `HEMMED ×${f.hems}`, hx, BAR.y + BAR.h + 50, 30, '#ff5c78', { align, outline: 7 });
  }
}

function spoolMeter(ctx, f) {
  const w = 240;
  const h = 10;
  const x = f.slot === 0 ? BAR.inset : VIEW.w - BAR.inset - w;
  const y = BAR.y + BAR.h + 8;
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
  label(ctx, ready ? `${f.kit.moves.special.name} READY` : 'SPOOL', tx, y + 14, 20, ready ? '#ffe066' : '#d5c9ff', { align: f.slot === 0 ? 'left' : 'right', outline: 6 });
}

function roundPips(ctx, match) {
  for (let slot = 0; slot < 2; slot += 1) {
    for (let i = 0; i < ROUNDS_TO_WIN; i += 1) {
      const x = slot === 0 ? 568 : 712;
      const y = 28 + i * 30;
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
  ctx.arc(640, 58, 52, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(640, 58, 47, 0, Math.PI * 2);
  ctx.fillStyle = '#c8323f';
  ctx.fill();
  // Pincushion segments and a couple of pins.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640, 58);
    ctx.lineTo(640 + Math.cos((i * Math.PI) / 3) * 47, 58 + Math.sin((i * Math.PI) / 3) * 47);
    ctx.stroke();
  }
  label(ctx, String(seconds), 640, 79, 58, '#ffffff');
}

export function drawSpeaker(ctx, muted) {
  ctx.save();
  // Drawn small and faint: a control, not part of the fight.
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#0b0a12';
  ctx.fillRect(SPEAKER_BOX.x, SPEAKER_BOX.y, SPEAKER_BOX.w, SPEAKER_BOX.h);
  ctx.translate(SPEAKER_BOX.x + 6, SPEAKER_BOX.y + 6);
  ctx.scale(0.7, 0.7);
  const x = 0;
  const y = 0;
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
  ctx.restore();
}

/** Health bars, names, spool, round pips and the clock: the part every in-match screen shows. */
export function drawScoreboard(ctx, world, isCpu) {
  for (const f of world.fighters) {
    garmentBar(ctx, f);
    nameplate(ctx, f, isCpu && f.slot === 1);
    spoolMeter(ctx, f);
  }
  roundPips(ctx, world.match);
  clock(ctx, world.match);
  label(ctx, `ROUND ${world.match.round}`, 640, 140, 32, '#ffffff', { outline: 7 });
}

export function drawHud(ctx, world, opts) {
  drawScoreboard(ctx, world, opts.cpu);
  // The keys stay up for the opening round; after that the table is left to the reach lanes.
  if (opts.hints && world.match.round === 1) {
    label(ctx, 'A D MOVE · W JUMP · S BLOCK · F G H CUT · R THROW', 24, 230, 20, '#ffffff', { align: 'left', outline: 6 });
    if (!opts.cpu) label(ctx, '← → MOVE · ↑ JUMP · ↓ BLOCK · 1 2 3 CUT · 4 THROW', VIEW.w - 24, 230, 20, '#ffffff', { align: 'right', outline: 6 });
  }
  drawSpeaker(ctx, opts.muted);
}
