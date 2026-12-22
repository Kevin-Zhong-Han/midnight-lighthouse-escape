# Midnight Lighthouse — The Keeper's Last Watch（午夜燈塔守夜人）

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![Rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Kevin-Zhong-Han/midnight-lighthouse-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![Reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Kevin-Zhong-Han/midnight-lighthouse-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original single-screen escape room game built for the [make.fun Best Escape Room Game](https://make.fun/bounty/best-escape-room-game-20261221-1600) competition. Pure HTML5 Canvas + ES Modules + procedural WebAudio — zero external assets, fonts, images, libraries, or network requests.

## Story & Atmosphere

A midnight storm lashes the coast while a distant ship drifts toward jagged reefs. Inside the cylindrical brass lantern room, the wall clock has stopped, the safe is bolted shut, and the heavy iron exit door is jammed. Solve three chained maritime locks to restore the mechanism, open the door, and guide the vessel safely past the shoals.

## Gameplay & Three Chained Locks (v2)

1. **Lock 1 — Oil Lamp Screwdriver → Bookshelf Plaque → Brass Key → Desk Drawer**: Pick up the **Screwdriver** resting beside the glowing **Oil Lamp** on the desk, unscrew the bolted **Brass Plaque** on the left bookshelf to reveal the **Brass Key**, then unlock the **Desk Drawer** to obtain the **Keeper's Clue Note**.
2. **Lock 2 — Two-Stage Safe Deduction**: Follow the deduction chain on the Keeper's Note: stopped **Wall Clock** (`11:00` → **`11`**) + bright golden stars on the **Star Chart Poster** (**`7`**) + spine number of the crimson Keeper's Logbook cited in the note (**`#4`**) → enter **`1174`** on the numeric keypad to claim the **Large Gear**.
3. **Lock 3 — Gear Mechanism & Beacon Flash Rhythm**: Install the **Large Gear** onto the **Gear Box** beside the heavy iron door. The window Fresnel beam begins pulsing a logged 3-step rhythm (`1 flash ✦ Compass → 2 flashes ☾ Crescent → 3 flashes ⚓ Anchor`). Align the **Constellation Dial** to match and open the door onto a golden dawn harbor as the rain clears and the ship passes safely past the reefs.

## Controls

- **Mouse**: Hover to highlight and label interactive objects, click to inspect/interact, click an inventory slot to equip/view, and use clicks on the keypad and dial overlays.
- **Keyboard**:
  - `Tab` / `Arrow` keys: Cycle focus across interactive room objects
  - `Enter` / `Space`: Interact with the focused object
  - `1`–`5`: Select inventory slots (press again to deselect)
  - `0`–`9`, `Backspace`, `Enter`, `C`: Safe keypad input
  - `Q` / `W` / `E` (or `1` / `2` / `3`) + `Enter`: Rotate and confirm the constellation dial
  - `H`: Toggle hint when available (appears after 45 seconds without progress)
  - `M`: Mute/unmute procedural WebAudio ambience and SFX
  - `Esc`: Close modal or clear item selection

## Project Structure

```text
main.ts                  # make.fun entry point (copies game/ & screenshots/, writes dossier.json)
serve.ts                 # Local static HTTP server (`node serve.ts`)
shots.json               # Deterministic screenshot manifest
vendor/makefun-game.ts   # Unmodified make.fun dossier builder
game/
  index.html             # Zero-network standalone page
  src/
    main.js              # Bootstrapping, DPR scaling, fixed-step loop, ?shot= mode
    config.js            # Stage layout, palette, hotspots, items, puzzle constants, hints
    state.js             # Central state, inventory helpers, animations, stall hint timer
    audio.js             # Procedural WebAudio ocean waves, thunder, and tactile SFX
    puzzles.js           # Three-lock puzzle rules, item checks, keypad & dial logic
    icons.js             # Vector icons for items and constellation symbols
    room.js              # Lighthouse lantern room renderer & storm/ending vistas
    modals.js            # Keypad, Clue Note, Star Chart, and Constellation Dial overlays
    hud.js               # Top bar, hint banner, fixed inventory bar, particles, ending card
    input.js             # Unified mouse and keyboard controls
    shots.js             # Real-rule screenshot stager (?shot=cover|keypad|inventory|ending)
screenshots/
  1-cover.jpg            # Full lantern room cover showing all three locks & inventory
  2-keypad.jpg           # Open numeric keypad beside the clock & star chart clues
  3-inventory.jpg        # Inventory containing Brass Key, Note, Screwdriver & Large Gear
  4-ending.jpg           # Open iron door ending vista with ship passing safely
```

## Run Locally & Build Dossier

```bash
# Play locally in desktop Chrome
node serve.ts
# or open game/index.html directly in Chrome

# Build dossier.json (Node 22+)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT License — see [LICENSE](LICENSE).
