# Level Guide

**SHADOW JUMPER – NEON RIFT** includes **6 playable sectors** defined in `js/levels.js` (`window.ShadowLevels`), scaling from a mirror-movement tutorial to a timed dual-switch gauntlet.

## Sector Summary

| Sector | Name | Difficulty | World Size | Switches | Time Limit | Par Time | Key Mechanics |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | Neon Awakening | Tutorial | `1200 × 675` | 1 | None | `25s` | Static floor, step platforms, basic mirror guide |
| 02 | Twin Spires | Easy | `1300 × 675` | 1 | None | `32s` | Gaps, plasma spikes, mirrored vertical tiers |
| 03 | Kinetic Drift | Medium | `1500 × 675` | 1 | None | `40s` | Horizontal shuttles, vertical elevator, scrolling camera |
| 04 | Chrono Rift | Challenging | `1500 × 675` | 1 | `50s` | `35s` | Timed countdown, spike-guarded bridges, shared ledge |
| 05 | Rift Paradox | Hard | `1600 × 675` | 2 | None | `48s` | Dual Pink Switches, symmetric center bridge, moving shuttle |
| 06 | Core Singularity | Master | `1800 × 675` | 2 | `65s` | `50s` | Dual switches, entry shuttles, center elevator, final moving bridge, spikes |

## Sector Strategies

- **Sector 01 – Neon Awakening**: Move right from spawn (`x: 140`) across the left steps (`y: 510`, `y: 472`) to guide your Shadow (`x: 1028`) left onto the center-right switch (`x: 638, y: 458`), then proceed right to the portal (`x: 1046, y: 386`).
- **Sector 02 – Twin Spires**: Jump over the mirrored plasma spikes (`x: 300` and `x: 936`) and climb the non-overlapping tiers (`y: 495`, `y: 415`) so your Shadow reaches the upper center switch (`x: 628, y: 326`). Then move right toward the portal spire (`x: 1070, y: 321`).
- **Sector 03 – Kinetic Drift**: Cross the horizontal shuttles (`rangeX: ±110`) to the center island (`y: 540`), then ride the vertical elevator (`x: 890, rangeY: -110`) while guiding Shadow left onto the upper-left switch (`x: 324, y: 356`).
- **Sector 04 – Chrono Rift**: Beat the `50s` Rift Timer by hopping past the mid-level spikes onto the shared center bridge (`x: 640, y: 440`), then climbing opposite towers (`x: 940` for Player, `x: 350` for Shadow) before leaping to the portal tower (`x: 1290, y: 206`).
- **Sector 05 – Rift Paradox**: Step right first so Shadow activates Switch 1 on the right-side ledge (`x: 1038, y: 486`), climb the center bridge (`x: 660..940, y: 430`) to swing Shadow onto Upper-Left Switch 2 (`x: 468, y: 336`), then ride the shuttle (`x: 1180`) to the portal (`x: 1440, y: 226`).
- **Sector 06 – Core Singularity**: Under the `65s` timer, cross the entry shuttles to activate Switch 1 (`x: 1103, y: 456`), ride the shared center elevator (`x: 825, rangeY: -95`) together to hit Switch 2 (`x: 593, y: 276`), and cross the final moving bridge (`x: 1330`) to enter the portal (`x: 1620, y: 136`).
