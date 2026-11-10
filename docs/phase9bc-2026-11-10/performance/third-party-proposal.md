# Third-party script proposal (Phase 9B, 2026-11-10)

**Status: BLOCKED FOR APPROVAL.** Nothing here has been changed. Tracking, pixels, apps and app embeds are exactly as they were.

This updates `docs/phase8-2026-11-07/third-party-proposal-2026-11-07.md` with fresh measurements of live after Phase 9A.

## 1. Measured cost
**Method:** Lighthouse 12.8.2, mobile defaults (simulated slow 4G, 4× CPU), one full run per page, 2026-11-10, live theme 143709175906. Raw data: `third-party-costs-live-2026-11-10.json`.

### Script execution time

| Source | Home | Collection | Product |
|---|---|---|---|
| **Theme code (all `als-*`, `global.js`, sections)** | **28 ms** | **30 ms** | **29 ms** |
| Shopify web-pixel sandbox (runs the custom and app pixels from Customer events) | 47 | 1,058 | 790 |
| Google tag (`gtag/js`, **3 loads**) | – | 761 | 567 |
| Meta Pixel (`fbevents.js` + config) | – | 576 | 589 |
| TikTok Pixel | – | 274 | 489 |
| OpenAI SDK (`oaiq.min.js`) + its app extension | 216 | 230 | 204 |
| Instafeed app extension (`gsc-instafeed`) | 449 | 38 | 32 |
| Shopify perf-kit (platform) | 791 | 208 | 204 |
| Shopify wallets (platform) | – | – | 133 |

### Page totals

| | Home | Collection | Product |
|---|---|---|---|
| Total Blocking Time | 785 ms | 1,864 ms | 2,366 ms |
| LCP | 3.9 s | 3.7 s | 3.9 s |

**Reading:**
- **Theme JavaScript is about 1% of script time.** Further theme-side JavaScript work can't move TBT meaningfully; third parties are the lever.
- **Homepage:** in this run the Google, Meta and TikTok tags hadn't started within the trace (they load later). Home TBT is mostly Shopify's perf-kit and the Instafeed widget.

## 2. Duplication evidence
| Finding | Evidence | Risk if left |
|---|---|---|
| **Google tag loaded 3 times** | Collection and product pages request `gtag/js?id=G-2G5TV8PRF3` **twice** and `gtag/js?id=GT-WP5SQVNF` once | ~250–400 ms extra script per page. Phase 8 found **no duplicate events** (1 `page_view`, 1 `view_item`), so this is pure cost. |
| **TikTok: theme pixel + 3 TikTok apps** | The theme `<head>` contains a TikTok base snippet (`ttq.load`), and the audit found 3 TikTok sources. Duplicate events are unverified. | Double-counted conversions, if the same pixel ID is used twice |
| **OpenAI SDK on every page** | `bzrcdn.openai.com/sdk/oaiq.min.js` + app extension `01a1399a…` | ~200 ms per page; its business purpose needs confirming |
| **Instafeed on every page** | Its script runs on all pages; the widget is only on the homepage | ~450 ms on home |
| **Judge.me pixel still in Customer events** | The app is off on the storefront | Small; an unused pixel |

## 3. Proposed changes, safest first
Each change needs your approval. None touches conversion events unless noted.

| # | Change | Where | Expected saving | Conversion-event risk |
|---|---|---|---|---|
| 1 | Remove the duplicate `G-2G5TV8PRF3` load: keep one Google tag source (Google & YouTube app **or** the custom pixel, not both) | Shopify Admin › Customer events / Google app | 250–400 ms on collection and product pages | **Low**, if the remaining source still sends `page_view`, `view_item`, `add_to_cart`, `begin_checkout`, `purchase`. Validate before and after. |
| 2 | Remove the Judge.me pixel | Customer events | Small | None (the app is off) |
| 3 | Decide on the OpenAI SDK app: remove it, or limit it to the pages it serves | Apps | ~200 ms on every page | None for ads, if it isn't an ads tool. Confirm what it does first. |
| 4 | Instafeed: load only on the homepage, or swap it for a static Instagram grid | App settings / embed | ~450 ms on home | None |
| 5 | TikTok: keep **one** source, the TikTok app **or** the theme snippet. Remove the theme `<head>` snippet only if the app sends the same events. | Theme (`layout/theme.liquid`) + TikTok apps | 250–500 ms | **Medium.** Confirm the pixel IDs and the events in TikTok Events Manager first. |
| 6 | Load Meta / TikTok after first interaction or after `load` | Customer events settings | 300–600 ms TBT | **Medium.** Late loading can miss very short visits. Measure attributed conversions for 7 days. |

## 4. Safe validation procedure (for any change)
1. **Baseline (before):**
   - 7 days of conversions per platform: Google Ads, GA4 purchases, Meta purchases, TikTok purchases;
   - one recorded test session per platform's debugger (Tag Assistant, Meta Pixel Helper / Test Events, TikTok Pixel Helper).
2. **Change one source at a time,** on a weekday morning.
3. **Immediately after:**
   - the same test session (home → collection → product → add to cart → checkout start; **no order**);
   - every expected event fires **exactly once** with the same IDs and values.
4. **Measure:** a Lighthouse A/B (live vs pre-change backup, 3 alternating pairs) on collection and product.
5. **Watch for 7 days:** platform conversion counts within ±15% of the baseline week, adjusted for sessions.
6. **Rollback:** re-enable the removed source in Admin. This takes about 1 minute; no theme deploy is needed except for #5.

## 5. What I need from you
- **Approval per row** (1–6).
- **Read access to:**
  - Google Tag Assistant / GA4 DebugView;
  - Meta Events Manager;
  - TikTok Events Manager.

  The validation needs this access. I won't change any account setting.
- **Information:**
  - what the OpenAI app does;
  - which TikTok source the ads team relies on.
