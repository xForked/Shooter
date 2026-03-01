# Shooter

A top-down retro 2D shooter game playable directly in the browser.

![screenshot](Screenshot%202026-03-01%20201308.png)
![screenshot](Screenshot%202026-03-01%20201713.png)

## Play

Open `index.html` in any modern browser. No server or build step required.

## Controls

| Input | Action |
|-------|--------|
| Arrow Keys | Move player |
| Mouse | Aim |
| Left Click (hold) | Shoot |
| `1` / `2` / `3` | Choose upgrade (when magic box destroyed) |
| `Space` | Activate bomb |

## Features

- 100 waves with scaling difficulty
- Boss every 10th wave — HP increases each tier
- Magic box upgrade system: Fire Power, Extra Bullet, Bomb
- HP regeneration on enemy kill
- Score tracking with per-kill popups
- Procedurally drawn pixel art — no external assets required
- Menu screen, game over, victory screen
- Retro dark neon visual style with scanlines

## Enemy Types

| Type | Speed | HP | Behavior |
|------|-------|----|----------|
| Basic | Slow | Low | Moves straight at player |
| Chaser | Fast | Low | Erratic, fast approach |
| Tank | Slow | High | Heavy contact damage |
| Boss | Medium | Very High | Spawns every 10th wave, scaling HP |

## Upgrades (Magic Box)

| Key | Upgrade | Effect |
|-----|---------|--------|
| `1` | Fire Power | +1–15% bullet damage (random) |
| `2` | Extra Bullet | +1 parallel bullet per shot |
| `3` | Bomb | Collect bomb, activate with Space |

## Tech Stack

- [Phaser 3](https://phaser.io/) (via CDN)
- Vanilla JavaScript (ES6)
- HTML5 Canvas
- Google Fonts — Press Start 2P
