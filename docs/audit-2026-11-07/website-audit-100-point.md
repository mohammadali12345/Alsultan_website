# Al Sultan Cosmetics: complete website audit and 100-point evaluation

**Site:** https://al-sultancosmetics.com, live theme 143709175906, checked on every test.

**Audit window:** 7–8 November 2026.

**Type:** read-only. No theme, Admin, product, app, tracking or discount changes. No orders. No commits. Every test cart was cleared.

**Author:** Claude. I also developed several of this site's recent features, so I scored from the evidence collected below and did not raise scores for my own work.

---

## A. Executive scorecard

| # | Category | Score /100 | Weight | Weighted contribution | Main weakness | Priority |
|---|---|---|---|---|---|---|
| 1 | Design and branding | 75 | 8% | 6.00 | Homepage hero text is baked into the image and crops badly; app widgets cover content | Medium |
| 2 | UX and navigation | 71 | 8% | 5.68 | 2 filters (price, collection) for 1,167 originals over 73 pages | High |
| 3 | Product catalog | 56 | 8% | 4.48 | No brand data (vendor is the store on 92.9%); 32% of products outside both product lines | High |
| 4 | Product images | 64 | 7% | 4.48 | 99.9% of products have one image; 27.5% have no alt text | Medium |
| 5 | SEO titles and metadata | 65 | 8% | 5.20 | 73.5% of titles over 60 characters; misspelled brand names; broken handles | High |
| 6 | Technical SEO | 76 | 8% | 6.08 | Wrong `brand` in product schema; 7 thin or stale pages and 2 empty collections indexable | Medium |
| 7 | Performance | 48 | 10% | 4.80 | Mobile LCP 5.1 s and TBT 1.1 s (medians), mostly third-party scripts | **Critical** |
| 8 | Functionality | 85 | 9% | 7.65 | Thin filters; 3 refill price errors; missing policy pages | Medium |
| 9 | Conversion optimisation | 61 | 8% | 4.88 | Measured 0.63% conversion; no reviews; no delivery fees or times before checkout | **Critical** |
| 10 | Mobile experience | 73 | 7% | 5.11 | Collection banner clipped under the header at 320–430 px; 3 floating widgets | High |
| 11 | Desktop experience | 74 | 3% | 2.22 | Cropped hero; single-image galleries | Low |
| 12 | Accessibility | 75 | 4% | 3.00 | 20 theme contrast failures; empty alt text | Medium |
| 13 | Security, privacy and trust | 64 | 4% | 2.56 | No shipping policy; contradictory refund policy; inconsistent claims | High |
| 14 | Marketing and analytics | 62 | 3% | 1.86 | 4 TikTok sources; Google loaded 3×; purchase tracking not verifiable | Medium |
| 15 | Perfume builder | 83 | 3% | 2.49 | Slowest page on mobile (LCP 7.8 s) | Low |
| 16 | Content and credibility | 50 | 2% | 1.00 | No shipping policy or FAQ; "EST. 1996" vs "over 10 years"; spelling | High |
| | **Overall (weighted)** | | **100%** | **67.49 → 67.5 / 100** | | |

**Calculation:** overall = Σ (category score × weight). For example, Performance contributes 48 × 0.10 = 4.80. The weights are the ones you specified and total 100%.

**Realistic achievable score after the roadmap (section F):** about **83 / 100**, with a likely range of 79–85.

### Categories with limited evidence
| Category | What isn't verified | Effect on the score |
|---|---|---|
| Performance | No real-user data (CrUX / INP): PageSpeed API quota exhausted, Shopify's Web performance report not reachable | Scored on lab data only |
| Technical SEO | Search Console not accessible: no indexing or ranking claims | That criterion excluded |
| Marketing and analytics | Purchase events and values (no orders allowed); whether TikTok events are duplicated (app pixels run in a sandbox) | Purchase criterion excluded |
| Functionality | Contact and newsletter forms not submitted (read-only rule) | Scored on structure only |
| Accessibility | No real screen reader used; cart-drawer focus trap not verified with the keyboard | Those parts scored lower, not higher |
| Builder | Physical engraving: the site has a "name" step, but no engraving is described | Criterion excluded |
| Content | Homepage counters (50,000+ orders, 82% repeat) can't be checked | Not counted as true |

---

## Method

### Scoring
- Each category has 8–17 explicit criteria, each scored 0–10 against the evidence listed.
- **Category score = mean of the scored criteria × 10, rounded.** There are no manual adjustments.
- Criteria marked **Not verified** are left out of the mean, not given full marks.

### Evidence collected (all in `evidence/`)
| Evidence | Scope | File |
|---|---|---|
| Catalog | **All 2,659 products**, all 63 collections, full membership of Original Package (1,167) and Refill Bottles (632) | `catalog-analysis.txt`, `catalog-products.csv` |
| SEO | **200 product pages** (stratified random: 80 refills, 120 single-size; seed 20261107), all 63 collection pages, 16 key pages; robots.txt and all 6 sitemaps | `seo-sample.csv`, `seo-analysis.txt` |
| Performance | Lighthouse 12.8.2: 7 pages × mobile and desktop × 3 runs; medians; 40 valid of 43 | `lighthouse-runs.json` |
| Layout | 9 page types × 8 widths (320, 375, 390, 430, 768, 1024, 1350, 1920): overflow, small text, small targets, sticky elements, screenshots; 70 of 72 loads valid | `layout-and-axe.json`, `screens/` |
| Accessibility | axe-core (WCAG 2.0 / 2.1 / 2.2 A and AA) on 9 page types at 390 and 1350 px, theme and app separated; keyboard tab order, modals, reduced motion | `layout-and-axe.json`, below |
| Functionality | Live carts: Buy 2 Get 1 with 3 / 6 / 9 items; Refill Pair with 2 / 3 / 4 / 6; quantity, remove, checkout handoff (no order) | Section 8 |
| Images | Data for all 2,662 images; visual contact sheet of 72 random products | `screens/product-image-contact-sheet-72.png` |
| Analytics | Admin Analytics (read-only): funnel and device split; Customer events; Google tag initiator trace | `shopify-analytics-readonly.txt`; `../phase8-2026-11-07/evidence/third-party-trace-2026-11-07.txt` |

---

## 1. Website design and branding: **75 / 100**

**Evidence:**
- **Screenshots:** 9 page types at 8 widths (`evidence/screens/<page>-<width>.png`), for example `home-390.png`, `home-1350.png`, `collection-390.png`, `collection-1920.png`, `pdpOriginal-390.png` and `pdpRefill-1350.png`.
- **Visual review:** the 72-product contact sheet.

| Criterion | Score | Evidence |
|---|---|---|
| Overall visual quality | 8 | Cohesive ivory, burgundy and antique gold palette; Cormorant serif headings with Jost body text. Cards, offer cards and the product page read as a boutique. |
| Premium appearance | 8 | Product page (`pdpRefill-1350.png`): generous whitespace, serif price, size buttons with prices. Offer cards are distinctive. |
| Brand identity | 8 | Consistent logo, marks and colour; the refill bottle with the gold emblem recurs in the imagery |
| Colour consistency | 9 | One palette across every page type |
| Typography and hierarchy | 8 | Clear scale. Eyebrows and the ticker are uppercase at 11 px with wide letter spacing: stylish, but small on phones. |
| Spacing and alignment | 7 | Generally good. At 1350 px, "Buy it now" sits below and to the right of the quantity box instead of aligning with Add to cart. |
| Image composition | 6 | **The homepage hero has its text baked into the image.** At 1350 px the "F" of "FOR YOUR EVERY" and the bottle label ("…SULTAN COSM") are cropped (`home-1350.png`). At 390 px the script line overlaps the headline. |
| Homepage layout | 7 | A logical story (collections → atelier → refill → best sellers → why us → numbers → reviews → brands → Instagram → newsletter). It is long on phones. |
| Collection layout | 7 | Strong banner and offer card at 768 px and up. **Clipped under the header at 320–430 px** (see §10). |
| Product page layout | 8 | Clear purchase block, scent pyramid, assurance strip. The eyebrow above every title reads "AL SULTAN COSMETICS", even on Dior's Sauvage. |
| Mobile design | 7 | Polished, but three floating app elements ("Contact us" pill, a badge bubble, a vertical "Share" tab) sit on top of content, including the product price at 390 px |
| Desktop design | 8 | Balanced at 1920 px (`collection-1920.png`) |
| Buttons and interactive elements | 8 | Consistent pill buttons and offer cards; focus rings visible on every focusable element |
| Animations and transitions | 8 | Restrained reveals; the builder's scene is the showpiece; reduced-motion respected by the theme |
| Footer and navigation | 7 | Clear desktop nav. The Shop menu is a flat list of 22 links mixing lines, gender and 13 brands. |
| Visual consistency | 7 | ALL CAPS product names ("LIBRE INTENSE -O", "SOL DE JANEIRO SET *4") clash with the refined serif styling |
| Compared with premium cosmetics stores | 6 | The art direction compares well; product imagery depth (one image), naming hygiene and the hero art fall short |

