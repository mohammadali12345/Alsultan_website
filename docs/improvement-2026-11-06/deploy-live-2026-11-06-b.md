# Live deployment, 2026-11-06 (second deploy): dev improvements (13 files)

**Live theme:** 143709175906 "AlSultan - Approved Homepage Redesign", https://al-sultancosmetics.com

**Approval:**
- **The deploy:** "Yes, proceed with preparing and deploying the 13 approved improvement files…"
- **The theme deletion:** approved separately, for the exact ID 166658375778.

## Safety steps
| Step | Result |
|---|---|
| Conflict check (before the backup) | All 12 existing files on live are identical to base `dcb6c24`; `snippets/als-breadcrumb-schema.liquid` is new. |
| Theme to delete: 166658375778 "Backup pre-Refill messaging (2026-10-27)" | Unpublished. Of its 425 files, **421** are in Git history and **3** are identical to backup 166671122530. **1 was unique**: `sections/header-group.json`, the pre-Refill countdown ticker. It was **archived byte-for-byte in Git first** (`9ab6dbb`, `docs/theme-archive/166658375778-…`), and deleted only after your approval. |
| **Fresh backup** | **166992412770** "Backup-live-pre-dev-improvements-2026-11-06": **456 / 456 files identical** to a fresh live pull (line endings ignored). |
| Final conflict check against that pull | 0 conflicts. |
| Push | Staging folder from `git archive HEAD` with exactly the 13 files; `--only` for each file, `--nodelete`. No owner files, and no `templates/product.json` (live keeps the no-reviews template). |
| Post-push check | All 13 files pulled back byte-identical. A full live pull against the backup shows **exactly these 13 files changed** (456 → 457 files, 1 new), nothing else. |

## Deployed files (13)
- `assets/als-boutique.css`
- `assets/als-trio-offer.css`
- `assets/cart-premium.css`
- `layout/theme.liquid`
- `sections/header.liquid`
- `sections/main-404.liquid`
- `sections/main-cart-items.liquid`
- `sections/main-product.liquid`
- `sections/main-search.liquid`
- `sections/section-create-your-perfume-cta.liquid`
- `snippets/als-breadcrumb-schema.liquid` (new)
- `snippets/perfume-builder.liquid`
- `snippets/product-premium-micro-trust.liquid`

## Live verification (in-app browser, each page confirmed as theme 143709175906)
**A testing note:** my test browser first had a leftover dev-theme preview cookie, so the first round of checks was served by the **dev** theme, which has Judge.me on. That was caught by reading `Shopify.theme.id`. I cleared the preview and redid every check on the live theme. All the results below are from live.

| Check | Result |
|---|---|
| Judge.me | 12 pages: **0 Judge.me elements** and 0 Judge.me network requests. The only text match is the Judge.me web pixel in Shopify's customer-events config, which the backup theme has too (unchanged). |
| Original Package card | 390 px: **357 × 174**, the emblem beside the headline, no restriction notes. 1350 px: 1210 × 150, row layout as before. |
| Refill card | Unchanged: 357 × 172 at 390, the same burgundy gradient and "Buy any 2 refill bottles & save $2". |
| Footer | 390: **925 px** (was 1,287), Jost. 1350: the 4-column layout is kept (390 px tall). |
| Contact (390) | The Cormorant title sits **below** the banner art (art bottom 565 px, title at 592 px). The footer mailto and tel links and the map title are intact. |
| Search | No results: 4 recovery links. |
| 404 | HTTP **404**, "This page has moved or no longer exists". |
| Empty cart | 2 offer cards. |
| Product pages | "Cash on delivery" assurance. Sticky bar: "Add to cart" normally; **"Sold out", disabled** on the sold-out product. BreadcrumbList, Organization and ProductGroup/Product data, all valid. |
| Structured data | BreadcrumbList on the collection and product pages. Organization uses the shop URL. |
| Google Fonts | 0 requests on all 12 pages. |
| Discounts, unchanged | 2 originals: none, reminder "Add 1 more…". 3 originals: **Buy 2 Get 1 −$35**. 2 refills: **Refill Pair −$2**. 3 originals + 2 refills: Buy 2 Get 1 only, with "Offers can't be combined". |
| **Checkout handoff** | A 5-item cart (Musk Al Tahara, Tom Ford Vanilla Sex, Black Opium, Sauvage, Kayali Vanille 28; $94.00) opened `/checkouts/cn/…/en-lb` with **all 5 products**, "Subtotal · 5 items $94.00", savings $35.00 and shipping $5.00. **No order was placed; nothing was entered.** |
| Six-note perfume builder | 390: all 6 steps; 4 recommendations; the personality lighting changes ("Dark & Mysterious"); 3 V2 bottle layers; 6 of 6 notes with the 7th blocked. Cart: 1 × "Create Your Own Perfume 50ml" at $35.00, with 6 notes, the name and a reference. 1350: step 1 renders, Cormorant is self-hosted, no overflow. |
| Overflow | 0 on every page checked. |
| Test carts | Cleared (0 items). |
| Screenshots | `live-results/live-card-390.png`, `live-card-1350.png`, `live-footer-390.png`, `live-contact-390.png` |

**Not changed:** discounts, prices, products, inventory, analytics and pixels, Judge.me settings, the FAQ and shipping policy (not published), and every other Admin setting.

## Rollback
- **Quickest:** publish backup **166992412770**.
- **File level:** push the `dcb6c24` versions of the 12 changed files, and delete `snippets/als-breadcrumb-schema.liquid`.

The theme library is at 20/20 again. Freeing a slot before the next deploy needs your approval.
