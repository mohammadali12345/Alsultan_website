# Third-party script proposal (2026-11-07)

**Status:** proposal only. **Nothing has been changed.** Every step below needs the owner's approval.

**Evidence:**
- Live theme 143709175906 after the Phase 8 deploy.
- Admin → Settings → Customer events, read only.
- Raw output: `evidence/third-party-trace-2026-11-07.txt`.

## Why this matters
The theme's own scripts are about 5% of script CPU on live. The heavy work comes from third parties. Script CPU per page load on a Pixel 7 at 4× CPU (`evidence/cpu-profile-and-analytics.txt`):

| Script | Home | Product page |
|---|---|---|
| Google tag (`gtag/js`, all loads together) | 0.80 s | 1.08 s |
| Shopify pixel manager (runs every app pixel) | 0.46 s | 0.70 s |
| Meta (`fbevents` + config) | 0.68 s | 1.11 s |
| TikTok | 0.40 s | 0.72 s |
| Instafeed widget | 0.37 s | 0.11 s (no feed on that page) |
| OpenAI ads (`oaiq.min.js`) | 0.24 s | 0.31 s |

**What is installed (Customer events):**
- **App pixels:** Facebook & Instagram, Google & YouTube, Judge.me Reviews, Klaviyo, Nabu for TikTok Pixel, Omega Tiktok Pixels, Orichi ChatGPT Ads, Snapchat Ads, TiXel Multi Pixels.
- **Shopify's own pixels:** the app pixel and the custom pixel.

**App embeds turned on in the live theme:**
- GSC Instagram Feed;
- Booster Page Speed Optimizer;
- WhatsApp Chat Support;
- Wheelio (exit-intent popup);
- Orichi ChatGPT Ads.

**Hard-coded in the theme:** the TikTok pixel `D3NPMN3C77U1STIOIQ30` (in `layout/theme.liquid`, delayed until page load since Phase 6). There is no Google, Meta or OpenAI code in the theme.

---

## 1. Google tag: what causes the three loads
**Traced on one live homepage load** (Chrome DevTools Protocol, request initiator stacks):

| # | Request | Requested by |
|---|---|---|
| 1 | `gtag/js?id=G-2G5TV8PRF3` | The **Google & YouTube app** pixel (web pixel `1818460258`, running on the page itself) |
| 2 | `gtag/js?id=GT-WP5SQVNF` | The same app pixel. Its configuration lists `google_tag_ids: ["G-2G5TV8PRF3", "GT-WP5SQVNF"]`. |
| 3 | `gtag/js?id=G-2G5TV8PRF3&cx=c` | **Google's own `GT-WP5SQVNF` tag** (initiator: `gtag/js?id=GT-WP5SQVNF`) |

- **Load 3:** GA4 property `G-2G5TV8PRF3` is linked as a destination inside the Google tag `GT-WP5SQVNF`, so loading that tag pulls the GA4 library in again. (`cx=c` marks a library loaded as a linked destination.)
- **Correction to the earlier evidence:** it recorded the third load as a second `GT-WP5SQVNF`. The initiator trace shows it is `G-2G5TV8PRF3` reloaded by the GT tag.
- **Theme code and Customer events custom pixels:** neither is involved.

**What is sent: no duplicate events.** One load sends exactly:
- one GA4 `page_view` to `G-2G5TV8PRF3`;
- one Merchant Center `page_view` to `MC-1WWX5HTQJ4`;
- one `stats.g.doubleclick.net` hit (Google signals / remarketing).

The app's event map sends `view_item`, `purchase` and `page_view` to both GA4 and Merchant Center. The other ecommerce events go to GA4.

### Options, safest first
**A. Keep as is (no risk).** Accept the extra library load.

**B. Recommended, after a test: remove the GA4 link from inside the `GT-WP5SQVNF` Google tag.**
- **Where:** Google tag settings for `GT-WP5SQVNF`, reached through Google Ads or Merchant Center.
- **Why it is safe:** the app still configures `G-2G5TV8PRF3` directly, and all GA4 events are already sent through that direct config.
- **Effect:** this removes load 3, and nothing in Shopify changes.
- **Before:** record a Tag Assistant session (homepage → product → add to cart → checkout) and GA4 DebugView.
- **After:** the same session must show the same events, once each.
- **Also check:**
  - Google Ads conversions still import from GA4 (or still fire through `GT-WP5SQVNF`);
  - Merchant Center still receives `page_view` / `view_item` / `purchase`;
  - GA4 Realtime still counts purchases.
