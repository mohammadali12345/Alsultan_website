# Black Friday 2026: launch log (20 November 2026, about 00:30 Beirut)

Launched on the owner's final approval.
- **Campaign end:** 27 November 23:59:59 Beirut (Shopify end: Nov 28, 12:00 AM GMT+2).
- **Orders:** none placed. Every test checkout was opened and read, never submitted.
- **Product records:** unchanged.

## 1. Backup (before anything changed)
- **Live saved locally:** the full live theme (143709175906) was pulled, including templates, locales, config and section JSON: 461 files. Its code matched commit `0e07777`. The only differences were the owner's editor-saved files: `settings_data.json`, `newsletter.liquid` and 4 page templates.
- **Old backup deleted (approved):** **166740721762** (Backup-live-pre-v2-ribbed-2026-10-29). Its one unique file was already archived in Git (`c485c16`).
- **Fresh backup:** live was duplicated as **Backup-live-pre-black-friday-2026-11-20 (167398244450)**. It was pulled back the same way and is **byte-identical to live: 461/461 files**. It can be published at any time to restore the pre-launch store.

## 2. Theme deploy
- **Conflict check:** the 6 edited files on live were byte-identical to `0e07777`, and the 4 new files were absent.
- **Push:** the 10 files of the manifest were pushed from commit `7a0d929` (`--only`, `--nodelete`).
- **Check after the push:** live was pulled again and **exactly those 10 files changed**: 465 files in total, each matching the commit.

## 3. Discounts (Admin)

| Discount | ID | Was | Now |
|---|---|---|---|
| Black Friday – 45% Original Package | 1509708398690 | Expired | **Active**, ends Nov 28 12:00 AM |
| Black Friday – 20% Arabian Perfumes | 1509708562530 | Expired | **Active**, ends Nov 28 12:00 AM |
| Black Friday – 10% Refills | 1509708791906 | Expired | **Active**, ends Nov 28 12:00 AM |
| Buy 2 Get 1 | 1421695418466 | Active | **Expired** (Deactivate: ended Nov 20 12:31 AM). Not deleted; all settings kept |
| Refill Pair – Save $2 | 1498642481250 | Active | **Expired** (Deactivate: ended Nov 20 12:32 AM). Not deleted; all settings kept |

- The start dates stay at Nov 18 9:41 PM. Because that is in the past, the discounts became active the moment their end dates were saved.
- Nothing restarts Buy 2 Get 1 or Refill Pair automatically.
- **Still active and untouched:** WELCOME-10 and the Wheelio codes. None of them combines with the Black Friday discounts; this was tested (case 10).

## 4. Collection
- **493380075618**, "Black Friday – Arabian Perfumes", is published to the **Online Store only**.
- Handle confirmed: `black-friday-arabian-perfumes` (the storefront JSON returns products).

## 5. Real discount test, before the campaign display was enabled
Ran `discount-test-kit.js` with no codes, so only the real automatic discounts applied. **All 10 cases match**, in both the cart and checkout. Full output: [`live-discount-test-2026-11-20.txt`](live-discount-test-2026-11-20.txt).

| # | Case | Cart | Checkout (incl. $5 delivery) |
|---|---|---|---|
| 1 | 1 original | $35 → $19.25 | $24.25 |
| 2 | 3 originals, no Buy 2 Get 1 | $105 → $57.75 | $62.75 |
| 3 | 1 Arabian perfume | $27 → $21.60 | $26.60 |
| 4 | 1 refill | $6 → $5.40 | $10.40 |
| 5 | **2 refills: 10%, no Refill Pair** | **$12 → $10.80** | **$15.80** |
| 6 | **Mixed: original + Arabian + refill** | **$68 → $46.25** | **$51.25** |
| 7 | Lattafa Al Hambra original | 45% only | $14.90 |
| 8 | Khamrah refill | 10% only | $10.40 |
| 9 | Not eligible | no discount | $15.00 |
| 10 | Mixed + WELCOME-10 | WELCOME-10 refused; Black Friday kept | $29.65 |

## 6. Live theme settings
- **How they were set:** live `config/settings_data.json` was pulled fresh, and was unchanged since the backup. Exactly 3 keys were added, and only that file was pushed:
  - `als_bf_arabian_handle` = `black-friday-arabian-perfumes`
  - `als_regular_offers_paused` = true
  - `als_bf_enabled` = true
- **Backup of the file before the change:** in the scratchpad (`settings_data.live-before-bf.json`), and identical to the fresh theme backup.

## 7. Live verification (main theme 143709175906, not a preview)
- **Gate:** `window.alsBF` reports active and not a preview, ending 2026-11-28 00:00 Beirut.
- **Old offers:** the Buy 2 Get 1 and Refill Pair messages are hidden (8 elements, `display: none`).
- **Welcome invitation:** appears on its own, about 3 s after arrival, then closes; stored for 24 h. Not shown on search, cart, checkout or the perfume builder.
  - Phone: 343×367 px, clear of WhatsApp. Desktop: bottom-left.
- **Noir Accord:** shows "7 days 23 hours" and "Friday 27 November, midnight · Beirut time". Its links go to Original Package, the Black Friday Arabian collection and Refill Bottles.
- **Cards:** the top card on Original Package, the heart card on Lattafa and on the Black Friday Arabian collection, and the base card on Refill Bottles.
  - No horizontal scrolling at 375 px or at 1440 px.
- **Product note:** Lattafa Angham shows "20% off this piece".
- **Cart line:**
  - Two refills plus an original came to $47 → $30.05, with "You are saving $16.95".
  - Checkout showed $35.05, including $5 delivery.
- **Search:** "lattafa" returns 198 results.
- **Perfume builder:** loads at "Step 1 of 6", $35. Its files were not touched.
- **Tracking markers:** GA4/gtag, Meta Pixel, TikTok and WhatsApp are present on the page.
  - These are the same markers as before; no tracking file was changed.
- **Console:** no JavaScript errors from the theme.
- **Screenshots:** [`live-screens-2026-11-20/`](live-screens-2026-11-20/).

## 8. Follow-up fix during verification: breadcrumbs
**Problem:**
- When a product page is opened directly, the breadcrumb takes the product's first collection.
- After the new collection was published, that became "Black Friday – Arabian Perfumes" for the 365 Arabian products.
- On a phone, that long name overlapped the product title. Google's breadcrumb data used the same collection.

**Fix:**
- Both `snippets/als-product-breadcrumbs.liquid` and `snippets/als-breadcrumb-schema.liquid` now skip collections whose handle contains `black-friday`.

**Verified:** on dev first, then pushed to live (only these 2 files). Results:
- Lattafa Angham shows "Home › Lattafa › product" in both the visible trail and the BreadcrumbList data.
- Sauvage still shows Original Package.

## Rollback
- **Instant:** untick "Discounts are active and verified" in Theme settings › Black Friday campaign, and set the three Black Friday discounts' end date to now.
- **Old offers:** reactivate Buy 2 Get 1 and Refill Pair by removing their end dates, and untick "Regular offers paused".
- **Full rollback:** publish backup 167398244450.
