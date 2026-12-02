[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/KaiserHxZ/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/KaiserHxZ/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Starpetal Garden

An original gardening game that plays offline in desktop Chrome: tend 6 beds
through 4 seasons, choose what to plant now against what each season rewards,
and finish the year with a season summary and final score.

Play it: open `game/index.html` in a browser (or serve `game/` with any
static server). Keyboard and mouse both work. No network requests, no
libraries, no build step.

## Measured numbers

- **6 crops**, each with its own grow time (2–4 days), seed cost (3–9 coins),
  payoff (8–26 coins) and favourite season (payoff ×2 in season)
- **6 beds × 3 plots = 18 plots**, each with its own crop, growth, soil
  moisture and fertility that carry between days
- **4 seasons** (Spring, Summer, Autumn, Winter), 5 days each, **20 days**
  total, with a season calendar on screen and a fair reward at each season's end
  (+12 / +16 / +20 / +24 coins)
- **5 weather states** (Sunny, Cloudy, Rain, Heatwave cycle) plus glow-moth
  pests to shoo by clicking
- **3 tools**: seed, watering can (10-water tank, refilled at the rain barrel),
  harvest — planting, watering and harvesting answer on the click
- **7 source files** with one job each (crops, state, weather, render, input,
  audio, demo shots), plus a hand-drawn Canvas 2D scene and procedural Web
  Audio sounds; no vendored library
- **3 screenshots**, real headless-Chromium renders of this game's own code
  (1280×720 each, under 256 KiB); the cover shows beds at several growth
  stages, the watering can in hand, seed and harvest inventories, and the
  season's calendar in one frame

## How to play

- Click a seed card (or press 1–6), then click an empty plot to plant.
- Press W (or click WATER) and click a plot to water it. Dry soil grows
  slowly; rain soaks the soil and refills the tank.
- Press E and click a ripe crop to pick it. A crop picked in its favourite
  season pays double.
- Click a plot with a glow-moth to shoo it before it eats the crop.
- Press N (or END DAY) to end the day: crops grow overnight from their
  moisture and fertility, and a new weather state arrives.
- After day 20 the season summary shows the final score. Press R to play again.

## Bounty

[Make the best gardening game — best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

## License

MIT — see [LICENSE](LICENSE).

<!-- SPDX-License-Identifier: MIT -->
