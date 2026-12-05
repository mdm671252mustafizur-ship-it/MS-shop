# MS Shop — Technical and Functional Reference

This document describes the current workspace as inspected. It distinguishes active page implementations from unused/legacy files. It is a browser-only multi-page project; there is no application server or build pipeline in the workspace.

## 1. Architecture and runtime

### 1.1 Page layers

1. **HTML pages** provide page markup and often inline JavaScript/CSS.
2. **Shared styles** in `css/` provide reusable store, account, footer, coupon, Voucher Zone, and admin presentation.
3. **Shared browser modules** load in page script order. Firebase SDK compat scripts, `js/firebase-config.js`, `js/data.js`, `js/shop-ui.js`, and `js/common.js` are commonly loaded before page behavior.
4. **`window.ShopData`** in `js/data.js` is the common service adapter. It selects Firebase-backed operations when initialized and local fallbacks where supported.
5. **Firebase rules** in `fayarbass.file` determine actual Firestore permissions. UI gates are not a security boundary.

### 1.2 Current page inventory

| Page | Active behavior and implementation |
|---|---|
| `index.html` | Shared header/announcement/footer, product section, sort/search, empty state, quick-view modal, and Voucher Zone. Uses `js/home.js`, `js/common.js`, `js/data.js`, `js/shop-ui.js`, and `js/voucher-zone.js`. |
| `product.html` | Inline page script handles product detail, gallery, stock/quantity, size, add/buy, favorites, share, reviews/comments, and related products; shared adapter and Voucher Zone module are loaded. |
| `cart.html` | Current full cart implementation is inline, including cart hydration, selection, coupon and order summary, theme, and checkout staging. It loads shared adapter/common modules. It does not load `js/cart-wishlist.js`. |
| `checkout.html` | Inline checkout implementation; product hydration, address book, delivery, coupons, validation, live order creation, cart update, confirmation, and UI are page-local. |
| `coupons.html` | Coupon collection/use interface. Its markup supplies card/list, tabs, code form, theme controls, return link, bottom sheet, and status regions; `js/coupons.js` performs state and actions. |
| `account.html` | Inline Firebase email/password and Google Auth, reset, registration, validation, and redirect allowlist. `js/account-auth.js` is not loaded. |
| `profile.html` | Profile UI markup with `js/account.js`; supports personal fields, images, verification, and admin indicator/link. |
| `address.html` | Address-book markup with `js/account.js` and `ShopData.LocationService`. |
| `orders.html` | Order-history markup with `js/orders.js`; includes the shared drawer/header/footer shell, searchable/filterable order cards, progress tracking, placed-time cancellation countdown, and a details sheet. |
| `wishlist.html` | Dedicated wishlist markup plus inline JavaScript. It uses `ShopData` for products/favorites/cart, not the old combined script. |
| `settings.html` | Full-viewport Settings card with a Back/Settings heading row and divider. At widths up to 550px, the body and card backgrounds/borders/shadow are removed. Language selection supports English and Bengali, saves `msshop-language`, and works with the shared translator loaded on all HTML pages; English is the fallback when no preference is saved. Password & Security, Rules, and Help remain placeholder links. Logout calls `ShopData.UserService.signOut()` and redirects to `account.html`; Admin Panel links to `admin.html`, whose destination has a separate verified-owner gate when Firebase is configured. This page uses inline language/logout handling plus `js/language.js`, not `js/account.js`. |
| `notifications.html` | Notifications inbox with the shared header/drawer/footer and no header bell; English/Bengali and light/dark/system controls; live category counts; read/delete/restore actions; and persistent delivery preferences. Crisp inline SVGs replace emoji icons. Page CSS and behavior are isolated in `css/notifications.css` and `js/notifications.js`; `js/shop-ui.js` skips the full-screen skeleton on this page to prevent loader lockup. |
| `admin.html` | Admin shell and Firebase SDK (including Storage); `js/admin.js` handles gate, data, and dashboard views. |
| `skeleton-loader.html` | Isolated skeleton example, not a runtime route. |
| `dots-loader.html` | Isolated dots-loader example; runtime loader is in `js/shop-ui.js`. |

### 1.3 JavaScript modules and helpers

#### `js/data.js`

