# Internal linking, navigation and hub plan (Phase 9C, 2026-11-10)

## Done on the development theme
| Change | Where | Effect |
|---|---|---|
| **"Shop by category" and "Shop by brand" (A–Z)** at the foot of every collection page | `snippets/als-collection-links.liquid` | Every collection now links to 10 main categories and 32 brand collections. Only existing collections with 3+ products are listed, and a page never links to itself. |
| Product breadcrumbs (Phase 9A, live) | product pages | Each product links up to Original Package, Refill Bottles or its collection |
| Collection meta description fallback | `layout/theme.liquid` | Rasasi and Lavern no longer have an empty meta description |
| Product schema brand | `sections/main-product.liquid` | The store name is no longer reported as the brand of designer products |

## BLOCKED FOR APPROVAL: needs Shopify Admin (navigation or collections)
| # | Proposal | Why | What changes |
|---|---|---|---|
| N1 | **Brands A–Z page** (`/pages/brands`): one page listing every brand collection, grouped by letter | A single crawlable hub for brand searches; the menu gets one "Brands" link instead of dozens | **Admin:** create the page. **Theme:** a `page.brands` template (can reuse the collection-links snippet). Ready on request. |
| N2 | **Arabic & Oud hub**: the menu item "Arabic & Oud" → `/collections/oud-perfume-refill` plus brand links (Lattafa, Assaf, Ibraq, Afnan, Armaf, Al Hambra, Rasasi, Ajmal, Swiss Arabian, French Avenue, Gissah) | The strategy's group 5 ("arabic perfume lebanon", "oud perfume lebanon") | **Admin:** a menu entry. Optionally, a smart collection "Arabic & Oud" by vendor once vendors are fixed. |
| N3 | **Gift Sets hub**: make `/collections/gift-set` the single gift destination | `gift-set` (99) and `offer-gift-sets` (9) overlap | **Admin:** keep both for now; add a "Gift Sets" link to the menu and footer. Consolidation is a separate decision (C2). |
| N4 | **Footer:** Brands A–Z, Arabic & Oud, Gift Sets, Refills, Original Package, FAQ (when published), Shipping (when published) | Site-wide internal links to the money pages | **Admin:** footer menu |
| N5 | **Main-menu tag URLs** (`/collections/qasida/qasida`, `/collections/summer-feel-fresh/summer`) → point them at the collection URLs | They are noindexed filter views (Phase 9A); menu links should reach indexable pages | **Admin:** 2 menu link edits |
| N6 | **Search & Discovery filters:** add Brand (vendor), Size and Gender after the vendor clean-up; drop the "Collection" filter that links to the refill-only size collections from Original Package | 1,167 originals over 73 pages with only price and collection filters | **Admin:** Search & Discovery app; depends on the product vendor fixes |
| N7 | **Homepage brand strip** linking the top 8 brand collections | Strong internal links from the strongest page | **Theme:** `templates/index.json` holds your dev-only homepage edits, so this waits until those are settled |

## Consolidation candidates (decide; nothing done)
| # | Collections | Suggestion |
|---|---|---|
| C1 | `assaf` (78), `lavern` (49), `laverne-assaf` (90), `new_lavern_assaf` (33) | Keep `assaf` and `lavern` as the brand pages. 301 `laverne-assaf` → `assaf`, and hide or rename `new_lavern_assaf`, whose title "New_Lavern_Assaf" is shown publicly. |
| C2 | `gift-set` (99), `offer-gift-sets` (9) | Keep `gift-set`. When the offer ends, 301 `offer-gift-sets` → `gift-set`. |
| C3 | `dior` (1 product) | Fill it with Dior products once vendors are fixed. Until then it's left out of the brand links. |
| C4 | `30-ml` / `50-ml` / `100-ml` | **Unchanged** (your instruction). Revisit after Search Console data. |

## Google Search Console
**Status:** no authorised Search Console access in this session, so no queries, impressions, CTR or indexing data were used. None is invented here.

**To connect:**
1. In Search Console, add a **Domain property** `al-sultancosmetics.com` (DNS TXT verification at the domain registrar), or a URL-prefix property verified with the Google tag already on the site.
2. Submit the sitemap `https://al-sultancosmetics.com/sitemap.xml`.
3. Give read access ("Restricted user") to the person doing the analysis, or export the Performance report (Queries and Pages, last 3 months) as CSV.

**Measurement framework (once connected):**

| Metric | Baseline | Review |
|---|---|---|
| Clicks, impressions, CTR, average position for the 8 priority keyword groups | Export on the connection day | Every 4 weeks |
| Indexed pages vs submitted (Pages report). The 10 noindexed URLs should drop out; nothing commercial should. | Connection day | 2 and 6 weeks |
| Collection landing pages: clicks per collection (the 23 rows in `collection-seo-recommendations.csv`) | Before applying any SEO title or description | 4 and 8 weeks after each batch |
| Rich results: Product and Breadcrumb validity (Enhancements) | Connection day | After each theme deploy |
| Core Web Vitals (mobile, field data) | Connection day | Monthly |

## Keyword groups → landing pages
| Group | Landing page | Status |
|---|---|---|
| 1 Lattafa perfumes Lebanon | `/collections/lattafa` | SEO title/description and intro drafted (CSV) |
| 2 Assaf perfumes Lebanon | `/collections/assaf` | Drafted; title capitalisation; consolidation C1 |
| 3 Ibraq perfumes Lebanon | `/collections/ibraq` | Drafted |
| 4 Afnan, Armaf, Al Hambra | 3 brand collections | Drafted. Al Hambra spelling needs your choice. |
| 5 Arabic & Oud perfumes Lebanon | `/collections/oud-perfume-refill` + hub N2 | Drafted. Blocked on the refill naming policy. |
| 6 Perfume gift sets Lebanon | `/collections/gift-set` | Drafted |
| 7 Original perfumes Lebanon | `/collections/original-package` | Drafted **without** "original/authentic" claims. Blocked on the authenticity decision. |
| 8 Refills / inspired perfumes | `/collections/refill-bottles` | Drafted. Blocked on naming approval. |

No doorway pages are proposed. Every target is an existing collection with real products.
