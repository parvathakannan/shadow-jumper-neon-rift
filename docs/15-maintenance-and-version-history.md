# Project Maintenance and Version History

## Version History (Git Milestones)

| Commit | Summary |
| :--- | :--- |
| `05d33f5` | Initial commit creating the repository baseline |
| `759335c` | Uploaded Shadow Jumper – Neon Rift game files (`index.html`, `css/style.css`, `js/*`, `assets/*`) |
| `75c3f57` | Merged remote-tracking `origin/main` branch |
| `db3147d` | Removed broken submodule reference |
| `78fe2a5` | Updated root `README.md` |

## Maintenance Guidelines

### Adding or Tuning Levels (`js/levels.js`)

- Add new level objects to `LEVELS` inside `window.ShadowLevels`.
- Keep jump deltas within reachable bounds derived from `PlayerEntity.PHYSICS` (`JUMP_VELOCITY = -590`, `GRAVITY = 1450`, `MOVE_SPEED = 310` → max jump height ≈ `120 px`, flat jump range ≈ `240 px`).
- Verify symmetric/parallel footing so neither Player nor Shadow hits an overhanging platform ceiling or lands directly on Plasma Spikes when aligning switches.
- Because `ShadowUI.recordLevelWin()` and `ShadowGame.completeLevel()` read `ShadowLevels.getCount()`, adding a 7th level automatically updates progression counts and moves the final Victory trigger to the last level in `LEVELS`.

### Adjusting Physics or Audio

- Shared movement constants live in `PlayerEntity.PHYSICS` (`js/player.js`) and are automatically inherited by `ShadowEntity.MirroredShadow` (`js/shadow.js`).
- Audio parameters and gain levels (`musicGain` = `0.24`, `sfxGain` = `0.5`) are centralized in `js/audio.js`.

### Storage Schema Compatibility

- Saved progression uses `shadow_jumper_progress_v1` and audio preferences use `shadow_jumper_audio_v1`. If the schema changes in future releases, increment the `_v1` suffix or add safe fallback defaults in `loadProgress()` / `loadSettings()`.
