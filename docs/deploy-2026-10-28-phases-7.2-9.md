# Theme cleanup and Phase 7.2–9 deployment (2026-10-28)

## 1. Theme cleanup (owner-approved)
- **Audit:** `theme-audit-2026-10-28.md`.
- **Pre-delete check:** each theme's ID and `unpublished` role were reconfirmed immediately before deletion.

| Deleted theme | Name | Unique files |
|---|---|---|
| 166564233314 | AlSultan BACKUP Live 2026-10-24 | 0 |
| 166565838946 | AlSultan BACKUP Live 2026-10-24 pre-motion | 0 |
| 166587039842 | AlSultan BACKUP Live 2026-10-25 pre-phase3 | 0 |

**Result:**
- Themes went from 21 to 18, including the development theme.
- Live (143709175906) and the latest backups are unaffected.
- No other theme was touched.

## 2. Deployment (`docs/tools/deploy.sh p72-p9 b62522f 51054f6 …`)
| Step | Result |
|---|---|
| Full live pull | 427 files |
| Conflict check | All 10 target files on live equal `b62522f`, so there were no unexpected live edits. |
| Fresh backup | **166679248994** "Backup-live-pre-p72-p9-2026-10-28", pulled back and **identical (427 files)** |
| Push | `--only` the 10 files below; working-tree copies verified equal to `51054f6` first |
| Post-deploy pull | Exactly these 10 files changed; each equals `51054f6`; no unexpected changes |

**Files deployed:**
- `assets/als-boutique.css`
- `assets/als-boutique.js`
- `assets/als-pdp.css`
- `assets/section-main-product-premium.css`
- `assets/base.css`
- `assets/als-collection.js`
- `sections/header.liquid`
- `layout/theme.liquid`
- `sections/custom-store-features.liquid`
- `sections/section_testimonials_slider.liquid`

**Commits:**
- `2f3e960`: Phase 7.2
- `fc6db10`: Phase 8
- `51054f6`: Phase 9

The unrelated local changes and the Create Your Perfume files were neither committed nor deployed.

**Rollback (tested path, same as Phase 7):** either option works.
- Publish backup theme 166679248994.
- Or push the `b62522f` versions of the 10 files with `--only`, using the procedure in `deploy.sh`.

## 3. Live regression (al-sultancosmetics.com, 390 px mobile and 1350 px desktop)
| Area | Result |
|---|---|
| Homepage | **Pass.** Countdown ticks; ticker padding 0; hero, gateway and "why" parallax respond; tapping a rail card opens its product page; no page errors. |
| Product rails | **Pass.** Auto-drift about 48–50 px/s with no jumps; seamless loop; drag follows the finger; fling coasts; auto-drift resumes; vertical scroll still works from the rail; no horizontal page scroll. |
| Collections | **Pass.** Men: cards on screen are visible and revealed. Grid at 320/375/390/430/1280/1440: 32 unique, clickable cards with images centred, price sort ascending, price filter and paging work, 0 overflow. |
| Product page | **Pass.** Zoom viewer opens; sticky add-to-cart appears; `html.als-pdp-page` is set; purchase-assurance tiles render. |
| Mobile menu and search | **Pass.** Menu: opens, scrolls, submenu, closes, page position kept. Search: 10 results, results panel scrolls, input keeps focus. |
| Cart | **Pass.** Add to cart, the drawer, quantity changes, totals and the item chip work. Checkout handoff reaches `/checkouts/cn`. The chat widgets hide while search, the menu or the cart is open, then return (Phase 7.2 overlay classes). |
| Refill Pair | **Pass.** 15 real-cart scenarios: "Refill Pair – Save $2" is applied correctly, and Buy 2 Get 1 is applied on original packages. |
| Buy 2 Get 1 countdown | **Pass.** Ticks on mobile and desktop. |
| Newsletter | **Pass.** The form posts to `/contact` with the `newsletter` tag (unchanged). |
| WhatsApp | **Pass.** The chat widget and the WhatsApp links are present. The product-page "Ask on WhatsApp" link targets `wa.me/96176969882`. |
| Tablet overflow (Phase 8) | **Fixed on live.** Page width equals the viewport at 700, 750, 768, 800, 900 and 989 px. Before, it was 40 px wider at 750–989. |
| Tap areas (Phase 8) | **Pass.** Element boxes are unchanged. Taps just above and below land on the control, with one exception: below `ts__panel-next` at 390 px the tap hits a neighbouring element. That's identical on dev, so it's layout-bound, not a regression. |
| Accessibility (Phase 9) | **Pass.** Testimonial buttons are named "Next story" / "Previous story". No empty store-feature headings. |
| Layout stability | CLS on page load is 0 on the product page. Shifts during a fast scripted scroll come from the same reveal sections before and after the deploy (0.06 on the pre-deploy backup vs 0.08 on live, single runs). Pre-existing. |

