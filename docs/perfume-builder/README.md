# Create Your Own Perfume builder (V2: guided atelier)

Status (2026-10-28): **development theme only (166458294370). Not on the live theme.** Ordering is in **preview mode**: no product, price, cart or checkout connection exists.

Dev preview (no store page exists yet, so an alternate template is used):
https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370

## Files

| File | Role |
|---|---|
| `snippets/perfume-builder.liquid` | Markup: intro scene, progress, stage (scene + identity), step panel, action dock. Loads the builder CSS/JS/images, so they load only where this snippet renders. |
| `sections/section-perfume-builder.liquid` | Section wrapper with theme-editor settings (V2 default copy). |
| `templates/page.create-your-perfume.json` | Page template containing the section (V2 copy). |
| `assets/perfume-builder-notes.js` | **Reviewable metadata layer**: notes, families, harmony, styles (with scene palettes and plain wording), family tones, recipient tie-breaker, pairings. |
| `assets/perfume-builder.js` | Engine, state, validation, history and refresh, scene, rendering. |
| `assets/perfume-builder.css` | Styles. Scene colours are registered custom properties (`@property`), so lighting changes interpolate smoothly. |
| `assets/perfume-builder-glass.webp` | Real bottle glass, cap and base (from the owner's photo), with the liquid cavity cleared. 68 KB. |
| `assets/perfume-builder-relief.webp` | The real rib highlights and shadows inside the cavity, drawn over the liquid. 34 KB. |
| `assets/perfume-builder-liquid.webp` | Alpha mask for the liquid (cavity plus a faint tint in the thick base). 8 KB. |
| `assets/perfume-builder-bottle.webp` | V1 full glass cutout. Kept as the fallback for browsers without CSS masks. |
| `docs/perfume-builder/tools/bottle-layers.py` | Rebuilds all bottle layers from the source photo. |
| `docs/perfume-builder/raw-inventory.json` | Internal supplier catalogue (49 materials). **Not deployed.** |

## The customer journey (V2)

The six steps remain internally, but each screen asks for one thing:

1. **For** — three choices. A tap moves on automatically.
2. **Personality** — 8 cards with a short name ("Woody") and a colour swatch.
   - A tap relights the bottle scene (1.1 s) and shows a one-line story.
   - The page scrolls the lit bottle into view, then moves on to notes after about 2 s.
   - Tapping another card during that time changes the choice and restarts the timer.
3. **Notes** — "Let's build your woody fragrance".
   - **Recommended for you**: the 4 strongest suggestions, each with a reason.
   - **Your notes**: a 3-slot tray; tap a filled slot to remove it.
   - **Explore more notes**: all 29 notes in three groups, collapsed by default.
   - Each pick sends a light sweep through the glass and a ripple on the stone, shifts the light accent to that note's family colour, and updates the suggestions and the "Your fragrance is becoming…" words.
4. **Intensity** — Soft / Balanced / Intense as a radio group (arrow keys work), with one rule-based "Suggested" badge. It changes the liquid depth and light strength.
5. **Name** — optional. It updates the name card and the engraving on the stone plinth live.
6. **Reveal** — the liquid fills the bottle, the light rises, and the summary shows:
   - name, identity words and a one-sentence description;
   - the notes with family icons, and intensity;
   - an optional scent-profile disclosure;
   - "Change" links for each answer;
   - the creation reference;
   - ordering disabled, with a preview note.

Keyboard users are never auto-advanced: a click with `detail === 0` (Enter or Space) only selects. Focus moves to each new step's heading. With *reduce motion*, every animation and transition is effectively instant, but the journey works the same.

Only one personality can be chosen in V2. The engine still supports two, and saved V1 sessions with two styles keep them.

## The bottle scene: how it is made, and what is real

Source: the owner's photo `WhatsApp Image 2026-10-24 at 1.48.29 PM.jpeg` (960 × 1280). The bottle is not redrawn. `bottle-layers.py` produces:

1. **Glass layer.** A difference matte of the real photo against an inpainted background plate gives true semi-transparent glass with the photo's own reflections. The cap is fully opaque.
2. **Relief layer.** The real rib pattern inside the cavity (bright and dark detail from the photo), drawn over the liquid so the ribs stay crisp.
3. **Liquid mask.** The cavity shape traced from the photo: walls, the shoulder and the visible inner floor. It also adds a faint tint in the thick base, where real glass refracts the colour above it.

CSS then builds the set around the bottle:

- an arched plaster niche;
- a soft diagonal light;
- a stone plinth with a contact shadow and a skewed cast shadow;
- the liquid's coloured light pooling on the stone;
- a floor reflection;
- the engraved name.

All colours come from the chosen personality's `scene` palette.

**Honest limits**

- **The liquid is illustrative.** The photographed bottle is empty, and the colour follows the chosen style, not the real formula. Both the intro and the reveal say "Liquid colour is illustrative."
- **The set is a CSS composition.** It is not a photographed set and is not presented as product photography.
- **Source resolution.** The phone photo is sharp at the sizes used (about 380 px wide on desktop), but not for full-screen zoom. A studio photo of the bottle, empty and on a plain background, would let us rebuild the layers at a higher resolution with `bottle-layers.py`.
- **Reference image.** The amber-glass reference image mentioned in the V2 brief was not received, so the art direction followed its written description.

## Recommendation logic

Deterministic: the same answers always give the same suggestions in the same order. Rules live in `Engine.scoreNote()`; data lives in `perfume-builder-notes.js`.

For every note the customer has **not** chosen:

| Points | Rule | Reason shown |
|---|---|---|
| +3 | In the chosen style's `notes` list | "Suits your woody style" |
| +2 | Classic pairing with a chosen note (`PAIRINGS`, either direction) | "Pairs beautifully with Bergamot" |
| +1 | Otherwise, its family harmonises (level 2) with a chosen note's different family | "Blends well with Bergamot" |
| +1 | The blend has notes, but none in this note's tier | "Adds depth and a warm finish" / "Adds a bright opening" / "Adds a heart to your blend" |
| +0.5 | Recipient affinity (`RECIPIENT_AFFINITY`): For Her → floral, white floral, fruity; For Him → woody, aromatic, spice; For Everyone → none | *never shown* |

- **Recommended** = score ≥ 3. The recipient bonus only breaks ties: it can never make a note recommended on its own, and it is never shown as a reason.
- Ties keep catalogue order. Chosen notes are never scored, reordered or removed.
- **Changing an earlier answer never removes a note.** Notes chosen under a previous style stay, with a short explanation.

Advisory hints (one at a time; never block):

- No base note yet → "a base note… gives your fragrance depth".
- All three notes in one tier → suggest mixing tiers.
- Two notes from families with no harmony and no pairing → "bold contrast… our perfumer will balance it".

There are no longevity or concentration claims; the tests check this.

Intensity suggestion, from the chosen notes' average strength:

- ≥ 2.3 → Balanced ("naturally rich").
- ≤ 1.3 with fresh notes → Intense ("more noticeable").
- Otherwise → Balanced.

### Identity and description

- **Identity words**: the two strongest of fresh, sweet, warm, floral and woody, plus the style's own word ("Refined"). Choosing Intense makes the third word "Bold".
- **Description**: built from the notes by tier, e.g. "A woody, warm fragrance that opens with Bergamot, reveals Jasmine at its heart and settles on Sandalwood."
- **Scent profile** (six bars, optional): the V1 calculation, unchanged. Tier-weighted note profiles make up 75 % and the style prior 25 %; intensity is 60 % the chosen level plus 40 % the notes' strength.

### Scene lighting

`Engine.scene()` takes the style's `scene` palette:

- wall, light, liquid, liquid glow and accent colours;
- liquid opacity and beam strength.

It then makes two adjustments:

- The accent becomes the **last added note's family tone**.
- Liquid opacity and beam strength scale with intensity, capped at 1.

## Adding a note

1. If the material is new, add it to `docs/perfume-builder/raw-inventory.json` and note its `inv-NN` id.
2. In `assets/perfume-builder-notes.js`, add one line to `NOTES`:
   ```js
   { id: 'oud', label: 'Oud', detail: 'Deep · resinous · regal', tier: 'base', family: 'woody',
     profile: [0, 0, 3, 0, 3, 3], sourceInventoryIds: ['inv-50'] },
   ```
   - `id`: lowercase-hyphen, unique, never renamed later.
   - `tier`: `top`, `heart` or `base`.
   - `family`: a key of `FAMILIES`. A new family also needs entries in `FAMILY_HARMONY`, `FAMILY_TONES` and an icon in `GLYPHS` (perfume-builder.js).
   - `profile`: `[fresh, sweet, warm, floral, woody, strength]`, 0–3 each.
3. Optional: add the id to a style's `notes` list and to `PAIRINGS`.
4. Run `node docs/perfume-builder/tests/engine-test.js`, then push to the **development** theme only.

## Tests

- `docs/perfume-builder/tests/engine-test.js` (22 tests, no browser).
- `docs/perfume-builder/tests/flow-test.js` (22 browser tests against the dev preview). Set `PW` to the Playwright module and `CHROME` to a Chromium executable.
- `docs/perfume-builder/tests/demo-video.js` records the demo walkthroughs.

## Decisions still needed from the owner (commercial and manufacturing)

1. **Product and price.** Which variant is sold, and its price(s). Does price vary by intensity or size?
2. **Bottle size** (ml) of the ribbed gold-cap bottle.
3. **Fulfilment.** Who composes each order, lead time, delivery area.
4. **Formula.** How notes and intensity map to real quantities, including the 18 hidden materials.
5. **Personalised labels.** V2 says only that "Your name appears on your creation"; label printing is "to be confirmed by Al Sultan". The plinth engraving is part of the scene, not a promise.
6. **Note metadata review** by the perfumer: tiers, families, profiles, style lists and the recipient affinities.
7. **Liquid colours.** If the real perfumes have a known colour, the style palettes can match it.
8. **Page.** Create the page (handle `create-your-own-perfume`) and assign the template once it is live. Remove the TEMP block in `sections/main-page.liquid` (not part of this work).
9. **Photography (optional).** A studio photo of the empty bottle for a sharper scene.
10. **Chat widgets.** The WhatsApp button and "Share" tab overlap the edges on small phones. The builder's dock sits above them; the apps were not changed.

## Turning ordering on (later, only with approval)

1. Make decisions 1–4.
2. Set `DATA.ordering.enabled = true`.
3. Implement `OrderHooks.createPerfume()` to POST `/cart/add.js` with the confirmed variant id and `properties: OrderHooks.getLineItemProperties()`.
