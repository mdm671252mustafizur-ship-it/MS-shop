# MS Shop — Project Overview

## Project purpose

MS Shop is a static, multi-page e-commerce storefront focused on everyday products. Product and order prices are presented in Bangladeshi Taka (৳); pages include Bangladesh-specific delivery locations and store details. The interface supports English (the default) and Bengali through the shared `js/language.js` dictionary-based translator. The selected language is saved in browser storage and shared across pages; text without a translation entry remains in its original language.

The customer experience includes product browsing and detail pages, search and sorting, cart and checkout, wishlist/favorites, coupon collection and application, saved addresses, profile, order history, settings, and a product Voucher Zone. An admin dashboard manages catalog, coupons, orders, feedback, delivery charges, customers, visitor demo data, and store contact settings.

This workspace is front-end HTML, CSS, and browser JavaScript. Firebase Auth, Firestore, and Storage are used when configured; several services have browser `localStorage` fallbacks. No server application or package/build setup is included.

## Pages and files

### HTML pages

| File | Purpose |
|---|---|
| `index.html` | Storefront product grid, search/sort controls, announcements, shared navigation/footer, and home Voucher Zone. Loads `js/home.js` and `js/voucher-zone.js`. |
| `product.html` | Product detail, gallery, size/quantity selection, cart/favorite actions, reviews/comments, related products (“You may also like”), and Voucher Zone. Most page behavior and styling are inline. |
| `cart.html` | Active cart page. Manages selected items, quantities, favorites, coupon summary, fees, delivery display, and checkout staging with inline CSS/JavaScript. |
| `checkout.html` | Active checkout, address selection/editing, delivery calculation, coupon validation, order summary, order submission, and confirmation. Page-specific styles and logic are inline. |
| `coupons.html` | Collected coupon cards, Available/Expired filters, code entry, eligibility sorting for an order-origin visit, Apply behavior, return navigation, and theme controls. Loads `js/coupons.js`. |
| `account.html` | Active sign-in/create-account page, password reset and Google sign-in; authentication logic is inline. |
| `profile.html` | Profile details, avatar/cover controls, verification state, and admin link; page behavior is provided by `js/account.js`. |
| `address.html` | Customer address book with Bangladesh division/district/upazila selectors, search, default selection, and create/edit/delete actions. Loads `js/account.js` and uses `ShopData.UserService`/`LocationService`; supported local or Firebase data paths persist records rather than keeping them only in page memory. |
| `orders.html` | Customer order history with search/filter, status tracking, a placed-time cancellation countdown for eligible orders, order details, and WhatsApp support; `js/orders.js` supplies the page behavior. |
| `wishlist.html` | Current dedicated wishlist/favorites page, with move-to-cart and remove/clear actions implemented inline. |
| `settings.html` | Full-viewport Settings card with Password & Security, Theme, Language, Rules, Help, Logout, and Admin Panel options. The Language selector persists English/Bengali in `msshop-language`; the shared `js/language.js` module applies dictionary translations on this and other pages. Several option rows remain placeholders. Logout uses `ShopData.UserService` and redirects to `account.html`; Admin Panel links to `admin.html`. |
| `notifications.html` | Notifications inbox in the shared header/drawer/footer shell, with language support, light/dark/system theme, category counts, read/delete/restore actions, and persistent delivery preferences. It also loads the shared `js/language.js` translator. Page styles and inbox behavior are in `css/notifications.css` and `js/notifications.js`. |
| `admin.html` | Admin sign-in gate and dashboard shell; `js/admin.js` provides the dashboard and data actions. |
| `skeleton-loader.html` | Standalone loading-skeleton visual example; not part of the normal storefront flow. |
| `dots-loader.html` | Standalone dots-loader visual example; runtime loading is handled by `js/shop-ui.js`. |

### JavaScript

