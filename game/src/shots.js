// The screenshot scenes behind ?shot=clash|title|hem|win. Each sets up a round mid-match and then
// plays the real rules forward with scripted presses until the moment it wants (a blocked lunge
// in hit-stop, a whiff punished into a hem), so the frame is the game itself and always the same.
import { stepWorld, restartWorld } from './world.js';
import { PHASE_FIGHT, PHASE_MATCH_END } from './round/match.js';
import { SCREEN_MATCH_END, SCREEN_PLAY, SCREEN_TITLE } from './render/renderer.js';
import { currentPhase } from './fighters/fighter.js';
import { PHASE_RECOVERY } from './moves/frames.js';

const IDLE = { dir: 0, block: false, attack: null };
const OPTS = { cpu: false, muted: false, hints: true };
const LIMIT = 240;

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

function clash(world) {
  midRound(world, {
    round: 2, wins: [1, 0], clock: 41,
    fighters: [{ x: 452, hp: 0.62, spool: 64, hems: 1 }, { x: 716, hp: 0.71, spool: 38, hems: 0 }],
  });
  playUntil(world, (frame) => [
    frame === 6 ? { ...IDLE, attack: 'heavy' } : IDLE,
    { ...IDLE, block: true },
  ], (out) => out.contacts.some((e) => e.type === 'block'), 2);
}

function hem(world) {
  midRound(world, {
    round: 3, wins: [1, 1], clock: 23,
    fighters: [{ x: 420, hp: 0.48, spool: 20, hems: 0 }, { x: 790, hp: 0.4, spool: 70, hems: 0 }],
  });
  let punished = false;
  playUntil(world, (frame, w) => {
    const sliver = w.fighters[0];
    const punish = !punished && currentPhase(sliver) === PHASE_RECOVERY;
    if (punish) punished = true;
    return [frame === 4 ? { ...IDLE, attack: 'heavy' } : IDLE, punish ? { ...IDLE, attack: 'special' } : IDLE];
  }, (out) => out.contacts.some((e) => e.type === 'hem'), 4);
}

function win(world) {
  midRound(world, {
    round: 3, wins: [1, 2], clock: 12,
    fighters: [{ x: 430, hp: 0, spool: 0, hems: 2 }, { x: 850, hp: 0.64, spool: 0, hems: 1 }],
  });
  world.match.phase = PHASE_MATCH_END;
  world.match.matchWinner = 1;
}

export function stageShot(name, world) {
  if (name === 'clash') clash(world);
  else if (name === 'hem') hem(world);
  else if (name === 'win') {
    win(world);
    return { screen: SCREEN_MATCH_END, opts: OPTS };
  } else {
    restartWorld(world);
    return { screen: SCREEN_TITLE, opts: OPTS };
  }
  return { screen: SCREEN_PLAY, opts: OPTS };
}
