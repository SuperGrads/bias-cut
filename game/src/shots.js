// The screenshot scenes behind ?shot=hit|block|title|win. Each sets up a round mid-match and then
// plays the real rules forward with scripted presses until the moment it wants (a recovery punished
// into a hem, a jump-in stopped on the guard, a last cut that wins the match), so the frame is
// the game itself and always the same.
import { stepWorld, restartWorld } from './world.js';
import { PHASE_FIGHT } from './round/match.js';
import { SCREEN_MATCH_END, SCREEN_PLAY, SCREEN_TITLE } from './render/renderer.js';
import { currentPhase } from './fighters/fighter.js';
import { PHASE_RECOVERY } from './moves/frames.js';

const IDLE = { dir: 0, block: false, attack: null };
const OPTS = { cpu: false, muted: false, hints: true };
const LIMIT = 420;

function midRound(world, setup) {
  restartWorld(world);
  const m = world.match;
  m.phase = PHASE_FIGHT;
  m.phaseFrame = 200;
  m.round = setup.round;
  m.wins = setup.wins;
  m.clock = setup.clock * 60;
  world.fighters.forEach((f, i) => {
    const s = setup.fighters[i];
    f.x = s.x;
    f.hp = Math.round(f.kit.garment * s.hp);
    f.trail = f.hp;
    f.spool = s.spool;
    f.hems = s.hems;
    f.facing = i === 0 ? 1 : -1;
  });
}

/** Step with `script(frame, world)` intents until `done(out)` has held for `after` more steps. */
function playUntil(world, script, done, after) {
  let hold = -1;
  for (let frame = 0; frame < LIMIT; frame += 1) {
    const out = stepWorld(world, script(frame, world));
    if (hold < 0 && done(out)) hold = after;
    if (hold >= 0 && hold-- === 0) return;
  }
}

/** BOLT's iron press falls short; SLIVER lunges into its recovery and hems him. */
function hit(world) {
  midRound(world, {
    round: 3, wins: [1, 1], clock: 23,
    fighters: [{ x: 500, hp: 0.58, spool: 64, hems: 1 }, { x: 790, hp: 0.47, spool: 70, hems: 0 }],
  });
  let punished = false;
  playUntil(world, (frame, w) => {
    const bolt = w.fighters[1];
    const punish = !punished && currentPhase(bolt) === PHASE_RECOVERY;
    if (punish) punished = true;
    return [punish ? { ...IDLE, attack: 'heavy' } : IDLE, frame === 4 ? { ...IDLE, attack: 'heavy' } : IDLE];
  }, (out) => out.contacts.some((e) => e.type === 'hem'), 4);
}

/** BOLT jumps in behind his iron and SLIVER's raised shears stop it. */
function block(world) {
  midRound(world, {
    round: 2, wins: [1, 0], clock: 41,
    fighters: [{ x: 500, hp: 0.62, spool: 38, hems: 1 }, { x: 800, hp: 0.71, spool: 64, hems: 0 }],
  });
  playUntil(world, (frame) => [
    { ...IDLE, block: true },
    frame === 4 ? { ...IDLE, dir: -1, attack: 'jump' } : frame === 18 ? { ...IDLE, attack: 'light' } : IDLE,
  ], (out) => out.contacts.some((e) => e.type === 'block'), 2);
}

/** The deciding round: one jab splits the last seam, and the match runs on to its verdict. */
function win(world) {
  midRound(world, {
    round: 3, wins: [1, 1], clock: 12,
    fighters: [{ x: 540, hp: 0.04, spool: 0, hems: 2 }, { x: 660, hp: 0.64, spool: 0, hems: 1 }],
  });
  playUntil(world, (frame) => [IDLE, frame === 4 ? { ...IDLE, attack: 'light' } : IDLE],
    (out) => out.flow !== null && out.flow.type === 'matchEnd', 0);
}

export function stageShot(name, world) {
  if (name === 'hit') hit(world);
  else if (name === 'block') block(world);
  else if (name === 'win') {
    win(world);
    return { screen: SCREEN_MATCH_END, opts: OPTS };
  } else {
    restartWorld(world);
    return { screen: SCREEN_TITLE, opts: OPTS };
  }
  return { screen: SCREEN_PLAY, opts: OPTS };
}
