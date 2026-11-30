// Boot and the one loop. Input is read every frame, the duel advances in fixed 1/60 s steps, and
// the renderer paints the screen that is up: title, play, paused or the match verdict.
//
// ?seed=N fixes the CPU's choices. ?shot=hit|block|title|win stages that scene with the real
// rules instead of running the loop, paints it and sets window.__shotReady for a screenshot.
import { createWorld, restartWorld, stepWorld } from './world.js';
import { createInput } from './input/controls.js';
import { createCpu } from './ai/cpu-opponent.js';
import { createAudio } from './audio/sound.js';
import { createRenderer, SCREEN_MATCH_END, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render/renderer.js';
import { buttonAt, onSpeaker } from './ui/buttons.js';
import { stageShot } from './shots.js';
import { STEP } from './tuning.js';
import { createRandom } from './random.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.opts);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const audio = createAudio();
  let screen = SCREEN_TITLE;
  let cpu = null;
  let endFrames = 0;
  let accumulator = 0;
  let last = performance.now();
  const wasAttacking = [false, false];
  const wasAirborne = [false, false];

  function announce(message) {
    status.textContent = message;
  }

  function startMatch(withCpu) {
    cpu = withCpu ? createCpu(1, createRandom(seed)) : null;
    restartWorld(world);
    input.clearPresses();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.play('round');
    announce(withCpu ? 'SLIVER against BOLT, the CPU. Round 1.' : 'SLIVER against BOLT. Round 1.');
  }

  function act(id) {
    if (id === 'versus') startMatch(false);
    else if (id === 'cpu') startMatch(true);
    else if (id === 'rematch') startMatch(cpu !== null);
    else if (id === 'resume') screen = SCREEN_PLAY;
    else if (id === 'title') screen = SCREEN_TITLE;
  }

  function handleMenus() {
    for (const code of input.takeMenuKeys()) {
      audio.unlock();
      if (code === 'KeyM') audio.toggle();
      else if (screen === SCREEN_TITLE) {
        if (code === 'Enter' || code === 'Space') act('versus');
        else if (code === 'KeyC') act('cpu');
      } else if (screen === SCREEN_PLAY) {
        if (code === 'Escape' || code === 'KeyP') screen = SCREEN_PAUSED;
      } else if (screen === SCREEN_PAUSED) {
        if (code === 'Escape' || code === 'KeyP') act('resume');
        else if (code === 'KeyT') act('title');
      } else if (screen === SCREEN_MATCH_END && endFrames > 30) {
        if (code === 'Enter' || code === 'Space') act('rematch');
        else if (code === 'KeyT' || code === 'Escape') act('title');
      }
    }
    for (const click of input.takeClicks()) {
      audio.unlock();
      const p = renderer.toView(click.clientX, click.clientY);
      if (onSpeaker(p.x, p.y)) audio.toggle();
      else {
        const id = buttonAt(screen, p.x, p.y);
        if (id !== null && (screen !== SCREEN_MATCH_END || endFrames > 30)) act(id);
      }
    }
  }

  function react(out) {
    world.fighters.forEach((f, i) => {
      const now = f.state === 'attack';
      if (now && !wasAttacking[i]) audio.play('swing');
      wasAttacking[i] = now;
      const up = f.airTick >= 0;
      if (up && !wasAirborne[i]) audio.play('jump');
      wasAirborne[i] = up;
    });
    for (const e of out.contacts) {
      audio.play(['block', 'armor', 'hem', 'ko', 'throw'].includes(e.type) ? e.type : 'hit');
      if (e.type === 'hem') announce(`${world.fighters[e.defender].kit.name} hemmed: reach down ${e.hems * 12} percent.`);
    }
    const flow = out.flow;
    if (flow === null) return;
    if (flow.type === 'fight') audio.play('round');
    else if (flow.type === 'roundEnd') announce(flow.winner < 0 ? 'Drawn round.' : `${world.fighters[flow.winner].kit.name} takes the round.`);
    else if (flow.type === 'round') announce(`Round ${flow.round}.`);
    else if (flow.type === 'matchEnd') {
      screen = SCREEN_MATCH_END;
      endFrames = 0;
      announce(`${world.fighters[flow.winner].kit.name} wins the match. Enter for a rematch.`);
    }
  }

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    handleMenus();
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        accumulator -= STEP;
        const intents = [input.intent(0), cpu !== null ? cpu.intent(world) : input.intent(1)];
        react(stepWorld(world, intents));
      }
    } else {
      accumulator = 0;
      if (screen === SCREEN_MATCH_END) endFrames += 1;
      else input.clearPresses();
    }
    renderer.draw(world, screen, { cpu: cpu !== null, muted: audio.muted, hints: true });
    requestAnimationFrame(frame);
  }

  announce('BIAS CUT. Press Enter for two players or C to play the CPU.');
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
