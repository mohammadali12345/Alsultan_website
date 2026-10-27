# Phase 7.1 — Third-party performance report (2026-10-27)

Nothing in this report has been changed. Every action listed needs owner approval.

**Method:** live site, Pixel 5 emulation (390 px), 4× CPU throttle, measured until 8 s after load. Main-thread time comes from a CPU profile, grouped by the vendor's script URL. The pages measured were home, `/collections/men` and `/products/sauvage-o`. These are lab numbers: use them to compare costs, not as real-user timings.

## Summary
- **Main-thread time on Men:** about 5.5 s for third parties, about 0.7 s for the theme. On the product page: about 5.2 s versus 0.9 s.
- **Five integrations take most of it:** Google, Meta, Shopify's pixel sandboxes, TikTok and OpenAI.
- **Why the theme can't help much:** every ad and analytics integration is injected by Shopify (app pixels and app embeds) outside the theme. The only exception is the TikTok pixel, which the theme already starts after page load since Phase 6.

## Integrations
| Integration | Origin | Main-thread time (home / Men / PDP) | Requests / weight | Loads more than once? | Active? | Recommendation |
|---|---|---|---|---|---|---|
| Google tag: GA4 `G-2G5TV8PRF3` + Google tag `GT-WP5SQVNF` (Ads, plus GA audiences beacon to google.com.lb) | Google & YouTube app web pixel (id 1818460258) | 0.9–1.2 / 1.8 / 1.4 s | 4 requests, ~520 KB | **Yes:** `gtag.js` downloads 3 times (once per ID, plus a configured copy) | Yes | Merge both destinations into one Google tag in Google Ads/GA admin so `gtag.js` loads once. Then verify purchase and add-to-cart conversions in Google Ads. **Medium risk; owner or ads manager.** |
| Meta pixel 1154639226517431 | Facebook & Instagram app web pixel | 0.9–1.0 / 1.3 / 1.6 s | 3–4 requests, 264 KB | No | Yes | Keep. Nothing safe to change in the theme. |
| Shopify web-pixel sandboxes | Shopify (one sandbox per app pixel) | 0.6–0.7 / 1.1 / 1.0 s | ~25 requests, ~210 KB; the sandbox script loads 6 times | By design (one per pixel) | — | Shrinks automatically when unused pixels are removed. |
| TikTok pixel `D3NPMN3C77U1STIOIQ30` | `layout/theme.liquid` (starts after `load`, Phase 6) | 0.5 / 0.7 / 0.45 s | 7 requests, 159 KB | The `/api/v2/pixel` beacon fires twice (page plus identify); normal | Yes: this is the pixel that actually tracks | Keep. Waiting for first interaction would lose bounce page views, so it's not recommended. |
| Omega TikTok app pixel (id 1906344034) | Omega app web pixel | One sandbox | Small | — | **No.** Its config has `"pixels":"[]"` (no TikTok pixel connected) | Disconnect the pixel or uninstall Omega, after confirming in TikTok Events Manager that events come from `D3NPMN…`. **Low risk.** |
| OpenAI / ChatGPT ads (Orichi) | App embed `orichi-chatgpt-ads` **plus** a web pixel (event forwarding to `opcgpt-storefront.orichicommerce.com`) | 0.3–0.4 / 0.5 / 0.6 s | 3 requests, 42 KB, plus an **`ipinfo.io/json` lookup of each visitor's IP** | Two integration paths (embed and pixel) | Only if ChatGPT ads are running | If no ChatGPT ads are running, turn off the embed and the pixel. Low risk. The IP lookup is also a privacy consideration. |
| Snapchat pixel `95cb43a8…` | Snapchat app web pixel (id 1348960354) | Small | `scevent.min.js` ~25 KB plus a config file | No | Only if Snap ads are running | Disconnect if not used. |
| Klaviyo (`WL4hXw`) | Klaviyo app web pixel | Small | — | No | Yes (email marketing and newsletter) | Keep. |
| Judge.me | App web pixel | Small | — | No | Yes (reviews) | Keep. |
| 3 unnamed app pixels (ids 2742550626, 2739667042, 1244332130) | App web pixels that identify themselves only by store domain or settings | Included in the sandbox cost | — | — | Unknown | Identify them in Shopify admin → Settings → Customer events, and remove any belonging to apps no longer used. |

## Shopify apps
| App | Purpose | Cost | Problems | Theme-side option | Recommendation |
|---|---|---|---|---|---|
| **Instafeed** (gsc-instagram-feed, app embed) | Instagram wall on the homepage | Home: 0.3–0.4 s main thread. Men/PDP: about 0.1 s with **no feed on the page** | Its 64 KB script loads on every page. On home: render-blocking CSS (~156 ms), 65 KB of inline feed data, 182 DOM nodes, an analytics beacon to getsitectrl.com, and the CSS rule `.gfa-widget:has(...) .gfa-content div`, which restyles every div in the widget. | The embed is global, so the theme can't limit it to the homepage. | Build a lightweight theme-native Instagram section on dev (same look, lazy images, no script). If approved, switch the homepage to it and turn the embed off. **Highest-value app change.** |
| **Supachat / WhatsApp Chat Support** (CartHike) | WhatsApp chat button | About 10–20 ms main thread | `style.css` is **loaded twice and render-blocking** on every page (84–155 ms). `carthike.js` and its config are fetched through a web pixel. | None: the app owns its CSS | Keep (WhatsApp matters in Lebanon). Ask the vendor to load the CSS once and without blocking. |
| **Booster Page Speed Optimizer** | Prefetches a link on touchstart/hover (instant.page) | About 0 ms, 1 KB | None. Shopify's own speculation rules are empty (`{}`) on this store, so Booster is the only link prefetcher. | — | **Keep.** It's cheap and makes taps to the next page feel faster. Check that the subscription is worth it. |
| **Wheelio** | Spin-to-win email/SMS popup | About 10 ms | Loads `crypto-js` from cdnjs, plus a settings call | — | Keep (lead capture). |

## Duplicate resources
| Resource | Count | Owner | Note |
|---|---|---|---|
| `gtag.js` | 3× | Google tag setup | See the Google row above. |
| Supachat `style.css` | 2×, render-blocking | App | Vendor fix. |
| WPM sandbox script `/cdn/wpm/s…js` | 6× | Shopify | One per pixel, by design. |
| Checkout prefetch | ~150 `<link rel=prefetch>` (~1 MB) | Shopify | Fetched while the page is idle; can't be changed. |
| Theme CSS, e.g. `component-price.css` (up to 3×), `component-card.css`, `section-header.css`, `component-list-menu.css`, `component-list-social.css` | 2–3× | Theme (Dawn sections link their own CSS) | The repeats come from cache and cost very little. Cleanup is possible in a later phase. |

## Recommended order (owner approval needed for each)
1. Remove the Omega TikTok app pixel.
2. Decide on the OpenAI/ChatGPT ads embed and pixel.
3. Decide on the Snapchat pixel.
4. Approve the lightweight Instagram section (built on dev; see `PROGRESS.md`).
5. Ask Supachat to fix the duplicate render-blocking CSS.
6. Consolidate the Google tags.
