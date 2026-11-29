// Lettering: one heavy display face (system fonts only, nothing downloaded) and outlined text so
// every label reads over the fighters and the stage.

export const DISPLAY = "Impact, Anton, 'Arial Black', 'Franklin Gothic Heavy', sans-serif";
export const BODY = "'Trebuchet MS', 'Segoe UI', 'DejaVu Sans', Arial, sans-serif";

export function font(size, face = DISPLAY, weight = '400') {
  return `${weight} ${size}px ${face}`;
}

/** Filled text with a dark outline. align: left | center | right. */
export function label(ctx, text, x, y, size, color, opts = {}) {
  ctx.save();
  ctx.font = font(size, opts.face ?? DISPLAY, opts.weight ?? '400');
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const outline = opts.outline ?? Math.max(3, size * 0.12);
  if (outline > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = outline;
    ctx.strokeStyle = opts.stroke ?? '#0b0a12';
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
