// One frame of whichever screen is up. The fight is layered back to front: wall, table and tape,
// reach lanes, the live cut strips, both fighters, effects and hit-stop lines, the frame bars,
// the HUD, then banners. A small shake on contact sells the impact.
import { createView } from './view.js';
import { drawBackdrop, drawReachLanes, drawTable } from './stage.js';
import { drawCutStrip, drawFighter, drawFrameBar } from './fighter-art.js';
import { drawEffects, drawHitstop } from './effects-art.js';
import { drawHud, drawSpeaker } from './hud.js';
import { drawMatchEnd, drawPaused, drawRoundBanner, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_MATCH_END = 'matchEnd';

function drawFight(ctx, world, opts) {
  const shake = world.hitstop > 0 ? ((world.hitstop % 2) * 2 - 1) * Math.min(6, world.hitstop * 0.6) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawBackdrop(ctx);
  drawTable(ctx);
  drawReachLanes(ctx, world.fighters);
  for (const f of world.fighters) drawCutStrip(ctx, f);
  // The attacker is drawn last so a lunge sits over the body it cuts.
  const order = [...world.fighters].sort((a, b) => (a.state === 'attack' ? 1 : 0) - (b.state === 'attack' ? 1 : 0));
  for (const f of order) drawFighter(ctx, f);
  drawHitstop(ctx, world);
  drawEffects(ctx, world.effects);
  for (const f of world.fighters) drawFrameBar(ctx, f);
  ctx.restore();
  drawHud(ctx, world, opts);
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
        if (screen === SCREEN_PAUSED) drawPaused(ctx);
      }
      view.end();
    },
  };
}
