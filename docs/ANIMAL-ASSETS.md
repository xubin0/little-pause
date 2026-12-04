# Animal artwork brief

Orange cats now use the Gemini reference and walking strip in `public/animals/orange-cat/`. The renderer hides the pink background, uses all six side-walk poses, and mirrors them for leftward walking. Front/back movement uses one stable body pose per direction with separately animated feet. Side frames share a common crop and scale to avoid jitter. Other coats and species still use animated pixel poses drawn in code. Dedicated front/back walk cycles can improve the orange cat next. Tap reactions currently need only a floating heart or a run away; the optional reaction sheets below are for future expansion. New files need explicit integration; dropping files into a folder does not automatically load them.

## What to make for each animal

Start with one orange cat, then use its approved design as the style reference for the other three animals. Finish one animal's walk cycle before generating all actions. Aim for original cozy farm-game pixel art with a consistent overhead three-quarter camera.

Use PNG with a genuinely transparent background. A drawn checkerboard is not transparency. Use a fixed 48 × 48 pixel cell, with the ground contact anchor at (24, 38), consistent scale and palette, and at least 2 pixels of clear margin around ears and tails. Keep the ground anchor fixed except for intentional airborne poses. No names, text, scenery, baked-in ground shadows, grid lines, or motion blur. Render crisp pixels with no smoothing.

| File per animal | Columns × rows | Sheet pixels | Frame order |
| --- | --- | --- | --- |
| idle.png | 4 × 4 | 192 × 192 | 4 subtle breathing / blink frames |
| walk.png | 6 × 4 | 288 × 192 | 6-frame seamless stepping loop |
| run.png | 6 × 4 | 288 × 192 | 6-frame faster gait |
| happy.png | 6 × 1 | 288 × 48 | Eyes close, lean into a pat, tail / ears respond, return to neutral |
| hop.png | 6 × 1 | 288 × 48 | Crouch, take off, rise, apex, descend, land |
| roll.png | 8 × 1 | 384 × 48 | Lean, flop, expose belly, wiggle, recover |

For idle, walk, and run: row 1 faces down, row 2 left, row 3 right, row 4 up. Reaction sheets face down. All rows depict the same individual animal. Separate front/back leg motion must be visible; frames must change the pose rather than translate the same drawing. All timing is controlled in the app, so animated GIFs and videos are unnecessary. A 96 × 96 transparent portrait per animal is optional; it can also be cropped from a front-facing idle pose.

Suggested deliverable folders: `cat-orange/`, `dog-maple/`, `rabbit-clover/`, `duck-puddle/`. Each contains the six named sheets. Additional coat variations can wait until the base animations work.

## Gemini prompt: approve the design first

> Design one original orange cat character for a cozy overhead pixel-art animal room game. Three-quarter top-down view, warm muted colors, readable eyes, four distinct paws, expressive ears and tail. True pixel art with crisp hard edges, no anti-aliasing. Make a character turnaround with front/down, left, right, and back/up views of exactly the same individual at the same scale. Plain solid magenta background for easy cleanup. No scenery, text, labels, accessories, or shadows. Treat each character as a 48 × 48 pixel sprite, ground anchor at (24, 38). Keep all extremities inside the cell.

## Gemini prompt: make one directional walk strip

Attach the approved character design each time. Generate one direction at a time; assembling four separate strips is easier to check than asking for a complete game atlas at once.

> Using the attached character as the exact visual reference, create a horizontal six-frame walking sprite strip facing RIGHT. Each frame has a 48 × 48 pixel cell, total strip 288 × 48 pixels. Show a seamless six-frame walk cycle: contact, down, passing, opposite contact, opposite down, opposite passing. Animate the front and rear paws in opposing phases, with small head/body motion and a responsive tail. Keep the character's ground anchor at (24, 38) in every cell. Preserve the same anatomy, markings, camera angle, palette, and size in all six frames. Crisp pixel art, no anti-aliasing, no blur, no text, no grid lines, no scene, no ground shadow. Use genuine alpha transparency if available; otherwise use uniform solid magenta #FF00FF with no gradients. Do not draw a checkerboard. Do not simply shift the same static pose across the cells.

Repeat for DOWN, LEFT, and UP, then request idle, run, happy, hop, and roll using the table's frame counts and action descriptions. For dogs use a visible wag and floppy ears; for rabbits preserve long ears and a hind-leg hop; for ducks use a webbed-foot waddle and folded wings.

## Before integration

AI output is a starting point. Verify actual image dimensions, transparency, alignment, unchanged anatomy/markings, all required directions, and a smooth loop. Generated strips may need cropping, nearest-neighbor resizing, background cleanup, or manual pixel edits in Aseprite, LibreSprite, or another pixel editor. Upscaled image dimensions do not automatically create a correctly aligned sprite sheet. Keep the original generated PNGs as well as any cleaned exports.

Gemini supports image generation and editing for eligible school accounts. Access and limits depend on the school's plan, administrator settings, region, and account eligibility. Check the Create image option on the signed-in account rather than assuming an education account includes a particular paid tier.

Official account guidance: https://support.google.com/gemini/answer/14620100
