// Contact: every active cut is checked against the other fighter's body (both at once, so two cuts
// can trade), then each landing is settled as a block, an armoured absorb, a plain hit, or a read
// that hems the victim's sleeve. Returns the events the effects, audio and HUD react to.
import { ARMOR_TAKEN, BLOCK, GROUND, HEM, HITSTOP, SPOOL_GAIN, SPOOL_MAX } from '../tuning.js';
import { activeCut, clampX, currentMove, currentPhase, hurtSpan, setState } from '../fighters/fighter.js';
import { PHASE_ACTIVE, PHASE_STARTUP } from '../moves/frames.js';

function overlaps(a, b) {
  return a[0] <= b[1] && b[0] <= a[1];
}

function findContact(attacker, defender) {
  const cut = activeCut(attacker);
  if (cut === null) return null;
  const body = hurtSpan(defender);
  if (!overlaps(cut, body)) return null;
  const x = attacker.facing > 0 ? Math.max(body[0], cut[0]) : Math.min(body[1], cut[1]);
  return { attacker, defender, move: currentMove(attacker), x };
}

function gainSpool(fighter, amount) {
  fighter.spool = Math.min(SPOOL_MAX, fighter.spool + amount);
}

function settle(contact) {
  const { attacker, defender, move, x } = contact;
  attacker.hitDone = true;
  const y = GROUND - move.height;
  const defMove = currentMove(defender);
  const defPhase = currentPhase(defender);
  // The cut the victim had out, so the screen can say whose reach was caught and by how much.
  const victimMove = defender.state === 'attack' && defMove !== null ? defMove.name : null;
  const base = { x, y, attacker: attacker.slot, defender: defender.slot, move: move.name, victimMove };

  if (defender.state === 'block' || defender.state === 'blockstun') {
    const damage = Math.max(1, Math.round(move.damage * BLOCK.chip));
    defender.hp = Math.max(1, defender.hp - damage);
    setState(defender, 'blockstun');
    defender.stun = move.blockstun;
    defender.push = attacker.facing * move.push;
    defender.flash = 4;
    gainSpool(attacker, SPOOL_GAIN.block);
    gainSpool(defender, SPOOL_GAIN.blocked);
    return { ...base, type: 'block', damage, stop: HITSTOP.block };
  }

  if (defender.state === 'attack' && defMove.armor && defPhase === PHASE_STARTUP && !defender.armorUsed) {
    const damage = Math.round(move.damage * ARMOR_TAKEN);
    defender.hp = Math.max(0, defender.hp - damage);
    defender.armorUsed = true;
    defender.flash = 6;
    gainSpool(attacker, SPOOL_GAIN.block);
    if (defender.hp === 0) return knockOut(base, defender, damage);
    return { ...base, type: 'armor', damage, stop: HITSTOP.armor };
  }

  const read = defender.state === 'attack' && defPhase !== PHASE_ACTIVE;
  const damage = Math.round(move.damage * (read ? HEM.bonus : 1));
  defender.hp = Math.max(0, defender.hp - damage);
  defender.move = null;
  setState(defender, 'hitstun');
  defender.stun = move.hitstun;
  defender.push = attacker.facing * move.push;
  if (move.pull) reelIn(attacker, defender, move.pull);
  defender.flash = 7;
  gainSpool(attacker, SPOOL_GAIN.hit);
  gainSpool(defender, SPOOL_GAIN.struck);
  let hemmed = false;
  if (read && defender.hems < HEM.max) {
    defender.hems += 1;
    hemmed = true;
  }
  if (defender.hp === 0) return knockOut(base, defender, damage);
  if (hemmed) return { ...base, type: 'hem', damage, hems: defender.hems, phase: defPhase, stop: HITSTOP.hem };
  return { ...base, type: read ? 'counter' : 'hit', damage, phase: defPhase, stop: HITSTOP.hit };
}

/** The tape drags the defender closer, but never past the point where the two bodies touch. */
function reelIn(attacker, defender, pull) {
  const touching = attacker.x + attacker.facing * (attacker.kit.halfWidth + defender.kit.halfWidth);
  const dragged = defender.x - attacker.facing * pull;
  const held = attacker.facing > 0 ? Math.max(touching, dragged) : Math.min(touching, dragged);
  defender.x = clampX(held);
}

function knockOut(base, defender, damage) {
  defender.move = null;
  setState(defender, 'ko');
  defender.flash = 10;
  return { ...base, type: 'ko', damage, stop: HITSTOP.ko };
}

/** Find every contact this step, then settle them; returns the events in seat order. */
export function resolveHits(fighters) {
  const contacts = [findContact(fighters[0], fighters[1]), findContact(fighters[1], fighters[0])];
  const events = [];
  for (const contact of contacts) if (contact !== null) events.push(settle(contact));
  return events;
}
