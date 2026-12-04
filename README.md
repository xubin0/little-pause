# Little Pause

A focus timer for Mac, iPad, and the web. Spend a session in a pixel-art room, meet visitors as you focus, and invite them to stay. Adopted companions grow when you focus together. Progress is saved on your device.

![Pixel-art Sunroom with a sofa, plants, a desk, and visiting pets](docs/graphics-review/sunroom.png)

## Quick start

Install [Node.js](https://nodejs.org/) 22.12 or later, then run:

```sh
git clone https://github.com/xubin0/little-pause.git
cd little-pause
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Start Focus**, select a duration, and optionally name your task or pick a companion.

### Build the Mac app

Install the Xcode Command Line Tools and run `npm run build:macos` after `npm ci`. Open **Little Pause.app** in the project folder. To pin it in the Dock, Control-click its icon and choose **Options → Keep in Dock**. The launcher uses the command-line tools’ Python 3 to serve bundled files locally.

### Install on iPad

```sh
npm run build
npm run preview
```

To install on iPad, deploy `dist/` at the root of an HTTPS static host. Open the deployed site in Safari while connected, then choose **Share → Add to Home Screen**. The service worker caches the app and cat artwork for offline use.

## Playing Little Pause

On first launch, choose one of six fixed pixel characters and enter a name (1–20 characters). The same design appears in the room, remains across reloads, and travels in JSON backups. Existing saves without a profile get this one-time setup without resetting permanent residents or completed progress. Open Settings and tap your character/name to change it later; cancelling keeps the previous profile.

1. Open the current room and explore with the touch pad or arrow keys. Hold a pad button for continuous movement; release, pointer cancellation, blur, or opening a dialog stops it. Keyboard and touch holds move at a steady pace. The player walks between tiles, faces the direction of travel, and sorts in depth with animals and furniture.
2. Choose **Start Focus** above the room or tap the in-room alarm clock. You can also walk up to the clock and press **A**. Pick a 15, 25 or 50-minute preset, or choose **Custom** and drag or type a duration from 00:00:01 through 99:59:59. You can choose an optional task and a companion from this room before starting. Keyboard editing never moves the player. Tap the running timer to cancel; cancellation clears temporary visitors and preserves permanent residents.
3. Walking and interacting stay enabled during both **focus and breaks**. Doorways show locks and cannot change rooms while either timer is running (or a legacy timer is paused). After it ends, step onto a threshold, face the door, and press the outward direction again. A held direction stops at the threshold. Residents stay in their own rooms rather than following the player through doorways.
4. Every 15 minutes of focus earns a visitor appropriate to the current habitat. The visitor countdown and portraits appear below the room. New visitors have a gold marker. There are no free visitor-creation buttons. New rounds begin with permanent residents only. The Sunroom has cats, dogs, hamsters, guinea pigs, ferrets, chinchillas, and parakeets. The garden also has foxes and turtles, and the Animal Farm has cows, sheep, pigs, goats, horses, donkeys, alpacas, and turkeys. Plant Farm crops occupy up to 30 soil plots. Flower Garden blooms occupy up to 10 pots, with a collectible snail arriving after every two flower arrivals. Snails look for worms on nearby blooms that have grown twice. Watering also rinses off worms.
5. Stand within two tiles and press **A** or tap the interaction button. Guests can welcome a pat or run away. Adopted pets have a care menu with **Pet**, **Toy**, and **Treat**. Their favourite gives two affection points, and other care actions give one. Care has a 10-second cooldown. Rooted plants and flowers use **Water** and stay attached to their planting slots.
6. Completed focus recaps visitors, new discoveries, and companion playtime before offering one invitation when temporary visitors are present. The selected visitor’s bond and chance of staying are visible before you invite them. An accepted resident stays in that habitat; unsuccessful or skipped invitations clear unadopted visitors. Adoption starts at 70%, adding five percentage points per affection point, capped at 95%. A session shorter than 15 minutes may have no visitors.
7. Configure the break with the same zeroed time control. **Begin your break** starts it, and **Skip break** returns to the room. Breaks create no visitors.

**Play together with a timer** in the care menu lets you pick the focus duration for one resident. That pet follows you in its room and earns the completed duration as playtime. Each species has cumulative thresholds for Baby, Young, Teen and Adult. A cat, for example, grows at 15, 60 and 150 minutes, so those transitions require 15, 45 and 90 minutes respectively. Cancelled focus sessions and breaks do not credit playtime.

Open **Room goals** to see each habitat’s progress for completing a focus session, making discoveries, and welcoming a resident. Use **Focus history** for today’s total, the last seven days, and completed sessions. The **Collection book** groups animals, crops, and flowers by location. Every entry has a full-colour preview, including unseen entries. Each pet’s entry previews Baby, Young, Teen and Adult. Collected pets also show their current stage and time remaining to grow.

The five areas have distinct native pixel art: a warm wooden Sunroom; a green garden with pond, canopy and wildflowers; a pasture with barn, hay and trough; irrigated soil beds for crops; and an ornamental flower garden with arbor and terracotta pots. All rooms preserve the same tile scale and collision map. Existing default garden fences are migrated to leave an opening in the central path.

Settings contains the completion chime, reduced motion, and JSON backup export/restore. The layout supports iPad landscape and portrait, with minimum 44px movement targets. Browser verification uses simulated iPad input; physical iPad Safari still needs a device check.

## Architecture

Little Pause uses React, TypeScript, PixiJS, and Vite.

- `src/FocusPlay.tsx` and `src/game/progress.ts` contain the focus setup, visitor countdown, rewards, and room goals.
- `src/PlayerSetup.tsx`: touch-friendly character choices and name entry. `src/game/player.ts`: fixed character definitions, profile validation, and shared preview/walking artwork.
- `src/TimeDial.tsx`: separate hour/minute/second spinbuttons, pointer capture for touch dragging, keypad and keyboard input.
- `src/App.tsx`: room exploration, timer configuration, invitation, breaks, settings, and backup management.
- `src/game/state.ts`: session start/pause/reconciliation, timed arrivals, adoption, visitor cleanup, and validated persistence. Legacy pause data remains supported even though the UI now offers cancellation.
- `src/game/world.ts`: planting slots, legacy plant anchoring, watering and growth. `input.ts` isolates world keys from form/dialog interaction.
- `src/Journal.tsx` and `src/game/companions.ts`: focus history, collection, pet preferences, and life stages.
- `src/game/behavior.ts`: independent heart/run reactions and random reachable escape paths.
- `src/game/rooms.ts`: five-room registry, furniture collision, four-neighbor pathfinding, timer-locked exits, and independent resident locations.
- `src/game/art.ts`, `animals.ts`, and `catSprites.ts`: room art, animal animation, and imported orange-cat poses. `RoomCanvas.tsx` manages Pixi lifecycle, movement, touch input, and persisted positions.
- `vite.config.ts`: installable web manifest and offline precaching.

The timer uses accumulated elapsed seconds plus a wall-clock start timestamp. It reconciles on regular ticks, visibility changes, page return, and load, so sleeping or backgrounding does not lose time or duplicate rewards. In the Mac app, enable **Mac notifications** in Settings and allow alerts when prompted. macOS schedules completion banners for focus and breaks, including a focus task label when one was set. Device clock changes can affect elapsed time. Animal wandering is cosmetic and pauses during suspension.

Adult orange cats use the supplied Gemini images in `public/animals/orange-cat/`. Original JPEGs remain unchanged; the renderer hides pink backgrounds and extracts poses locally. Other animals use code-drawn pixel poses. See that folder's README for animation details and [docs/ANIMAL-ASSETS.md](docs/ANIMAL-ASSETS.md) for future artwork prompts.

## Saves

Schema version 1 remains at `little-pause:save:v1` in localStorage. Existing permanent animals, completed stats, and running sessions are preserved. Focus history records individual sessions from this update onward. Legacy pets start at Baby with zero recorded playtime. Idle setup resets the selected duration and temporary visitors. Save validation accepts zero-duration idle sessions and durations down to one second while retaining compatibility with older long-running timers. It validates species, animal positions, timer values, and furniture bounds.

If a save cannot be parsed, automatic writes stop. Settings can export the original JSON before explicitly replacing the unreadable save. Restore validates before replacing the current save. Clearing browser storage can remove progress; export a backup to transfer devices.

## Checks

```sh
npm test
npm run build
```

For browser checks, start `npm run preview` in another terminal and run these scripts with Google Chrome installed:

```sh
node tests/browser-check.mjs
node tests/animals-browser-check.mjs
node tests/cat-art-browser-check.mjs
node tests/world-browser-check.mjs
node tests/player-browser-check.mjs
node tests/graphics-browser-check.mjs
```

Run browser checks sequentially. The graphics check starts its own temporary development server and saves contact sheets and room screenshots in `docs/graphics-review/`. See [the graphics review](docs/GRAPHICS-REVIEW.md) for the original artwork review.

Browser scripts use a local production preview on port 4173 and installed Chrome. Coverage includes first-start character selection and naming, profile edit/cancel and backup compatibility, simulated iPad touch drags, typed hour/minute/second input, focus presets and zeroed custom durations, background completion, invitation outcomes, visitor cleanup, permanent resident locations, immediate break start, walking during both timer modes, locked exits, watering and anchoring, held-button cleanup, all five room renders, offline reload, animal reactions, imported art, and responsive viewport bounds. These are browser simulations, not physical iPad testing.
