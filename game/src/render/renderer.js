// One frame of whichever screen is up. The fight is layered back to front: wall, tack dashes (in
// the duel camera), table and tape, reach lanes, then through the camera again the live cut
// strips, both fighters, sparks and the tack; on top, in screen space, the HUD, move plates,
// hit-stop ribbon, damage figures, stamps and round banners. A small shake sells the contact.
import { createView } from './view.js';
import { applyCamera, duelCamera, screenX, screenY } from './camera.js';
import { drawBackdrop, drawTable } from './stage.js';
import { drawReachRuler } from './reach-ruler.js';
import { drawCutStrip, drawFighter } from './fighter-art.js';
import { drawEffects } from './effects-art.js';
import { drawTack, drawTackDashes, drawTackRibbon } from './tack-hold.js';
import { drawMovePlates } from './move-plate.js';
import { drawHud, drawSpeaker } from './hud.js';
import { drawMatchEnd, drawPaused, drawRoundBanner, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_MATCH_END = 'matchEnd';

const isText = (kind) => kind === 'pop' || kind === 'stamp';
const isSpark = (kind) => !isText(kind);

/** Run `draw` with the context in the camera's world. */
function inWorld(ctx, camera, draw) {
  ctx.save();
  applyCamera(ctx, camera);
  draw();
  ctx.restore();
}

function drawFight(ctx, world, opts) {
  const camera = duelCamera(world.fighters);
  const shake = world.hitstop > 0 ? ((world.hitstop % 2) * 2 - 1) * Math.min(6, world.hitstop * 0.6) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawBackdrop(ctx, camera);
  // The tack's dashes fly across the wall only, so the table keeps the reach lanes clean.
  inWorld(ctx, camera, () => drawTackDashes(ctx, world));
  drawTable(ctx, camera);
  drawReachRuler(ctx, world.fighters, camera);
  inWorld(ctx, camera, () => {
    for (const f of world.fighters) drawCutStrip(ctx, f);
    // The attacker is drawn last so a lunge sits over the body it cuts.
    const order = [...world.fighters].sort((a, b) => (a.state === 'attack' ? 1 : 0) - (b.state === 'attack' ? 1 : 0));
    for (const f of order) drawFighter(ctx, f);
    drawEffects(ctx, world.effects, isSpark);
    drawTack(ctx, world);
  });
  ctx.restore();
  drawHud(ctx, world, opts);
  drawMovePlates(ctx, world);
  drawTackRibbon(ctx, world);
  drawEffects(ctx, world.effects, isText, (x, y) => ({ x: screenX(camera, x), y: screenY(camera, y) }));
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
        drawMatchEnd(ctx, world, opts);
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
