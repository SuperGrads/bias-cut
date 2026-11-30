// BOLT, the heavy presser: a short, broad shadow-tailor in a rust waistcoat with a steam iron and a
// bolt of cloth on his back. Short reach and quick hands, an iron press that shrugs off one cut on
// its way up, and a rolling charge that closes the distance SLIVER tries to keep.

export const BOLT = {
  id: 'bolt',
  name: 'BOLT',
  epithet: 'THE HEAVY PRESSER',
  garment: 1100,
  halfWidth: 50,
  height: 196,
  crown: 196,
  walk: 4.6,
  backWalk: 3.6,
  jump: { crouch: 4, air: 34, height: 142, speed: 5.8 },
  // `main` paints his waistcoat and bars; `bright` letters his name and cuts on the dark HUD plates.
  colors: {
    main: '#ff6a1a',
    bright: '#ff8c47',
    dark: '#6e230d',
    deep: '#331004',
    skin: '#b9784f',
    metal: '#3d4256',
    accent: '#ffc23a',
  },
  moves: {
    light: {
      name: 'THIMBLE JAB',
      startup: 4, active: 3, recovery: 8,
      near: 20, reach: 112, height: 120,
      damage: 56, hitstun: 15, blockstun: 10, push: 18,
      exposed: 0.5,
    },
    heavy: {
      name: 'IRON PRESS',
      startup: 17, active: 5, recovery: 25,
      near: 30, reach: 158, height: 110,
      damage: 172, hitstun: 26, blockstun: 18, push: 46,
      exposed: 0.6, armor: true,
    },
    special: {
      name: 'BOLT ROLL',
      startup: 11, active: 16, recovery: 22,
      near: 0, reach: 104, height: 60,
      damage: 112, hitstun: 26, blockstun: 14, push: 50,
      exposed: 0, cost: 50, dash: 15,
    },
    air: {
      name: 'FLAT IRON DROP',
      startup: 7, active: 17, recovery: 14,
      near: 0, reach: 120, height: 40,
      damage: 98, hitstun: 21, blockstun: 13, push: 34,
      exposed: 0.35, air: true,
    },
    throw: {
      name: 'BUNDLE HEAVE',
      startup: 6, active: 2, recovery: 26,
      near: 0, reach: 92, height: 110,
      damage: 128, hitstun: 36, blockstun: 0, push: 92,
      exposed: 0, grab: true,
    },
  },
};