- **Reversible:** re-add the destination.
- **Who does it:** this needs whoever owns the Google account. Claude cannot see the Google tag admin; the link is inferred from the `cx=c` load.

**C. Not recommended:** disconnecting GA4 in the Google & YouTube app, or adding GA by hand to the theme. Either risks breaking the app's purchase and conversion tracking and Merchant Center.

**Expected gain (honest):**
- The **0.8–1.1 s** above is the total for all Google tag code.
- Removing one of three loads saves a share of that, probably **0.2–0.4 s per page on a mid-range phone**. This must be measured after the change.
- The earlier estimate of "about a second" was too high.

---

## 2. TikTok: possible duplicate (needs checking)
- **Four TikTok sources:**
  - the theme pixel `D3NPMN3C77U1STIOIQ30`;
  - **three apps:** Nabu for TikTok Pixel, Omega Tiktok Pixels ("Always on"), and TiXel Multi Pixels.
- **What is visible:** on the page, only the theme pixel's library loads.
- **What isn't:** app pixels run in Shopify's sandbox, where page-level tracing can't see their requests.
- **The risk:** if any of those apps uses the same pixel ID, TikTok may count events twice (unless it de-duplicates by event ID).
- **Proposal:**
  1. In TikTok Events Manager, open the pixel's diagnostics or event sources. Look for duplicate PageView / AddToCart / Purchase events.
  2. Keep **one** TikTok source; the server-capable app is preferred for attribution.
  3. Remove the theme copy or turn off the extra apps only after that check.

## 3. Instafeed (GSC Instagram Feed)
**How it loads:**
- **The site-wide app embed** adds `gsc-instafeed-widget.js` to **every page**: 0.37 s CPU on home, 0.11 s on product pages, where there is no feed.
- **The homepage app block** (`templates/index.json`, widget `GSC-YGjuCUvtAvSGKGp`) renders only the feed container and its CSS. **It does not load the script itself.**

**Can it be limited to the homepage?** Not from the theme. App embeds are all-pages on/off switches, and turning the embed off would most likely leave the homepage feed empty.

**Options:**
1. **Ask GSC support** whether the app block can load its own script, or whether the embed can be limited to the homepage. No risk.
2. **Test on the dev theme only (needs approval):**
   - turn the embed off in dev and check whether the homepage feed still renders;
   - if it does, turn the embed off on live and keep the block.
3. **Replace it with a native Instagram section:** 6–8 curated posts linking to the profile, with no app script. This removes the cost on every page. The trade-off is that new posts must be added by hand.

## 4. OpenAI ads pixel
**Origin:**
- **The app:** Orichi ChatGPT Ads (Shopify app). It is both an app embed (`orichi-chatgpt-ads/…/openai_pixel_embed`, extension `oc-openai-ads-chatgpt-pixel`) and a Customer events pixel.
- **What it loads on every page:**
  - `bzrcdn.openai.com/sdk/oaiq.min.js`;
  - the pixel config `bzrcdn.openai.com/pixel-config/v1/7jLe8R38ExWESXpTKa292M.json`.
- **The theme** has no OpenAI code.

**Purpose:** conversion measurement for ads shown inside ChatGPT (OpenAI's ads platform). It reports page views, add-to-cart and purchases back to that ad account.

**Recommendation:**
- **Keep it** if the store runs, or soon plans to run, ChatGPT ads. Check the Orichi dashboard or OpenAI ads account for spend and recent conversions.
- **If not:**
  - turn off the app embed and its pixel (reversible), which saves about 0.25–0.3 s per page;
  - check the app's billing before uninstalling.

## 5. Smaller items
- **Supachat:** its stylesheet loads twice. Ask the vendor; there is nothing to change in the theme.
- **Judge.me pixel:** still listed in Customer events (analytics only; it adds nothing to the page). The review widget stays off. Leave it unless the app is removed.
- **Booster Page Speed Optimizer:** it prefetches links on hover. Keep it, but re-measure after the changes above; it can add requests on mobile.
- **Wheelio:** the exit-intent popup script loads on every page. It is a business decision; measure its cost if it is kept.

## Suggested order
1. **Google:** option B, with a before/after Tag Assistant check. This is the largest safe gain.
2. **TikTok:** the source check. Done first, it protects data accuracy.
3. **Instafeed:** ask the vendor, or approve the dev test.
4. **OpenAI:** decide keep or remove based on ad usage.
5. **Afterwards:** re-run the Phase 8 live benchmark (same script, same conditions) and compare.
