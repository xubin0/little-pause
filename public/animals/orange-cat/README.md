# Gemini orange cat

Original user-provided Gemini JPEGs, moved here from Downloads on 2026-11-10:

- `source-walk.jpeg` — six right-facing walking poses in one row.
- `source-reference.jpeg` — character turnaround and additional front poses.

The originals are unchanged. `src/game/catSprites.ts` keys out pink backgrounds at runtime, finds each pose's bounds, and normalizes it into a 48 × 48 canvas with a common ground anchor. Walking poses share one scale so their size does not change between frames. Pixi uses nearest-neighbor sampling.

Orange cats (coat 0, including legacy saves without a species field) use these assets in the room and portraits. Other coats and species retain their existing artwork. Leftward walking mirrors the supplied rightward cycle. Front/back movement keeps one consistent body pose and animates the feet separately. The side strip shares one crop and scale across all six frames to avoid recentering jitter. A full side cycle follows each tile of travel. Tap reactions are limited to a floating heart or running to a random reachable spot; the sprite never tilts, hops, or rolls on a tap. Dedicated hand-authored front/back walk sheets can replace the articulated feet later.

Both JPEGs are included in the offline service-worker cache. If loading fails, the room retains the procedural animal renderer. Do not replace these originals with files that use a different layout without updating the frame extraction code.
