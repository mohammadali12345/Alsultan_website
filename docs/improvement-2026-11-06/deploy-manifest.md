# Deployment manifest: 2026-11-06 improvements (dev → live)

**Status:** **deployed 2026-11-06** (backup 166992412770), see `deploy-live-2026-11-06-b.md`.

**Base:** live theme 143709175906 after commit `dcb6c24` (the 2026-11-06 live deploy).

**Conflict check (2026-11-06, read-only pull of live):**
- The 12 existing files are byte-identical to `dcb6c24`, line endings ignored.
- `snippets/als-breadcrumb-schema.liquid` is new.

## Files to push (13), each with `--only`
| File | Change | Commit |
|---|---|---|
| `assets/als-trio-offer.css` | Compact Original Package card on phones (emblem beside the headline) | `3620577` |
| `sections/section-create-your-perfume-cta.liquid` | Removes the duplicate Google Fonts request (Cormorant is self-hosted) | `ead1653` |
| `snippets/perfume-builder.liquid` | Same: 3 lines removed (2 preconnects and 1 stylesheet), replaced by a one-line note. Nothing visual. | `ead1653` |
| `snippets/als-breadcrumb-schema.liquid` (new) | BreadcrumbList JSON-LD for collections and products | `bb2a963` |
| `sections/header.liquid` | Organization JSON-LD: `url` is the shop; `sameAs` lists real profiles only | `bb2a963` |
| `layout/theme.liquid` | Renders the breadcrumb snippet; adds an `als-tpl-<template>` class on `<body>`; loads `cart-premium.css` once | `bb2a963`, `e94ed07`, `91e2245` |
| `sections/main-search.liquid` | "Browse instead" links when a search finds nothing | `9b0b41d` |
| `assets/als-boutique.css` | Single search result at normal card size; search and 404 recovery links; Contact banner on phones; footer house style | `9b0b41d`, `e94ed07`, `bb87efb` |
| `sections/main-404.liquid` | 404 in the house style, with search and links | `d1d0c13` |
| `sections/main-cart-items.liquid` | Empty cart: the two automatic offers | `870d7b2` |
| `assets/cart-premium.css` | Empty-cart styles | `870d7b2` |
| `snippets/product-premium-micro-trust.liquid` | "Cash on delivery / Or pay online with Whish Pay" | `6129b7c` |
| `sections/main-product.liquid` | The sticky Add to cart shows "Sold out" from the first paint | `1d1aa38` |

**Never pushed** (the owner's files): `config/settings_data.json`, `sections/main-page.liquid`, `sections/newsletter.liquid`, `snippets/header-drawer.liquid`, `snippets/header-dropdown-menu.liquid`, `checkout-prep/`, `review-media/`.

**Not part of this push:**
- **`templates/product.json`:** live keeps the no-reviews version; Judge.me stays off.
- **Judge.me embed:** stays off.
- **FAQ page:** the template is already live; the page itself is an Admin step.
- **Shipping policy:** waits for the business details.

## Procedure (the same as the 2026-11-06 deploys)
1. **Free a theme slot.** The library is at 20/20, so one must go. **Your approval of the exact theme ID is required.** The candidate is the oldest remaining backup, 166658375778 "Backup pre-Refill messaging (2026-10-27)". Check it the usual way (Git history plus the next backup) before asking.
2. **Back up live.** Duplicate the live theme, then verify every file against a fresh live pull.
3. **Re-run the conflict check** on these 13 files. Stop if any differs.
4. **Push** with `shopify theme push --theme 143709175906 --only <file> … --nodelete --allow-live`, then pull the files back and compare.
5. **Live tests:**
   - Original Package card at 320–1350 px.
   - Footer, Contact, empty search, 404 and empty cart.
   - Product page assurance and sticky bar.
   - Breadcrumb JSON-LD.
   - Cart discounts (B2G1, Refill Pair) and the cart reminders.
   - Checkout handoff (no order).
   - Six-note builder.
   - Judge.me absent.

## Rollback
- **Fastest:** publish the new backup theme.
- **File level:** push the `dcb6c24` versions of the 12 changed files, and delete `snippets/als-breadcrumb-schema.liquid`.
