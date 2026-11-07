# Autonomous improvement program — progress checkpoint

**Resume here.** Read this file, then the newest phase report.

## Environment
| Item | Value |
|---|---|
| Repo branch | `feat/phase1-design-tokens` (pushed to GitHub `mohammadali12345/Alsultan_website`) |
| Live theme | 143709175906 (t/21) |
| Dev theme | 166458294370 (t/22) |
| Store | s0fxf8-rf.myshopify.com / al-sultancosmetics.com |
| CLI | `shopify.cmd` (PowerShell). Always use `--only <file>`, never a whole-theme push. |

## Files that are not ours (never commit or deploy)
- `config/settings_data.json`
- `sections/main-page.liquid`
- `sections/newsletter.liquid`
- `snippets/header-drawer.liquid`
- `snippets/header-dropdown-menu.liquid`
- Perfume-builder / Create-Your-Perfume files
- `templates/page.create-your-perfume.json`
- `checkout-prep/`

**Note on `section-header.css`:** dev's copy has an extra perfume "Signature" CSS block that the repo and live don't have. When pushing that file to dev, merge onto dev's copy.

## Deployment and backup log
| Date | Phase | Commit | Backup theme | Files |
|---|---|---|---|---|
| 2026-10-27 | 7 | b62522f | 166671122530 | 5 (see `phase-7-performance.md`) |
| 2026-10-28 | 7.2, 8, 9 | 2f3e960, fc6db10, 51054f6 | 166679248994 | 10 (see `deploy-2026-10-28-phases-7.2-9.md`) |

## Phase checklist
- [x] Phase 7: deployed and verified (`phase-7-performance.md`)
- [x] Phase 7.1: third-party report (`phase-7.1-third-party.md`); every action needs owner approval
- [x] Phase 7.2: `2f3e960`, removed `body:has()`; style work −21–28% (`phase-7.2-mobile-performance.md`)
- [x] Phase 8: `fc6db10`, tablet overflow fix and 44px tap areas (`phase-8-mobile-ux-and-animation.md`)
- [x] Phase 8.1: audited; no measurable gain available, so no code change (same doc)
- [x] Phase 9: `51054f6`, empty headings and button names (`phase-9-seo-accessibility.md`)
- [x] Phase 9.1: audit and proposals P1–P6 (`phase-9.1-conversion-flow.md`)
- [x] Phase 10: final pass (`phase-10-final-report.md`)

## Deploy queue
Empty. Phases 7.2–9 were deployed on 2026-10-28; live equals `51054f6` for all 15 Phase 7–9 files.
Rollback for the latest deploy: publish backup 166679248994, or push the `b62522f` versions of the 10 files.

## Theme slots
18 themes, including the development theme. 3 redundant backups were deleted with owner approval (`theme-audit-2026-10-28.md`).

## Owner actions waiting
1. Delivery wording (Lebanon only vs worldwide) and "Security Payments" → "Secure payments" (`deploy-2026-10-28-phases-7.2-9.md`, section 5).
2. Footer e-mail menu item links to `/collections/victorias-secret`; change it to a `mailto:` link.
3. Re-upload the mobile hero slides at 1290 × 1720 (sources are 750 × 1000).
4. Phase 7.1 pixel and app decisions, and proposals P1–P6 (`phase-9.1-conversion-flow.md`).

## Perfume builder: LIVE (2026-10-29)

| Item | Value |
|---|---|
| Public page | https://al-sultancosmetics.com/pages/create-your-own-perfume (verified 200, V2 builder, variant and $35.00 rendered) |
| Product | Create Your Own Perfume 50ml, id 10356815495266, handle `create-your-own-perfume-50ml` |
| Variant | 50793173123170, $35.00, the only variant |
| Live theme | 143709175906 |
| Backups | 166728859746 (before launch), 166730465378 (before the CTA fix), **166739312738 (before the photo fix, verified identical to live, 443 files)**. Theme 166520291426 "AlSultan BACKUP 2026-10-22" was deleted with owner approval to free the slot (0 unique files per `theme-audit-2026-10-28.md`). The library is at 20/20 again: free a slot (owner approval) before the next deploy. |
| Commits | `c3b86f4` launch, `e1e1a46` homepage CTA V2, `5bcf302` deploy script, `7c8bef0` owner's bottle photo + open directly on step 1 (branch `feat/perfume-builder-atelier`) |
| Deploy tool | `docs/tools/deploy-launch.sh` (new files, homepage merge, BASE_COMMIT and OWN_SECTIONS checks) |

