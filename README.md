# FAIZ JEWELLERS storefront

Open `main.html` directly, or run the local preview server with `node serve.cjs` and visit http://127.0.0.1:3000. No packages are required.

For a production static build, run `node build.cjs`. Vercel uses `vercel.json` to build and serve `dist/`, including the root `index.html`.

## Files

- `main.html` contains the storefront and dialogs.
- `premium.css` contains the responsive design system.
- `store-data.js` contains the existing catalogue, testimonials and contact configuration.
- `storefront.js` handles navigation, product details, filters, saved pieces and WhatsApp inquiries.
- `storefront.test.cjs` contains dependency-free interaction tests. Run `node --test storefront.test.cjs`.

## Before publishing

Confirm the catalogue prices, purity claims, images and testimonials against the business records. The original project uses Unsplash image URLs and a placeholder WhatsApp number. Update `WA_NUMBER` in `store-data.js` with the verified business number and replace image URLs with approved product photography.

The new, bestseller and trending selections are editorial lists in `storefront.js`. Connect actual launch and sales data when available. Set `SOCIAL_URL` in `store-data.js` to the verified Instagram profile to enable the follow link.

The original project has no authentication, inventory, payment or newsletter backend. The account area, wishlist, bag, recently viewed items and new reviews use local device storage. Checkout and collection-update requests open WhatsApp for the customer to send. Availability and delivery are confirmed by the concierge.
