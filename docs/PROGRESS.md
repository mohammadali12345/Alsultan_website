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
- [x] Phase 7.2: committed `2f3e960`, on dev, **deploy blocked by the 20-theme limit** (`phase-7.2-mobile-performance.md`)
- [ ] Phase 8: mobile UX refinement
- [ ] Phase 8.1: animation engine
- [ ] Phase 9: SEO and accessibility
- [ ] Phase 9.1: conversion flow
- [ ] Phase 10: final pass

## Deploy queue (tested on dev, waiting for a free theme slot for the backup)
| Commit | Phase | Files | Deploy command |
|---|---|---|---|
| 2f3e960 | 7.2 | 8 | `bash docs/tools/deploy.sh p72 b62522f 2f3e960 assets/als-boutique.css assets/als-boutique.js assets/als-pdp.css assets/section-main-product-premium.css assets/base.css sections/header.liquid layout/theme.liquid assets/als-collection.js` |

**Blocker:** the store is at Shopify's 20-theme limit. The owner must delete old unpublished themes (list in `phase-7.2-mobile-performance.md`).

## Next exact action
Phase 8: mobile UX audit at 320/375/390/430/768/1350 px on dev.
