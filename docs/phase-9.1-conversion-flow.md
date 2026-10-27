# Phase 9.1 — Conversion UX and shopping flow (2026-10-27)

**Status:** audit only. Every item below that would change wording, offers or layout is a **proposal for owner approval**. Nothing was deployed, and no discount, promotion or checkout setting was touched.

## Journey tested
**Home → collection → PDP → cart → checkout handoff**, at 390 and 1350 px. Covered by the Phase 7/8 regression suite plus a visual review on dev.

| Step | What works | Friction found |
|---|---|---|
| Home | **Navigation:** clear gateways (Original Package and Refill), rails tap through to PDPs, the menu has real collection links, and search shows instant results. **Offers:** the ticker carries the live offers (Buy 2 Get 1 Free with countdown, Refill Pair, delivery). | Newsletter block is off-brand and reads awkwardly ("Subscribe our newsletter and get discount 10% off"). See proposal P3. |
| Collection | **Browsing:** whole-card tap, "Refine your search" chips (price and sub-collections), Filter and Sort, and progressive "load more". **Offer:** the Refill Pair offer card on the Refill collection. | None blocking. |
| PDP | **Hierarchy:** title, scent tags, availability, price, quantity, Add to cart, Buy it now, trust grid, then the fragrance pyramid (tap a note), For/Seasons/Best for, and description. **Purchase:** the sticky add-to-cart bar works, and the Refill Pair note shows on refill PDPs. | (1) The trust tile says "Delivery across Lebanon" *and* "Worldwide shipping available", and the trust strip below says "WORLDWIDE SHIPPING". These contradict each other, which hurts trust. (2) "SECURITY PAYMENTS" is a typo for "Secure payments". (3) The Buy 2 Get 1 Free offer appears only in the ticker on original-package PDPs. |
| Cart | Line items, quantity changes, the item-count chip, automatic discounts shown in totals, and the chat widgets hide while the cart is open. | None found. |
| Checkout | Handoff reaches Shopify checkout (`/checkouts/cn`). | Not modified (out of scope). |

## Proposals (need approval)
| # | Proposal | Why | Risk |
|---|---|---|---|
| P1 | Correct the trust copy: choose either "Delivery across Lebanon" or "Worldwide shipping" (whichever is true), and change "Security Payments" to "Secure payments". Edited in the theme editor blocks of the product template's store-features section. | Contradictory delivery claims reduce trust at the decision point. | None. Content edit only; I don't change claims without your confirmation. |
| P2 | Add a quiet line on original-package PDPs, styled like the Refill Pair note: "Buy 2, get 1 free — original package. Applied automatically in cart." | Today the offer is only visible in the moving ticker. | Needs your confirmation of the exact eligible products and the terms, so the message matches the discount rule exactly. |
| P3 | Restyle the newsletter block in the brand system (serif heading, gold rule, burgundy button). Suggested copy: "Join the Al Sultan circle — 10% off your first order (code WELCOME-10)." | It's the only off-brand block on the home page. | `sections/newsletter.liquid` holds your own uncommitted edits, so I'm waiting for you to finish or confirm. |
| P4 | Fix the footer e-mail typo: `.con` → `.com`. | Customer e-mails bounce. | None (admin content). |
| P5 | Gold text contrast on light backgrounds (see the Phase 9 report). | Readability of small labels ("View all…", eyebrows). | Brand palette decision. |
| P6 | Replace the Instafeed app with a lightweight native Instagram section (Phase 7.1). | Saves about 0.3–0.4 s of main-thread time on home, plus about 0.1 s on every other page. | App change; needs approval. |

No invented reviews, urgency or claims were added. All active promotions are untouched and visible: Refill Pair, Buy 2 Get 1 Free, WELCOME-10 and Wheelio.
