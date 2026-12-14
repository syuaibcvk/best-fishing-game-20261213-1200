# Dawn at Ember Lake

![make.fun best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/syuaibcvk/best-fishing-game-20261213-1200/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/syuaibcvk/best-fishing-game-20261213-1200/reward.svg)

A fishing game for the [make.fun](https://make.fun) best-fishing-game-20261213-1200 bounty.
One pier, one lake, fourteen casts a day — and a Golden Koi that only shows at dawn.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

- **Mouse** — aim · **Hold + release** (mouse or Space) — charge and cast
- **1 / 2 / 3** — Sunny Shallows, Reed Beds, The Deep Hole · **B** — change bait
- Watch the bobber: little dips are nibbles (lies). When it plunges and the
  **!** flashes, strike at once.
- Fighting: **hold** to reel while the fish rests, **release** while it runs.
  Keep the tension needle in the green — red snaps the line, slack spits the hook.
- **E** — sell the basket and end the day · **H** — help · **P** — pause · **M** — mute

Eight species favour a spot, an hour and a bait (the Lake Guide spells it out):
Sun Perch, Moss Carp, Ember Trout, Storm Bass, Reed Pike, Moon Catfish,
Glass Eel and the legendary Golden Koi. The day runs dawn to dusk, the catch
log prices every fish, and the tackle shop sells rods that cast farther and
forgive tension, plus bait each species cannot resist.

## Layout

- `game/` — the game itself: static files, no build step, no network requests
- `game/src/` — one file per job: config (species/spots/tackle), state, fish
  behaviour and the fight, fish art, scene rendering, side-panel HUD, audio,
  screenshot staging and the main loop
- `screenshots/` — real renders of the game (fight, bite, legendary catch, shop)
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