Defines sample product data, the administrator email, Firebase initialization/auth readiness, `currentUser`, `firebaseEnabled`, `isAdmin`, `requireAdmin`, and safe JSON `read`/`write` helpers. `clearUserDataCache()` removes user-scoped local cache keys when authentication identity changes.

It exports the following `window.ShopData` services:

- **`ProductService`** — `getAll`, `getById`, `save`, `remove`. Firebase reads/writes `products`; local mode uses `msshop-products`. Saves normalize price/previous-price/stock fields and require admin authorization through the adapter.
- **`CartService`** — `get`, `set`, `add`, `update`; compact `{id, qty}` rows are stored in `msshop-cart`.
- **`WishlistService`** — `get`, `toggle`, `remove`; signed-in Firebase users use `users/{uid}/wishlist`, otherwise `msshop-wishlist`.
- **`OrderService`** — `getAll`, `create`, `updateStatus`; local orders are in `msshop-orders`, while live orders are stored in `orders`. Creation normalizes user/customer/items/subtotal/delivery/district/total/status and optional discount/coupon/payment fields. It generates a random six-character `MS-XXXXXX` order ID with bounded collision checks against known IDs; in Firebase mode that public ID is also the Firestore document ID. Older order IDs are normalized for display by the Orders page.
- **`CouponService`** — `getAll`, `getValid`, `getCollected`, `collect`, `getUsed`, `markUsed`, `save`, `remove`. It resolves the Admin-configured coupon by normalized code, validates active/enabled state, expiry, collected state, used state, and minimum spend; recognizes percentage and fixed-amount coupon variants; caps fixed discounts at subtotal and calculates percentage amount with integer flooring. Collection/used records use user subcollections in Firebase with local fallback keys. Admin save/remove update Firestore and the fallback coupon list.
- **`UserService`** — profile read/save, profile detail save, address list/create/update/remove, notification settings, store settings, and sign-out. User document data is stored under `users/{uid}` when authenticated; local fallback keys are listed below.
- **`LocationService`** — Bangladesh division/district/upazila data; `getDistricts`, `getUpazilas`, `bind`, and `resolveDeliveryCharge`. `selectorOptions` rebuilds dependent select options; `normalized` supports case-insensitive rate lookup. Rate resolution checks the most-specific `Division|District|Upazila`, then broader combinations, matching configured area records, and legacy/default settings.
- **`profileFields`** — sanitizes basic profile string fields.
- **`money`** — adapter utility currently formats a dollar amount; active shop pages generally implement their own Taka formatting.

The adapter seeds `msshop-products`, `msshop-coupons`, and `msshop-profile` when absent. The starter coupon entry is `FRESH10` with a 10% discount and zero minimum, but runtime use is still subject to the collection/validity rules of `CouponService`.

#### `js/common.js`

- `closeDrawer` / `openDrawer`: update shared navigation drawer visibility, scrim, scroll state, and accessibility attributes.
- `updateAccount` / `syncAccount`: render signed-in account identity or signed-out label.
- `js/common.js` does not apply language preferences. The shared `js/language.js` module translates matching page text using an English/Bengali dictionary, handles common text attributes and dynamically inserted content, and observes saved language changes. `settings.html` stores the selection in `msshop-language`; English is the default. The translation is dictionary-based, so strings not present in the dictionary remain unchanged. Theme preferences are still handled separately by pages that implement theme controls.
- Search submit handler: uses the current page’s product section when present; otherwise routes a submitted search to the storefront query route.
- Announcement dismiss handler removes the announcement element for the current page view.
- `badges`: reads shared cart/wishlist services and updates `[data-cart-count]` / `[data-wishlist-count]`; exported as `window.refreshShopBadges` and refreshed on storage changes.
- `fill`: hydrates footer contact details/social links from settings.
- `hydrateFooter`: reads `settings/site` through `UserService` or local store settings, then fills footer information.
- `shopToast`: shared toast helper that appends an accessible toast to the toast region.

#### `js/home.js`

Loads products from `ProductService`, supports query/sort/product rendering, and refreshes review statistics where available. `productImages` chooses the image list; `deliveryMarkup` formats product free-delivery offers; `card` renders product cards; `render` updates list/count/empty state; `closeQuick` / `openQuick` manage quick view. Product-grid delegated click/keyboard handlers support product navigation, favorites, add-to-cart, and quick view. Quick-view add uses `CartService`.