| File | Purpose and status |
|---|---|
| `js/firebase-config.js` | Publishes `window.MS_FIREBASE_CONFIG` for browser Firebase initialization. |
| `js/data.js` | Shared `window.ShopData` adapter: Firebase initialization and product/cart/wishlist/order/coupon/user/location services with supported local fallbacks. `OrderService.create()` creates a six-character random `MS-XXXXXX` public ID after bounded collision checks and uses it as the Firestore document ID when connected. |
| `js/shop-ui.js` | Shared loading skeleton/dots loader helpers used by pages. |
| `js/common.js` | Shared customer drawer, account state, search behavior, badges, announcement dismissal, and footer contact/social hydration. Language translation is handled separately by `js/language.js`. |
| `js/home.js` | Storefront product loading/rendering, review statistics, product filters/sort, quick view, cart and wishlist actions. |
| `js/language.js` | Shared English/Bengali dictionary translator for page text, common accessibility/placeholder attributes, and dynamically added content. Defaults to English, persists selection in `msshop-language`, and reacts to storage changes across tabs. |
| `js/voucher-zone.js` | Connects the `[data-voucher-zone]` sections on the home/product pages to available/collectible offers. |
| `js/coupons.js` | Coupons-page collection state, eligibility display/sort, manual Apply/code submission, sheet, return routing, and theme. |
| `js/account.js` | Profile, address book, account coupon listing, settings, and verification-related page behavior. Order history is handled separately by `js/orders.js`. |
| `js/orders.js` | My Orders rendering, search/filter, order ID display normalization, progress timeline, details sheet, WhatsApp support, and time-limited cancellation for eligible orders. |
| `js/notifications.js` | Notifications-page theme controls, persisted inbox state, category counts and filters, read/delete/restore actions, saved delivery preferences, and inline SVG icons for cards/actions. Site language translation is provided by `js/language.js`. |
| `js/admin.js` | Admin dashboard, demo data, products, coupons, customers, orders, review/comment moderation, visitor demo, delivery/thana charges, contact settings, and product image uploads. |
| `js/cart-wishlist.js` | Older combined cart/wishlist/checkout implementation. It is not loaded by current `cart.html` or the current standalone `wishlist.html`; treat it as legacy unless a page explicitly loads it. |
| `js/account-auth.js` | Separate older authentication implementation; current `account.html` uses its own inline auth logic and does not load this file. |
| `scrept.js` | Legacy standalone storefront/demo implementation with its own sample data, dollar prices, filters, overlays, and demo checkout. Not loaded by current storefront HTML. |

There are no `js/main.js`, `js/auth.js`, or `js/cart.js` files in the current workspace. The active equivalents are split among the page scripts, inline code, `js/common.js`, and `js/data.js`.

### CSS

| File | Purpose and status |
|---|---|
| `css/common.css` | Shared storefront header/drawer, page primitives, common controls, footer, and responsive styles. |
| `css/home.css` | Storefront product-grid and product-card styles. |
| `css/account-pages.css` | Shared account, profile, address, order, coupon, and settings page components. |
| `css/admin.css` | Admin dashboard styling. |
| `css/brand.css` | Small shared logo-prefix rule. |
| `css/store-footer.css` | Isolated shared footer styling for cart, product, and checkout pages (and pages that explicitly link it). |
| `css/coupons.css` | Coupon-card page styling. |
| `css/orders.css` | My Orders cards, progress tracker, cancellation countdown/actions, and order-details sheet styling. |
| `css/notifications.css` | Notifications-page-only presentation, responsive notification cards and settings, scoped light/dark/system theme variables, and uniform currentColor-stroked SVG icon styling. |
| `css/voucher-zone.css` | Voucher Zone carousel/track styling. |
| `css/styles.css` | Present legacy/general stylesheet, not linked by the current page set described above. |

Cart, checkout, product details, account, and wishlist also contain substantial inline page-specific CSS. Those inline rules are part of the pages, not shared CSS modules.

### Other project files

- `fayarbass.file` — Firestore security rules source. Editing it locally does not deploy rules.
- `file.md` — Additional project note/document file.
- `README.md` — This overview.
- `PROJECT_DETAILS.md` — Step-by-step architecture, data, and flow reference.

## Key features and business rules

### Product and cart

- The product catalog is read through `ShopData.ProductService`; the storefront supports search, sort, stock, ratings, sale pricing, and product links.
- Product details include image navigation, variant/size choice when configured, stock-aware quantity, cart/favorite actions, reviews/comments, and related products.
- Detailed cart rows are stored as `cart`; the compact shared cart is `msshop-cart`. Detailed rows preserve variant and checkout display information, while compact rows aggregate `{id, qty}` for badges and shared services.
- The active cart lets customers select which rows are included in the cart subtotal/checkout, adjust quantities, remove lines, favorite items, and review fee/delivery totals.

### Voucher collection, eligibility, and application

- The Voucher Zone offers collection; collection and application are distinct actions. Coupons-page cards list the customer’s collected offers. A code must be collected and remain active, unexpired, unused, and eligible before it is accepted.
- Application is customer initiated through an eligible card’s **Apply** action or a code submitted on the coupon/checkout interface. No alternate voucher is automatically selected when a current one becomes ineligible.
- Minimum spend is checked against the product subtotal for the order in Cart/Checkout, not against delivery or service fees. Below-minimum cards show the remaining amount when the page has an order origin and cannot be applied.
- Coupon definitions are sourced from `CouponService` (Admin Panel/Firestore or local fallback): active state, expiry, minimum spend, discount type, and value. Fixed discounts are capped at the subtotal; percentage discounts are calculated from the eligible subtotal and floored to an integer Taka amount.
- Collected offers sort with eligible active/unused offers first and below-minimum active/unused offers next when opened from Cart/Checkout. Used and expired offers are disabled and sorted at the bottom. Menu-opened coupons do not compare the cart subtotal or show order progress.
- One-time usage is tracked by `CouponService` used-coupon records. Checkout revalidates before order placement and marks an applied coupon used after a successful order.
- When Cart/Checkout totals change so that an applied coupon no longer meets its configured minimum, the coupon/discount is cleared rather than substituted.

