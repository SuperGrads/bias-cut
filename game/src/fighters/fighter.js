// One fighter's state machine: idle, walk, block, prejump, jump, attack, hitstun, blockstun, ko and
// win. Each step takes an intent (screen direction, block held, an action pressed this step: a cut,
// a throw or a jump) and moves the fighter on; actions pressed early wait in a short buffer so they
// come out the first frame they can.
import { BUFFER_FRAMES, PUSH_EASE, STAGE } from '../tuning.js';
import { cutSpan, movePhase, moveTotal, PHASE_ACTIVE, PHASE_STARTUP, liveReach } from '../moves/frames.js';
import { crouch, fly, ground, isAirborne, takeOff } from './jump.js';

export function createFighter(kit, slot) {
  return {
    kit,
    slot,
    x: 0,
    facing: slot === 0 ? 1 : -1,
    hp: kit.garment,
    trail: kit.garment,
    spool: 0,
    hems: 0,
    state: 'idle',
    stateFrame: 0,
    move: null,
    moveFrame: 0,
    hitDone: false,
    armorUsed: false,
    airCutUsed: false,
    stun: 0,
    push: 0,
    flash: 0,
    walkPhase: 0,
    buffer: null,
    y: 0,
    airTick: -1,
    drift: 0,
    throwGuard: 0,
  };
}

/** Back to the start of a round at x: full garment, empty spool, no hems. */
export function resetFighter(fighter, x) {
  fighter.x = x;
  fighter.facing = fighter.slot === 0 ? 1 : -1;
  fighter.hp = fighter.kit.garment;
  fighter.trail = fighter.kit.garment;
  fighter.spool = 0;
  fighter.hems = 0;
  fighter.move = null;
  fighter.moveFrame = 0;
  fighter.stun = 0;
  fighter.push = 0;
  fighter.flash = 0;
  fighter.buffer = null;
  fighter.throwGuard = 0;
  ground(fighter);
  setState(fighter, 'idle');
}

export function setState(fighter, state) {
  if (fighter.state !== state) fighter.stateFrame = 0;
  fighter.state = state;
}

export function currentMove(fighter) {
  return fighter.move === null ? null : fighter.kit.moves[fighter.move];
}

export function currentPhase(fighter) {
  const move = currentMove(fighter);
  return move === null ? null : movePhase(move, fighter.moveFrame);
}

/** Free to walk, block or start a cut. */
export function isFree(fighter) {
  return fighter.state === 'idle' || fighter.state === 'walk' || fighter.state === 'block';
}

/** [left, right] of the body a cut can land on; an extended arm in active or recovery is hittable too. */
export function hurtSpan(fighter) {
  let lo = fighter.x - fighter.kit.halfWidth;
  let hi = fighter.x + fighter.kit.halfWidth;
  const move = currentMove(fighter);
  if (fighter.state === 'attack' && move !== null && movePhase(move, fighter.moveFrame) !== PHASE_STARTUP && move.exposed > 0) {
    const arm = fighter.x + fighter.facing * liveReach(fighter, move) * move.exposed;
    lo = Math.min(lo, arm);
    hi = Math.max(hi, arm);
  }
  return [lo, hi];
}

/** The live cut strip, only while the move is active and has not landed yet. */
export function activeCut(fighter) {
  const move = currentMove(fighter);
  if (fighter.state !== 'attack' || move === null || fighter.hitDone) return null;
  if (movePhase(move, fighter.moveFrame) !== PHASE_ACTIVE) return null;
  return cutSpan(fighter, move);
}

function canStart(fighter, action) {
  if (action === 'jump') return true;
  const move = fighter.kit.moves[action];
  return move !== undefined && (move.cost === undefined || fighter.spool >= move.cost);
}

function startMove(fighter, action) {
  const move = fighter.kit.moves[action];
  if (move.cost !== undefined) fighter.spool -= move.cost;
  fighter.move = action;
  fighter.moveFrame = 0;
  fighter.hitDone = false;
  fighter.armorUsed = false;
  fighter.buffer = null;
  setState(fighter, 'attack');
}

