# Al Sultan Cosmetics: development report, 2026-11-06

**Where the work stands:**
- **Theme:** dev theme 166458294370 only.
- **Git:** branch `feat/original-package-offer`, 11 commits after `dcb6c24` (see the deployment manifest).
- **Live:** nothing was deployed, and no theme was deleted.
- **Settings:** no discount, price, product, review or Admin setting was changed.

## 1. Status of the November 5 audit
| Audit item | Status |
|---|---|
| #1 About-page promises, #2 delivery wording, #3 perpetual countdown, #4 "Default Title", #12 footer e-mail, #13 gold contrast, #15 builder button names, #18 map title, E1 cart nudge, E2 product-page offer note, E3 FAQ template | **Live** (deploys of 2026-11-06) |
| #7 product-page main image | Already eager with `fetchpriority=high`. Checked again: no change needed. |
| #11 Contact heading over the banner art (phones) | **Fixed on dev** |
| E5 brand-styled footer | **Done on dev** (footer). The newsletter is your file, so it was left untouched. |
| E7 structured data | **Done on dev:** BreadcrumbList, plus clean Organization data |
| #5 third-party scripts, #6 mobile hero files, #8 reviews, #10 duplicate pages, #14 WELCOME-10, #16 SEO titles | **Need Admin or business decisions** (section 8) |
| #9 product-page footer jump | Fixed earlier (stability fix, live) |
| #17 login CLS | Not changed (classic accounts; minor) |

## 2. Improvements made today (all on dev)
| # | What was wrong | What changed | Files |
|---|---|---|---|
| 1 | The Original Package card was taller than the Refill card on phones, because the emblem was stacked above the text (221 px at 390). | Eyebrow on top, the headline with a smaller emblem beside it, the description below; one-line eyebrow at 320. **Height at 320 / 390 / 768 / 1350: 262 / 221 / 173 / 150 → 217 / 174 / 173 / 150** (Refill card: 193 / 172 / 148 / 148). Heading, copy, colours, animation and the Refill card are unchanged. The two removed notes stay removed. | `assets/als-trio-offer.css` |
| 2 | The homepage perfume banner and the builder loaded Cormorant from Google Fonts: render-blocking, although the theme self-hosts it. | Request removed. Verified: 0 Google Fonts requests, and the headings still render in Cormorant at 500/600. | `section-create-your-perfume-cta.liquid`, `perfume-builder.liquid` |
| 3 | There was no breadcrumb structured data. The Organization `url` was the current page, and `sameAs` held 9 entries including `""` and `"#"`. | BreadcrumbList (Home › collection › product). Organization now has the shop URL and the real Instagram and TikTok URLs, without tracking parameters. All JSON-LD parses; nothing is duplicated. | `snippets/als-breadcrumb-schema.liquid` (new), `sections/header.liquid`, `layout/theme.liquid` |
| 4 | A search with no results was a dead end (one sentence). A single result was stretched full width on phones, taller than the screen. | Added "Browse instead": Original Package, Refill bottles, Create your own perfume, Contact. A lone result keeps the normal card size (172 px). | `sections/main-search.liquid`, `assets/als-boutique.css` |
| 5 | The 404 page was plain Dawn (Poppins and one button). | House style: gold eyebrow, Cormorant headline, a labelled search box, the same recovery links, and Continue shopping. The page still returns HTTP 404 and has one H1. | `sections/main-404.liquid` |
| 6 | The empty cart was off-brand (a big Poppins heading). | Cormorant headings, plus the two automatic offers (same wording as the cards). The block is hidden whenever the cart has items. | `sections/main-cart-items.liquid`, `assets/cart-premium.css` |
| 7 | On phones, the Contact page title and breadcrumb sat on top of the "Leave your Mark" text baked into the banner image. | Phones only: the title sits below the art. This uses a new `als-tpl-*` body class, prefixed so it can't clash with Dawn's `.template-*` classes. `main-page.liquid` (your file) is untouched. | `layout/theme.liquid`, `assets/als-boutique.css` |
| 8 | The footer was **1,287 px** tall on phones (1.5 screens on every page), in bold Poppins on white. | Gold letter-spaced labels, Jost text, burgundy links with a gold hover, and an ivory ground with a gold hairline. On phones, the two link menus sit side by side, with aligned columns and 48 px tap rows. **Now 925 px.** Links and menus are unchanged. | `assets/als-boutique.css` |
| 9 | The product page said "Secure checkout / Protected payment at checkout" (vague). | "Cash on delivery / Or pay online with Whish Pay", the two methods offered at checkout (verified for the FAQ). | `snippets/product-premium-micro-trust.liquid` |
| 10 | On sold-out products the sticky Add to cart was rendered enabled until JS ran. | Rendered as "Sold out" and disabled from the first paint. | `sections/main-product.liquid` |
| 11 | `cart-premium.css` was included twice on the cart page. | Included once. | `layout/theme.liquid` |

