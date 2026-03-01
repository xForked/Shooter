# Shooter

A top-down retro 2D shooter game playable directly in the browser.

## Play

Open `index.html` in any modern browser. No server or build step required.

## Controls

| Input | Action |
|-------|--------|
| Arrow Keys | Move player |
| Mouse | Aim |
| Left Click (hold) | Shoot |

## Features

- 5 progressively harder levels
- 3 enemy types: Basic, Chaser, Tank
- Wave-based enemy spawning
- HP system with invincibility frames after getting hit
- Score tracking with per-kill popups
- Procedurally drawn pixel art — no external assets required
- Menu screen, level transitions, game over, victory screen
- Retro dark neon visual style with scanlines

## Enemy Types

| Type | Speed | HP | Behavior |
|------|-------|----|----------|
| Basic | Slow | Low | Moves straight at player |
| Chaser | Fast | Low | Erratic movement, fast approach |
| Tank | Slow | High | Tanky, deals heavy contact damage |

## Tech Stack

- [Phaser 3](https://phaser.io/) (via CDN)
- Vanilla JavaScript (ES6)
- HTML5 Canvas
- Google Fonts — Press Start 2P
