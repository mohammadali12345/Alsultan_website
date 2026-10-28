# Create Your Own Perfume builder

Status (2026-10-28): **development theme only (166458294370). Not on the live theme.** Ordering is in **preview mode**: no product, price, cart or checkout connection exists.

Dev preview (no store page exists yet, so an alternate template is used):
https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370

## Files

| File | Role |
|---|---|
| `snippets/perfume-builder.liquid` | Markup: intro, journey, atelier stage, step panel, action dock. Loads the builder CSS/JS, so they load only on pages that render this snippet. |
| `sections/section-perfume-builder.liquid` | Section wrapper with theme-editor settings (unchanged). |
| `templates/page.create-your-perfume.json` | Page template containing the section (unchanged). |
| `assets/perfume-builder-notes.js` | **Reviewable metadata layer**: notes, families, harmony table, styles, pairings. |
| `assets/perfume-builder.js` | Engine, state, validation, history and refresh, rendering. |
| `assets/perfume-builder.css` | Styles; mood colours come from CSS variables set by the JS. |
| `assets/perfume-builder-bottle.webp` | Transparent cutout made from the owner's photo of the real bottle (265 × 532, 83 KB). |
| `docs/perfume-builder/raw-inventory.json` | Internal supplier catalogue (49 materials). **Not deployed**; see "Audit" below. |

## Audit of the existing builder (before this work)

The existing builder (commits e63636e and 4cb4996, plus uncommitted snippet, section and template files) was structurally sound: 6 steps, state, validation, transitions and a mobile/desktop progress UI. It was **extended, not rebuilt**.

Verified counts (from the code, not the brief):

- **49** raw materials in `RAW_INVENTORY`.
- **31** of them flagged customer-facing, which map to **29** customer notes (Rose = 2 materials, Sandalwood = 2).
- **18** hidden materials (aroma chemicals, solvent, Cade oil).
- 23 of the 49 have no supplier number. Every `availability` was the placeholder `"available"`. This is not real stock data.

| Area | Before | Now |
|---|---|---|
| Pricing | None (comment: "Do not invent pricing") | None. Still a commercial decision. |
| Formula ID | Random `AS-XXXXX` on click, never stored | Deterministic **creation reference** (same choices → same code); not stored anywhere |
| Cart / line items | `createPerfume()` returned `phase-3-pending` | Preview mode. `getLineItemProperties()` shows the shape a future cart call would send; it is not called. |
| Supplier data | **Shipped to every visitor's browser** (supplier numbers, hidden aroma chemicals) | Removed from the storefront; kept in `docs/` only |
| Recommendations | Style lists + pairing tables, no reasons; non-recommended notes muted to low contrast | Scored rules with a visible reason on every suggestion; no muting |
| Bottle | CSS-drawn placeholder bottle (not the real product) | Cutout of the real bottle photograph |
| Mobile action bar | `position: fixed` was broken: the shell's entrance animation left a transform that trapped it, so the bar scrolled with the page | Fixed. It is now a floating dock above the chat widget. |
| Back / refresh | Browser Back left the page; refresh lost everything | Browser Back/Forward walk the steps; refresh restores step and answers (session storage) |
| Dead code | Unused 3-stage pyramid CSS (~230 lines) and fake-bottle CSS | Removed (CSS 44 KB → about 50 KB including all new features) |

## Recommendation logic

Everything is deterministic: the same answers always give the same suggestions, in the same order. Rules live in `Engine.scoreNote()` in `perfume-builder.js`; the data lives in `perfume-builder-notes.js`.

For every note the customer has **not** chosen:

| Points | Rule | Reason shown to the customer |
|---|---|---|
| +3 | The note is in a chosen style's `notes` list (each style counts) | "Defines Floral & Elegant" |
| +2 | Classic pairing with a chosen note (`PAIRINGS`, either direction) | "Classic pairing with Bergamot" |
| +1 | Otherwise, its family harmonises (level 2 in `FAMILY_HARMONY`) with a chosen note's different family | "Woody harmonises with Bergamot" |
| +1 | The blend has notes but none in this note's tier (opening, heart or base) | "Gives your blend a lasting base" |

- **Recommended** = score ≥ 3. Recommended notes show first in their tier with a gold border and their top reason.
- **"Suggested for your blend"** = the 4 highest scores. Ties keep catalogue order. Each suggestion shows up to 2 reasons.
- Chosen notes are never scored, re-ordered or removed.
- **Changing an earlier answer never removes a note.** If a note was chosen under a different style and no longer defines a current style, the builder says so ("Bergamot was chosen with your earlier style. It stays in your blend…").