#### `js/voucher-zone.js`

Initializes each `[data-voucher-zone]` element found on pages such as `index.html` and `product.html`. The module connects offer cards/actions to coupon services and exposes status feedback in each zone. The page markup owns the zone container; coupons page owns the user’s collection/apply list.

#### `js/coupons.js`

The module uses `read`, `write`, `raw`, `esc`, and `money` helpers; `expiryDate`, `couponStatus`, `minimum`, `subtotal`, `minimumMessage`, `discount`, and `discountPercent` normalize and display coupon rules; `loadCoupons` obtains coupon definitions, collected codes, used codes, and products; `currentCoupon` restores current coupon state; `render` filters and sorts cards; `stage` writes an explicitly selected coupon to checkout storage; `selectCoupon` requires collection, unused/active/unexpired status, and (for Cart/Checkout origins) minimum spend before staging; `stageSelectedItems` prepares selected cart rows for checkout; `returnToOrigin` navigates back to Cart/Checkout; `openSheet` / `closeSheet` manage the selection sheet; `confetti`, `copyCode`, and `toast` are UI helpers; `submitCode` validates submitted code; `setTheme` updates saved theme.

Important display distinction: when the query parameter is `from=cart` or `from=checkout`, the module calculates the actual order rows/subtotal, displays remaining minimum spend, and sorts eligible active/unused offers ahead of incomplete offers. Used and expired offers are at the bottom. When opened from the menu without an order origin, it does not compare cart amount or draw minimum progress. The Apply/code path still validates collection and active/expiry/used status; order-origin application additionally checks the current subtotal. A successful Apply returns to the order origin if one was specified.

#### `js/account.js`

The page dispatcher runs profile, address, coupons, and settings page initializers against the current DOM. Order history is handled separately by `js/orders.js`.

- Profile path: reads user/profile data, populates fields, toggles view/edit controls, saves profile, binds image file inputs through `bindFile` (browser image processing), and refreshes/sends email verification. `paint`, `setEditing`, and `fill` update UI state.

- `addressesPage`: binds location selectors, renders addresses, and processes create/default/edit/delete actions through `UserService`. A render token and active UID check prevent stale account data from repainting after identity changes.
- `couponsPage`: renders the account coupon listing from `CouponService.getAll`; this page is separate from the collect/apply behavior on `coupons.html`.
- `settingsPage`: loads/saves notification preference toggles and sign-out.

#### `js/admin.js`

Contains admin email/status configuration, seeded local/demo rows, escaping/local fallback helpers, `toast`, Firestore row shaping (`asRows`), `load`, `save`, `remove`, field/select input render helpers, timestamp normalization, and separate dashboard view renderers/binders. The views cover:

- Dashboard totals, revenue/sales chart data, low stock and recent orders.
- Order search/listing and status update (Pending, Processing, Shipped, Delivered, Cancelled).
- Product listing/edit/create/delete, catalog details, and image resize/upload helpers (`resizeImage`, `uploadProductImage`).
- Coupon create/edit/delete, including code, discount kind/value, minimum, expiry, and enabled state.
- Customer listing.
- Product comment/review listing, tab/filter, hide/show/love, delete, and shop reply actions (`loadCommentsAndReviews`, `updateCommentAction` and view bindings).
- Visitor demo analytics and refresh.
- Delivery fee/free delivery/COD/platform charge settings and specific thana/upazila rates.
- Store contact/social links.

`load` reads Firestore when connected and local fallback/demo datasets otherwise. `save`/`remove` write Firestore where active and update local fallback keys where applicable. The live UI gate checks the configured verified owner email; Firestore rules must still enforce security.

#### `js/language.js`

Loaded by the HTML pages as a shared dictionary-based English/Bengali translator. It defaults to English when `msshop-language` is absent, updates the document language, translates matching text nodes and selected attributes, observes dynamically added/changed DOM content, and listens for cross-tab storage changes. `window.ShopLanguage` exposes `getLanguage()`, `setLanguage()`, and `translate()`. Translations are limited to entries in its Bengali dictionary; product names, user-entered values, and other unmatched text are not automatically translated.

#### `js/notifications.js`