**Mean 7.47 → 75.**

**What prevents a higher score:** the hero artwork, the floating widgets and catalog naming.

**Achievable score:** 85, with a re-cut hero (live text over art), consolidated widgets and title case.

## 2. User experience and navigation: **71 / 100**

**Customer journeys tested on live:**
- home → collection → quick add → drawer → checkout;
- search "sauvage" → refill → size → add;
- predictive search;
- cart quantity changes and removal;
- 404 recovery.

| Criterion | Score | Evidence |
|---|---|---|
| Homepage usability | 7 | Clear entry points to the two lines and the builder. It's a long page (11 sections). |
| Navigation structure | 6 | Shop has 22 flat links. Two are tag-filtered URLs (`/collections/summer-feel-fresh/summer`, `/collections/qasida/qasida`). There's no brand index page. |
| Mobile menu | 7 | Works; numbered style; same flat list |
| Search | 8 | Results labelled Refill / Original; "Browse instead" links on empty results |
| Predictive search | 8 | Labels and prices; checked live with the real header search box |
| Product discovery | 5 | 1,167 originals across **73 pages of 16**. The brand quick-chips on collections help, but there's no brand, gender, size or scent-family filter. |
| Collection organisation | 5 | 860 products (32%) are in neither line. The "30 ml / 50 ml / 100 ml" collections are refills only, yet the Original Package chips link to them. 2 empty collections are live. |
| Filters and sorting | 5 | Sorting works. Filters: Collection and Price only. |
| Breadcrumbs | 7 | Visible on collections; none visible on product pages (schema exists) |
| Page hierarchy | 7 | One h1 per page |
| Accessibility of key actions | 8 | Sticky Add to cart on mobile; drawer opens on add |
| Steps to purchase | 9 | 3 taps from a card for single-size products (quick add → checkout in the drawer) |
| Mobile scrolling | 7 | Long pages. Floating widgets cover content as you scroll. |
| Empty and error states | 9 | Styled 404, empty cart with both offers, empty-search links |
| Journey clarity | 7 | Clear offer messaging. Refill vs Original only became obvious recently (labels); titles are identical. |
| Navigation consistency | 8 | Same header and footer everywhere |

**Mean 7.06 → 71.**

**Achievable score:** 84, with brand, gender, size and family filters (needs the catalog data in §3), automated collections for the 860 products, and visible product breadcrumbs.

## 3. Product catalog quality: **56 / 100**

**Evidence base:**
- **Full catalog, not a sample:** all **2,659 products**, read from the public catalog feed on 2026-11-07, 11 pages of 250.
- **Collections:** all **63**, with full membership read for Original Package (1,167) and Refill Bottles (632).
- **Files:** `evidence/catalog-analysis.txt` and `evidence/catalog-products.csv` (one row per product).

**How the score was calculated:** 11 criteria, each scored 0–10. The category score is the mean × 10.

| Criterion | Score | Evidence |
|---|---|---|
| Naming consistency | 3 | Titles use 3 styles: 1,853 ALL CAPS (69.7%), 729 mixed case, 77 "Brand - Name". The same product appears as "GUIDANCE 46 AMOUAGE" and "Amouage - Guidance 46". |
| Brand data | 2 | `vendor` is "Al Sultan Cosmetics" on 2,470 of 2,659 products (92.9%). Dior, Chanel and Tom Ford products therefore have no brand field. A recognisable brand name appears in only ~857 titles. |
| Descriptions | 7 | Median 1,162 characters, with notes, seasons and wearer. **311 are empty (11.7%):** 247 single-size and 64 refills, mostly the 58 oud refills. 13 groups of identical descriptions (27 products). |
| Types, tags, categories | 4 | `product_type` is empty on 587 (22.1%). It mixes scent families ("Floral Fruity") with business lines ("Original Package", "Refill", "Gift Set"). 654 products (24.6%) have no tags. 8 tags are duplicated by case ("Bergamot" / "bergamot"). |
| Variants and size naming | 6 | Refills are consistent (30 / 50 / 100 ml). The option name is "size" on 695 products and "Size" on 652. 84 values read "100ml" instead of "100 ml". **1,728 single-size products (85%) never state their size** in the title or the variant. |
| Pricing consistency | 8 | 628 of 631 refills follow $6 / $8 / $12; the 58 oud refills use a consistent $6 / $9 / $12 tier. **3 errors:** `lacoste-pour-elle-natural` 100 ml **$6** (cheaper than its 50 ml at $8); `lacoste-vert-m` and `la-colle-noir-dior` 30 ml at $8. |
| Availability | 9 | 2,569 available (96.6%). 90 sold out, 3 partly sold out; sold-out states display correctly. |
| Duplicates | 5 | 44 groups (88 products) share an identical title within the same kind, e.g. `gucci-intense-oud` / `gucci-guilty-men-copy`, `polo-black-o` / `polo-black-1`, `creed-himalaya` / `creed-himalaya-o`. 93 handles contain "copy". Two refills have broken handles: `/products/product` (Mkhlat ELEmirat) and `/products/whatsapp-image-2026-10-07-at-2-38-20-pm_ad37835d` (BDK Citrus Riviera). |
| Organisation and collections | 4 | **860 products (32%) are in neither Original Package nor Refill.** 56 of them have the type "Original Package" (e.g. `original-dg-king-edp-intense`, `original-le-labo-bergamote-22`), so Buy 2 Get 1 silently doesn't apply. 2 empty collections (`featured`, `mandatory-fees`). 52 of 63 collections have no image; 57 have no description. |
| Original vs Refill | 7 | Since 2026-11-07 the cards and predictive search label Refill / Original. Titles still don't differ (177 titles are shared by 362 products), and the 860 products outside both collections get no label. |
| Recommendations and cross-sell | 7 | Shopify recommendations return 8 relevant items (for `/products/sauvage-o`: the Sauvage refill, Eau Forte, Elixir…). There are no complementary or "pairs well with" blocks, and no bundles beyond the offers. |

**Mean 5.64 → 56.**

**Misspelled brand and product names** (these hurt on-site and Google search):

| Misspelling | Products | Should be |
|---|---|---|
| "TOMFORD" | 17 | Tom Ford |
| "MIYAKI" | 7 | Miyake |
| "IRRESISTBLE" | 7 | Irresistible |
| "BACARATE" / "BACCARATE" | 7 | Baccarat |

Single cases: "FRENCH AVENU", "FAHERNHEIT", "le Sel deausy issey miyaki".

**What prevents a higher score:**
- no structured brand;
- inconsistent capitalisation;
- a third of the catalog outside the two lines that drive the offers;
- unstated sizes for originals.

**Achievable score:** 82, after a cleanup in 3–4 working sessions (bulk CSV edit: vendor = brand, title case, sizes, types, collection rules).

## 4. Product images and media: **64 / 100**

