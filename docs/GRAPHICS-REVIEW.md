# Plant and animal graphics review

Reviewed 11 November 2026. Source assets are preserved. This review covers all 13 entity types: cat, dog, rabbit, duck, chicken, frog, bee, butterfly, cow, sheep, pig, plant and flower, plus decorative room plants. The existing warm, muted, overhead three-quarter pixel-art direction is retained.

## Review steps and evidence

1. **Species, portraits and poses — passed with the fixes below.** [Before](graphics-review/before-species.png) and [after](graphics-review/current-species.png) show all species, four directions, walking poses, reactions, sizes and plant growth. The [palette sheet](graphics-review/coats.png) shows all six coat and bloom palettes. Automated drawing checks additionally exercise all six coats in every direction, reaction and growth/frame index.
2. **Sunroom and furniture — passed.** [Screenshot](graphics-review/sunroom.png). Imported cat artwork remains transparent; cats and dogs share the room's warm palette. Floor decorations stay below actors; solid furniture retains its depth order and collision tiles; the tabletop clock stays above the table.
3. **Garden wildlife — passed.** [Screenshot](graphics-review/garden.png). All six garden animals, including the chicken, are represented. Frogs and insects now respond visibly to travel direction; pale animals have clearer silhouettes.
4. **Pasture — passed.** [Screenshot](graphics-review/animal-farm.png). Cow, sheep and pig remain distinct, with visible size differences, readable silhouettes, grounded shadows and matching portraits.
5. **Plant plots and flower pots — passed.** [Plots](graphics-review/plant-farm.png), [flower pots](graphics-review/flower-garden.png), [watering](graphics-review/watering.png). Roots now meet the center of the soil rather than the front face of the container. Watering changes growth without moving the saved planting slot.
6. **Movement, reactions and controls — passed in browser simulation.** Petting produces a heart or a reachable escape route; interrupted walking settles at a tile before reacting. Interaction range follows reachable floor and the visible planting area. Reduced motion stops an unfinished path. Existing checks cover landscape/portrait rooms, movement targets of at least 44px, keyboard isolation, doorway locking, navigation, adoption, persistence and offline recovery.

## Changes made

- Share species drawing between in-room art and portraits, replacing the cat portraits previously shown for chicken, frog, bee, butterfly, cow, sheep and pig.
- Add body/head outlines so cream and white animals remain readable against light ground. Keep tail, wing and plant-leaf drawing on discrete pixel positions.
- Make frog faces and insect orientation reflect the direction of travel; add alternating frog feet.
- Apply size to imported orange cats, rebuild actors when their coat or size changes, and account for size in depth sorting.
- Separate saved planting tiles from visual soil anchors and interaction targets. Anchor calculations use furniture dimensions and identifiers, so future rooms can reuse them without room-name checks or save migrations.
- Settle interrupted walking at the nearest tile and persist that tile before a reaction, preventing a visible pose from freezing between saved positions. Clear paths when reduced motion is enabled.
- Require a reachable path within the interaction radius, preventing pats or watering through furniture barriers.
- Reset room loading/error feedback when rebuilding the canvas.

## Validation

- `npm test`: 35 tests passed, including five new graphics/interaction regression tests.
- `npm run build`: passed; Vite retains its existing large-chunk advisory.
- `node tests/graphics-browser-check.mjs`: passed, saves the species sheet and five live-room screenshots, and checks watering under reduced motion. This test starts its own temporary local development server.
- `node tests/world-browser-check.mjs`: passed; all rooms in both simulated iPad orientations, watering/anchoring and held-input cleanup.
- `node tests/cat-art-browser-check.mjs`: passed; imported assets, walking, magenta removal and offline cache.
- `node tests/animals-browser-check.mjs`: passed; earned arrivals, proximity, both reactions, movement and persistence.
- `node tests/browser-check.mjs`: passed; complete timer/navigation/adoption/offline flow.

Running several software-rendered browsers together caused timing failures in two checks; isolated runs passed. Run these browser scripts sequentially for reliable results. Production browser scripts expect a current preview on port 4173.

## Remaining limits

- The supplied orange cat has finer detail than the simpler code-drawn animals. Its up/down walking still uses split, animated paws rather than dedicated full-body walk sheets. A matching replacement sprite atlas would improve exact stylistic uniformity; the original supplied artwork was kept.
- Named breeds and crop/flower varieties share base silhouettes and palette variations rather than unique illustrations for every name.
- Collision remains tile based. Ears, wings, tails and large sprites can extend over adjacent tiles as decorative artwork; the game does not use silhouette-sized physical hitboxes. Animals may share a tile, as before.
- Keyboard controls, reduced motion and touch-target sizes were checked, but the canvas still does not expose each creature as an individually focusable accessible control. These checks do not establish full accessibility compliance.
- Browser checks use desktop Chrome with simulated iPad dimensions/input. Physical iPad Safari, every possible furniture arrangement, and full crowding at the 200-entity save limit were not tested.