## 3. Tests (dev theme)
**Rate limiting:** Shopify's bot check ("Just a moment…", 429) repeatedly blocked automated Playwright traffic today. Runs were spaced out. Where a run was blocked, the same check was done in the in-app browser. Each case is listed below; nothing is reported as passed without a real result.

| Test | Result |
|---|---|
| Regression (Playwright, 390 and 1350) | **42 / 49.** All of 390 px passed: home, ticker, menu, predictive search (21 results), Original Package (cards, offer card, filter, sort), price sort, the Refill card unchanged, variant switch, product page note, no Default Title, zoom, sticky bar, the Judge.me badge and widget (dev keeps reviews), the cart drawer reminder 2 → 1 on a quantity change, and checkout handoff. No overflow at 320–1350 on 6 pages, and 0 page errors. **The 7 failures:** 1 is a wrong test expectation (the drift rail is mobile-only, so "0 rails" at 1350 is correct); 3 are the 1350 cart steps blocked by the bot check (logged), plus their dependent steps. |
| Those 1350 cart steps, by hand (in-app browser, dev) | **Pass.** The drawer opens with the item; the reminder "Add 1 more Original Package item…" appears after +1; Check out opens the Shopify checkout (`/checkouts/cn/…/en-lb`). Nothing was entered and no order was placed. |
| Six-note perfume builder (in-app browser, dev, 390 and 1350) | **Pass at both widths.** All 6 steps; 4 recommendations; 6 of 6 notes with the 7th blocked; removing a note gives 5 of 6 and another can be added back; personality lighting is set (`--pb-light`); the 3 V2 bottle layers are present; the name is optional (tested with and without). The cart line is "Create Your Own Perfume 50ml", $35.00, with all 7 properties and 6 notes. One personality at a time is **by design** (code comment and step hint). Carts were cleared. |
| Accessibility (axe WCAG A/AA, 8 pages × 2 widths) | **0 theme violations** on Original Package, empty search, cart, Contact, 404 and the builder. Home: 16 contrast nodes, the same deliberate motion states as before (faded rail cards). The only findings elsewhere are vendor items: 2 contrast nodes on the WhatsApp app buttons, and the untitled iframes of Shopify's preview bar and web-pixel sandbox. The product page also has 1 `scrollable-region-focusable` node; its source wasn't identified, so it is listed under remaining issues. |
| Card, footer, Contact, search, 404, cart and product page, 320–1350 | Measured in the in-app browser (sizes above), with no overflow. Before/after screenshots are in `screens/`. |
| Discounts and prices | Not touched. The reminder texts match the rules Shopify applied in the cart (live check today: B2G1 −$35 on 3 originals, Refill Pair −$2 on 2 refills, no combining). |

## 4. Performance (lab, Pixel 7, 4× CPU, n = 3 per page, medians)
| Page | Live LCP | Dev LCP | Live FCP | Dev FCP | Blocking CSS (live → dev) | Google Fonts requests |
|---|---|---|---|---|---|---|
| Home | 1.20 s | 1.64 s | 1.00 s | 1.48 s | 46 → 45 | 1 → 0 |
| Original Package (control) | 1.41 s | 1.89 s | 0.84 s | 1.42 s | 52 → 52 | 0 → 0 |
| Product (Sauvage) | 1.54 s | 1.86 s | 1.04 s | 1.45 s | 53 → 56* | 0 → 0 |
| Perfume builder | 3.86 s | **2.69 s** | 0.76 s | 1.19 s | 36 → 35 | **1 → 0** |