Owns the Notifications page behavior. It initializes immediately when the DOM is ready (or on `DOMContentLoaded`), removes any remaining shared skeleton, and safely tolerates missing optional controls. It renders the sample notification inbox (including MS-formatted order references) and persists inbox contents/read state and delivery preferences in browser localStorage. Shared site language is handled by `js/language.js` using `msshop-language`. Category tabs show live counts; users can mark one/all read, delete one/clear all, and restore the sample set. Card, timestamp, and action icons are inline SVGs with consistent currentColor strokes rather than emoji glyphs. Theme selection uses the shared `theme` localStorage setting (`light`, `dark`, or system mode). Push master state disables dependent push controls, while SMS, email, sound, and quiet-hours settings retain their own values. Notification page styling is scoped under `#notifications-page` and uses the storefront’s lavender/purple gradient palette with matching SVG icon rules.

Page-only styles are in `css/notifications.css`, scoped under `#notifications-page`; the new page loads the common shell modules and has no inline style or script blocks. Existing customer drawer menus link to `notifications.html`, with Settings remaining separately linked to `settings.html`.

#### `js/orders.js`

Owns the active My Orders page behavior. It renders a safe initial cache/empty state and releases the page loader without waiting indefinitely for asynchronous services; remote order loading is token-guarded, and local/remote records are deduplicated. It normalizes displayed order IDs to `MS-XXXXXX`, supports search and status filters, renders the five-step Placed → Pending → Confirmed → Shipped → Delivered tracker, and presents order details in a sheet with a WhatsApp help link. Eligible placed/pending/confirmed orders have a 30-minute cancellation window calculated from `placedAt`; the timer updates live, the UI locks at expiry, and JavaScript rechecks status/deadline before persisting cancellation to local storage or Firestore.

#### `js/shop-ui.js`

Exports `window.ShopUI` helpers for page loading skeleton injection, showing the page after initialization, and a reusable full-screen dots loader with show/hide methods. `skeleton-loader.html` and `dots-loader.html` are standalone visual examples rather than dependencies of these runtime helpers.

#### Legacy/parallel JavaScript files

- **`js/cart-wishlist.js`** is a distinct older combined implementation. It includes a wishlist renderer, cart renderer/totals, coupon form validation against `CouponService.getValid`, location-based delivery lookup, and a demo order submission form. Current `cart.html` and `wishlist.html` do not load it. Do not mistake it for active cart page logic.
- **`js/account-auth.js`** is an alternate auth script with sign-in/register helpers. Current `account.html` uses inline code instead.
- **`scrept.js`** (filename as present) is an old standalone dollar-denominated storefront demonstration. It contains local sample products/categories, filter/sort and cards, wishlist/cart overlay, quick view, and demo checkout. Current storefront pages do not load it.
- Files named `js/main.js`, `js/auth.js`, and `js/cart.js` are not in this workspace. Their responsibilities are implemented elsewhere as described above.

### 1.4 CSS and other files

| File | Role |
|---|---|
| `css/common.css` | Shared store header/drawer, common controls, page primitives, footer and responsive behavior. |
| `css/home.css` | Storefront/product-card styles. |
| `css/account-pages.css` | Profile/account/address/order/coupon/settings shared styles. |
| `css/admin.css` | Admin dashboard. |
| `css/store-footer.css` | Isolated footer styles on pages that link it. |
| `css/coupons.css` | Coupons page. |
| `css/orders.css` | My Orders card layout, progress tracker, cancellation countdown/actions, and order-details sheet, including responsive states. |
| `css/notifications.css` | Scoped responsive Notifications inbox, filter tabs, settings controls, and theme variables. |
| `css/voucher-zone.css` | Voucher Zone track/cards. |
| `css/brand.css` | Logo-prefix brand detail. |
| `css/styles.css` | Present but not linked by current active page set; legacy/general style file. |
| Inline styles | Page-specific styles in `account.html`, `cart.html`, `checkout.html`, `product.html`, and `wishlist.html`. |
| `fayarbass.file` | Firestore rules source. Rules require separate deployment. |
| `file.md` | Additional notes. |

## 2. End-to-end customer flows

### 2.1 Product browsing, product details, related products, and Voucher Zone

