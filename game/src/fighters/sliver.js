// SLIVER, the long cutter: a tall, thin shadow-tailor in a teal tailcoat who fights at the tip of a
// pair of giant shears. Long reach on everything, but the long cuts leave the arm hanging out to be
// hemmed. Frame data is in 60ths of a second; reach and near are pixels in front of her centre.

export const SLIVER = {
  id: 'sliver',
  name: 'SLIVER',
  epithet: 'THE LONG CUTTER',
  garment: 1040,
  halfWidth: 32,
  height: 262,
  crown: 322,
  walk: 3.9,
  backWalk: 3.3,
  // crouch and air in ticks; height and speed (per tick, forward or back) in pixels.
  jump: { crouch: 4, air: 36, height: 150, speed: 5.2 },
  // `main` paints her coat and bars; `bright` letters her name and cuts on the dark HUD plates.
  colors: {
    main: '#12c4ac',
    bright: '#3fe8d2',
    dark: '#0a4a50',
    deep: '#052428',
    skin: '#e9c9ae',
    metal: '#f0b92a',
    accent: '#fff4d6',
  },
  moves: {
    light: {
      name: 'PIN FLICK',
      startup: 5, active: 3, recovery: 11,
      near: 24, reach: 158, height: 168,
      damage: 52, hitstun: 16, blockstun: 11, push: 34,
      exposed: 0.55,
    },
    heavy: {
      name: 'SHEAR LUNGE',
      startup: 11, active: 4, recovery: 27,
      near: 50, reach: 272, height: 150,
      damage: 126, hitstun: 24, blockstun: 16, push: 48,
      exposed: 0.72, dash: 8,
    },
    special: {
      name: 'TAPE LASH',
      startup: 16, active: 5, recovery: 31,
      near: 110, reach: 418, height: 120,
      damage: 96, hitstun: 30, blockstun: 14, push: 10,
      exposed: 0.33, cost: 50, pull: 110,
    },
    air: {
      name: 'DROP SHEARS',
      startup: 7, active: 18, recovery: 12,
      near: 10, reach: 150, height: 60,
      damage: 88, hitstun: 20, blockstun: 12, push: 30,
      exposed: 0.4, air: true,
    },
    throw: {
      name: 'RIBBON SNATCH',
      startup: 7, active: 2, recovery: 28,
      near: 0, reach: 78, height: 150,
      damage: 112, hitstun: 34, blockstun: 0, push: 84,
      exposed: 0, grab: true,
    },
  },
};