**How to read this honestly:**
- **Dev preview is slower than live** by about 0.4–0.6 s at first paint on every page, including the control page I didn't change for speed. That is the cost of preview mode (myshopify domain, preview bar, uncached HTML), so absolute live-vs-dev numbers aren't comparable.
- **The builder page is the one verified improvement.** It got faster even though it carries that overhead (LCP −1.2 s median; dev runs 2.52–2.71 s, live 2.49–3.95 s). That matches the removed render-blocking Google Fonts request. The home page loses the same request, but its LCP element doesn't depend on it, so no gain is claimed there.
- **\*Product page:** dev includes Judge.me (25 more requests), so it isn't comparable.
- **Long-task time (TBT-like) is about 2.9–3.6 s at 4× CPU on both themes,** dominated by third-party scripts (audit #5). That needs your decisions (section 8). It can't be fixed in theme code without disabling tracking.

## 5. Mobile and desktop UX findings
- **Phones now:**
  - The offer card matches the Refill card's proportions.
  - The footer is 28% shorter.
  - The Contact page reads cleanly.
  - Dead ends (empty search, 404, empty cart) lead back into the store.
- **Desktop:** the same improvements; the card is unchanged in look at 1350 (150 px).
- **Mobile navigation drawer:** not changed. `snippets/header-drawer.liquid` and `header-dropdown-menu.liquid` have your uncommitted edits.

## 6. SEO and accessibility
- **Structured data:** breadcrumbs on all collection and product pages; Organization data fixed.
- **Product schema:** still Shopify's ProductGroup (not duplicated).
- **Canonicals:** checked, correct.
- **The new 404 and empty-search blocks:** labelled search, ≥44 px targets, visible focus rings, and the reduced-motion rule on the empty-cart cards.
- **Not done:** rewriting product SEO titles or descriptions (product data in Admin; needs a review of their current ranking value first).

## 7. Remaining issues
| Area | Issue | Why it remains |
|---|---|---|
| Third-party scripts | The Google tag loads 3×; Instafeed adds 64 KB on every page; Supachat's CSS loads twice. | These are Admin and app decisions (see `docs/audit-2026-11-05/third-party-scripts.md`). |
| Search engine | The nonsense query "zzqxv" returns 1 product. | That is Shopify's own search matching, not the theme. Check Search & Discovery synonyms. |
| Footer copy | "With over 10 years of experience…, leading providers of perfume" is unverifiable. | It's a business claim; I didn't change it. |
| `als-mobile-motion.css` / `.js` | 45 KB and 37 KB, also loaded on desktop. | Some of its rules apply to desktop, so splitting it needs a full rule-by-rule audit (not done; the risk isn't justified today). |
| Login page CLS | About 0.05 | Minor (classic customer accounts). |
| Product page accessibility | axe reports 1 `scrollable-region-focusable` node | Its source wasn't identified today (it may come from the Judge.me widget on dev). |

## 8. Shopify Admin actions that need your approval
1. **Deploy these 13 files.** Before that, approve deleting one exact backup theme to free a slot (see the manifest).
2. **Shipping policy:** confirm 5 items before it can be published:
   - Is there one flat fee across Lebanon? (The only fee seen was $5.00.) Is there a free-delivery threshold?
   - Delivery times, and whether Beirut and other regions differ.
   - The dispatch cut-off and weekend or holiday processing.
   - Whether the driver accepts USD only, or LBP too.
   - What happens when an item is out of stock after an order.
3. **FAQ page:** create a page with template `faq` and add it to the footer menu.
4. **Duplicate and empty pages:** `/pages/about`, `/pages/contact-us`, `/pages/valentine-landing-page`, `/pages/search-results-page`, `/blogs/news`. Unpublish or redirect them.
5. **Third-party scripts:**
   - keep one source of the Google tag;
   - decide on Instafeed (replace it with a native section?);
   - ask Supachat to fix its duplicate CSS.
6. **Mobile hero:** re-upload the slides at 1290 × 1720.
7. **Judge.me:** later and separate (moderation audit done; nothing enabled).

## 9. GitHub commits (branch `feat/original-package-offer`)
`3620577` card, `ead1653` fonts, `bb2a963` structured data, `9b0b41d` search, `d1d0c13` 404, `870d7b2` empty cart, `e94ed07` Contact, `bb87efb` footer, `6129b7c` payment copy, `1d1aa38` sticky sold-out, `91e2245` cart CSS, plus this report.

## 10. Files proposed for live
See `deploy-manifest.md`: 13 files, conflict-checked against live today.

## 11. Ratings (out of 10; previous ratings from the 5 November audit)
| Area | Nov 5 | Now (dev) | Why |
|---|---|---|---|
| Overall | 7 | **8** | Trust contradictions are gone (live). Dead ends are fixed, the footer is in brand, and the card is proportionate. |
| Mobile UX | 7.5 | **8.5** | Shorter footer, compact card, clean Contact page, single search results that fit the screen. |
| Desktop UX | 7.5 | **8** | The same polish, and consistent typography in the footer and on error pages. |
| Performance | 4 | **4.5** | Theme work is small and the builder gained; third parties still dominate (TBT about 3 s at 4× CPU). |
| Conversion readiness | 6 | **7.5** | Cart nudges, product-page offer notes, real payment methods named, offers in the empty cart. Visible reviews are still missing (your decision). |
| SEO and accessibility | — | **8** | Breadcrumb data, clean Organization data, 0 theme axe violations on the tested pages. |

## 12. Recommended next priorities
1. **Approve the deploy of these 13 files**, then free a slot.
2. **Third-party clean-up** (the biggest speed lever): one Google tag source, and replace Instafeed with a native Instagram section.
3. **Shipping policy and FAQ page** once the 5 facts are confirmed.
4. **Refill quality and expectations:** 78% of low reviews concern refills (`low-reviews-moderation-audit.md`). Then the Judge.me decision.
5. **A rule-by-rule audit of `als-mobile-motion`**, to stop loading its 82 KB on desktop.