1. The storefront loads shared Firebase config/services and calls `ProductService.getAll()` through `js/home.js`.
2. Product cards show catalog name/category/image/current and previous price, rating/review totals, stock/sold/offer indicators where configured, and quick actions.
3. Search and sort update the rendered list; selecting a product opens `product.html?id=<id>`. Favorites toggle through `WishlistService`; add-to-cart uses `CartService` and shared badge refresh.
4. Product detail reads `id` from the URL, looks up the product, renders its images, description, available sizes, stock and delivery offer, and quantity controls. Gallery thumbnails/arrows/touch movement change the image. Size is required if the record defines sizes.
5. **Add to cart** stores the product and selected quantity. **Buy now** prepares a detailed cart item and compact cart row, then opens checkout.
6. Reviews/comments load from product subcollections in live Firebase mode. Signed-in non-anonymous users can review, comment, delete their own content, and react; admin moderation/replies are handled in Admin.
7. “You may also like” renders other catalog products as links to their product pages.
8. Voucher Zone markup appears on the home and product pages. The zone script obtains offers and handles collect actions through `CouponService`; collection saves the code to the user’s collected list (Firestore subcollection when authenticated; local key fallback otherwise). Collection alone does not apply the code to an order.

### 2.2 Cart and Checkout: quantities, subtotal, delivery, and voucher

#### Cart (`cart.html`)

1. Cart initialization loads products, saved detailed lines (`cart`), and compact shared rows (`msshop-cart`). It enriches detailed rows with catalog data while retaining stored variant/detail data.
2. Customers can select all/some cart lines. Only selected lines contribute to the product subtotal and checkout staging. Quantity changes are stock bounded; remove/favorite/clear actions update storage and badges.
3. `render()` calculates product subtotal, applicable coupon discount, delivery, COD fee, platform fee, and total. The current inline settings are `currency: '৳'`, delivery `50`, COD `20`, platform `5`, and `freeDeliveryFrom: 0` (zero means no subtotal-based free delivery threshold in this page configuration). The inline `coupons` object includes a demo/config value, but the shared `CouponService` is authoritative for validity/collection when validation is performed.
4. Coupon metadata persists in local storage as `coupon`, `couponDiscount`, `couponType`, `couponValue`, and `couponMinSpend`. If the selected product subtotal falls below the saved minimum during render, the page clears the coupon state rather than switching to another code. Initialization also asks `CouponService.getValid` to recheck a saved coupon against the current selected subtotal.
5. The Voucher & Code link is `coupons.html?from=cart`. The checkout link stages selected IDs/items and coupon code to local storage before navigation.

#### Checkout (`checkout.html`)

1. Checkout prefers staged `checkoutItems`; otherwise it hydrates from the detailed `cart` or compact shared cart and enriches rows through `ProductService`.
2. Saved addresses are read from checkout keys `addrBook` and `addrSel`; legacy checkout address data in `ck` can seed a local address row. In Firebase mode, address arrays are loaded/saved on `users/{uid}`. The address UI can add, edit, select, and delete entries and uses division/district/upazila fields.
3. Product subtotal is the sum of each current checkout item price times quantity. Coupon minimum eligibility uses this product subtotal only; delivery and service fees do not count toward minimum spend.
4. Delivery is resolved from the address and `settings/site` configuration. Product-level free-delivery flags, `freeAbove`, and `freeQty` offers can reduce delivery to zero. Otherwise configured specific rates/areas and legacy defaults are consulted. COD/platform fees are included only when each configured fee is enabled.
5. A customer can type a code in the voucher interface or navigate to `coupons.html?from=checkout`. `CouponService.getValid(code, subtotal)` verifies coupon existence, active/enabled state, expiry, collection, unused state, and minimum order amount. Fixed discount is capped at subtotal; percentage discount is based on subtotal.
6. Checkout revalidates an applied coupon before creating an order. An ineligible/expired/used/uncollected code is cleared with a message instead of silently replacing it. The current checkout also restores a previously staged `checkoutCoupon` during initialization and validates it silently; this is restoration of an existing code, not selection of a different voucher.
7. In live mode checkout checks each item still exists and has stock; changed price refreshes the total and requires another review. Live order placement requires a signed-in non-anonymous user. Cash on delivery is the active payment method.
8. The total is `product subtotal - coupon discount + delivery + enabled COD/platform fees`. On success, an order is saved to `orders/{id}` (or local demo order storage), coupon usage is recorded, ordered quantities are removed from cart storage, and an order confirmation is rendered.