**Not run: the old discount-code checkout script.** It's stale (it tests a code-based approach that has been retired). It stopped at Shopify's "Your connection needs to be verified" bot check, which is deliberately not bypassed. The checkout handoff itself passed in the cart test.

**Bot check during testing:** after many automated visits, Shopify served its "Just a moment…" check. It appeared on live and on the backup preview alike, so it isn't related to the theme.

## 4. Performance
The Phase 7.2 change was measured on live pages before deploy, using an asset-override A/B test (n=3): style-recalculation time fell 28% on home and 21% on Men, with computed styles identical. Those exact files are now live. Lighthouse scores on this machine vary by up to 21 points between runs, so they aren't used as proof (rule 13).

## 5. Customer-facing fixes
| Item | Finding | Action |
|---|---|---|
| Footer e-mail `.con` | The typo sits in the label of the **"get in touch"** navigation menu (handle `categories`), which is used only by the footer "Contact Us" block. | **Fixed** in Content → Menus: label only, now `alsultancosmetics4@gmail.com`. Verified on live home, Men and contact pages. **Also found:** that menu item *links* to `/collections/victorias-secret`. Recommend changing the link to `mailto:alsultancosmetics4@gmail.com` (not changed: outside the approved typo fix). |
| Delivery wording | Shopify `meta.json` shows `ships_to_countries: ["LB"]`: checkout ships to Lebanon only. The store has **no shipping policy page** (`/policies/shipping-policy` returns 404). The ticker and home say "Delivery all around Lebanon" / "Across Lebanon". The product-template store-features block says "WORLDWIDE SHIPPING", and the purchase-assurance snippet says "Worldwide shipping available". | **Not changed; awaiting owner confirmation.** The worldwide claim contradicts the checkout setup. Proposed wording follows this table. |
| "Security Payments" | `templates/product.json` (store-features block) and `templates/page.aboutus.json` | **Proposal:** "Secure payments". Content edit in the theme editor, awaiting approval. |
| Blurry mobile hero | Mobile slide images are **750 × 1000 px** (`winter_-_mobile_jpg.jpg`, 140 KB; slide 2 is a WhatsApp-recompressed photo, 128 KB). A 390 px phone at 3× needs about 1170 px. The srcset offers a 1000w candidate, but Shopify can only produce it by upscaling the 750 px source. The slow-zoom effect magnifies it slightly more. Desktop sources are 1920 × 800 and 1600 × 666. | **Recommendation:** export both mobile slides from the original design files at **1290 × 1720 px** (same 3:4 ratio), high-quality JPEG (q≈85) or WebP, and re-upload them in the theme editor (Luxury hero slider → each slide's mobile image). If the originals don't exist, a professional re-render is the only fix: upscaling the 750 px file won't add real detail. Optional follow-up code change (separate approval): add 1290w/1500w srcset candidates so phones fetch the larger file. |

**Proposed delivery wording** (only one option is true; the owner chooses):
- If delivery is Lebanon only: "Delivery across Lebanon · Fast local delivery" and "LEBANON-WIDE DELIVERY".
- If international orders are taken through WhatsApp: "Delivery across Lebanon · International orders via WhatsApp".
- If true international shipping is wanted: enable those countries in Shopify Shipping first; that's a settings change for the owner.
