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

## Phase checklist
- [x] Phase 7: deployed and verified (`phase-7-performance.md`)
- [x] Phase 7.1: third-party report (`phase-7.1-third-party.md`); every action needs owner approval
- [x] Phase 7.2: `2f3e960`, removed `body:has()`; style work −21–28% (`phase-7.2-mobile-performance.md`)
- [x] Phase 8: `fc6db10`, tablet overflow fix and 44px tap areas (`phase-8-mobile-ux-and-animation.md`)
- [x] Phase 8.1: audited; no measurable gain available, so no code change (same doc)
- [x] Phase 9: `51054f6`, empty headings and button names (`phase-9-seo-accessibility.md`)
- [x] Phase 9.1: audit and proposals P1–P6 (`phase-9.1-conversion-flow.md`)
- [x] Phase 10: final pass (`phase-10-final-report.md`)

## Deploy queue: tested on dev, NOT on live
All of it is blocked by Shopify's 20-theme limit: no slot for a fresh backup theme. Once the owner deletes old unpublished themes, deploy everything in one step (live currently equals `b62522f` for all 10 files):

```
bash docs/tools/deploy.sh p72-p9 b62522f 51054f6 assets/als-boutique.css assets/als-boutique.js assets/als-pdp.css assets/section-main-product-premium.css assets/base.css sections/header.liquid layout/theme.liquid assets/als-collection.js sections/custom-store-features.liquid sections/section_testimonials_slider.liquid
```

Then run the live regression suite (see `phase-7-performance.md`), push to GitHub, and log the backup ID here.
Rollback: publish the backup theme, or push the `b62522f` versions of the 10 files.

## Owner actions waiting
1. Delete old unpublished themes (list in `phase-7.2-mobile-performance.md`) to unblock deploys.
2. Fix the footer e-mail `@gmail.con` → `.com`.
3. Decide on the Phase 7.1 pixel and app items, and proposals P1–P6 in `phase-9.1-conversion-flow.md`.
4. Re-upload the mobile hero image at ≥1290 px wide.

## Next exact action
If a theme slot is free: run the deploy command above, then the live regression suite. Otherwise: wait for owner decisions.