### Cart and checkout order total

- Cart subtotal includes selected rows. Its inline page settings currently define currency, delivery fee, COD fee, platform fee, and a free-delivery threshold; the voucher link opens `coupons.html?from=cart`.
- Checkout calculates the product subtotal from the checkout items. It resolves delivery by product offers and selected Bangladesh division/district/upazila using the configured site delivery settings/rates. COD and platform fees are included only when enabled in site settings.
- Checkout total is subtotal minus eligible coupon discount plus delivery and enabled fees. It verifies current stock and price in Firebase mode before placing an order and asks the customer to review if a price changed.
- Successful checkout stores an order, displays confirmation, and removes ordered quantities from the cart. The active checkout uses cash on delivery.

### Account and Admin Panel

- Account pages cover sign-in, profile, saved addresses, orders, wishlist, coupons, and notification preferences. `address.html` uses `js/account.js`, `ShopData.UserService`, and Bangladesh `LocationService` selectors for address CRUD; supported local/Firebase service paths persist the address book. Firebase user-specific data remains subject to Auth and Firestore rules.
- `settings.html` includes a working English/Bengali selector and logout; the chosen language is stored in `msshop-language` and applied across pages by `js/language.js`. Password & Security, Rules, and Help remain placeholder links; the Admin Panel destination has its own gate.
- The Admin Panel exposes catalog and coupon CRUD, order status, customers, reviews/comments, visitor demo data, delivery rates, thana/upazila rates, and store contact/social settings. Client-side admin UI checks do not replace Firestore security rules.

### Recent UI updates

- Customer-facing page headers include a notification bell beside the cart. The bell links to `notifications.html`, uses the specified outline SVG, and matches the cart control's size, shape, and background in light and dark themes.
- A small red dot on the bell indicates unread notifications.
- Back links on both `notifications.html` and `settings.html` lead to the home page (`index.html`).

- The active `orders.html` page loads `js/orders.js` and uses the shared header/drawer/footer modules alongside `css/orders.css`. It renders order history without waiting indefinitely for asynchronous data: an initial cache/empty state is shown and the loader is released with a failsafe. Duplicate order records are deduplicated when local and remote data are combined.
- Order IDs are displayed in the `MS-XXXXXX` format. The shared `ShopData.generateOrderId` generator uses bounded collision checks; the Orders page also normalizes IDs for display and search.
- Order cards show the progress tracker (Placed, Pending, Confirmed, Shipped, Delivered) and **View details**. Eligible cards show a live 30-minute cancellation countdown based on `placedAt`, a **Cancel order** action, and a locked/expired state after the deadline. Cancellation is guarded by status and remaining time, confirmed by the customer, and persisted locally or to Firestore when configured. The order-details sheet has a centered close control and a **Need help on WhatsApp** action.

## Setup, preview, and Firebase

1. Open the project in the browser preview and click **Run**. The project is static HTML/CSS/JavaScript; no package installation or build step is defined.
2. Firebase SDK scripts are loaded from the Firebase CDN on active Firebase pages. Firebase behavior requires a valid project configuration in `js/firebase-config.js`, the required Auth/Firestore/Storage services, and compatible deployed rules.
3. With placeholder/unavailable Firebase configuration, supported adapter paths use browser `localStorage` fallback/demo data. Demo/local orders are not server-side production order processing.
4. Firestore rules are stored in `fayarbass.file`; publish/deploy them separately. Do not treat a local rule-file edit or client-side admin check as a security boundary.

## Data locations at a glance

| Data | Browser storage | Firebase path when applicable |
|---|---|---|
| Catalog | `msshop-products` | `products/{productId}` |
| Cart | `cart`, `msshop-cart` | Compact service currently uses local storage; detailed checkout rows are browser-stored. |
| Wishlist | `msshop-wishlist`, legacy `favorites` | `users/{uid}/wishlist/{productId}` |
| Coupons | `msshop-coupons` | `coupons/{couponId}` |
| Collected/used coupons | `msshop-collected-coupons`, `msshop-used-coupons` | User subcollections `collectedCoupons` and `usedCoupons` |
| Orders | `msshop-orders` | `orders/{orderId}` |
| Profile/addresses/settings | Profile/address/account settings use their `UserService` local fallbacks (including `msshop-profile`, `msshop-addresses`, and `msshop-settings`); checkout also uses `addrBook`, `addrSel`, and `ck`. `address.html` uses the account service; Checkout keeps a separate address flow. | `users/{uid}` (profile and address fields when accessed through supported account services) |
| Store settings | `msshop-store-settings` | `settings/site` |
| Notifications inbox/preferences and site language | `msshop-notifications`, `msshop-notification-prefs`, `msshop-language` | Browser-local inbox/preferences and shared English/Bengali selection; no remote inbox backend is implemented. English is used when no saved language preference exists. |

For exact key semantics, page flows, service methods, and maintenance constraints, see [`PROJECT_DETAILS.md`](PROJECT_DETAILS.md).
