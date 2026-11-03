# Deploy report: six-note blends (2026-11-03)

**Status: live and verified.** Customers can choose 1–6 notes. Recommendations take the balance between top, heart and base notes into account. The V2 scene, bottle, lighting, engraving and reveal are unchanged.

| Item | Value |
|---|---|
| Live page | https://al-sultancosmetics.com/pages/create-your-own-perfume |
| Live theme | 143709175906 |
| Code commit | `12e2794` (branch `feat/perfume-builder-atelier`) |
| Files deployed | `assets/perfume-builder.js`, `assets/perfume-builder.css` (nothing else) |
| New backup | **166885490786** "Backup-live-pre-six-notes-2026-11-03", verified identical to live (449 files) |
| Rollback | Publish 166885490786, or push the `96e608a` versions of the 2 files |
| Product | Create Your Own Perfume 50ml, variant 50793173123170, $35.00 (unchanged) |

## Theme slot
- **Deleted** with owner approval: 166605848674 "AlSultan BACKUP Live 2026-10-25 pre-phase5" (unpublished).
- **Checked before deleting:**
  - A fresh pull matched the 2026-10-28 audit copy: 414 files, no differences.
  - Every file exists elsewhere: 410 are identical in backups that remain, and 4 are in Git history. There were 0 unique files.
- **Library:** 20/20 again after the new backup.

## Deploy checks (`docs/tools/deploy-launch.sh`, BASE_COMMIT=96e608a)
- Full live pull: 449 files.
- **Conflict check:** both live files equalled `96e608a` (the last deploy). Passed.
- **Backup** uploaded and pulled back: identical.
- **Post-deploy pull:** only the 2 files changed, each identical to `12e2794`.

## Live verification (public URL, no preview)
| Check | Result |
|---|---|
| `cart-test.js live` | 17/17 |
| Mobile, 6 notes | One 50ml line at $35.00. Notes lists all six. The cart page shows them, they survive a quantity change, and the checkout handoff lists every note at $35.00 (not paid). |
| Desktop, 1 note | Same checks pass. |
| Product page | Redirects to the builder. |
| Homepage button | Opens the builder directly on Step 1 (live theme). |
| Recommendations | Change after every pick and never repeat a chosen note. A guided Woody blend ends at 2 opening / 2 heart / 2 base. |
| 3 notes | Still open; "3 of 6 notes selected". |
| 6 notes | Six filled slots, balance line, "Your blend is complete". |
| Seventh note | Blocked. The visible tray message reads "You have chosen six notes, the maximum…" and it is announced to screen readers. |
| Remove / replace | The removed note fades out (5 left); a new pick brings the blend back to 6. |
| Back/Forward, refresh | All six notes kept. |
| Reveal | All six notes, by layer (two columns on desktop). Line-item property `Notes` = "Bergamot (opening), Lemongrass (opening), Geranium (heart), Lavender (heart), Rosewood (base), Sandalwood (base)". |
| V2 scene | All layers load. Lighting for Fresh, Floral, Woody and Dark identical to before; note sweep and ripple; intensity; "LAYLA NIGHTS" engraving; reveal fill. |
| Layout | No horizontal overflow at 390 or 1440 px; no page errors. |
| Store regression | Home, a collection, `/collections/all`, a product, the perfume product, cart and search all return 200 on the live theme. The homepage is unchanged (15 sections, same CTA image, no builder assets). The cart was emptied. |

Not changed: pricing, Shopify notifications, checkout settings, homepage, other sections. No order was placed.

## Tests on the dev theme before the deploy
- Engine 30/30 (8 new six-note tests).
- Flow 24/24.
- Cart 17/17.
