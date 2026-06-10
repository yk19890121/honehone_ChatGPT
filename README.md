# WILD SKULL PUYO

**WILD SKULL PUYO** is a polished browser puzzle game built with vanilla JavaScript ES modules, HTML5 Canvas, CSS, and no external dependencies.

Drop paired wild skulls into a 6×13 board, connect **4 or more** of the same color, trigger chain reactions, and chase a monstrous high score.

## Features

- Vanilla JavaScript ES modules
- HTML5 Canvas rendering
- No images, libraries, or CDNs
- 6×13 puzzle grid
- Paired falling pieces
- 4+ connected color clears
- Chain multipliers
- Speed increase every 8000 points
- Next-piece preview
- Local high score via `localStorage`
- Procedural Web Audio BGM and SFX
- Screen shake, slow motion, particles, floating score text, and neon UI polish
- All skeleton graphics drawn procedurally with Canvas paths and gradients

## Controls

| Action | Keys |
|---|---|
| Start / Restart | `Enter` or `Space` |
| Move left/right | `Arrow Left` / `Arrow Right` or `A` / `D` |
| Soft drop | `Arrow Down` or `S` |
| Rotate clockwise | `Arrow Up` or `X` |
| Rotate counter-clockwise | `Z` |
| Hard drop | `Space` during gameplay |

## How to Play

1. Press `Enter` to start.
2. Move and rotate the falling skull pair.
3. Connect 4 or more skulls of the same color vertically or horizontally.
4. Cleared skulls disappear and the remaining skulls fall.
5. Falling skulls can create additional chain reactions.
6. The game ends when the spawn position is blocked.

## Screenshots

Add screenshots here after deployment.

- Gameplay screenshot placeholder
- Chain reaction screenshot placeholder
- Title screen screenshot placeholder

## Project Structure

```text
/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── game.js
│   ├── board.js
│   ├── piece.js
│   ├── renderer.js
│   ├── input.js
│   ├── audio.js
│   ├── particles.js
│   └── utils.js
```

## Run Locally

Because this project uses ES modules, the most reliable local method is to serve the folder with a small local server:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Some browsers may block ES module imports when opening `index.html` directly from the local filesystem. Once deployed to GitHub Pages, it will run normally from the hosted URL.

## GitHub Pages Deployment

This repository is ready to publish from the repository root.

1. Push these files to the `main` branch.
2. Open the repository on GitHub.
3. Go to **Settings** → **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch: `main`.
6. Select folder: `/ (root)`.
7. Save.

After GitHub finishes deployment, the game should be available at:

```text
https://yk19890121.github.io/honehone_ChatGPT/
```

## Notes for Future Extension

Possible next upgrades:

- Touch controls for smartphone play
- Pause menu and sound toggle
- Garbage / versus mode
- More procedural music layers
- Character selection
- Story mode or stage progression
