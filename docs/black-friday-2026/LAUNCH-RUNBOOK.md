# Black Friday 2026: launch runbook (launch = the moment you approve)

**Campaign:** from launch until **27 November 23:59:59 Beirut** (Shopify end time **Nov 28, 12:00 AM**, store time zone Beirut / GMT+2).

| Offer | Applies to |
|---|---|
| 45% | Original Package |
| 20% | Arabian Perfumes (collection 493380075618, 365 products) |
| 10% | Refills (Refill Bottles) |

## Already done (approved A1–A4), nothing is public
| Item | ID | State today |
|---|---|---|
| Collection **Black Friday – Arabian Perfumes** (manual, 365 verified products, 4 unverified excluded) | 493380075618 | **No sales channels.** Not visible anywhere. |
| Discount **Black Friday – 45% Original Package** (automatic, Original Package, combines with product discounts only) | 1509708398690 | **Expired.** Dates 18 Nov 9:41 PM → 18 Nov 11:00 PM, so it can't apply to any order. |
| Discount **Black Friday – 20% Arabian Perfumes** (automatic, collection 493380075618, product combos only) | 1509708562530 | **Expired.** Same dates. |
| Discount **Black Friday – 10% Refills** (automatic, Refill Bottles, product combos only) | 1509708791906 | **Expired.** Same dates. |

**Why expired rather than scheduled:**
- A future start date would switch the discounts on by itself, possibly before you approve.
- An expired discount can never apply. Launching just means changing its dates.

## Launch sequence (about 10 minutes; nothing below happens before your launch approval)
1. **Theme** (needs one theme slot; the library is 20/20):
   1. Delete old backup **166740721762**. Its one unique file is archived in Git (`c485c16`). Needs your approval of this ID.
   2. Duplicate live as `Backup-live-pre-black-friday-2026-11-19`. Verify it file by file, including `templates/*`, `locales/*`, `config/*` and `sections/*.json`.
   3. Conflict check: the 6 edited files on live equal the Phase 9B version (`0e07777`), and the 4 new files are absent.
   4. Push the 10 files (`deploy-manifest` below) with `--only` and `--nodelete`. **Nothing shows yet:** the campaign switch is off.
2. **Discounts on**, in the same minute:
   - Edit each of 1509708398690, 1509708562530 and 1509708791906: start = **now**, end = **Nov 28 2026, 12:00 AM**. Status becomes **Active**.
3. **Old promotions off** (deactivate, do not delete), in the same minute:
   - **Buy 2 Get 1** (1421695418466): end date = **now** (More actions › Deactivate). Status becomes Expired, with all settings kept.
   - **Refill Pair – Save $2** (1498642481250): the same.
   - **Not restarted automatically.** To restore later: remove the end date or reactivate.
4. **Collection visible:** give 493380075618 the **Online Store** channel, so the 20% landing page and the Noir Accord link work.
5. **Theme settings on live** (Theme settings › Black Friday campaign):
   - Arabian Perfumes collection handle: `black-friday-arabian-perfumes` (confirm the exact handle once it's published).
   - Tick **Regular offers paused**.
   - Tick **Discounts are active and verified: show the campaign**. The campaign appears at once: cards, notes, cart line, seal and welcome invitation.
6. **Live verification** (no orders):
   - Run `discount-test-kit.js` with `CODES=` empty, which uses the real automatic discounts.
   - Then the cards, notes, cart, checkout totals and invitation on a phone and on desktop.
   - **Rollback trigger:** any wrong total.

## Rollback
- **Instant:** untick "Discounts are active and verified" (theme), then set the three Black Friday discounts' end date to now.
- **Old promotions:** remove the end date on Buy 2 Get 1 and Refill Pair, and untick "Regular offers paused".
- **Theme:**
  - push the `0e07777` versions of the 6 edited files and delete the 4 new files;
  - or publish the fresh backup.

## Deploy manifest (10 files)

| File | Live today | Change |
|---|---|---|
| `snippets/als-black-friday.liquid` | absent | New: gate, seal and Noir Accord, welcome invitation, cards, notes, cart line, old-offer hider |
| `snippets/als-black-friday-card-style.liquid` | absent | New: the three card designs (collection pages only) |
| `assets/als-black-friday.css` | absent | New: seal, Noir Accord, invitation |
| `assets/als-black-friday.js` | absent | New: behaviour (loaded only while the campaign is on) |
| `config/settings_schema.json` | = 0e07777 | Campaign settings, all safe by default (switch off, regular offers not paused) |
| `layout/theme.liquid` | = 0e07777 | +2 render lines |
| `sections/main-product.liquid` | = 0e07777 | +1 render line |
| `sections/main-collection-product-grid.liquid` | = 0e07777 | +1 render line |
| `sections/main-cart-footer.liquid` | = 0e07777 | +1 render line |
| `snippets/cart-drawer.liquid` | = 0e07777 | +1 render line |