Advisory hints (never block Continue):

- 2+ notes and no base note → suggest woods, musk or amber for longevity.
- 3 notes all in one tier → suggest mixing tiers.
- Two notes from families with no harmony and no pairing → "Bold contrast… our perfumer will balance it."

Intensity suggestion (a badge only, never auto-selected), from the chosen notes' average `strength`:

- ≥ 2.3 → Balanced ("naturally rich").
- ≤ 1.3 with mostly fresh notes → Intense ("fresh notes fade sooner").
- Otherwise → Balanced ("versatile").

### Scent personality (the six bars)

`profile` per note = `[fresh, sweet, warm, floral, woody, strength]`, each 0–3.

- Notes are averaged with tier weights: opening 1, heart 1.15, base 1.3.
- With notes and styles chosen: 75 % notes + 25 % style profile. With only styles: the style profile.
- Intensity = 60 % chosen level (Soft 0.25 / Balanced 0.55 / Intense 0.9) + 40 % notes' strength.
- All values are shown 0–100. The headline ("Floral · Warm") is the two highest of the first five.

### Mood lighting

Each style has `mood: { light, tint, ink }`. The first chosen style sets the stage tint and main light; the second style sets the secondary light. Intensity sets the light's strength (`--pb-glow`). Colour changes animate over 0.9 s. With *reduce motion* on, there are no transitions or breathing animation.

The bottle is a semi-transparent cutout, so the coloured light genuinely shows through the glass. The bottle itself is never recoloured.

## Adding a note

1. Add the material to the internal catalogue (`docs/perfume-builder/raw-inventory.json`) if it is new, and note its `inv-NN` id.
2. In `assets/perfume-builder-notes.js` add one line to `NOTES`:
   ```js
   { id: 'oud', label: 'Oud', detail: 'Deep · resinous · regal', tier: 'base', family: 'woody',
     profile: [0, 0, 3, 0, 3, 3], sourceInventoryIds: ['inv-50'] },
   ```
   - `id`: lowercase-hyphen, unique, never renamed later (saved creations reference it).
   - `tier`: `top`, `heart` or `base`.
   - `family`: a key of `FAMILIES`. Add a new family there and in `FAMILY_HARMONY` if needed.
   - `profile`: `[fresh, sweet, warm, floral, woody, strength]`, 0–3 each.
3. Optional: add the id to any style's `notes` list and to `PAIRINGS` (opening → heart, heart → base).
4. Run `node docs/perfume-builder/tests/engine-test.js` (it checks that every referenced id exists and every profile is valid), then push the file to the **development** theme only.

To remove a note from sale: delete its line. Saved sessions that contain it drop it silently on load (only on load, since it no longer exists). Removing other references to it is up to the editor.

## Decisions still needed from the owner (commercial and manufacturing)

1. **Product and price.** Which Shopify product or variant is sold, and its price(s). Does price vary by intensity or bottle size?
2. **Bottle.** Size (ml) of the ribbed gold-cap bottle; is it the only bottle? (`DATA.ordering` and the copy say "Bottle size… being finalised".)
3. **Fulfilment.** Who composes each order from the 3 notes and the internal materials, lead time, and delivery area (Lebanon only?).
4. **Formula.** The builder collects a *profile*. The perfumer must define how notes and intensity map to real quantities, including the 18 hidden materials.
5. **Labels.** Is personalised naming offered? Character rules (Arabic is accepted now), length (18) and label print method. The tag is labelled "Label preview" and is not a print proof.
6. **Note metadata review.** The tier, family and profile values are editorial descriptions; the perfumer should confirm them.
7. **Page.** Create the page "Create your own perfume" (handle `create-your-own-perfume`, which the homepage CTA already links to) and assign template `page.create-your-perfume` once the template is live. Then delete the TEMP block in `sections/main-page.liquid` (not part of this work).
8. **Better photography (optional).** The cutout is made from a 960 × 1280 phone photo, so it is sharp at the sizes used (up to about 380 px wide) but not for full-screen zoom. A studio shot on plain white or black would allow a larger hero.
9. **Chat widget.** The WhatsApp chat app covers the bottom-right corner on mobile. The builder's action dock now sits above it; nothing in the app was changed.

## Turning ordering on (later, only with approval)

Set `DATA.ordering.enabled = true` only after decisions 1–4. Then implement `OrderHooks.createPerfume()` to POST `/cart/add.js` with the confirmed variant id and `properties: OrderHooks.getLineItemProperties()`. Properties starting with `_` are hidden from the customer at checkout.