### 2.3 Coupons page: menu, Cart, Checkout, sorting, and Used lock

1. `coupons.html` loads `js/coupons.js`; `origin` is read from `?from=cart` or `?from=checkout`. These query values determine return destination and whether order subtotal progress is relevant.
2. The script fetches coupon definitions, collected codes, used codes, and product data from the shared services. Only collected vouchers appear as customer-owned coupon cards. A user may enter a code, but selection still requires the code to be collected.
3. **Opened from the 3-line menu (no order origin):** shows collected offers and the All/Available/Expired filters without reading a cart subtotal for minimum-progress display. Active unused offers appear before permanently unavailable offers; Used and Expired are disabled and at the bottom. No order progress/completion bar is rendered.
4. **Opened from Cart or Checkout:** selected checkout/cart lines determine the product subtotal. Active unused vouchers meeting minimum spend are sorted first. Active unused vouchers below minimum follow and display the amount still needed; their Apply control is blocked. Used and Expired remain disabled at the bottom.
5. `Available` excludes used and expired offers. Expired filtering/status is determined by active/enabled flags and expiry date; used codes are separately tracked.
6. Selecting an eligible card with **Apply**, or submitting an eligible collected code, writes coupon code/type/value/minimum fields to shared checkout storage. With an origin it navigates back there; without one, the saved/apply sheet offers the next destination.
7. On order acceptance, `CouponService.markUsed` records the one-time Used lock. It is not a repeatable discount. Data services merge locally known used codes with Firebase records where available.
8. Empty state tells the customer no vouchers have been collected and provides navigation back. This is separate from the Voucher Zone collect surface.

### 2.4 Account, Address Book, Wishlist, Orders, and settings

1. `account.html` offers email/password sign-in, account creation, password reset, and Google sign-in. New accounts create a `users/{uid}` profile; registration sends an email-verification link. Its redirect query is restricted to a known page allowlist.
2. `profile.html` reads/writes profile values through `UserService`; fields include name, phone, email, location, and address. Profile image/cover file selection is processed in the browser. Verification state is displayed when Firebase Auth is active.
3. `address.html` lists saved addresses and supports create/edit/default/delete operations with Bangladesh location selectors from `LocationService`. Checkout has its own inline address flow and checkout storage compatibility keys; these flows should be kept aligned when fields change.
4. `wishlist.html` displays saved products, supports remove, move one/move all to cart, clear, and theme selection. It merges canonical and legacy local IDs for display. Cart additions synchronize compact and detailed local representations.
5. `orders.html` loads `js/orders.js` and reads customer-visible orders through the shared data adapter in local or Firebase mode. It provides search/filter, `MS-XXXXXX` display IDs, the Placed → Pending → Confirmed → Shipped → Delivered progress tracker, and an order-details sheet with items, payment/delivery details, a centered close button, and a **Need help on WhatsApp** link. The page uses the shared header/drawer/footer styles and scripts plus `css/orders.css` and `js/orders.js`.
6. Order rendering shows a cache/empty state immediately and releases the loader even if service initialization is delayed. Local and remote rows are deduplicated to avoid duplicate cards. Eligible placed, pending, or confirmed orders show a live 30-minute cancellation countdown derived from `placedAt`; when it expires, the action is locked. Cancellation is confirmed and rechecked in JavaScript before status changes are written to local storage or Firestore.
7. `settings.html` uses a viewport-height layout with page scrolling disabled; its white Settings card is on a pale gradient background at wider sizes, while at widths up to 550px the body background and card decoration are removed. A Back/Settings row and divider sit above the options. Password & Security, Theme, Language, Rules, and Help remain placeholder links; Light and Bangla are static displayed values. No password change, theme/language control, rules content, or help content is implemented. The inline Logout handler signs out through `ShopData.UserService.signOut()` and redirects to `account.html` without asking for confirmation. Admin Panel links straight to `admin.html`, is not gated or hidden by the Settings page, and currently uses an unchecked shield icon. The page loads `js/common.js`, not `js/account.js`; the separate verified-owner gate is on `admin.html`/`js/admin.js` when Firebase is configured.

Cancellation is a customer UI feature, but Firestore rules remain authoritative for remote updates; the client-side countdown and status checks do not replace security rules.

