# coral-post

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/laoke2555-png/coral-post/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/laoke2555-png/coral-post/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**The Coral Post** — a spot-the-difference dive in four deliveries. Two
pictures of the same reef sit side by side, but the postman swears he
touched nothing. He touched 7 to 10 things per dive. Find them all.

## The four dives

1. **Sunlit Reef** — 7 differences among clownfish, kelp and a pearl clam.
2. **Sunken Galleon** — 8 differences in the wreck: pennant, portholes,
   a treasure chest, a message bottle.
3. **Jellyfish Grotto** — 9 differences in the glowing dark: crystals,
   mushrooms, a string of pearls.
4. **Turtle Lagoon** — 10 differences at dusk around an old turtle, a
   manta ray and a sinking sun.

Every scene is painted twice from the same code — once plain, once with
its differences switched on — so both pictures share every other
brushstroke exactly. The hunt is fair by construction. There are no image
files at all: every fish, jelly and barrel is hand-drawn canvas vector art,
and every sound is a few WebAudio oscillators.

## How to play

- Click a difference in **either picture**; a gold ring marks it on both.
- The big counter up top shows how many differences are left, with a pip
  for each one found.
- Finds earn 100 points plus a streak bonus; a misclick costs 30 points
  and adds 3 seconds. Clicking an already-found ring is forgiven.
- **H** fires a sonar hint (3 per dive, −60 points) that rings one
  remaining difference.
- Keyboard: **arrows / WASD** move the pearl cursor (mirrored on both
  pictures), **Space** marks, **P** pauses, **R** restarts, **M** returns
  to the dive list, **S** toggles sound, **1–4** pick a dive.
- Clear a dive for a star rating against its par time; best dives are
  remembered on the title cards.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — the game is
plain static files with no build step and makes no network requests.

`main.ts` is the make.fun entry program: it copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes the
judge's `dossier.json` with the kit's vendored library.

## Source layout

- `game/src/art.js` — canvas primitives: fish, coral, jellies, turtle,
  treasure, bubbles…
- `game/src/scenes.js` — the four dive sites and their difference toggles.
- `game/src/render.js` — title cards, twin panels, HUD, markers, victory.
- `game/src/main.js` — game state, input, scoring, screenshot states.
- `game/src/audio.js` — the tiny WebAudio synth.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