/** Ease out any pushback; whatever the wall stops is handed back to `other`. */
export function applyPush(fighter, other) {
  if (Math.abs(fighter.push) < 0.4) {
    fighter.push = 0;
    return;
  }
  const dx = fighter.push * PUSH_EASE;
  fighter.push -= dx;
  const wanted = fighter.x + dx;
  fighter.x = clampX(wanted);
  const blocked = wanted - fighter.x;
  if (blocked !== 0) other.x = clampX(other.x - blocked);
}

export function clampX(x) {
  return Math.min(STAGE.right, Math.max(STAGE.left, x));
}

/** Carry on the cut that is out. Returns 'whiff' as its active frames run out unlanded. */
function advanceCut(fighter) {
  const move = currentMove(fighter);
  const before = movePhase(move, fighter.moveFrame);
  fighter.moveFrame += 1;
  const phase = movePhase(move, fighter.moveFrame);
  if (phase === PHASE_ACTIVE && move.dash) fighter.x = clampX(fighter.x + fighter.facing * move.dash);
  const whiff = before === PHASE_ACTIVE && phase !== PHASE_ACTIVE && !fighter.hitDone;
  if (fighter.moveFrame >= moveTotal(move)) {
    fighter.move = null;
    setState(fighter, isAirborne(fighter) ? 'jump' : 'idle');
  }
  return whiff ? 'whiff' : null;
}

/** In the air: any cut button brings out the one air cut. A throw cannot start up there. */
function airAction(fighter) {
  if (fighter.state !== 'jump' || fighter.airCutUsed || fighter.buffer === null) return;
  const { action } = fighter.buffer;
  if (action === 'jump' || action === 'throw') return;
  startMove(fighter, 'air');
  fighter.airCutUsed = true;
}

/**
 * One step. intent: { dir: -1|0|1 on screen, block: bool,
 * attack: 'light'|'heavy'|'special'|'throw'|'jump'|null }.
 * Returns 'whiff' on the step a cut's active frames run out without landing, else null.
 */
export function stepFighter(fighter, intent, opponent) {
  fighter.stateFrame += 1;
  if (fighter.flash > 0) fighter.flash -= 1;
  if (fighter.throwGuard > 0) fighter.throwGuard -= 1;
  if (intent.attack) fighter.buffer = { action: intent.attack, ttl: BUFFER_FRAMES };
  else if (fighter.buffer !== null && --fighter.buffer.ttl <= 0) fighter.buffer = null;

  if (isAirborne(fighter) && fly(fighter, clampX) && fighter.state === 'jump') setState(fighter, 'idle');

  if (fighter.state === 'ko' || fighter.state === 'win') return null;

  if (fighter.state === 'hitstun' || fighter.state === 'blockstun') {
    fighter.stun -= 1;
    if (fighter.stun > 0) return null;
    // Struck out of the air and recovered before landing: they only fall.
    if (isAirborne(fighter)) setState(fighter, 'jump');
    else setState(fighter, intent.block ? 'block' : 'idle');
  }

  if (fighter.state === 'prejump') {
    if (fighter.stateFrame < fighter.kit.jump.crouch) return null;
    takeOff(fighter);
    fighter.airCutUsed = false;
    setState(fighter, 'jump');
    return null;
  }

  if (fighter.state === 'jump') {
    airAction(fighter);
    return null;
  }

  let result = null;
  if (fighter.state === 'attack') {
    result = advanceCut(fighter);
    if (fighter.state !== 'idle') return result;
  }

  if (!isFree(fighter)) return result;
  fighter.facing = opponent.x >= fighter.x ? 1 : -1;
  if (fighter.buffer !== null && canStart(fighter, fighter.buffer.action)) {
    if (fighter.buffer.action === 'jump') {
      fighter.buffer = null;
      crouch(fighter, intent.dir);
      setState(fighter, 'prejump');
    } else startMove(fighter, fighter.buffer.action);
    return result;
  }
  if (intent.block) {
    setState(fighter, 'block');
    return result;
  }
  if (intent.dir !== 0) {
    const forward = intent.dir === fighter.facing;
    const speed = forward ? fighter.kit.walk : fighter.kit.backWalk;
    fighter.x = clampX(fighter.x + intent.dir * speed);
    fighter.walkPhase += speed * (forward ? 1 : -1);
    setState(fighter, 'walk');
  } else setState(fighter, 'idle');
  return result;
}