### 2.5 Admin Panel

1. `admin.html` loads Firebase App/Auth/Firestore/Storage, the configuration, `js/data.js`, `js/shop-ui.js`, and `js/admin.js`.
2. The gate signs in with Firebase when configured and only exposes the live UI to the verified owner email configured in `js/admin.js`. Without Firebase it shows a demo/local dashboard. `notrack` is set for the admin/demo path.
3. `load()` populates products, orders, coupons, users, and `settings/site` from Firestore or local seeded/demo data. `render()` selects the current dashboard view; side-menu controls switch between sections.
4. **Products:** create/edit/delete catalog data including price, stock, description, categories, image, size/offer fields. Image processing/upload uses Firebase Storage when connected.
5. **Coupons:** create/edit/delete codes with active state, expiry, minimum spend, discount type (percent or fixed), and value. These are read by `CouponService`, which applies the validation rules described above.
6. **Orders:** list/search orders and update among allowed statuses. Dashboard revenue excludes cancelled orders.
7. **Feedback:** load review/comment subcollections, filter, hide/show, love/unlove, delete, and add/remove shop replies.
8. **Delivery and site settings:** configure overall delivery modes/rates, area/thana-specific charges, COD/platform fees, free-delivery policy, contact details, address, and social links. `settings/site` is hydrated into the storefront footer and checkout delivery calculation.
9. **Customers and visitor demo:** customers are listed from user data; visitor section uses demo analytics/local state rather than a server analytics backend.
10. Firestore rules are authoritative. The client-side admin email gate only controls presentation and cannot secure privileged data by itself.

## 3. Storage key reference

Values are browser `localStorage` unless otherwise noted. The project does not use `sessionStorage` in the inspected active source.

| Key | Meaning / primary consumers |
|---|---|
| `msshop-products` | Local product catalog seed/fallback; `data.js`, admin. |
| `msshop-coupons` | Local coupon catalog fallback; seeded starter FRESH10; `data.js`, admin, coupons page. |
| `msshop-profile` | Local profile fallback. |
| `cart` | Detailed cart rows: item IDs, names, price, quantity, images, selection, variant/size and offer fields; active cart/checkout. |
| `msshop-cart` | Compact shared cart rows `{id, qty}`; cart service, badges, cross-page sync. Product variants aggregate by product ID in this representation. |
| `favorites` | Legacy favorites key read by `cart.html` and synced from wishlist page. |
| `msshop-wishlist` | Canonical local wishlist IDs; adapter and wishlist page. |
| `selectedIds` | IDs selected in cart for checkout staging. |
| `checkoutItems` | Detailed selected item snapshot handed from Cart/Product to Checkout. |
| `coupon` | Current coupon code (JSON string for shared `write`, raw string for some inline cart reads). |
| `couponDiscount` | Percentage-equivalent/discount percentage compatibility field. |
| `couponType` | `percent` or `fixed` for current applied coupon. |
| `couponValue` | Configured percentage or fixed Taka amount. |
| `couponMinSpend` | Minimum subtotal saved alongside current coupon. |
| `checkoutCoupon` | Coupon code staged between Coupons/Cart/Checkout. |
| `checkoutCouponPercent` | Compatibility percentage field for checkout. |
| `couponDraft` | Older coupon form draft. |
| `checkoutCouponDraft` | Checkout voucher-entry draft. |
| `msshop-collected-coupons` | Local collected code list for guests/local mode. |
| `msshop-used-coupons` | Local one-time used code list. |
| `addrBook` | Checkout-specific/local saved address array. |
| `addrSel` | Selected checkout address ID. |
| `ck` | Legacy checkout address payload; can seed address book. |
| `msshop-addresses` | Adapter-backed local address list for customer page. |
| `msshop-settings` | Local customer notification/delivery preferences managed by the account settings service where those controls are present. |
| `msshop-notifications` | Browser-local Notifications inbox items/read state. |
| `msshop-notification-prefs` | Browser-local Notifications delivery preferences. |
| `msshop-language` | Browser-local English/Bengali site-language preference. English is used if no saved preference exists; translations are supplied by the dictionary in `js/language.js`. |
| `msshop-store-settings` | Local store settings fallback: site contact, delivery rates, fees, and related configuration. |
| `msshop-orders` | Local/demo order records. |
| `theme` | Browser-local theme preference used by pages that implement their own theme control (not a site-wide Settings preference); Notifications supports `light`, `dark`, or system mode. |
| `notrack` | Admin/demo local flag. |
| `msshop-filters` | Legacy filters in `scrept.js`, not used by current storefront. |

