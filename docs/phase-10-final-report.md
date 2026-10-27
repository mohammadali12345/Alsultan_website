# Phase 10 — Final quality and performance pass (2026-10-27)

## Live performance now (Phase 7 deployed; Phases 7.2–9 are on dev only)
Lighthouse mobile (simulated slow 4G, 4× CPU), n=3, medians, run on the live site:

| Page | Perf (runs) | FCP | LCP | TBT | CLS | SI | A11y | SEO |
|---|---|---|---|---|---|---|---|---|
| Home | 34 (31/34/46) | 3.0 s | 6.2 s | 3.7 s | 0 | 11.2 s | 92 | 92 |
| Men | 38 (31/38/52) | 2.8 s | 6.4 s | 3.8 s | 0.001 | 7.3 s | 94 | 100 |
| Refill | 44 (41/44/53) | 2.5 s | 4.3 s | 3.9 s | 0.003 | 6.4 s | 94 | 100 |
| PDP (sauvage-o) | 33 (30/33/45) | 2.8 s | 7.3 s | 3.7 s | 0 | 9.2 s | 97 | 100 |

### How to read these numbers
- **The Phase 7 baseline isn't directly comparable.** It was measured on the dev preview, which adds Shopify's preview bar and a ~9 s perf-kit task. Those dev runs gave home 41, Men 26, Refill 27, PDP 27, with LCP 4.5 / 16.0 / 12.2 / 10.1 s.
- **The test machine is noisy.** Runs vary by up to 21 points (Men: 31 → 52).
- **Use the interleaved lab metrics instead.** They are in the phase reports:
  - Phase 7 (live): style recalculation −29% home, −35% Men, −36% PDP.
  - Phase 7.2 (dev, waiting to deploy): a further −28% home and −21% Men.
  - Men scrolling: slow frames (>100 ms) fell from 18/10 to 4/6 per run.
- **TBT (about 3.7–3.9 s) is mostly third-party.** Per the Phase 7.1 report, Google, Meta, the Shopify pixel sandboxes, TikTok and OpenAI take about 5.5 s of main thread on Men, versus about 0.7 s for the theme.
- **The 70–80+ targets are not reachable through theme code alone.** They need the third-party decisions in Phase 7.1.

**Real-user Core Web Vitals:** not accessible to me. The PageSpeed API quota is exhausted, and Shopify admin's Web performance report is blocked in my browser. The owner should check Shopify admin → Online Store → Web performance.

## Checks
| Check | Result |
|---|---|
| Templates | Home, collection (Men, Refill), standard and refill PDP, search, cart, contact: pass on live after the Phase 7 deploy and on dev after Phases 7.2–9. |
| Interactive components | Menu and submenus, search, rails (drag, fling, resume), hero, gateway, testimonials (next and previous), cart drawer, quantity, PDP zoom, sticky add-to-cart, variants, filter, sort, load-more: all pass. |
| Console errors | No page errors from theme code. Known external messages: checkout's 403 on one resource, and a Shopify pixel metrics fetch aborted during navigation. |
| Network failures | None from the theme. |
| Layout shift | CLS 0–0.003 on all pages. |
| Horizontal overflow | 0 at 320/375/390/430/1350. The 40 px overflow at 750–989 px is **fixed on dev** (Phase 8). |
| Tracking and discounts | Untouched. Pixels still load (GA4, Google Ads, Meta, TikTok, Snapchat, Klaviyo, Judge.me, OpenAI). Refill Pair and Buy 2 Get 1 messaging are present; discounts are applied in cart (cart test). |
| Accessibility and SEO | Lighthouse a11y 92–97, SEO 92–100. Remaining items are in the Phase 9 report. |

## Remaining bottlenecks (highest first)
1. Third-party scripts. Each needs an approval decision (Phase 7.1).
2. The Instafeed app on every page (proposal P6).
3. The mobile hero source image is about 680 px wide (re-upload at ≥1290 px). LCP load time is about 1.7 s on simulated 4G.
4. Rail per-frame restyle (about 2 ms/frame on a mid-range phone). Optional prototype.
5. Supachat's duplicate render-blocking CSS (vendor).
