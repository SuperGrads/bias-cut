// Keyboard for both seats on one board, plus mouse clicks for the menus. Keys held give walking and
// blocking; cut, throw and jump keys are edge-triggered presses queued until a simulation step
// reads them.

export const BINDINGS = [
  { left: ['KeyA'], right: ['KeyD'], block: ['KeyS'], jump: ['KeyW'], light: ['KeyF'], heavy: ['KeyG'], special: ['KeyH'], throw: ['KeyR'] },
  {
    left: ['ArrowLeft'], right: ['ArrowRight'], block: ['ArrowDown'], jump: ['ArrowUp'],
    // Both rows of 1 2 3 work, so the on-screen hint holds on a laptop with no numpad.
    light: ['Numpad1', 'Digit1', 'Comma', 'KeyK'],
    heavy: ['Numpad2', 'Digit2', 'Period', 'KeyL'],
    special: ['Numpad3', 'Digit3', 'Slash', 'Semicolon'],
    throw: ['Numpad4', 'Digit4', 'KeyJ'],
  },
];

const ACTIONS = ['light', 'heavy', 'special', 'throw', 'jump'];

export function createInput(target) {
  const held = new Set();
  const presses = [[], []];
  const menu = [];
  const clicks = [];

  window.addEventListener('keydown', (e) => {
    if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Slash') e.preventDefault();
    if (!e.repeat) {
      for (let seat = 0; seat < 2; seat += 1) {
        for (const action of ACTIONS) if (BINDINGS[seat][action].includes(e.code)) presses[seat].push(action);
      }
      menu.push(e.code);
    }
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  target.addEventListener('pointerdown', (e) => {
    clicks.push({ clientX: e.clientX, clientY: e.clientY });
  });

  function down(codes) {
    return codes.some((c) => held.has(c));
  }

  return {
    /** The intent for one seat this step; consumes at most one queued attack press. */
    intent(seat) {
      const b = BINDINGS[seat];
      const dir = (down(b.right) ? 1 : 0) - (down(b.left) ? 1 : 0);
      return { dir, block: down(b.block), attack: presses[seat].shift() ?? null };
    },
    /** Menu keys pressed since the last call. */
    takeMenuKeys() {
      return menu.splice(0, menu.length);
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    clearPresses() {
      presses[0].length = 0;
      presses[1].length = 0;
    },
  };
}