`clearUserDataCache()` clears user-specific fallback keys on authentication identity changes: `msshop-profile`, `msshop-addresses`, `addrBook`, `addrSel`, `ck`, `msshop-settings`, `msshop-wishlist`, and `msshop-orders`. It intentionally does not clear public catalog/site preferences and shared cart keys.

## 4. Firebase collections and rules

| Firestore path | Use |
|---|---|
| `products/{productId}` | Catalog record. |
| `products/{productId}/reviews/{reviewId}` | Product ratings/reviews and moderation/reaction metadata. |
| `products/{productId}/comments/{commentId}` | Product questions/comments and shop replies/moderation. |
| `users/{uid}` | Profile and address arrays; account metadata. |
| `users/{uid}/wishlist/{productId}` | Signed-in saved product IDs. |
| `users/{uid}/collectedCoupons/{code}` | Collected voucher record. |
| `users/{uid}/usedCoupons/{code}` | Used voucher record / one-time lock. |
| `orders/{orderId}` | Customer orders, items, totals, status, timestamp, payment and optional coupon data. |
| `coupons/{couponId}` | Admin-managed coupon definitions. |
| `settings/site` | Store settings, delivery configuration, fees, contact/social data. |

`fayarbass.file` includes helpers for signed-in/admin/ownership/status checks and rules for these document families. Admin access is tied to the verified configured email in the rules source. Editing this local file does not publish changes. Checkout code attempts to read a user `vouchers` subcollection in some contexts; the supplied rules may not explicitly allow that path, so treat rule coverage as something to verify before relying on it.

## 5. Maintenance and troubleshooting

- **Follow actual script tags.** `js/account-auth.js`, `js/cart-wishlist.js`, `scrept.js`, and `css/styles.css` exist but are not the active implementations of the current matching pages described above.
- **Preserve the cart split.** `cart` stores detailed/variant-capable rows; `msshop-cart` stores compact ID/quantity data. Keep both synchronized where active flows require it.
- **Do not bypass coupon validation.** Use `CouponService.getValid(code, orderProductSubtotal)`; it checks config, collection, use state, active/expiry, and minimum spend. Keep collection separate from applying and clear a stale code when the subtotal drops below minimum.
- **Keep code values consistent.** Coupon codes are normalized uppercase; Admin-configured type/value/minimum/expiry are the source of truth. Test fixed-value and percent discounts separately.
- **Do not count fees toward minimum.** The eligibility argument is the product subtotal of the actual checkout/cart items. Delivery/COD/platform charges are added after discount calculation.
- **Keep coupon navigation semantics.** `?from=cart` and `?from=checkout` communicate the order origin; menu entry has no origin and must not show order-progress comparisons. Preserve collected-only use, Used/Expired lock/sort, and return links.
- **Authentication changes can clear local profile-specific records.** The adapter removes local user caches to avoid leaking stale user data across accounts. Do not remove this behavior casually.
- **Keep checkout and saved-address schemas aligned.** Address fields used include `division`, `district`, `upazila`/`thana`, `phone`, `name`, and address text. `LocationService` selector options and checkout address inference depend on them.
- **Do not assume routes that are not present.** Several footers contain root-style informational links (`/about`, `/shipping`, etc.) without corresponding HTML pages in this workspace. Current functional pages use relative `.html` links; retain the deployment path behavior when editing them.
- **No backend in local/demo mode.** Local order creation and admin demo data are not production processing or security. Validate Firebase rules and live paths separately.
- **Order cancellation is time-limited in the current My Orders UI.** The `js/orders.js` card timer derives from `placedAt` and the configured 30-minute window; cancellation is permitted only for placed/pending/confirmed orders while time remains. Firestore rules still determine whether remote cancellation is authorized, and UI checks do not replace those rules.
- **Preview setup:** open the project preview and click **Run**; no package installation/build command is defined. Firebase-dependent operations require a valid client config, CDN SDK availability, enabled services, and deployed rules.
