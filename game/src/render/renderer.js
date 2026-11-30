// One frame of whichever screen is up. The fight is layered back to front: wall, tack dashes,
// table, the reach lanes and tape pins, the cut tickets, the live cut strips, both fighters,
// sparks and the tack, then the HUD and tack ribbon, the damage figures and stamps, and the round
// banners. A small shake on contact sells the impact.
import { createView } from './view.js';
import { drawBackdrop, drawTable } from './stage.js';
import { drawReachRuler } from './reach-ruler.js';
import { drawCutStrip, drawFighter } from './fighter-art.js';
import { drawEffects } from './effects-art.js';
import { drawTack, drawTackDashes, drawTackRibbon } from './tack-hold.js';
import { drawCutTickets } from './cut-ticket.js';
import { drawHud, drawSpeaker } from './hud.js';
import { drawMatchEnd, drawPaused, drawRoundBanner, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_MATCH_END = 'matchEnd';

const isText = (kind) => kind === 'pop' || kind === 'stamp';
const isSpark = (kind) => !isText(kind);

function drawFight(ctx, world, opts) {
  const shake = world.hitstop > 0 ? ((world.hitstop % 2) * 2 - 1) * Math.min(6, world.hitstop * 0.6) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawBackdrop(ctx);
  // The tack's dashes fly across the wall only, so the table keeps the reach lanes clean.
  drawTackDashes(ctx, world);
  drawTable(ctx);
  drawReachRuler(ctx, world.fighters);
  // The slips hang on the wall: a tailor pressed into a corner stands in front of their own.
  drawCutTickets(ctx, world);
  for (const f of world.fighters) drawCutStrip(ctx, f);
  // The attacker is drawn last so a lunge sits over the body it cuts.
  const order = [...world.fighters].sort((a, b) => (a.state === 'attack' ? 1 : 0) - (b.state === 'attack' ? 1 : 0));
  for (const f of order) drawFighter(ctx, f);
  drawEffects(ctx, world.effects, isSpark);
  drawTack(ctx, world);
  ctx.restore();
  drawHud(ctx, world, opts);
  drawTackRibbon(ctx, world);
  drawEffects(ctx, world.effects, isText);
  drawRoundBanner(ctx, world);
}

export function createRenderer(canvas) {
  const view = createView(canvas);
  return {
    toView: view.toView,
    draw(world, screen, opts) {
      const ctx = view.ctx;
      view.begin();
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, world);
        drawSpeaker(ctx, opts.muted);
      } else if (screen === SCREEN_MATCH_END) {
        drawMatchEnd(ctx, world);
        drawSpeaker(ctx, opts.muted);
      } else {
        drawFight(ctx, world, opts);
        if (screen === SCREEN_PAUSED) {
          drawPaused(ctx, world);
          drawSpeaker(ctx, opts.muted);
        }
      }
      view.end();
    },
  };
}