**Evidence base:**
- **Image data for every product:** 2,662 images across 2,659 products.
- **Visual review:** a contact sheet of **72 randomly sampled** products (seeded) at `evidence/screens/product-image-contact-sheet-72.png`.
- **Alt text:** checked on the 200 sampled product pages.
- **Rendering:** the layout screenshots.

| Criterion | Score | Evidence |
|---|---|---|
| Coverage | 10 | 0 products without an image |
| Resolution | 9 | 6 featured images under 800 px, e.g. `princess-cinderella-bath-body-works` 375×500, `russian-leather-o` 375×500, `bath-body-works-moana-fine-fragrance-mist` 466×466. The rest are ≥ 800 px. |
| Consistency (background, crop, ratio) | 7 | 2,645 of 2,659 featured images are square, almost all on white. The product's scale varies widely: compare `fleur-narcotique-o`, `guerlain-cruel-gardenia-o` and `gris-montagne-rose-o` (small in frame) with `armaf-tag-women-o` (fills the frame). `creed-aventus-intense` is on a grey background. |
| Gallery depth | 2 | **2,656 products (99.9%) have exactly one image**, with no box, cap, scale or lifestyle shots |
| Formats and compression | 8 | 2,171 WebP (81.6%), 424 PNG, 66 JPG, 1 AVIF. Shopify's CDN converts formats on delivery. |
| Alt text | 5 | Main image alt is empty on **55 of 200 sampled products (27.5%)**. 255 of 600 images in the main content have empty alt. |
| Collection covers | 3 | 52 of 63 collections have no image |
| Accuracy | 7 | Refill images show the brand's bottle next to the Al Sultan refill bottle, which makes it clear what is delivered. Originals show bottle and box. A few catalog items (`secret-deodorant`) don't fit a perfume boutique's image style. |
| Homepage banners | see §1 / §10 | Two hero slides. Rendering at phone sizes is assessed in the layout section. |

**Mean 6.38 → 64**, over the 8 scored criteria. Homepage banners are scored under design (§1) and mobile (§10).

**Achievable score:** 80 (second images for the top 300 sellers, alt text, collection covers, a scale standard for new uploads).
## 5. SEO: product titles and metadata: **65 / 100**

**Evidence base:**
- **Products:** a stratified random sample of **200 product pages** (80 refills, 120 single-size; seed 20261107), each fetched as a real page.
- **Collections and pages:** all **63 collection pages** and **16 key pages**.
- **Catalog checks:** titles and handles from the full 2,659-product catalog.
- **Files:** `evidence/seo-sample.csv` and `evidence/seo-analysis.txt`.

