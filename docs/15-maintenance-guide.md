# Maintenance Guide — SHADOW JUMPER – NEON RIFT

Guidelines for maintaining, updating, and verifying **SHADOW JUMPER – NEON RIFT** while preserving gameplay stability and repository cleanliness.

---

## 1. Project Maintenance Practices

- **Keep Dependencies Zero**: The project runs on pure HTML5, CSS3, and Vanilla ES6+ JavaScript with no build step or package manager. Avoid introducing external CDN scripts or runtime dependencies that could break offline play.
- **Preserve Module Boundaries**: Keep audio (`js/audio.js`), player physics (`js/player.js`), mirrored shadow logic (`js/shadow.js`), level data (`js/levels.js`), UI/storage (`js/ui.js`), and the main loop (`js/game.js`) separated.
- **Test Before Committing**: Verify gameplay, `localStorage` persistence, and zero DevTools Console errors in a desktop browser after any code change.

---

## 2. Folder Organization

```text
shadow-jumper-neon-rift/
├── index.html              # Application shell, screens, HUD, overlays, script order
├── README.md               # Repository summary
├── .gitattributes          # Line-ending normalization rules
├── css/
│   └── style.css           # Theme variables, glassmorphism UI, responsive layout
├── js/
│   ├── audio.js            # Web Audio API synth BGM & SFX
│   ├── player.js           # PlayerEntity.PHYSICS & Player class
│   ├── shadow.js           # ShadowEntity.MirroredShadow class
│   ├── levels.js           # ShadowLevels (6 playable sectors)
│   ├── ui.js               # ShadowUI (screens, HUD, overlays, localStorage)
│   └── game.js             # ShadowGame (60Hz loop, collisions, camera, canvas)
├── assets/
│   ├── images/             # logo.svg, favicon.svg
│   └── sounds/             # 7 pre-generated .wav sound files
└── docs/                   # Project documentation
```

---

## 3. Source File Management

- **Script Load Order (`index.html`)**: Always preserve the load order `audio.js` → `player.js` → `shadow.js` → `levels.js` → `ui.js` → `game.js`, because `shadow.js` reads `PlayerEntity.PHYSICS` and `game.js` coordinates all modules.
- **Physics & Level Tuning**:
  - Shared movement/jump constants live in `PlayerEntity.PHYSICS` (`js/player.js`).
  - Level definitions in `ShadowLevels` (`js/levels.js`) are cloned via `cloneLevel(index)` so runtime state never mutates the static level templates.
  - `ShadowUI.recordLevelWin()` and `ShadowGame.completeLevel()` read `ShadowLevels.getCount()` dynamically, so adding or reordering levels automatically updates unlock progression and the final Victory trigger.
- **Storage Schema**: `localStorage` uses `shadow_jumper_progress_v1` (`js/ui.js`) and `shadow_jumper_audio_v1` (`js/audio.js`). Increment the `_v1` suffix if breaking schema changes are introduced.

---

## 4. Asset Management

- **Vector Graphics (`assets/images/`)**: Keep `logo.svg` and `favicon.svg` lightweight and referenced via relative paths (`assets/images/...`) so GitHub Pages root hosting works without path rewrites.
- **Audio Assets (`assets/sounds/`)**: Keep the 7 `.wav` files (`bgm_theme.wav`, `click.wav`, `game_over.wav`, `jump.wav`, `level_complete.wav`, `portal.wav`, `switch.wav`) organized alongside `js/audio.js`, which handles runtime Web Audio synthesis.

---

## 5. Git Version Control Workflow

1. **Check Sync First**: Run `git fetch origin` and `git status -sb` before starting work.
2. **Use Focused Commits**: Stage only the relevant files for each change (`git add <file>`) rather than bundling unrelated edits.
3. **Avoid Destructive History Rewrites**: Do not use `git reset --hard`, `git clean`, or force pushes on shared `main` / `origin/main`.
4. **Push Cleanly**: Push completed commits to `origin/main` (`git push origin main`).

---

## 6. Safe Documentation Updates

- Store all documentation inside `docs/` using clear, numbered Markdown files.
- Inspect the actual source files before documenting symbols, constants, or behaviors—never document unimplemented features.
- Keep documentation-only commits separate from gameplay or UI code changes.

---

## 7. Backup and Change Verification

- **Verify Source Integrity**: Before committing documentation or asset updates, run:
  ```powershell
  git diff --name-only -- index.html css js assets
  ```
- **Verify Local Runtime**: Serve the root directory (`python -m http.server 8000`) and spot-check `http://localhost:8000` in a desktop browser with DevTools Console open.

---

## 8. Recommended Maintenance Checklist

- [ ] `git status -sb` and `git fetch origin` confirm clean sync with `origin/main`.
- [ ] `index.html`, `css/style.css`, `js/*.js`, and `assets/` have no unintended modifications.
- [ ] All 6 sectors remain playable and reach `#overlay-complete` (Sectors 01–05) or `#overlay-victory` (Sector 06).
- [ ] `localStorage` keys (`shadow_jumper_progress_v1`, `shadow_jumper_audio_v1`) save and restore cleanly.
- [ ] Browser DevTools Console shows zero JavaScript or missing-asset errors.
