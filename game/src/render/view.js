// The canvas and its letterbox: the backing store follows the window (and device pixel ratio), and
// everything is drawn in the fixed 1280x720 logical view, centred with dark bars around it.
import { VIEW } from '../tuning.js';

export function createView(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let ox = 0;
  let oy = 0;

  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    scale = Math.min(w / VIEW.w, h / VIEW.h);
    ox = (w - VIEW.w * scale) / 2;
    oy = (h - VIEW.h * scale) / 2;
  }

  return {
    ctx,
    /** Clear to the bars and set the transform for one frame. */
    begin() {
      fit();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#07060c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      ctx.beginPath();
      ctx.rect(0, 0, VIEW.w, VIEW.h);
      ctx.clip();
    },
    /** Undo begin()'s clip so the next frame starts clean. */
    end() {
      ctx.restore();
    },
    /** A pointer position (client pixels) in view coordinates. */
    toView(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const dpr = canvas.width / Math.max(1, rect.width);
      return { x: ((clientX - rect.left) * dpr - ox) / scale, y: ((clientY - rect.top) * dpr - oy) / scale };
    },
  };
}