Live files:
- `assets/perfume-builder{.js,-notes.js,.css}`
- `assets/perfume-builder-photo-{1000,600}.webp` (owner's "Ribbed Amber Perfume Bottle" photo; used by the builder and the homepage CTA)
- `assets/perfume-builder-{glass,relief,liquid,bottle,cta-landscape,cta-desktop}.webp` (still on live, no longer referenced since `7c8bef0`)
- `snippets/perfume-builder.liquid`
- `sections/section-perfume-builder.liquid`, `sections/perfume-builder-product.liquid`, `sections/section-create-your-perfume-cta.liquid`
- `assets/section-create-your-perfume-cta.css`
- `templates/page.create-your-perfume.json`, `templates/product.perfume-builder.json`
- `templates/index.json` (CTA section only)

Cart line-item properties:
- Size, For, Personality, Notes (with tier), Intensity, Perfume name (optional), Creation reference
- No internal codes.

Photo-fix deploy (2026-10-29, `7c8bef0`, backup 166739312738), 7 files:
- `assets/perfume-builder.js`, `assets/perfume-builder.css`, `snippets/perfume-builder.liquid`
- `assets/perfume-builder-photo-1000.webp`, `assets/perfume-builder-photo-600.webp`
- `sections/section-create-your-perfume-cta.liquid`, `assets/section-create-your-perfume-cta.css`

The conflict check passed (live files equalled `5bcf302`). The post-deploy pull showed only these 7 files changed, each identical to the commit.

Live verification (no preview parameter):
- **`cart-test.js live`, mobile 8/8:** journey, $35.00 line with all 7 properties, cart page, quantity change, checkout handoff (not paid), product page redirect.
- **Desktop automated run:** blocked by Shopify's bot check (`/cart.js` returned the verification page), not bypassed.
- **Desktop in the in-app browser, on theme 143709175906:**
  - the homepage CTA click opens step 1 with no intro;
  - the full journey works;
  - the cart line is variant 50793173123170 at $35.00 with matching properties;
  - checkout opens ($35.00);
  - the cart was emptied afterwards.
- **Screenshots at 390 and 1440:** the photo is uncropped in the builder, the reveal and the homepage CTA, with no horizontal overflow.
- **Regression:** home, a collection, `/collections/all`, a product page, cart and search all return 200 on the live theme.
- **Tip:** the in-app browser had a stale dev preview cookie. Clear it with `/?preview_theme_id=` before live checks.

Open items as of 2026-10-29:
1. **Order details:** confirm on the first real order that the properties appear in the order admin for fulfilment. The staff New Order email is unchanged, by owner decision.

V2 scene restore with the ribbed bottle (2026-10-29), **deployed live after the user's approval**:
- **What happened:** `7c8bef0` replaced the whole V2 scene markup with a white photo card. The V2 CSS was still in place, but the JS and snippet no longer rendered: arch, plinth, plaque, shadows, caustic, ripple, reflection, liquid, relief, glass and sweep.
- **The fix:**
  - The V2 `Scene.html`, `pulse` and asset wiring are back, along with the reveal caption. The photo-card CSS is removed.
  - The bottle is rebuilt as V2 layers from the owner's photo with `docs/perfume-builder/tools/ribbed-bottle-layers.py`: `assets/perfume-builder-ribbed-{glass,relief,liquid,bottle}.webp`, 389×820.
  - Bottle proportions and the meniscus line now match the new bottle. The sweep mask uses the full bottle silhouette.
- **Unchanged:** the direct start on step 1, the page header with the price, ordering, and the homepage CTA (still the photo).
- **Tests on dev:** flow 23/23 (V2 layers present, no photo card), engine 22/22, cart 17/17.
- **Review media:** `review-media/perfume-builder-v2-ribbed-2026-10-29/`, with screenshots and MP4s showing 4 personalities, the note sweep, intensity, the engraved name and the reveal.
- **Deployed files:**
  - `assets/perfume-builder.js`, `assets/perfume-builder.css`, `snippets/perfume-builder.liquid`
  - the 4 `perfume-builder-ribbed-*.webp`

Live deploy of the V2 restore (2026-10-29, commit `96e608a`):
- **Backup:** 166740721762, verified identical to live (445 files).
- **Theme deleted:** 166589235298 "AlSultan BACKUP Live 2026-10-25 pre-phase4", with owner approval, to free the slot.
- **Conflict check:** passed (live equalled `7c8bef0`). Only the 7 files changed, each identical to the commit.

Live verification:
- **Scene on the public page:** served from `t/21`. All V2 layers load, the lighting changes for 4 personalities, the sweep and ripple fire, the name is engraved, the reveal fill plays, there are no errors and no overflow (390 and 1440).
- **`cart-test.js live`:** mobile 8/8. The desktop cart checks hit Shopify's bot check again; the desktop checkout handoff still passed.
- **Desktop in the in-app browser, on the live theme:**
  - the homepage CTA opens step 1 with the V2 scene and no photo card;
  - the full journey works;
  - the cart line is variant 50793173123170 at $35.00 with matching properties;
  - checkout opens at $40.00 ($35 + $5 shipping);
  - the cart was emptied.
- **Regression:** home, collections, a product page, the perfume product, cart and search all return 200 on the live theme. The homepage CTA is unchanged.

Rollback: publish 166740721762, or push the `7c8bef0` versions of the 3 code files.

Six-note blends (2026-11-03), **live and verified** (`docs/perfume-builder/deploy-2026-11-03-six-notes.md`):
- **Limit and copy:**
  - The limit is raised from 3 to 6. Customers choose 1–6 notes; the counter reads "x of 6 notes selected".
  - The tray has six slots, plus a balance line (Opening / Heart / Base counts).
  - A seventh pick is blocked with a visible message in the tray, a gentle nudge, and a screen-reader announcement.
  - A removed note fades out; picking again replaces it.
- **Engine** (`scoreNote`, `balance`), documented in the code:
  - The personality stays +3.
  - Pairings now add up to +4, family harmony up to +2.
  - A missing layer adds +1.5.
  - Silent balance adjustments: a layer with its share (2 of 6) −1, three or more −2; a family chosen twice −1; families with no known harmony and no pairing −0.5 each, up to −1.
  - The inventory is unchanged (29 notes).
  - Simulated six-note journeys: 4 recommendations at every step for every personality.
- **Mobile:**
  - The notes beside the small bottle become two compact names per row once there are more than three.
  - Slot names wrap; a soft hyphen splits long single words.
  - The reveal list is denser on mobile and two columns on desktop.
- **Cart:** the Notes property lists every note; the cart test checks all six in the cart and at checkout.
- **Tests on dev:** engine 30/30 (8 new), flow 24/24, cart 17/17 (mobile 6 notes, desktop 1 note).
- **Files to deploy:** `assets/perfume-builder.js`, `assets/perfume-builder.css`. Live currently equals `96e608a` for both (BASE_COMMIT=96e608a).

Six-note deploy: backup **166885490786** (449 files identical); deleted 166605848674 with owner approval (0 unique files); conflict check passed; only the 2 files changed. Live: cart 17/17, six-note journey, limit, remove/replace, V2 visuals and store regression verified.

## 2026-11-06 live deploys (see `audit-2026-11-05/deploy-live-2026-11-06.md`)
- **28-file November package, no Judge.me:**
  - backup **166964985954** (449 files identical);
  - deleted 166626328674 with owner approval.
- **Offer card text** (`snippets/als-trio-offer.liquid`, the terms line removed):
  - backup **166965641314** (456 files identical);
  - deleted 166644613218 with owner approval.
- **Live verified:**
  - Judge.me absent;
  - the card at 320–1350 px;
  - B2G1 and Refill Pair;
  - the reminder and checkout handoff;
  - six-note builder on mobile and desktop.
- **13-file dev improvement package:**
  - card, footer, Contact, search, 404, empty cart, product-page payment copy, sticky sold-out state, breadcrumb data, fonts;
  - backup **166992412770** (456 files identical);
  - deleted 166658375778 with owner approval (its 1 unique file archived in Git, `9ab6dbb`);
  - see `improvement-2026-11-06/deploy-live-2026-11-06-b.md`.
- **2026-11-07, Buy 2 Get 1:**
  - **Admin:** the per-order limit removed (owner-approved), so the offer repeats.
  - **Messaging deploy:** the cart reminder and FAQ, 3 files.
  - **Backup:** **167012499554** (457 files identical).
  - **Theme deleted:** 166671122530, with owner approval (0 unique files).
  - **Report:** `improvement-2026-11-06/b2g1-repeating-2026-11-07.md`.

- **2026-11-07, Phase 8 live deploy:**
  - **Files:** 9 (cards, Refill/Original labels, size prices, Refill Pair reminder, FAQ wording, builder layout shift).
  - **Backup:** **167016857698** (457 files identical).
  - **Theme deleted:** 166679248994, with owner approval (0 unique files).
  - **Report:** `phase8-2026-11-07/deploy-live-2026-11-07.md`.
  - **Third-party proposal:** `phase8-2026-11-07/third-party-proposal-2026-11-07.md` (nothing changed).

## Next exact action
Waiting for the owner's decisions on the third-party proposal (Google tag link, TikTok sources, Instafeed, OpenAI). The library is at 20/20 again; free a slot (owner approval) before any future deploy.
