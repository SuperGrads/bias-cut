// The clickable buttons on each menu screen, with the key that does the same thing, and the hit
// test the mouse uses. One table, so what is drawn is exactly what can be clicked.

const BUTTONS = {
  // Under the cut card, which fills the middle of both screens.
  title: [
    { id: 'versus', text: '2 PLAYERS', key: 'ENTER', x: 340, y: 614, w: 280, h: 66 },
    { id: 'cpu', text: 'VS CPU', key: 'C', x: 660, y: 614, w: 280, h: 66 },
  ],
  paused: [
    { id: 'resume', text: 'RESUME', key: 'ESC', x: 380, y: 622, w: 240, h: 68 },
    { id: 'title', text: 'TITLE', key: 'T', x: 660, y: 622, w: 240, h: 68 },
  ],
  matchEnd: [
    // Low on the table, so the verdict dummy and the fallen tailor stay in view.
    { id: 'rematch', text: 'REMATCH', key: 'ENTER', x: 370, y: 614, w: 300, h: 92 },
    { id: 'title', text: 'TITLE', key: 'T', x: 700, y: 614, w: 210, h: 92 },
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

/** The speaker icon's box, bottom right, clickable on every screen. */
export const SPEAKER_BOX = { x: 1208, y: 654, w: 64, h: 60 };

export function onSpeaker(x, y) {
  const b = SPEAKER_BOX;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
