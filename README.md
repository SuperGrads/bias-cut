# BIAS CUT — a shadow-tailor duel

An original two-player fighting game for the browser (plain static files, no build step, no network).
Two shadow-tailors fight on a cutting table whose edge is a giant measuring tape:

- **SLIVER, the long cutter** — tall, teal, giant gold shears. Long reach (Pin Flick, Shear Lunge, Tape Lash) but long recovery.
- **BOLT, the heavy presser** — short, broad, rust waistcoat, steam iron. Fast Thimble Jab, Iron Press with one-hit steam armour, Bolt Roll charge.

**The hook — hemming.** Hit a fighter during their startup or recovery (a read) and you *hem* their sleeve:
every one of their moves loses 12% reach (up to three hems a round). Each fighter's live reach is drawn in
their own lane under the tape, with hemmed length hatched in red, so the match-up you are learning is on screen.

Health is garment integrity; best of three rounds; hit-stop on every contact, a readable block, an input buffer,
frame bars (startup / active / recovery) over a fighter mid-move, and synthesised WebAudio sound (M to mute).

## Play

    node serve.ts        # then open http://localhost:8080 in desktop Chrome

| | Move | Block | Cuts (light / heavy / special) |
|---|---|---|---|
| P1 SLIVER | A / D | S | F / G / H |
| P2 BOLT | ← / → | ↓ | 1 / 2 / 3 (top row or numpad), or , . / , or K L ; |

Enter = 2 players, C = vs CPU (seat 2, labelled CPU), Esc = pause, M = mute. Mouse works on every menu.

## Layout

- `game/src/fighters/` — each fighter's kit (frame data, reach) and the fighter state machine
- `game/src/moves/frames.js` — phases, reach and hem arithmetic
- `game/src/hit/` — contact resolution (block, armour, read, hem, KO) and hit effects
- `game/src/round/match.js` — rounds, clock, verdict
- `game/src/render/` — stage, fighter art, HUD, screens, effects; `game/src/ui/buttons.js` — menu buttons
- `game/src/world.js` — one deterministic tick; `cpu.js`, `input.js`, `audio.js`, `shots.js`
- `?shot=clash|title|hem|win&seed=1` stages the screenshot scenes; `node tools/shoot.mjs` + `tools/to-jpeg.py` retake them
- `main.ts` hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json`)

MIT licensed. All code, art (drawn in canvas code) and sound (synthesised) were written for this entry.
