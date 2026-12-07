# Kedai Motor RS website starter

This is a static, responsive starter storefront. It includes:
- Product catalogue with search and category filters
- Shopping cart
- Customer checkout form that creates a WhatsApp order enquiry
- Editable product catalogue in `products.js`
- Shop settings in `config.js`

## Before publishing
1. Replace `assets/shop-logo.png` with your real logo (keep that exact filename).
2. Open `config.js` and replace `60XXXXXXXXX` with the shop's WhatsApp number in international format, digits only. Example: `60123456789`.
3. Edit `products.js`: add confirmed prices, image paths, variations and stock details. Prices are intentionally blank until confirmed.
4. Test the site locally by opening `index.html` in a browser.

## Publish free with Cloudflare Pages
1. Create a GitHub account and a new repository.
2. Upload all files and the `assets` folder to the repository root.
3. In Cloudflare Dashboard, open Workers & Pages > Create > Pages > Connect to Git.
4. Select the repository. For a plain static site, leave the build command blank and set the output directory to `/` if prompted.
5. Deploy. Cloudflare will provide a `*.pages.dev` address.

## Important limitations in this starter
- The checkout currently sends an order enquiry to WhatsApp. It does not collect online payments.
- The cart is browser-session only; there is no shared inventory/order database yet.
- There is no secure admin dashboard yet. `products.js` is edited by the site owner and redeployed.
- Do not publish customer data or secret keys in the website files.
- Product prices, stock, fitment and delivery charges must be confirmed by the shop before going live.

## Suggested next upgrades
1. Add your logo, WhatsApp number and real product photos.
2. Add confirmed prices and product variations.
3. Add a secure admin dashboard and hosted database.
4. Integrate a Malaysian payment gateway only after merchant onboarding and testing.
