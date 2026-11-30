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
  // `main` paints him on the pale stage; `bright` letters his name and cuts on the dark HUD slips.
  colors: {
    main: '#ee5a12',
    bright: '#ff8c47',
    dark: '#6e230d',
    deep: '#331004',
    skin: '#b9784f',
    metal: '#3d4256',
    accent: '#8a55e8',
  },
  // `note` is the cut card's one thing to know about reading each cut.
  moves: {
    light: {
      name: 'THIMBLE JAB',
      note: 'FASTEST CUT',
      startup: 4, active: 3, recovery: 8,
      near: 20, reach: 112, height: 120,
      damage: 56, hitstun: 15, blockstun: 10, push: 18,
      exposed: 0.5,
    },
    heavy: {
      name: 'IRON PRESS',
      note: 'ARMOURED WINDUP',
      startup: 17, active: 5, recovery: 25,
      near: 30, reach: 158, height: 110,
      damage: 172, hitstun: 26, blockstun: 18, push: 46,
      exposed: 0.6, armor: true,
    },
    special: {
      name: 'BOLT ROLL',
      note: 'ROLLS IN',
      startup: 11, active: 16, recovery: 22,
      near: 0, reach: 104, height: 60,
      damage: 112, hitstun: 26, blockstun: 14, push: 50,
      exposed: 0, cost: 50, dash: 15,
    },
  },
};
