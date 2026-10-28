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

## Perfume builder (branch `feat/perfume-builder-atelier`, 2026-10-28)
- V1 `854f6c0`, V2 guided atelier on top. Built and tested on the **dev theme only** (166458294370). Nothing published live. Ordering is in preview mode.
- Docs, recommendation rules, bottle-scene method and owner decisions: `docs/perfume-builder/README.md`.
- Dev files: `assets/perfume-builder.js`, `assets/perfume-builder-notes.js`, `assets/perfume-builder.css`, `assets/perfume-builder-{glass,relief,liquid,bottle}.webp`, `snippets/perfume-builder.liquid`, `sections/section-perfume-builder.liquid`, `templates/page.create-your-perfume.json`.
- Review media (not committed): `review-media/perfume-builder-v2-2026-10-28/` (MP4 demos, screenshots, test results).
- Gate: Stage A review → owner approval (Stage B) → only then live backup, conflict check, deploy, live regression, GitHub sync (Stage C).

## Next exact action
Wait for Stage A review of perfume builder V2, and for the owner's decisions above.
