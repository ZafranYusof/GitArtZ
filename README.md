# GitArt ⚡

> Draw pixel art on your GitHub contribution graph. No more boring green squares.

![GitArt](https://img.shields.io/badge/version-2.0.1-green) ![Electron](https://img.shields.io/badge/Electron-33-blue) ![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)

## What is this?

GitArt is a desktop app that lets you design patterns on a GitHub-style contribution grid, then push commits to make your profile look sick. Draw text, use preset patterns, animate stuff, or go full pixel art mode.

## Features

### 🎨 Drawing
- Freehand draw with intensity levels (1-4)
- Text rendering with multiple fonts
- 52 preset patterns (hearts, skulls, tetris, cityscapes, planets...)
- Bezier curves, gradient fill, mirror mode
- Stamp tool (5 premade + custom stamps)
- Drag-to-select with floating toolbar
- Layer system (background/foreground)
- Eraser mode to remove specific contributions

### 🎬 Animation & Motion
- 10 animated patterns (Wave, Snake, Loading Bar, Heartbeat, Rain, Fireworks, Game of Life, Bouncing Ball, Spiral, Matrix Rain)
- Animation preview before pushing
- Export as GIF

### 📊 Analytics
- Year comparison (side-by-side via GitHub GraphQL)
- Contribution goals + progress tracking
- Heatmap stats (busiest day/month/streak)
- Import existing contributions from any GitHub profile

### 🤖 Automation
- Auto-fill future dates with organic patterns
- Auto-commit cron (scheduled commits)
- Batch push to multiple repos
- Schedule push for later

### 🎮 Fun
- QR code generator (encode any text as contributions)
- Interactive Game of Life
- Playable Snake game
- Pixel art gallery (15+ premade artworks)

### 🖥️ UI/UX
- Retro terminal theme (dark + green + CRT scanlines)
- Dark/Light mode toggle
- Zoom controls
- Collapsible sidebar
- Keyboard shortcuts
- History timeline with thumbnails
- Undo/redo support

## Screenshots

The app uses a retro hacker aesthetic with green-on-dark terminal vibes, CRT scanlines, and bracket-style buttons like `[PUSH]`.

## Installation

1. Download the latest installer from [Releases](https://github.com/ZafranYusof/GitArtZ/releases) or the `Desktop\GitArt\` folder
2. Run `GitArt Setup 2.0.1.exe`
3. Accept the SmartScreen warning (app is not code-signed)
4. Done

## Usage

1. Open GitArt
2. Select year(s) from the bottom bar (2010-2027)
3. Draw on the grid or pick a preset pattern
4. Enter your GitHub repo URL (e.g. `https://github.com/username/repo`)
5. Click `[PUSH]` — commits are generated and force-pushed

> ⚠️ This will overwrite the target repo's history. Use a dedicated repo (e.g. `contribution-art`).

## How it works

GitArt creates a temporary folder, generates commits with backdated timestamps matching your grid, then force-pushes to your chosen repo. GitHub counts these commits on your profile contribution graph as long as the commit email matches your GitHub account.

## Tech Stack

- **Electron 33** — Desktop framework
- **React 18** — UI
- **Vite 6** — Build tool
- **Tailwind CSS** — Styling
- **Share Tech Mono** — Terminal font

## Patterns (52 total)

| Category | Patterns |
|----------|----------|
| Shapes | Heart, Star, Diamond, Cross, Frame, Arrow, Sword, Crown |
| Characters | Skull, Pacman, Invader, Cat, Smiley, Mushroom |
| Nature | Wave, Fire, DNA, Mountains, Flowers, Palm Trees, Snowflake |
| Tech | Matrix, Gamepad, Radar, Rocket, Lightning, Planet |
| Scenes | Cityscape, Sun & Waves, Tetris, Coffee, Yin Yang |
| Motion | Animated Wave, Snake, Loading Bar, Heartbeat, Rain, Fireworks, Game of Life, Bouncing Ball, Spiral, Matrix Rain |
| Seasonal | New Year, Hearts, Flowers, Sun & Waves, Palm Trees, Halloween, Christmas Tree, Snowflake |
| Utility | Gradient, Checkerboard, Diagonal, Music Notes |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1-4` | Set intensity level |
| `0` | Eraser |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+S` | Save |
| `Space` | Toggle preview |
| `+/-` | Zoom in/out |
| `[/]` | Previous/Next pattern |

## Building from source

```bash
git clone https://github.com/ZafranYusof/GitArtZ.git
cd GitArtZ
npm install
npm run electron:dev    # Dev mode
npm run electron:build  # Build installer
```

## Requirements

- Windows 10/11
- Git installed and configured
- GitHub account with matching email in git config

## License

MIT

---

Made with ☕ and too much free time.
