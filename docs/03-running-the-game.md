# Running the Game

## Recommended: Local HTTP Server

Serving the project over `http://localhost` ensures consistent `localStorage` persistence and browser behavior matching GitHub Pages.

1. Open PowerShell or a terminal in the project root folder (the folder containing `index.html`).
2. Start a local static server with Python 3:
   ```powershell
   python -m http.server 8000
   ```
3. Open your browser and navigate to:
   ```text
   http://localhost:8000
   ```
4. Click **Play Game** (or open **Level Selection** and click **Launch Sector**) to start.

## Alternative: Direct File Launch

You can open `index.html` directly in a browser (`file:///.../index.html`). Because `js/audio.js` synthesizes music and sound effects using the Web Audio API and loads no external network assets, gameplay and audio work offline without CORS issues.

> Note: Some browsers isolate `localStorage` per file path when opened via `file://`, so serving over `http://localhost` is recommended if you want saved progress to persist reliably across restarts.

## Deployed Version (GitHub Pages)

The repository is structured for root-branch static hosting (`index.html` at the repository root), allowing direct deployment via GitHub Pages from the `main` branch (`/` root).
