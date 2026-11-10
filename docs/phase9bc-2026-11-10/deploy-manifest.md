# Phase 9B/9C deployment manifest and rollback plan (prepared 2026-11-10, NOT deployed)

**Source:** branch `feat/phase9b-9c`, branched from `c09ced4` (the Phase 9A live state).

**Code commits:**
- `8272a35` Performance: cart and slideshow CSS
- `8a3b8da` Schema brand, variant names; collection heading order
- `0daf192` Compact phone collection banner
- `7cc101d` Delivery information component (off)
- `6c8feb0` Collection internal links
- `5298163` Collection meta description fallback

**Targets:**
- **Live:** theme 143709175906.
- **Development:** theme 166458294370. Every file below was pushed to dev and tested there.

## 1. Files (11)
**Live check (full pull, 2026-11-10):** live is unchanged since the Phase 9A deploy (459 files identical). Each existing file below is identical on live to `c09ced4`, so there are no conflicts and no unrelated changes.

| # | File | Live today | Change |
|---|---|---|---|
| 1 | `layout/theme.liquid` | = base | Cart-drawer look CSS non-blocking outside `/cart`; collection meta description fallback |
| 2 | `sections/announcement-bar.liquid` | = base | Slideshow CSS only when it's needed |
| 3 | `sections/main-product.liquid` | = base | Schema brand/variant names; renders the delivery info (off) |
| 4 | `sections/main-collection-product-grid.liquid` | = base | Hidden grid h2; renders the collection links |
| 5 | `sections/main-cart-footer.liquid` | = base | Renders the delivery info (off) |
| 6 | `snippets/cart-drawer.liquid` | = base | Renders the delivery info (off) |
| 7 | `snippets/als-delivery-info.liquid` | **new** | Delivery component |
| 8 | `snippets/als-collection-links.liquid` | **new** | Categories + brands A–Z |
| 9 | `assets/als-collection.css` | = base | Compact phone banner; link chips |
| 10 | `assets/als-boutique.css` | = base | Delivery component styles |
| 11 | `config/settings_schema.json` | = base | Adds a "Delivery information" settings group. **Default off.** |

**Never pushed** (the owner's files):
- `config/settings_data.json`
- `sections/main-page.liquid`
- `sections/newsletter.liquid`
- `snippets/header-drawer.liquid`
- `snippets/header-dropdown-menu.liquid`
- `templates/index.json`
- `assets/section-header.css`
- `checkout-prep/`
- `review-media/`
- `docs/`

**`settings_schema.json` note:**
- Pushing the schema adds the settings group only.
- Live `settings_data.json` is not touched, so the delivery component stays **off** on live until you fill it in under Theme settings › Delivery information.

## 2. Procedure (each step only after its approval)
1. **Theme slot:** the library is at 20 of 20. A fresh backup needs one old backup deleted, and its exact ID approved.
   - **Done 2026-11-10:** deleted `166739312738` "Backup-live-pre-photo-fix-2026-10-29" after the owner approved this exact ID. It was re-confirmed as unpublished. 0 unique files: 438 of its 443 files are in Git history, and the other 5 matched live.
   - **Fresh backup done 2026-11-10:** `167098744930` "Backup-live-pre-phase9b-2026-11-10". A full pull is identical to live (459 files, line endings ignored).
   - **Conflict re-check done 2026-11-10:** live is identical to the post-9A pull (459 files). The 9 existing files equal `c09ced4`, and the 2 new snippets are absent.
2. **Fresh backup:**
   - Run `shopify theme duplicate --theme 143709175906 --name Backup-live-pre-phase9b-YYYY-MM-DD`.
   - Verify it against a full live pull (`diff -rq`, line endings ignored).
3. **Conflict re-check:** pull the 11 paths from live. The 9 existing files must equal `c09ced4`, and the 2 snippets must be absent. **On any difference, stop.**
4. **Push:**
   - Stage with `git archive <HEAD> <11 files>` plus `config/settings_schema.json`, which is in the list anyway and tells the CLI this is a theme folder.
   - Run `shopify theme push --theme 143709175906 --only <each file> --nodelete --allow-live`.
5. **Push-back check:** a full live pull must differ from the pre-push pull in exactly these 11 paths, each byte-identical to the commit.

## 3. Rollback
- **File level (keeps the theme ID):**
  1. Push the `c09ced4` versions of the 9 existing files.
  2. Delete the 2 new snippets; once the sections are reverted nothing renders them.
  3. Reverting `settings_schema.json` removes the settings group; nothing else depends on it.
- **Whole theme:** publish the fresh backup.
- **Single change:** each commit is self-contained. For example, reverting only `assets/als-collection.css` restores the 560 px phone banner.

**Rollback triggers:**
- the cart drawer looks unstyled when opened;
- cart totals or discounts change;
- a theme JavaScript error appears;
- the structured data is invalid;
- a collection page loses its products or links;
- Lighthouse on live is worse than the backup on 2 of 3 pairs.

## 4. Post-deploy checklist (live; confirm the theme ID on every check)
**Cart CSS and slideshow CSS**
- [ ] **Home, collection and product pages:** `cart-premium.css`, `component-cart.css`, `component-totals.css` and `component-discounts.css` load with `media="print"` (non-blocking); `component-cart-drawer.css` and `component-price.css` stay blocking.
- [ ] **`/cart`:** all cart CSS is blocking.
- [ ] **Slideshow CSS:** absent on home and collection pages; present on product pages.

**Cart drawer and offers**
- [ ] **Drawer:** add to cart → the drawer opens fully styled (gold left border, offer reminder) on phone and desktop.
- [ ] **Offers:**

  | Offer | Before | After |
  |---|---|---|
  | 3 originals | $105 | $70 |
  | 6 mixed originals | $202 | $140 |
  | 2 refills | $12 | $10 |
  | 3 refills | $18 | $16 |

- [ ] **Checkout handoff:** the total matches the cart. No order.

**Structured data**
- [ ] **`/products/sauvage-o`:** JSON-LD valid; no `"brand":{"name":"Al Sultan Cosmetics"}`; no "Default Title".
- [ ] **Brand kept:** a product with a real vendor still has its brand.

**Collection pages**
- [ ] **Banner on phones (390 px):** heading block, then a 180 px photo band; no overlap; no sideways scroll.
- [ ] **Desktop banner:** unchanged.
- [ ] **Links:** "Shop by category" and "Shop by brand" at the foot of the page; no self-link; tap targets ≥ 44 px.
- [ ] **Meta descriptions:** `/collections/rasasi` and `/collections/lavern` have a non-empty meta description.
- [ ] **Headings:** h1 → h2 → card h3.

**Delivery information**
- [ ] **Off on live:** no `[data-als-delivery]` anywhere until you switch it on.

**Builder and errors**
- [ ] **Builder:** 6 steps, 6 notes, the 7th blocked; cart line properties intact.
- [ ] **Errors:** no theme `pageerror` at 390 and 1350 px.

**Tracking (observe only)**
- [ ] **Events:** Google, Meta and TikTok events each fire once, as before.

**Performance**
- [ ] **Lighthouse:** A/B on collection and product pages (3 pairs, live vs backup).
