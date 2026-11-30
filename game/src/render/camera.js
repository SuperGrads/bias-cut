// The duel camera: it closes in as the tailors close in, so they fill the screen in a clinch and
// both stay in view across the table. It is a pure function of where the fighters stand (no state
// of its own), so the same fight always paints the same frames.
import { GROUND, VIEW } from '../tuning.js';

/** Screen height of the fighters' feet during a fight; the tape and reach lanes sit below it. */
export const FIGHT_FLOOR = 628;

const NEAR_ZOOM = 1.5;
const FAR_ZOOM = 1.08;
/** World pixels kept in view beyond the gap between the two fighters. */
const MARGIN = 520;

/** A camera that shows the world as it is, with the feet at screen height `floor`. */
export function flatCamera(floor = FIGHT_FLOOR) {
  return { x: VIEW.w / 2, z: 1, floor };
}

export function duelCamera(fighters) {
  const [a, b] = fighters;
  const z = Math.min(NEAR_ZOOM, Math.max(FAR_ZOOM, (VIEW.w - 40) / (Math.abs(a.x - b.x) + MARGIN)));
  const half = VIEW.w / 2 / z;
  const x = Math.min(VIEW.w - half, Math.max(half, (a.x + b.x) / 2));
  return { x, z, floor: FIGHT_FLOOR };
}

export function screenX(camera, worldX) {
  return VIEW.w / 2 + (worldX - camera.x) * camera.z;
}

export function screenY(camera, worldY) {
  return camera.floor + (worldY - GROUND) * camera.z;
}

/** Put the context in world coordinates, as seen by this camera. */
export function applyCamera(ctx, camera) {
  ctx.translate(screenX(camera, 0), screenY(camera, 0));
  ctx.scale(camera.z, camera.z);
}
