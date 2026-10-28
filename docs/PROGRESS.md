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

## Perfume builder: PAUSED, waiting for owner review (2026-10-28)

**State:** V2 "guided atelier" is complete. **Stage A was approved by the user on 2026-10-28.** Development is paused until the store owner reviews the demo (Stage B). Resume from this exact version.

| Item | Value |
|---|---|
| Branch | `feat/perfume-builder-atelier` (on GitHub) |
| V2 commit | `ae459be` (V1 was `854f6c0`) |
| Dev preview | https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370 |
| Where it runs | **Dev theme 166458294370 only.** Live theme 143709175906 has none of the builder files. |
| Ordering | Preview mode (`DATA.ordering.enabled = false`). No product, price, cart or inventory changes. |

**Completed features (V2)**
- Real bottle from the owner's 24 Oct photo, split into glass, rib-relief and liquid-mask layers. Liquid colour is illustrative and labelled as such.
- CSS set: arch niche, stone plinth, contact shadow, light through the liquid, engraved name.
- Lighting per personality (8 palettes), interpolated smoothly. Note picks pulse light through the glass and tint the accent. Reduced motion is respected.
- Simplified journey: tap-to-advance recipient and personality; guided notes (4 explained recommendations, 3-slot tray, collapsed full list); intensity radio group; optional name; animated reveal.
- Live identity ("Woody · Warm · Refined") and description. The six-bar profile is optional.
- Deterministic engine kept (29 notes, 49-material catalogue in docs only, 18 hidden materials). Recipient is a tie-breaker only; no longevity claims.
- Browser Back/Forward, refresh restore, validation, keyboard and focus handling, floating mobile dock above the WhatsApp widget.
- Tests: 22 engine (`docs/perfume-builder/tests/engine-test.js`), 22 browser (`flow-test.js`).

**Files on the dev theme (all equal to `ae459be`)**
- `assets/perfume-builder.js`, `assets/perfume-builder-notes.js`, `assets/perfume-builder.css`
- `assets/perfume-builder-{glass,relief,liquid,bottle}.webp`
- `snippets/perfume-builder.liquid`, `sections/section-perfume-builder.liquid`, `templates/page.create-your-perfume.json`
- Also on dev from before (unchanged by this work): `sections/section-create-your-perfume-cta.liquid`, `assets/section-create-your-perfume-cta.css`, the TEMP block in `sections/main-page.liquid`, dev's `section-header.css` "Signature" block.

**Review media on this PC (not in Git, not on Shopify):** `review-media/perfume-builder-v2-2026-10-28/`
- `AlSultan-perfume-builder-V2-desktop.mp4` (1440×900, 1m25s, H.264)
- `AlSultan-perfume-builder-V2-mobile.mp4` (780×1688, 1m28s, H.264)
- `screenshots/` (63), `bottle-layers-source/` (source photos, PNG layers, scene prototype), `webm-originals/`, test results
- V1 media: `review-media/perfume-builder-2026-10-28/`

**Owner decisions outstanding** (details in `docs/perfume-builder/README.md`)
1. Product and price (does price vary by size or intensity?).
2. Bottle size (ml).
3. Fulfilment: who composes orders, lead time, delivery area.
4. Formula: how the profile maps to real quantities, including the hidden materials.
5. Personalised labels: offered or not, and the rules.
6. Perfumer review of the note metadata (tiers, families, profiles, style lists, recipient affinities).
7. Real liquid colours, if they should match the perfumes.
8. Create the page (handle `create-your-own-perfume`) and assign the template once it is live; remove the TEMP block in `main-page.liquid`.
9. Optional: a studio photo of the empty bottle for a sharper scene.

**How to resume**
1. `git checkout feat/perfume-builder-atelier` and confirm HEAD is `ae459be` or later. Read `docs/perfume-builder/README.md`.
2. Make the owner's requested changes and push **only** the builder files to dev with `shopify theme push --theme 166458294370 --only <file>`.
3. Re-run the tests:
   - `node docs/perfume-builder/tests/engine-test.js`
   - `PW=<playwright module> CHROME=<chrome.exe> node docs/perfume-builder/tests/flow-test.js`
   - Playwright and Chromium 1243 are under `%LOCALAPPDATA%/ms-playwright`.
4. Re-record if needed with `demo-video.js`, then convert to MP4 with `docs/perfume-builder/tools/to-mp4.ps1 -In x.webm -Out x.mp4 -Width W -Height H` (Windows Media Foundation, H.264). Record mobile at 390×844 and upscale while converting.
5. Rebuild the bottle layers with `python docs/perfume-builder/tools/bottle-layers.py <photo> <out>`, then convert to WebP.
6. **Stage C (only after the user explicitly approves publication):**
   - Make a verified live backup and run the conflict check with `docs/tools/deploy.sh`.
   - Deploy only the approved files, run the live regression tests and sync GitHub.
   - The store has 18 of 20 theme slots; the backup needs one.
   - The live theme needs the template and section files plus a page assigned to the template.

## Next exact action
Perfume builder: wait for the owner's review of the V2 demo (Stage B). Also wait for the owner's decisions listed above.
