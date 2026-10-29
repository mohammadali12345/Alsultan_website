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
| Backups | 166728859746 (before launch), 166730465378 (before the CTA fix). The store is now at 20/20 theme slots, so delete an old backup before the next deploy (owner approval needed). |
| Commits | `c3b86f4` launch, `e1e1a46` homepage CTA V2, `5bcf302` deploy script (branch `feat/perfume-builder-atelier`) |
| Deploy tool | `docs/tools/deploy-launch.sh` (new files, homepage merge, BASE_COMMIT and OWN_SECTIONS checks) |

Live files:
- `assets/perfume-builder{.js,-notes.js,.css}`
- `assets/perfume-builder-{glass,relief,liquid,bottle,cta-landscape,cta-desktop}.webp`
- `snippets/perfume-builder.liquid`
- `sections/section-perfume-builder.liquid`, `sections/perfume-builder-product.liquid`, `sections/section-create-your-perfume-cta.liquid`
- `assets/section-create-your-perfume-cta.css`
- `templates/page.create-your-perfume.json`, `templates/product.perfume-builder.json`
- `templates/index.json` (CTA section only)

Cart line-item properties:
- Size, For, Personality, Notes (with tier), Intensity, Perfume name (optional), Creation reference
- No internal codes.

Open items as of 2026-10-29:
1. **Product template:** the product page still served the default template at the last check, so a plain bottle can be bought from `/products/create-your-own-perfume-50ml`. Fix: Products → Create Your Own Perfume 50ml → Theme template **perfume-builder** → Save. Then check that the product page redirects to the builder.
2. **Live cart test:** the cart flow was verified on the same store via the dev theme (mobile 8/8). A full automated cart run on the public page was not run; the user stopped it and confirmed the launch manually.
3. **Order details:** confirm on the first real order that the properties appear in the order admin for fulfilment.

## Next exact action
Perfume builder is live. Assign the product template (open item 1 above), then watch the first real order's properties.