| Criterion | Score | Evidence (sample of 200 products unless stated) |
|---|---|---|
| Presence | 10 | 200 / 200 have a `<title>` and a canonical; 199 / 200 have a meta description |
| Title length and form | 4 | Median 68 characters including " – Al Sultan Cosmetics". 147 (73.5%) are over 60 and 87 (43.5%) over 70, so Google will truncate them. A stray line break sits before the store suffix on every page (whitespace only). |
| Uniqueness | 8 | 0 duplicate titles in the sample. 23 products (11.5%) fall back to the same generic store description ("Premium perfumes and signature fragrances backed by 10+ years…"); all are products with empty descriptions, chiefly oud refills. |
| Description quality | 6 | Generated per product, with brand, family and notes (good). 33 (16.5%) have the grammar slip "a Amber Spicy fragrance" / "a Oriental…". 24 (12%) exceed 160 characters. |
| Keyword and brand targeting | 6 | Titles pair name + brand + notes ("Sauvage by Dior \| Aromatic Fresh Spicy Scent") (good). Catalog titles carry misspellings ("TOMFORD" ×17, "MIYAKI", "BACARATE") and the brand is missing from most product names. |
| Collection metadata | 5 | All 63 have a title and an auto-generated meta description ("Shop Afnan at Al Sultan Cosmetics: 36 products…"). 57 have no description copy on the page. 2 empty collections are indexable with "0 products" in their description. |
| URLs | 4 | 998 of 2,659 handles end in `-1`, `-2`, `-o` or `copy`. Two refills live at `/products/product` and `/products/whatsapp-image-2026-10-07-at-2-38-20-pm_ad37835d`. |
| Canonicals | 10 | 200 / 200 products, 63 / 63 collections and pages all self-canonical. Sorted collection URLs canonicalise to the plain collection. |
| Headings | 8 | Exactly one `<h1>` on every product and collection. The homepage `<h1>` is the logo link (its accessible name is the logo's alt text), not a keyword heading. |
| Image alt text | 5 | Main product image alt empty on 27.5% |
| Internal links | 6 | Menu, footer and breadcrumb data are fine. The main menu includes tag-filtered URLs (`/collections/summer-feel-fresh/summer`, `/collections/qasida/qasida`). There are no visible breadcrumbs on product pages. |

**Mean 6.55 → 65.**

**Duplicate meta description on pages:** home, About, Contact, the builder and every policy page share the same 124-character store description.

**Achievable score:** 85, after title templates of ≤ 60 characters, fixing the description template grammar, writing descriptions for the 311 empty products, renaming broken handles with redirects, and adding collection intro copy.

## 6. Technical SEO: **76 / 100**

**Evidence base:**
- `robots.txt`;
- the sitemap index and all 6 child sitemaps;
- 279 fetched pages (status, canonical, robots meta, structured data);
- all 31 header and footer links;
- product structured data inspected in full.

**Search Console:** not accessible, so it is **Not verified**. No claims about indexing or rankings are made.

| Criterion | Score | Evidence |
|---|---|---|
| Indexability and robots | 8 | Standard Shopify `robots.txt`: cart, checkout, sort and multi-filter URLs disallowed. No stray `noindex` on 279 pages. |
| XML sitemaps | 9 | All 2,659 products (3 files: 1,000 + 997 + 663), 63 collections, 7 pages and 1 blog, with image entries |
| Canonicals | 10 | Correct on every sampled URL |
| Structured data | 6 | Every product page has `Product` (single size, 72) or `ProductGroup` with per-variant `Product` and `Offer` (refills, 128), plus `BreadcrumbList` and `Organization`. **But `brand` is "Al Sultan Cosmetics" on every product** (it comes from `vendor`), even Dior's Sauvage. There's no `sku` (3,610 of 3,921 variants have none), no GTIN and no `aggregateRating` (reviews are off). |
| Duplicate and thin content | 4 | **Indexable thin pages:** `/collections/featured` and `/collections/mandatory-fees` (0 products); `/pages/about` beside `/pages/about-us`; `/pages/contact-us` (h1 "ContactUs") beside `/pages/contact`; `/pages/valentine-landing-page`; `/pages/search-results-page`; `/blogs/news` (no articles). 44 same-kind duplicate products. |
| Errors and redirects | 7 | Real 404s return status 404 with a styled page. All 31 header and footer links return 200. `/policies/shipping-policy` and `/pages/faq` are 404, and nothing links to them. |
| Pagination | 7 | `?page=2` is self-canonical with a "Page 2" title (fine). Original Package runs to 73 pages of 16; deep pages get little crawl value. |
| Mobile SEO | 8 | Responsive, with viewport meta; no horizontal overflow (see §10) |
| JavaScript rendering | 9 | Content, prices and structured data are in the server HTML |
| Search Console | Not verified | Not counted |

**Mean 7.56 → 76.**

**Achievable score:** 90 (brand in `vendor`, SKUs, unpublishing or redirecting the 7 thin pages and 2 empty collections, a shipping policy, review markup if reviews return).
## 7. Website performance: **48 / 100**

**Evidence base: lab data.** Lighthouse 12.8.2, run from this machine against live on 2026-11-07/08, 3 runs per page per device, median reported.
- **Mobile:** Lighthouse default throttling (slow 4G, 4× CPU).
- **Desktop:** the desktop preset.
- **Pages:** 7 (home, Original Package, Refill Bottles, original product `/products/sauvage-o`, refill product `/products/sauvage`, the builder, search "dior").
- **Excluded runs:** 3 of 43 failed (2 "no first paint", 1 Chrome interstitial, both caused by Shopify's bot check) and are left out. The two affected product pages have n = 2.
- **Raw data:** `evidence/lighthouse-runs.json`.

**Field data (real users): Not verified.**
- The PageSpeed Insights API's daily quota was exhausted, and there's no API key.
- Shopify's Web performance report wasn't reachable from Admin.
- **INP therefore has no measurement**; Lighthouse cannot measure INP.

### Mobile (97.6% of sessions): medians
| Page | Score | FCP | LCP | TBT | CLS | Speed Index | Weight | Requests |
|---|---|---|---|---|---|---|---|---|
| Home | 47 | 2.9 s | 5.5 s | 798 ms | 0.000 | 9.1 s | 2,596 KB | 189 |
| Original Package | 49 | 2.4 s | 4.8 s | 1,194 ms | 0.000 | 6.9 s | 2,105 KB | 189 |
| Refill Bottles | 52 | 2.4 s | 4.4 s | 1,129 ms | 0.000 | 7.2 s | 2,054 KB | 186 |
| Product (original) | 46 | 2.3 s | 5.1 s | 1,405 ms | 0.003 | 8.2 s | 2,349 KB | 208 |
| Product (refill) | 40 | 3.1 s | 6.2 s | 1,273 ms | 0.003 | 8.8 s | 2,154 KB | 190 |
| Perfume builder | 38 | 2.2 s | 7.8 s | 2,136 ms | 0.001 | 6.4 s | 2,099 KB | 156 |
| Search | 47 | 3.7 s | 4.3 s | 944 ms | 0.001 | 10.1 s | 1,971 KB | 185 |
| **Median across pages** | **47** | **2.4 s** | **5.1 s** | **1,129 ms** | **0.001** | **8.2 s** | **2,105 KB** | **189** |

### Desktop: medians
| Page | Score | LCP | TBT | CLS |
|---|---|---|---|---|
| Home | 71 | 2.6 s | 68 ms | 0.001 |
| Original Package | 72 | 2.6 s | 96 ms | 0.002 |
| Refill Bottles | 66 | 3.0 s | 98 ms | 0.002 |
| Product (original) | 88 | 1.2 s | 146 ms | 0.006 |
| Product (refill) | 75 | 1.9 s | 124 ms | 0.003 |
| Builder | 84 | 1.9 s | 88 ms | 0.001 |
| Search | 67 | 4.3 s | 38 ms | 0.003 |

### Where the weight and time go (home, mobile)
| Resource | Size | Requests |
|---|---|---|
| Scripts | 1,339 KB | 60 |
| Images | 775 KB | 28 |
| Fonts | 143 KB | 7 |
| Stylesheets | 63 KB | 39 |
| **Third-party total** | **1,158 KB** | **48** |

**Third-party main-thread time per mobile load** (Lighthouse median across 19 loads):

| Entity | Time |
|---|---|
| Google Tag Manager / gtag | 640 ms |
| Facebook | 589 ms |
| TikTok | 338 ms |
| Shopify (pixel manager, perf kit) | 128 ms |
| OpenAI | 104 ms |
| WhatsApp widget (carthike) | 19 ms |

The Phase 8 CPU profile (same day) measured the theme's own JavaScript at about 5% of script CPU.

**LCP elements:**
- **Home:** the hero image (`winter_-_mobile_jpg.jpg`).
- **Collections:** the PNG banners `Artboard_9.png` / `Artboard_11.png`.
- **Product pages:** the product image.
- **Builder:** the 3D stage `<div class="pb-scene">`, which paints after its script runs. That's why it has the slowest LCP.

### Scoring (mobile-weighted; desktop is 2.2% of sessions, reported but not averaged)
| Criterion | Score |
|---|---|
| Mobile Lighthouse (median 47) | 4.7 |
| LCP (5.1 s median; poor is over 4 s) | 3 |
| CLS (0.001) | 10 |
| TBT (1.1 s median; poor is over 600 ms) | 3 |
| FCP (2.4 s; "needs improvement") | 5 |
| Speed Index (8.2 s) | 3 |
| JavaScript processing (1.34 MB scripts; 9–16 s main-thread work at 4× CPU) | 3 |
| CSS and fonts (63 KB / 39 files; 143 KB fonts, self-hosted) | 7 |
| Image loading (hero and product images prioritised; collection banners are PNG) | 7 |
| Third-party / app overhead | 3 |
| Page weight and requests (≈ 2.1 MB / 189) | 4 |
| INP (field) | Not verified |

**Mean 4.79 → 48.**

**Largest verified bottlenecks:**
1. **Tracking scripts.** Google (3 library loads), Meta and TikTok together take about 1.6 s of main thread per mobile load.
2. **The builder's late LCP**, from its script-rendered scene.
3. **About 60 script requests per page**, from apps and pixels.

**Achievable score:** about 65 without removing marketing tools:
- one Google tag load;
- one TikTok source;
- Instafeed on the homepage only;
- an OpenAI decision;
- a static first frame for the builder stage.

Beyond that would need fewer pixels.
## 8. Functionality and reliability: **85 / 100**

**Evidence base:**
- **Live tests on 2026-11-07,** in a real browser (1366 px and 375 px) and in Playwright (Pixel 7 and 1350 px).
- **No orders were placed. Every test cart was cleared.**

| Function | Result | Score |
|---|---|---|
| Navigation | All 31 header and footer links return 200; the menu opens on mobile | 9 |
| Search and predictive search | Results with Refill / Original labels; suggestions on live; empty-search recovery links | 9 |
| Filters and sorting | Sorting works (price ascending puts $10 items first; descending puts Nafas $160 first). The price filter works (40–60 gives 130 of 1,167). **Only 2 filters exist** (Collection, Price). | 6 |
| Variants and stock | Sizes show prices; sold-out sizes are disabled and the available one is preselected (Azzaro Chrome) | 9 |
| Add to cart | Quick add (single size) and product page add both work; the drawer opens | 9 |
| Cart drawer and cart page | Quantity +, remove and set-to-0 all update the totals and announce "New estimated total" to screen readers. **Shopify splits a refill into two lines of quantity 1** when the Refill Pair applies to one unit, which looks like a duplicate line. | 8 |
| Discount maths | **Buy 2 Get 1:** 3 items $105 → $70; 6 items (mixed prices) $202 → $140; 9 items $309 → $212. **Refill Pair:** 2 refills $12 → $10; 3 $18 → $16; 4 $24 → $20; 6 $36 → $30. All correct and repeating. | 10 |
| Checkout handoff | Checkout shows $110 → $75 (cart total plus $5 shipping), matching the cart. No order placed. | 10 |
| Contact form | 4 labelled fields, email required, posts to Shopify `/contact`. **Not submitted** (read-only audit). | 8 (not submitted) |
| Newsletter | Email field with label, posts to `/contact#contact_form`. Not submitted. | 8 (not submitted) |
| WhatsApp | Two app widgets plus contact links to `wa.me` with the store number | 9 |
| Recommendations | `/recommendations/products` returns 8 relevant items | 9 |
| Error handling | Styled 404 with status 404 and search links | 9 |
| Data-driven defects | 3 refill price errors; 56 "Original Package" products without the offer; FAQ and shipping policy return 404 | 6 |

**Mean 8.50 → 85.**

**Not verified:** a completed purchase and order confirmation emails (no orders allowed).

## 9. Conversion rate optimisation: **61 / 100**

**Measured data** (Shopify Admin → Analytics, read-only, human sessions, Oct 8 – Nov 7, 2026):

| Step | Sessions | Share | Conversion from previous step |
|---|---|---|---|
| Visits | 68,056 | 100% | |
| Added to cart | 2,509 | 3.68% | |
| Reached checkout | 1,166 | 1.71% | 46.5% of cart sessions |
| Completed checkout | 434 | **0.63%** | **37.2%** of checkout sessions |

- **Mobile share:** 97.6% of sessions (last 7 days).
- **Orders outside this funnel:** orders taken by WhatsApp aren't in it, so true conversion is somewhat higher. That share is unknown.
- **Data caveat:** Shopify notes that session metrics changed on 21 Sep 2026.

**Best-practice assessment** (not measurements):

| Criterion | Score | Evidence |
|---|---|---|
| Purchase clarity on the product page | 7 | Price, size buttons with prices, offer note, prominent Add to cart, sticky bar on mobile. **Originals don't state their size**, and the label above the title reads "AL SULTAN COSMETICS" even on Dior's Sauvage. |
| Trust signals | 5 | Delivery across Lebanon, cash on delivery, Whish Pay, WhatsApp, "damaged? report within 2 days". **No customer reviews on product pages** (Judge.me is off). The homepage testimonials can't be checked. |
| Delivery information | 3 | **No shipping policy (404).** No delivery fee or time before checkout; the $5 fee first appears at checkout. |
| Payment information | 7 | COD and Whish Pay on every product page |
| Promotions | 8 | Two automatic, repeating offers, with clear cards and cart reminders that match the maths |
| Cart friction | 6 | Reminders and a clear total. Discount lines split into duplicate-looking rows. **Checkout completion is only 37%** (measured). |
| Mobile conversion flow | 7 | Quick add, drawer, sticky Add to cart, then checkout: 3 taps from a card |
| Search to purchase | 7 | Labels and predictive search; the filters are too thin for 2,659 products |
| Upsell and cross-sell | 6 | Recommendations and offer nudges; no complementary products or bundles |
| Customer confidence (policies) | 4 | The refund policy excludes "personal care & beauty products" and "sale or discounted items", which covers nearly the whole catalog, while also describing returns of unopened items. That is contradictory. |
| Pricing clarity | 8 | Prices per size; "From $6.00" on refill cards |
| Calls to action | 8 | Consistent across pages |
| Measured funnel outcome | 3 | Add to cart 3.68%, checkout completion 37.2%, conversion 0.63% (measured, Admin) |

**Mean 6.08 → 61** (13 criteria; the measured funnel is one criterion, so outcomes count, not just the checklist).

**Achievable score:** 78. Restoring reviews, publishing delivery fees and times, a clear returns rule and sizes on originals carry the most weight.

## 10. Mobile experience: **73 / 100**

**Evidence:**
- Playwright, Pixel 7 profile, at 320 / 375 / 390 / 430 px; 768 px tablet.
- 9 page types: home, Original Package, refill and original product pages, search, cart, builder, About, Contact.
- 45 loads, all valid.
- Screenshots: `evidence/screens/*-320.png` … `*-768.png`.
- Real usage: **97.6% of sessions are mobile** (Admin, last 7 days).

| Criterion | Score | Evidence |
|---|---|---|
| Responsiveness | 10 | **0 of 45 loads scroll horizontally** |
| Layout stability | 9 | Lighthouse CLS ≤ 0.003 on every page; builder fixed (0.001–0.009 live) |
| Text readability | 7 | Body text fine. The ticker and eyebrows are 11 px uppercase (93 small-text items on the homepage at 320–430 px). The builder bottle label at 6 px is decorative. |
| Button sizes | 7 | Main buttons ≥ 44 px. The hero slide buttons are 75–92 × **18 px**; card title links 21 px tall; "Next story" 91 × 16. |
| Touch interactions | 8 | Size buttons, quantity, drawer and quick add all work by tap |
| Navigation | 7 | Menu works; long flat list |
| Search | 8 | Predictive search works. On the search results page, the sticky "Filter and sort" button overlaps the open suggestions panel. |
| Filters | 6 | The mobile filter drawer works, with only 2 filters |
| Product cards | 8 | Labels, prices, choose-a-size links; 2-column grid |
| Product pages | 8 | Sticky Add to cart. **The WhatsApp "Contact us" pill and "Share" tab cover the price area at 390 px** (`pdpOriginal-390.png`). |
| Cart | 8 | Clear totals and reminders |
| Banners | 5 | **The collection banner title and "The Collection" label are clipped under the header at 320, 375, 390 and 430 px**, and the breadcrumb overlaps the bottle photo (`collection-320.png`, `collection-390.png`). Correct at 768 px. |
| Footer | 7 | Links all return 200. Not separately scored by screenshot. |
| Sticky elements | 5 | An 83 px header plus 3 floating app elements (`wa-popup-container` 48 px, chat bubble 39 px, share tab 70 px) on every page |
| Horizontal overflow | 10 | None |
| Mobile performance | 4 | Lighthouse mobile median 47 (§7) |

**Mean 7.31 → 73.**

**Achievable score:** 85 (banner offset fix, one WhatsApp element, 24 px+ slide controls, the performance work).

## 11. Desktop experience: **74 / 100**

**Evidence:** 1024, 1350 and 1920 px across 9 page types (25 valid loads; 2 blocked by the bot check, both covered at other widths).

| Criterion | Score | Evidence |
|---|---|---|
| Layout | 8 | Centred and well proportioned at 1920 px |
| Navigation | 7 | Clear. Nav labels are 10.8 px at 1024 px. |
| Product grids | 8 | 4 columns with filters in a sidebar |
| Search | 8 | As on mobile |
| Product galleries | 5 | One image per product, so the gallery has nothing to show |
| Cart | 8 | Drawer and page both work at 1366 px |
| Footer | 7 | Works; house style |
| Typography | 8 | Serif and sans pairing holds up at large sizes |
| Whitespace | 8 | Generous |
| Visual hierarchy | 8 | Price and Add to cart are prominent |
| Responsiveness | 9 | No overflow at 1024–1920 px |
| Hero | 5 | The text inside the hero image is cropped at 1350 px |
| Hover states | Not verified | Not systematically tested |

**Mean 7.42 → 74.** **Achievable score:** 84.

## 12. Accessibility: **75 / 100**

**Evidence:**
- **axe-core**, WCAG 2.0 / 2.1 / **2.2** A and AA rules, on 9 page types at 390 and 1350 px (17 valid page runs). Results are split into theme nodes and third-party app nodes.
- **Keyboard test:** 30 tab stops on the homepage, the search modal, and Add to cart on a product page.
- **Reduced motion:** run with `prefers-reduced-motion: reduce`.

**axe results: the only rule violated was `color-contrast`.** No missing labels, names, ARIA errors or landmark issues were reported.

| Where | Theme nodes | App nodes |
|---|---|---|
| Homepage at 390 px | 14 (video section CTA `.vss__cta-text`; product carousel `.pc__product-title` / `.pc__product-price`) | 2 (WhatsApp) |
| Homepage at 1350 px | 5 (`.vss__cta-text`, `.pc__index-label`, `.why-al-sultan__num`) | 2 |
| Contact at 390 px | 1 (breadcrumb current page) | 2 |
| Other pages | 0 | 2 each (WhatsApp button text) |
| **Total** | **20** | **34** |

| Criterion | Score | Evidence |
|---|---|---|
| Automated WCAG 2.2 AA | 7 | Only contrast failures; 20 theme nodes on 2 page types |
| Keyboard navigation | 8 | A skip link comes first. Every stop shows a focus ring. The duplicated marquee ticker creates 4 extra stops. |
| Screen-reader support | 7 | The cart live region announces "New estimated total: $45.00 USD" after a change. Not tested with a real screen reader. |
| Semantic HTML and headings | 8 | One `h1` on every page; the homepage `h1` is the logo |
| ARIA | 8 | Labelled quantity buttons ("Increase quantity for SAUVAGE"); `aria-disabled` on blocked builder notes |
| Forms | 9 | Contact and newsletter fields have labels |
| Focus states | 9 | Visible rings on all 30 stops tested |
| Colour contrast | 6 | 20 theme nodes; sold-out size buttons are faded (exempt as inactive) |
| Alt text | 5 | Main product image alt empty on 27.5% of the sample |
| Touch targets (WCAG 2.2, 2.5.8) | 7 | Slide controls 18 px tall; drawer close button 20 px wide |
| Reduced motion | 7 | Theme motion stops; remaining infinite animations are loading spinners and Instafeed media |
| Dynamic cart announcements | 9 | Live region verified |
| Modal behaviour | 7 | The search modal opens by keyboard, focuses its input and closes with Escape. Cart-drawer focus wasn't verified (the keyboard add didn't open the drawer in that automated session). |

**Mean 7.46 → 75.** **Achievable score:** 88 (fix 20 contrast nodes, alt text, 24 px targets, one ticker copy for assistive tech).

**Third-party issues, separated from the theme:** all 34 app nodes are the WhatsApp widgets' white text on green. They need the vendor or the widget settings.

## 13. Security, privacy and trust: **64 / 100**

**Scope:** non-invasive checks only. This is **not** a security assurance.

| Criterion | Score | Evidence |
|---|---|---|
| HTTPS and headers | 9 | Valid HTTPS; HSTS `max-age=7889238` (~91 days, without `includeSubDomains`); `X-Frame-Options: DENY`; `frame-ancestors 'none'`; `nosniff`; `upgrade-insecure-requests` |
| Exposed sensitive information | 9 | No keys or customer data in page source. The public catalog feed is standard Shopify. |
| Form security | 8 | Shopify-handled contact and newsletter forms (Shopify's built-in bot protection; not tested) |
| Privacy messaging | 6 | Privacy policy (709 words, updated 24 Jan 2026) and terms are present. No cookie banner was shown to a Lebanese visitor; behaviour for EU visitors is **Not verified**. |
| Third-party scripts | 5 | 9 app pixels, 5 app embeds and a hard-coded TikTok pixel |
| Payment trust | 7 | Shopify checkout, COD, Whish Pay |
| Contact information | 7 | Address (Beirut, Old Saida Road), phone, hours. The contact email is a Gmail address, not one on the store's domain. |
| Policies | 3 | **Shipping policy missing (404).** The refund policy contradicts itself. The contact page promises tracking numbers by email, which isn't verified for local cash-on-delivery delivery. |
| Consistency of claims | 4 | "EST. 1996" (homepage) vs "over 10 years of experience" (About). The homepage counter says "2,800+ products" against 2,659 in the catalog. "50,000+ orders" and "82% repeat customers" can't be checked. "100% Authentic Products" sits beside a 632-product refill line sold under designer fragrance names; the wording needs care, and legal review is advisable. |

**Mean 6.44 → 64.** **Achievable score:** 82.

## 14. Marketing and analytics: **62 / 100**

**Evidence:**
- the Phase 8 analytics capture and today's initiator trace (`docs/phase8-2026-11-07/evidence/`);
- Customer events in Admin (read-only);
- the funnel report.

| Criterion | Score | Evidence |
|---|---|---|
| Google Analytics, Ads and Merchant Center | 7 | One GA4 `page_view` per page, plus Merchant Center. The Google library loads 3× (the app pixel loads 2; the `GT-WP5SQVNF` tag reloads the GA4 one). |
| Meta | 8 | One PageView, plus ViewContent on product pages; server (CAPI) channel enabled in the app |
| TikTok | 4 | The theme pixel plus 3 TikTok apps (Nabu, Omega, TiXel). **Duplication is not verified** and is a risk. |
| Customer events | 6 | 9 app pixels, including Judge.me (app off), Snapchat, Klaviyo and OpenAI |
| Event duplication | 7 | No duplicate GA4 or Meta events measured. TikTok is unknown. |
| Purchase tracking and values | Not verified | No orders allowed |
| Newsletter capture | 6 | Footer form: "Subscribe our newsletter and get discount 10% off" (grammar); Klaviyo pixel installed |
| Instagram | 6 | Instafeed on the homepage; its script loads on every page |
| Third-party cost | 4 | Third parties dominate main-thread time (Phase 8: theme JS ≈ 5%) |
| Funnel and conversion reporting | 8 | Shopify funnel and device reports are populated and usable (§9) |

**Mean 6.22 → 62** (9 scored criteria; purchase tracking excluded as Not verified). **Achievable score:** 85.

## 15. Custom perfume builder: **83 / 100**

**Evidence:**
- live tests today: mobile (Playwright, Pixel 7) and desktop (1366 px in-app browser);
- Lighthouse runs (§7);
- earlier Phase 6–8 builder accessibility work.

| Criterion | Score | Evidence |
|---|---|---|
| Design | 9 | V2 scene, ribbed bottle, lighting; consistent with the brand |
| Six-step flow | 9 | For → Personality → Notes → Intensity → Name → Reveal |
| Personality and recommendations | 8 | Two personalities required; notes suggested per profile |
| Note selection and 6-note limit | 10 | 6 of 6; the 7th is blocked (every remaining note is `aria-disabled`) |
| Bottle visualisation and animation | 9 | Live bottle, liquid and notes. Layout shift on live is 0.001–0.009. |
| Engraving | Not verified | There's a "Perfume name" step, saved as a line property. No physical engraving is described on the site. |
| Pricing | 8 | $35 for 50 ml, shown on the final button |
| Cart integration | 10 | One line, $35, with all properties (Size, For, Personality, 6 Notes, Intensity, Name, Creation reference) |
| Mobile usability | 8 | Full flow works on a Pixel 7 |
| Performance | 4 | Lighthouse mobile (see §7): the heaviest page tested |
| Accessibility | 7 | Keyboard-reachable chips and buttons; axe results in §12 |
| Reliability | 9 | 0 page errors across 2 full runs |

**Mean 8.27 → 83** (11 scored criteria; engraving Not verified). **Achievable score:** 88.

## 16. Content and store credibility: **50 / 100**

| Criterion | Score | Evidence |
|---|---|---|
| About Us | 5 | 318 words. It says "over 10 years" while the homepage says "EST. 1996". It explains refills, but there are no people, photos of the shop, or founding story. |
| Contact | 7 | Address, phone, hours, form, WhatsApp. The intro copy is generic and mentions tracking emails. A second, older `/pages/contact-us` (h1 "ContactUs") is live. |
| FAQ | 2 | Written and deployed as a template, but **the page is not published** (`/pages/faq` returns 404). |
| Shipping policy | 0 | **Missing** (`/policies/shipping-policy` returns 404) |
| Returns policy | 4 | Present (370 words) but contradictory, as described in §9 |
| Product information | 7 | 88% have rich notes, seasons and wearer copy; 311 empty |
| Brand storytelling | 6 | Homepage sections (Atelier, Art of Refill, Why Al Sultan) are good. The claims don't agree with each other. |
| Spelling and grammar | 4 | Titles ("TOMFORD", "MIYAKI", "IRRESISTBLE", "FAHERNHEIT", "FRENCH AVENU"); "Subscribe our newsletter and get discount 10% off"; "a Amber" in 16.5% of meta descriptions |
| Promotional accuracy | 8 | The offer copy matches the cart maths |
| Delivery promises | 4 | "Fast delivery across Lebanon", with no times, fees or areas anywhere public |
| Support clarity | 8 | WhatsApp is everywhere |
| Trustworthiness | 5 | Unverifiable counters, the 1996 / 10-year conflict, "100% authentic" next to refills |

**Mean 5.0 → 50.** **Achievable score:** 85 (publish the FAQ and shipping policy, align the claims, fix spelling).

---

## C. Product and SEO audit: counts

| Measure | Count | Basis |
|---|---|---|
| Products examined (data) | **2,659** (100%) | Full public catalog |
| Product pages examined (rendered SEO) | **200** (7.5%; 80 refills, 120 single-size, stratified random) | Page fetch |
| Collections examined | **63** (100%); full membership for the 2 main lines | Data and page fetch |
| Images examined | **2,662** (data); **72** visually; **600** in-page alt attributes | |
| Missing SEO titles | 0 / 200 products; 0 / 63 collections | Sample / all |
| Duplicate SEO titles | 0 within the sample. Catalog: 177 product titles shared by 362 products (mostly intended Refill / Original pairs); **44 same-kind duplicate groups (88 products)** | |
| Missing meta descriptions | 1 / 200 products; 0 / 63 collections | |
| Duplicate meta descriptions | 23 / 200 products (11.5%) use the generic store text. The same text is on home, About, Contact, the builder and all policies. | |
| Overlong titles (over 60 characters) | 147 / 200 (73.5%); over 70: 87 (43.5%) | |
| Overlong descriptions (over 160) | 24 / 200 (12%) | |
| Grammar in generated descriptions | 33 / 200 (16.5%) "a Amber / a Oriental" | |
| Empty product descriptions | **311 / 2,659 (11.7%)** | Catalog |
| Identical descriptions | 13 groups, 27 products | Catalog |
| Poor product titles | 1,853 ALL CAPS (69.7%); 24 titles of 5 characters or fewer ("SI", "JOOP", "HAYA"…); misspelled brands: TOMFORD ×17, MIYAKI ×7, IRRESISTBLE ×7, BACARATE / BACCARATE ×7, FAHERNHEIT, FRENCH AVENU; visible suffixes ("LIBRE INTENSE -O", "SOL DE JANEIRO SET *4") | Catalog |
| Missing alt text | Main product image empty on 55 / 200 (27.5%); 255 / 600 main-content images | Sample |
| Missing product images | 0 | Catalog |
| Single-image products | 2,656 (99.9%) | Catalog |
| Low-resolution featured images (under 800 px) | 6 | Catalog |
| Variant naming | Option "size" ×695 vs "Size" ×652; "100ml" ×84 vs "100 ml" | Catalog |
| Pricing inconsistencies | 3 refills: `lacoste-pour-elle-natural` (100 ml $6 < 50 ml $8), `lacoste-vert-m` (30 ml $8), `la-colle-noir-dior` (30 ml $8). The 58 oud refills use a consistent $6 / $9 / $12 tier (not an error). | Catalog |
| Size not stated (single-size products) | 1,728 / 2,028 (85%) | Catalog |
| Brand field | Vendor = "Al Sultan Cosmetics" on 2,470 (92.9%) | Catalog |
| Product type empty | 587 (22.1%) | Catalog |
| Untagged products | 654 (24.6%); 8 case-duplicate tags | Catalog |
| Outside both lines | 860 (32%), of which 56 are typed "Original Package" | Full membership |
| Broken or odd handles | `/products/product`; `/products/whatsapp-image-2026-10-07-at-2-38-20-pm_ad37835d`; 93 containing "copy"; 998 with `-1 / -2 / -o / copy` suffixes | Catalog |
| Sold out | 90 (3.4%); 3 partly | Catalog |
| Collections without image or description | 52 / 63 without image; 57 / 63 without description copy; 2 empty | All |

---

## D. Verified problems, ranked (48)

Only verified problems are listed: 48, not padded to 50.

**Legend:**
- **Sev** = severity: C critical, H high, M medium, L low.
- **Impact columns** (customer, SEO, conversion): H high, M medium, L low, – none.
- **Diff.** = difficulty: E easy, M medium, H hard.
- **Effort** = rough hours.

| # | Problem (evidence) | Sev | Customer | SEO | Conversion | Diff. | Effort |
|---|---|---|---|---|---|---|---|
| 1 | Mobile LCP 5.1 s and TBT 1.1 s (medians, 7 pages); Lighthouse mobile 47 for a 97.6%-mobile audience | C | H | M | H | M | 8–16 h |
| 2 | Third-party scripts ≈ 1.6 s main thread per mobile load (Google 640 ms, Meta 589, TikTok 338); the Google library loads 3× | C | H | L | H | M | 4–8 h + approvals |
| 3 | No shipping policy (404); no delivery fee, time or area before checkout | C | H | M | H | E | 2 h (needs 5 facts) |
| 4 | No product reviews on the site (Judge.me off); trust on product pages relies on badges | H | H | M | H | M | Decision + 4 h |
| 5 | Measured funnel: add to cart 3.68%, checkout completion 37.2%, conversion 0.63% | H | H | – | H | H | Ongoing |
| 6 | 860 products (32%) outside both lines; 56 typed "Original Package" don't get Buy 2 Get 1 | H | H | M | H | M | 4–6 h |
| 7 | No brand data: vendor = store on 92.9%; schema `brand` wrong; product pages show "AL SULTAN COSMETICS" above designer names | H | M | H | M | M | 6–10 h (CSV) |
| 8 | Refund policy contradicts itself (beauty products and discounted items excluded, yet unopened returns described) | H | H | L | M | E | 1–2 h + owner |
| 9 | "100% Authentic Products" shown beside a 632-product refill line named after designer fragrances | H | M | L | M | E | Copy + legal review |
| 10 | Only 2 filters (Collection, Price) for 1,167 / 632-product collections over up to 73 pages | H | H | L | H | M | 6–10 h (after #7) |
| 11 | 1,728 single-size products (85%) don't state their size | H | H | M | M | M | 6–10 h |
| 12 | FAQ page not published (`/pages/faq` 404) | M | M | M | M | E | 0.5 h (Admin) |
| 13 | Inconsistent claims: "EST. 1996" vs "over 10 years"; "2,800+ products" vs 2,659; unverifiable 50,000+ / 82% | M | M | L | M | E | 1 h |
| 14 | Collection banner clipped under the header at 320–430 px; breadcrumb over the image | M | M | L | M | E | 1–2 h |
| 15 | Homepage hero text baked into the image and cropped on desktop and phone | M | M | L | M | M | 3–5 h (design) |
| 16 | Three floating app elements cover content, including the product price at 390 px | M | M | – | M | E | 1 h (app settings) |
| 17 | 73.5% of product SEO titles over 60 characters | M | L | H | L | E | 2 h (template) |
| 18 | Misspelled brand names in titles (TOMFORD ×17, MIYAKI ×7, IRRESISTBLE ×7, BACARATE ×7, …) | M | M | H | M | E | 2 h |
| 19 | 311 empty descriptions (11.7%), so generic meta descriptions | M | M | H | M | M | 8–20 h (copy) |
| 20 | 44 same-kind duplicate products (88) | M | M | M | L | M | 3 h |
| 21 | 3 refill price errors (`lacoste-pour-elle-natural` 100 ml $6, etc.) | M | M | – | M | E | 0.25 h |
| 22 | Broken handles `/products/product` and `/products/whatsapp-image-…` | M | L | M | L | E | 0.5 h + redirects |
| 23 | 7 thin or stale indexable pages (`/pages/about`, `/pages/contact-us`, valentine, search-results-page, `/blogs/news`, …) | M | L | M | L | E | 1 h |
| 24 | 99.9% of products have a single image | M | M | L | M | H | Ongoing |
| 25 | 27.5% of main product images have empty alt text | M | L | M | – | E | 2 h (bulk) |
| 26 | 20 theme colour-contrast failures (homepage carousel and video section, "Why" numbers, contact breadcrumb) | M | M | – | L | E | 1–2 h |
| 27 | Builder mobile LCP 7.8 s, TBT 2.1 s | M | M | L | M | M | 4–6 h |
| 28 | TikTok: theme pixel + 3 TikTok apps; duplication unverified | M | – | – | M (data) | E | 1 h check |
| 29 | Instafeed script on every page (used only on the homepage) | M | L | – | L | M | Vendor / decision |
| 30 | 16.5% of generated meta descriptions say "a Amber / a Oriental" | L | L | M | – | E | 0.5 h |
| 31 | Same generic meta description on home, About, Contact, builder and policies | L | – | M | – | E | 1 h |
| 32 | 2 empty collections indexable ("0 products" in the description) | L | L | M | – | E | 0.25 h |
| 33 | 52 / 63 collections without image; 57 without intro copy | L | L | M | L | M | 4–8 h |
| 34 | Tag-filtered URLs in the main menu | L | L | L | – | E | 0.25 h |
| 35 | Shopify splits a refill into two quantity-1 lines when Refill Pair applies | L | M | – | L | M | Investigate |
| 36 | Size chips on Original Package link to refill-only size collections; "30 ML" vs "30 ml" | L | M | L | L | E | 0.5 h |
| 37 | 69.7% ALL CAPS titles; visible "-O" and "*4" suffixes in names | L | M | L | L | M | 3 h (CSV) |
| 38 | `product_type` empty on 22.1% and mixes families with lines; 24.6% untagged | L | L | L | – | M | 4 h |
| 39 | Variant option "size" vs "Size"; "100ml" vs "100 ml" | L | L | – | – | E | 1 h |
| 40 | 6 featured images under 800 px | L | L | – | L | E | 1 h |
| 41 | Newsletter copy: "Subscribe our newsletter and get discount 10% off" | L | L | – | L | E | 0.1 h |
| 42 | Contact page promises email tracking numbers (unverified for local cash-on-delivery delivery); Gmail contact address | L | L | – | L | E | 0.5 h |
| 43 | No visible breadcrumbs on product pages | L | L | L | – | E | 1 h |
| 44 | Search results page (mobile): sticky "Filter and sort" over open suggestions | L | L | – | L | E | 0.5 h |
| 45 | Hero slide controls 18 px tall; drawer close 20 px wide (WCAG 2.2 target size) | L | L | – | – | E | 0.5 h |
| 46 | Ticker duplicated for the marquee adds 4 keyboard stops | L | L | – | – | E | 0.5 h |
| 47 | Judge.me pixel still active in Customer events while the app is off | L | – | – | – | E | 0.1 h |
| 48 | HSTS 91 days without `includeSubDomains` (Shopify-managed) | L | – | – | – | – | n/a |

---

## E. Improvement roadmap

### Quick wins (1–2 days in total; little risk)
| Step | Fixes | Effort | Dependency |
|---|---|---|---|
| Publish the FAQ | #12 | 0.5 h | Approval |
| Publish a shipping policy (once 5 facts are confirmed) | #3 | 2 h | Owner facts |
| Rewrite the refund policy into one clear rule | #8 | 2 h | Owner decision |
| Align claims (founding year, product count) and soften "100% authentic" next to refills | #9, #13 | 1 h | Owner, legal |
| Fix 3 refill prices, 2 broken handles (with redirects), 6 brand misspellings in bulk | #18, #21, #22 | 3 h | Approval |
| Unpublish or redirect 7 stale pages and 2 empty collections; fix menu tag URLs | #23, #32, #34 | 1.5 h | Approval |
| Fix collection banner offset on phones; 20 contrast nodes; 24 px slide controls | #14, #26, #45 | 3 h | Dev theme first |
| Fix meta templates: "a/an", ≤ 60-character product titles, unique page descriptions | #17, #30, #31 | 3 h | |
| One WhatsApp element instead of three | #16 | 1 h | App settings |

### High-impact fixes (1–3 weeks)
| Step | Fixes | Effort | Dependency |
|---|---|---|---|
| Third-party plan (proposal already written): one Google tag load, one TikTok source, Instafeed decision, OpenAI decision | #2, #28, #29 | 4–8 h | Owner and Google account access |
| Catalog CSV cleanup: vendor = brand, title case, sizes on originals, types, tags | #7, #11, #37, #38, #39 | 2–3 days | Bulk export and import, owner review |
| Collection rules: put the 860 products in a line; decide Buy 2 Get 1 eligibility for the 56 | #6 | 4–6 h | Owner decision (discount scope is the owner's call) |
| Filters: brand, gender, size, scent family (Search & Discovery) | #10 | 1 day | Catalog cleanup |
| Reviews: decide on Judge.me (moderation audit exists) or another source | #4 | Decision + 1 day | Owner |
| Delivery fee and time shown on the product page and in the cart | #3, #5 | 0.5 day | Shipping facts |

### Medium term (1–2 months)
| Step | Fixes | Effort | Dependency |
|---|---|---|---|
| Re-cut the homepage hero as live text over art, with phone and desktop crops | #15 | 1 day | Design assets |
| Builder: static first frame for the stage so LCP isn't script-bound | #27 | 1 day | Keep the V2 design |
| Write the 311 empty descriptions (oud refills first) | #19 | 2–4 days | Copy |
| Alt text in bulk; collection images and intro copy | #25, #33 | 1–2 days | |
| Merge or redirect the 44 duplicate groups | #20 | 0.5 day | Owner |

### Long term (quarter)
- **Second images** (box, cap, scale, lifestyle) for the top 300 sellers (#24).
- **Measure and iterate on the checkout drop-off** (#5): delivery transparency, payment options, WhatsApp checkout handoff.
- **Real-user performance monitoring:** CrUX API key or Shopify Web performance, then a quarterly re-benchmark.

---

## F. Before and after potential

**Current: 67.5 / 100. Estimated after the roadmap: about 83 / 100** (each category at its stated achievable score, same weights). Likely range: **79–85**.

| Category | Now | After | Main lever |
|---|---|---|---|
| Design | 75 | 85 | Hero, widgets, title case |
| UX | 71 | 84 | Filters, collections, breadcrumbs |
| Catalog | 56 | 82 | CSV cleanup |
| Images | 64 | 80 | Alt text, covers, second images |
| SEO metadata | 65 | 85 | Templates, descriptions, handles |
| Technical SEO | 76 | 90 | Brand schema, thin pages |
| Performance | 48 | 65 | Third parties, builder |
| Functionality | 85 | 92 | Filters, data fixes, policies |
| CRO | 61 | 78 | Reviews, delivery info, returns rule |
| Mobile | 73 | 85 | Banner, widgets, performance |
| Desktop | 74 | 84 | Hero, galleries |
| Accessibility | 75 | 88 | Contrast, alt text, targets |
| Security and trust | 64 | 82 | Policies, claims |
| Marketing | 62 | 85 | Tag cleanup, TikTok, verification |
| Builder | 83 | 88 | First-frame LCP |
| Content | 50 | 85 | FAQ, shipping, claims, spelling |

**Assumptions and uncertainty:**
- **Performance tops out around 65 while all current marketing pixels stay.** Shopify's own scripts and Meta and TikTok set a floor; going higher means removing tools, which is a business decision.
- **The CRO estimate assumes reviews return.** Without reviews, about 72.
- **Catalog and SEO gains depend on the bulk CSV work being done carefully.** Handle changes need redirects.
- **No conversion-rate improvement is promised.** The measured 0.63% should be re-measured over at least 30 days after changes. WhatsApp orders are outside this funnel.

---

## G. Evidence index (`docs/audit-2026-11-07/evidence/`)
| File | Contents |
|---|---|
| `catalog-analysis.txt` | Every catalog count in this report, with examples |
| `catalog-products.csv` | One row per product (2,659): handle, title, vendor, type, variants and prices, availability, image size, description length, tags, published date |
| `seo-sample.csv` / `seo-analysis.txt` | 279 fetched URLs: status, title, description, canonical, h1, structured data, main-image alt |
| `lighthouse-runs.json` | All 43 Lighthouse runs (40 valid) with metrics, third-party breakdown and resource summary |
| `layout-and-axe.json` | 72 width × page records: overflow, small text, small targets, sticky elements, page errors, axe results split into theme and app |
| `screens/` | 70 screenshots (`<page>-<width>.png`) and `product-image-contact-sheet-72.png` |
| `shopify-analytics-readonly.txt` | Funnel and device split from Admin |
| `../../phase8-2026-11-07/evidence/third-party-trace-2026-11-07.txt` | Google tag initiators, web pixels, app embeds, Customer events |

**Structured-data validation method:**
- JSON-LD on 279 URLs was parsed in the browser: all parsed as valid JSON, and types were tallied.
- Product and ProductGroup fields were inspected in full on `/products/sauvage`.
- Google's Rich Results Test was **not** run, because it is an external tool needing an interactive session.

**Nothing in this audit changed the site.** Read-only Admin pages were viewed; no settings were saved; no orders were placed; test carts were cleared.
