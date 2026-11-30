// The clickable buttons on each menu screen, with the key that does the same thing, and the hit
// test the mouse uses. One table, so what is drawn is exactly what can be clicked.

const BUTTONS = {
  // Under the move tables, between the two posed tailors.
  title: [
    { id: 'versus', text: '2 PLAYERS', key: 'ENTER', x: 340, y: 637, w: 290, h: 50 },
    { id: 'cpu', text: 'VS CPU', key: 'C', x: 650, y: 637, w: 290, h: 50 },
  ],
  paused: [
    { id: 'resume', text: 'RESUME', key: 'ESC', x: 380, y: 622, w: 240, h: 68 },
    { id: 'title', text: 'TITLE', key: 'T', x: 660, y: 622, w: 240, h: 68 },
  ],
  matchEnd: [
    // Low on the table, so the winner and the fallen tailor stay in view.
    { id: 'rematch', text: 'REMATCH', key: 'ENTER', x: 400, y: 630, w: 280, h: 72 },
    { id: 'title', text: 'TITLE', key: 'T', x: 710, y: 630, w: 170, h: 72 },
  ],
};

export function buttonsFor(screen) {
  return BUTTONS[screen] ?? [];
}

/** The id of the button under a view-space point, or null. */
export function buttonAt(screen, x, y) {
  for (const b of buttonsFor(screen)) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  return null;
}

/** The speaker icon's box, at the right edge under the scoreboard, clickable on every screen. */
export const SPEAKER_BOX = { x: 1232, y: 242, w: 40, h: 34 };

export function onSpeaker(x, y) {
  const b = SPEAKER_BOX;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
