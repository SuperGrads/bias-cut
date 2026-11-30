# BIAS CUT — a shadow-tailor duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/SuperGrads/bias-cut/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/SuperGrads/bias-cut/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Bounty: https://make.fun/bounty/best-two-player-fighting-game-20261129-1200

An original two-player fighting game for the browser (plain static files, no build step, no network).
Two shadow-tailors fight on a cutting table whose edge is a giant measuring tape:

- **SLIVER, the long cutter** — tall, teal, giant gold shears. Long reach (Pin Flick, Shear Lunge, Tape Lash) but long recovery.
- **BOLT, the heavy presser** — short, broad, rust waistcoat, steam iron. Fast Thimble Jab, Iron Press with one-hit steam armour, Bolt Roll charge.

**The hook — hemming.** Hit a fighter during their startup or recovery (a read) and you *hem* their sleeve:
every one of their moves loses 12% reach (up to three hems a round).

**The match-up is on screen.**

- **Cut card** (title and pause): all six cuts with reach, recovery and what to know about reading each; on pause it
  shows reach as it stands after hems.
- **Cut tickets** (in the fight): under each name, the cut that is out, its reach in tape units, its recovery in ticks
  and a startup / active / recovery strip. A hemmed reach reads 27 → 24; a blocker sees how many ticks they are free first.
- **Reach lanes** under the measuring tape, measured from each fighter's feet, hemmed length hatched in red.
- **The tack** (hit-stop): every contact freezes under a TACKED ribbon with one stitch per frozen tick.

Health is garment integrity; best of three rounds; a readable block, an input buffer and synthesised WebAudio
sound (M to mute).

## Run it

```sh
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

| | Move | Block | Cuts (light / heavy / special) |
|---|---|---|---|
| P1 SLIVER | A / D | S | F / G / H |
| P2 BOLT | ← / → | ↓ | 1 / 2 / 3 (top row or numpad), or , . / , or K L ; |

Enter = 2 players, C = vs CPU (seat 2, labelled CPU), Esc = pause, M = mute. Mouse works on every menu.

## Layout

- `game/src/fighters/` — each fighter's kit (frame data, reach) and the fighter state machine
- `game/src/moves/` — `frames.js` (phases, reach and hem arithmetic), `tape-measure.js` (the figures the screen prints)
- `game/src/hit/` — contact resolution (block, armour, read, hem, KO) and hit effects
- `game/src/round/match.js` — rounds, clock, verdict
- `game/src/render/` — stage, fighter art, HUD, cut tickets, reach ruler, tack hold, cut card, screens, effects;
  `game/src/ui/buttons.js` — menu buttons
- `game/src/world.js` — one deterministic tick; `cpu.js`, `input.js`, `audio.js`, `shots.js`
- `?shot=clash|title|hem|win&seed=1` stages the screenshot scenes; `node tools/shoot.mjs` + `tools/to-jpeg.py` retake them
- `main.ts` hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `node tools/balance.mjs` plays CPU-against-CPU matches and reports win rates; `node tools/proxies.mjs` pits spamming and turtling players against the CPU

The CPU reacts a few frames late, plays from each fighter's own frame data, guards after a blocked cut, and
starts reading you if you repeat one move.

MIT licensed. All code, art (drawn in canvas code) and sound (synthesised) were written for this entry.

---

<sub>Entered on [make.fun](https://make.fun/?ref=a5w3fgak&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
