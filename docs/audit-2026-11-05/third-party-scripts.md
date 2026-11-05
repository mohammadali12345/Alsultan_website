# Duplicate third-party scripts — sources and safe fixes (2026-11-05)

**Read-only investigation.** No pixel, app, channel or tracking setting was changed.
**Method:** I traced each network request back to the script that started it (Chrome DevTools protocol), on the live home page at 390 px, and read the store's web-pixel list from the page.

## Tracking pixels on the storefront
| Pixel / tag | Loaded by | Copies | Verdict |
|---|---|---|---|
| Google tag **G-2G5TV8PRF3** (GA4) and **GT-WP5SQVNF** (Google tag, with Merchant Center MC-1WWX5HTQJ4 on purchase and view_item) | **One** web pixel: `web-pixel-1818460258`, the **Google & YouTube** sales channel | 3 `gtag/js` downloads | See below. **Not** TiXel or the theme. |
| Meta pixel 1154639226517431 | `web-pixel-1235583074`, the **Facebook & Instagram** channel | 1 | Fine |
| TikTok pixel D3NPMN3C77U1STIOIQ30 | **Theme code** (`layout/theme.liquid`, loaded after page load) | 1 | Fine. Omega TikTok's web pixel is installed, but its pixel list is empty, so it doesn't double-fire. |
| Judge.me, Omega, and 4 other app pixels | Shopify web-pixel sandbox (isolated, no extra main-page script) | 1 each | Fine |

### Why Google loads 3 times
1. `gtag/js?id=G-2G5TV8PRF3`: the Google & YouTube pixel loads the GA4 tag directly.
2. `gtag/js?id=GT-WP5SQVNF`: the same pixel loads the combined Google tag.
3. `gtag/js?id=G-2G5TV8PRF3&cx=c`: **started by #2**. The GT-WP5SQVNF Google tag lists G-2G5TV8PRF3 as one of its destinations, so it fetches that again.

**So the duplication comes from the Google tag setup, not from two apps.**
- **Cost:** two extra script downloads on every page.
- **Possible double-counting:** GA4 may count page views twice. This needs checking in GA4, see step 1 below.

**Safe fix (owner, in Google, no tracking removed):**
1. **Check for double counting:** GA4 → **Admin → DebugView**, or **Realtime**. Open one page on the store and see whether `page_view` arrives once or twice.
2. **If it arrives twice:** Google Tag Manager / **Google tag settings for GT-WP5SQVNF → Destinations**. Keep G-2G5TV8PRF3 as a destination *of that tag*, and in the **Google & YouTube** channel reconnect so it sends only GT-WP5SQVNF. Don't remove either ID until GA4 confirms data still arrives.
3. **If it arrives once:** gtag is already removing duplicates. Leave it as it is; the cost is only the extra download.

## Supachat (WhatsApp widget), stylesheet twice
- **Source:** both copies come from the **same app embed** (Supachat WhatsApp, extension version 70).
  1. Shopify adds its declared stylesheet to the page `<head>` (render-blocking).
  2. The embed's own code adds a second `<link>` to the same `style.css` at the end of the page.
- **Theme fix:** not possible. Both are inside the vendor's extension.
- **Safe fix:** report it to Supachat support: "your app embed block includes `style.css` both via the schema `stylesheet` and an inline `stylesheet_tag`; please keep one". **The widget and its tracking stay as they are.**

## Instafeed (GSC Instagram Feed)
- **What's loaded:** its embed loads `gsc-instafeed-widget.js` (about 64 KB) and CSS on **every page**, while the feed itself is only on the home page.
- **Safe fix:** in the **live theme editor → App embeds**, the Instafeed embed could be turned off *only if* the home-page feed block still works without it. Test on the dev theme first. Alternatively, replace it with a native Instagram section, which needs your approval (audit E4).
- No tracking is involved.

## Not duplicated, but worth knowing
- **Wheelio, page-speed-optimizer, Orichi ChatGPT Ads pixel:** each loads its own script once on every page.
  - **Orichi:** carries advertising tracking, so it's left alone.
  - **Wheelio:** an exit-intent pop-up. Its value against its cost is a business call.
- **Google Fonts Cormorant, in the perfume CTA and builder:** loaded twice alongside the theme's self-hosted Cormorant. Kept because removing it changes the builder's font loading. It's a small change if you want it later.
