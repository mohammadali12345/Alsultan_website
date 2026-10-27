# Phase 9 — Technical SEO and accessibility (2026-10-27)

**Status:** fixes committed as `51054f6` and on the dev theme. They are in the deploy queue.

## Method
- axe-core 4.14 (WCAG 2.0/2.1 A and AA plus best practices) at 390 px on dev.
- Pages: home, Men, Refill collection, two PDPs, search, cart, contact.
- Excluded app widgets: Instafeed, the WhatsApp and Carthike buttons, and the preview bar.
- Each page was scrolled first so reveal animations ran.
- An SEO probe read the title, meta description, canonical, robots, `lang`, headings, JSON-LD, `og:image` and missing `alt` attributes.

## SEO findings
| Check | Result |
|---|---|
| Titles | Present and unique. Collections: "Men – Al Sultan Cosmetics". PDP titles come from product SEO fields; some are long (83 characters for `musk-al-tahara`, starting "Generic / Middle Eastern…"). That's product data and wasn't changed. **Recommendation:** shorten the SEO titles of products whose vendor is "Generic / Middle Eastern". |
| Meta descriptions | Home and PDPs have their own. Collections get the factual fallback added in Phase 6. Search, cart and contact fall back to the shop description (acceptable: search and cart aren't indexed). |
| Canonical | Correct on every page (`canonical_url`). |
| Robots | No `noindex` on content pages. Shopify's robots.txt keeps `/search` and `/cart` out of the index. |
| `lang` | `en` |
| H1 | One H1 per page. On home the H1 is the header logo (accessible name "Al Sultan Cosmetics" via `alt`), because the hero headline is part of the image. **Recommendation (content):** if the hero is ever rebuilt with live text, make that headline the H1. |
| Structured data | Organization and WebSite on home. PDPs have Shopify's `ProductGroup` (variants, offers, availability) via `structured_data`. Collections have Organization only. BreadcrumbList / CollectionPage were **not added**: they'd be optional and speculative (brief: "no speculative SEO changes"). |
| Images | `alt` present on every theme image. The only missing `alt` is inside the Instafeed app widget. |
| `og:image` | Present on every page. |

## Accessibility findings
| Issue (axe id) | Where | Verdict | Action |
|---|---|---|---|
| `empty-heading` ×4 | PDP trust strip (`custom-store-features`): blocks with no title rendered an empty `<h3>`. | Real | **Fixed:** blocks without a title render a same-class `div` (`aria-hidden`). Spacing verified identical at 390 and 1350. |
| `label-content-name-mismatch` ×2–3 | Testimonial buttons: visible text "NEXT STORY" / "NEXT", but the spoken name was "Show next customer story". | Real (WCAG 2.5.3) | **Fixed:** the labels are now "Next story" / "Previous story". All three next controls verified working. |
| `color-contrast`: small gold labels on ivory | `.cg__eyebrow`, "View all…" (`#d69830` on `#faf8f3`, **2.35:1**); related-products eyebrow (`#e6c080` on `#fffdf9`, **1.69:1**) | Real | **Recommendation (brand decision):** for small gold text on light backgrounds, use a deeper antique gold such as `#8a6220` (≈4.9:1). Keep the bright gold for burgundy backgrounds and decorative rules. Not changed, because it alters the brand palette. |
| `color-contrast`: PDP description paragraphs (`#b2afab`) | `.pdp-reveal--text:not(.is-visible)` | False positive: below-the-fold paragraphs sit at 50% opacity until their scroll reveal runs | None |
| `color-contrast`: "Why" item | Decorative large numeral | Decorative | None |
| `color-contrast`: WhatsApp buttons (3.55:1) | App (Carthike) | App-owned | Vendor |
| `frame-title` | Shopify preview bar (dev only); the contact page's map `<iframe width=600>` comes from page content | Content | **Recommendation:** add `title="Al Sultan Cosmetics location map"` to the contact page's map embed in the page editor. |
| `image-alt` | Instafeed slide | App-owned | Vendor / the Instagram section replacement proposed in Phase 7.1 |
| `heading-order` | Product card titles are `h3` directly under the collection `h1` | Minor (Dawn standard) | None |

**Previously verified (Phases 5–8):**
- The menu drawer and search close with Escape and lock page scroll.
- Focus-visible styles exist on cards, facets, the ticker link and the testimonial controls.
- Reduced motion is respected.
- Tap targets were enlarged in Phase 8.

## Content issues found (owner action)
- The footer e-mail reads `alsultancosmetics4@gmail.con`. It should be `.com`.
- The PDP trust strip says "WORLDWIDE SHIPPING", while the ticker says "Delivery all around Lebanon". Please confirm which is accurate. "Security Payments" probably means "Secure payments".
