// Every number the duel is balanced on, in one place: the view, the floor, round length, hit-stop
// lengths, the block's chip, how much a hem trims, and the input buffer. The fighters' own move
// frames live in fighters/*.js.

/** One simulation step: the game always advances in 1/60 s ticks. */
export const STEP = 1 / 60;

/** The logical view; the canvas is letterboxed to this 16:9 box. */
export const VIEW = { w: 1280, h: 720 };

/** Where feet touch the cutting table. */
export const GROUND = 572;

/** How far left and right a fighter's centre may go. */
export const STAGE = { left: 90, right: 1190 };

export const START_X = [430, 850];

export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;

/** Frames the "ROUND n / CUT!" banner holds before fighters may move, and the KO pause. */
export const INTRO_FRAMES = 96;
export const ROUND_END_FRAMES = 150;

/** An attack pressed this many frames early still comes out the first frame it can. */
export const BUFFER_FRAMES = 7;

/** Thread spool: the meter a special spends. */
export const SPOOL_MAX = 100;
export const SPOOL_GAIN = { hit: 12, struck: 6, block: 5, blocked: 10 };

/** A read (hitting a fighter in their startup or recovery) hems one sleeve: reach shrinks. */
export const HEM = { perHem: 0.12, max: 3, bonus: 1.2 };

/** A blocked cut still costs this share of its damage, so sitting behind the guard wears you thin. */
export const BLOCK = { chip: 0.24 };

/** Armour on a heavy's startup takes this share of the hit and does not flinch. */
export const ARMOR_TAKEN = 0.5;

/** Frames the whole fight freezes on contact. */
export const HITSTOP = { block: 6, hit: 8, armor: 9, throw: 12, hem: 14, ko: 34 };

/** Ticks after a throw's stagger in which the same tailor cannot be grabbed again. */
export const THROW_GUARD = 24;

/** Pushback eases out over a few frames at this rate. */
export const PUSH_EASE = 0.3;

/** Damage pops and stamps float for this many frames. */
export const POP_FRAMES = 52;
