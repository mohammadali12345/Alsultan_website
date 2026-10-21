# Staff "New order" notification — WhatsApp share button

Lives in Shopify admin, **not in the theme**: Settings → Notifications → Staff notifications →
New order → Edit code. These files are a record and rollback copy; Shopify CLI does not push
this folder.

- `whatsapp-share-button.liquid` — the block inserted directly after the main "View order"
  button (after its `<!--<![endif]-->`). Adds a green "Share order on WhatsApp" button that opens
  `https://wa.me/?text=…` with the order summary (order number, date, customer, phone, address,
  delivery, payment, items with quantities and prices, subtotal, discounts, shipping, tax,
  total, note, visible order attributes). The owner picks the employees' group and presses Send.
  The message is built only with `assign`/`append` because Shopify's notification Liquid does
  not apply `{%-`/`{{-` whitespace trimming.
- `new-order-ORIGINAL-before-whatsapp-2026-10-21.liquid` — the exact template before the change
  (SHA-256 8a133731…7376). To roll back: paste it into Edit code and Save.

Live since 2026-10-21. Verified with Shopify's own preview renderer (sample order #9999) and
WhatsApp's share page.
