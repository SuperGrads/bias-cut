# BIAS CUT — a shadow-tailor duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/SuperGrads/bias-cut/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/SuperGrads/bias-cut/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Bounty: https://make.fun/bounty/best-two-player-fighting-game-20261129-1200

An original two-player fighting game for the browser (plain static files, no build step, no network).
Two shadow-tailors fight on a cutting table whose edge is a giant measuring tape:

- **SLIVER, the long cutter** — tall, teal, giant gold shears. Long reach (Pin Flick, Shear Lunge, Tape Lash) but
  long recovery; Drop Shears from the air and the Ribbon Snatch throw.
- **BOLT, the heavy presser** — short, broad, orange waistcoat, steam iron. Fast Thimble Jab, Iron Press with one-hit
  steam armour, Bolt Roll charge; Flat Iron Drop from the air and the Bundle Heave throw.

**Every exchange turns on a triangle.**

- A **guard** stops cuts (it still wears the garment a little).
- A **throw** beats a guard. No armour stops it either.
- A **cut** beats a throw: a grab cannot take a tailor whose cut is winding up or live.
- A **jump** clears throws and low cuts, but there is no guard in the air, one cut per jump, and landing out of it
  leaves you in its recovery. Tall cuts meet jumpers.

**The hook — hemming.** Hit or throw a fighter during their startup or recovery (a read) and you *hem* their sleeve:
every one of their cuts loses 12% reach (up to three hems a round). A throw is not a cut and keeps its length.

**The match-up is on screen.**

- **Move list** (title and pause): all ten moves with reach, startup, recovery and what a guard does to each; on pause
  it shows reach as it stands after hems.
- **Move plates** (in the fight): under each name, the cut that is out, its recovery in ticks and a startup / active /
  recovery strip. A blocker sees how many ticks they are free first; a hemmed fighter sees the cut that was caught.
- **Reach lanes** under the measuring tape, measured from each fighter's feet, in tape units; a hemmed reach reads
  struck through (27 → 24) with the lost length hatched in red.
- **Hit-stop** (the tack): every contact freezes under a HIT-STOP ribbon with one stitch per frozen tick.
- **Duel camera**: it closes in as the fighters close in.

Health is garment integrity; best of three rounds; a readable block, an input buffer and synthesised WebAudio
sound (M to mute).

## Run it

```sh
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

| | Move | Jump | Block | Cuts (light / heavy / special) | Throw |
|---|---|---|---|---|---|
| P1 SLIVER | A / D | W | S | F / G / H | R |
| P2 BOLT | ← / → | ↑ | ↓ | 1 / 2 / 3 (top row or numpad), or , . / , or K L ; | 4 (top row or numpad), or J |

Press any cut button in the air for the air cut. Hold a direction as you jump to travel.

Enter = 2 players, C = vs CPU (seat 2, labelled CPU), Esc = pause, M = mute. Mouse works on every menu.

## Layout

- `game/src/fighters/` — each fighter's kit (frame data, reach), the fighter state machine and `jump.js` (the arc)
- `game/src/moves/` — `frames.js` (phases, reach and hem arithmetic), `tape-measure.js` (the figures the screen prints)
- `game/src/hit/` — `hitbox.js` (overlap, block, armour, read, hem, KO) and `effects.js` (sparks, stamps)
- `game/src/round/match.js` — rounds, clock, verdict
- `game/src/render/` — camera, stage, fighter art, HUD, move plates, reach lanes, hit-stop ribbon, move list, screens,
  effects; `game/src/ui/buttons.js` — menu buttons
- `game/src/world.js` — one deterministic tick; `ai/cpu-opponent.js`, `input/controls.js`, `audio/sound.js`, `shots.js`
- `?shot=hit|block|title|win&seed=1` stages the screenshot scenes; `node tools/shoot.mjs` + `tools/to-jpeg.py` retake them
- `main.ts` hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `node tools/rules.mjs` checks the rules (the triangle, jumps, throws) and stress-tests random inputs;
  `node tools/balance.mjs` plays CPU-against-CPU matches and reports win rates; `node tools/proxies.mjs` pits
  spamming, turtling, throwing and jumping players against the CPU

The CPU reacts a few frames late, plays from each fighter's own frame data, guards after a blocked cut, throws a
tailor who sits on their guard, jumps low cuts, meets jumpers, and starts reading you if you repeat one move.

MIT licensed. All code, art (drawn in canvas code) and sound (synthesised) were written for this entry.

---

<sub>Entered on [make.fun](https://make.fun/?ref=a5w3fgak&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
