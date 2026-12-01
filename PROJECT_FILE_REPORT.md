# MS Shop — ফাইলভিত্তিক কাজ ও অবস্থা রিপোর্ট

**রিপোর্টের ভিত্তি:** বর্তমান workspace-এর HTML, CSS, JavaScript ও বিদ্যমান README/PROJECT_DETAILS পর্যালোচনা। কোড চালিয়ে পরীক্ষা করা হয়নি; তাই নিচের বিষয়গুলো source inspection-এ পাওয়া, runtime-এ যাচাই করা ফল নয়।

## ১. HTML পেজ ও তাদের কাজ

| ফাইল | কাজ / বর্তমান বাস্তবায়ন |
|---|---|
| `index.html` | মূল storefront; পণ্য তালিকা, search/sort, product grid, Voucher Zone, shared header/drawer/footer। `home.js`, `voucher-zone.js` যুক্ত। |
| `product.html` | একক পণ্যের বিবরণ, ছবি/ভ্যারিয়েন্ট, পরিমাণ, cart/favorite, reviews/comments ও related products। অনেক page-specific CSS/JS inline। |
| `cart.html` | Cart items, selection/quantity, coupon, delivery/fee summary এবং checkout-এ পাঠানোর কাজ। বর্তমান প্রধান logic inline; `js/cart-wishlist.js` নয়। |
| `checkout.html` | ঠিকানা, delivery ও coupon validation, order summary/submit, confirmation এবং cart update। প্রধান logic inline। |
| `orders.html` | অর্ডার ইতিহাসের page shell: header, search, tabs, list, details sheet, footer ও drawer markup। Page logic `js/orders.js`; style `css/orders.css`। |
| `wishlist.html` | Wishlist/favorites তালিকা, remove/move-to-cart; page logic inline। |
| `coupons.html` | Collected coupon তালিকা, filter, apply/code submission এবং return flow; `js/coupons.js`। |
| `account.html` | Sign-in, account create, password reset ও Google sign-in; বর্তমান auth logic inline। |
| `profile.html` | প্রোফাইল/ছবি/verification UI; `js/account.js`। |
| `address.html` | Address Book UI ও Bangladesh location selectors; `js/account.js` যুক্ত। |
| `settings.html` | Notification settings ও sign-out UI; `js/account.js`। |
| `admin.html` | Admin dashboard shell; data ও dashboard logic `js/admin.js`। |
| `skeleton-loader.html` | Skeleton loader-এর standalone visual/demo। |
| `dots-loader.html` | Dots loader-এর standalone visual/demo। |

## ২. JavaScript ফাইল ও দায়িত্ব

| ফাইল | কাজ / বর্তমান অবস্থা |
|---|---|
| `js/data.js` | কেন্দ্রীয় `window.ShopData` adapter: Firebase setup/auth, product/cart/wishlist/order/coupon/user/location service এবং localStorage fallback। |
| `js/common.js` | Shared drawer open/close, account label/sign-out, search, cart/wishlist badges, footer contact/social settings hydration ও toast। |
| `js/shop-ui.js` | Page skeleton overlay, skeleton dismissal (`showContent`) এবং dots loader তৈরি/সরানোর shared helper। |
| `js/home.js` | Storefront পণ্য লোড/render, search/sort, quick view, favorites ও add-to-cart। |
| `js/orders.js` | Orders page-এর load/render, order tabs/search, status/progress cards, details/timeline/payment, cancel confirmation, print ও reorder। Cache/Firebase order loading-ও এখানে। |
| `js/account.js` | Profile, address, account coupon, settings এবং কিছু account-page order history behavior। Orders-এর পৃথক page (`orders.html`) বর্তমানে এই module-এর order renderer ব্যবহার করছে না। |
| `js/admin.js` | Admin access gate, dashboard, products/coupons/orders/users/settings, order status, reviews/comments ও delivery configuration। |
| `js/coupons.js` | Coupon page load/filter/sort, eligibility ও minimum spend, apply/return flow, coupon sheet ও code handling। |
| `js/voucher-zone.js` | Home/product পেজের Voucher Zone-এ offer দেখানো এবং collect action। |
| `js/firebase-config.js` | Firebase client configuration `window.MS_FIREBASE_CONFIG`-এ প্রকাশ করে। |
| `js/cart-wishlist.js` | পুরোনো combined cart/wishlist/checkout implementation; বর্তমান `cart.html`/`wishlist.html` এটি load করে না। Legacy। |
| `js/account-auth.js` | পুরোনো/বিকল্প authentication module; বর্তমান `account.html` inline auth ব্যবহার করে। Legacy। |
| `scrept.js` | পুরোনো standalone storefront/demo script; বর্তমান storefront page-গুলো এটি load করে না। Legacy। |

## ৩. CSS ফাইল ও দায়িত্ব

| ফাইল | কাজ / অবস্থা |
|---|---|
| `css/common.css` | Shared header, drawer, common controls ও responsive site styles। |
| `css/store-footer.css` | Shared footer-এর পৃথক styles; যে page link করে সেখানেই প্রযোজ্য। |
| `css/home.css` | Home product grid/card ও storefront styles। |
| `css/orders.css` | Orders page-এর scoped cards, tracker, details sheet, animation ও responsive/print styles। |
| `css/account-pages.css` | Account/profile/address/orders/coupons/settings-এর shared page components। |
| `css/admin.css` | Admin dashboard styles। |
| `css/coupons.css` | Coupons page styles। |
| `css/voucher-zone.css` | Voucher Zone card/track styles। |
| `css/brand.css` | Logo-prefix-এর ছোট shared brand rule। |
| `css/styles.css` | Legacy/general stylesheet; বর্তমান প্রধান page set-এ সক্রিয়ভাবে link করা নেই। |

কিছু active page-এ (যেমন cart, checkout, product, wishlist/account) page-specific CSS HTML-এর inline `<style>`-এ আছে।

## ৪. Data, storage ও Firebase

- Firebase config: `js/firebase-config.js`; adapter initialization ও service methods: `js/data.js`।
- পণ্য: local `msshop-products`, Firebase `products/{productId}`।
- Cart: compact `{id, qty}` rows `msshop-cart`-এ; detailed cart/checkout rows `cart`/`checkoutItems`-এ থাকে।
- Wishlist: guest/local `msshop-wishlist`; signed-in Firebase user-এর জন্য `users/{uid}/wishlist/{productId}`।
- Coupon: local `msshop-coupons`, Firebase `coupons`; collected/used code-এর local key ও user subcollection আছে।
- Orders: local `msshop-orders`; Firebase collection `orders`। `OrderService.getAll()` signed-in customer-কে তার `userId`-এর order দেয়, admin-কে সব order দেয়।
- Profile/address/settings: `UserService`, Firebase `users/{uid}` ও সংশ্লিষ্ট local fallback keys।
- Store settings: `settings/site`, local fallback `msshop-store-settings`।

## ৫. Orders/Order ID সংক্রান্ত গুরুত্বপূর্ণ পর্যবেক্ষণ

1. `orders.html`-এ shared header/drawer/footer, `css/orders.css` এবং `js/orders.js` যুক্ত আছে। Drawer-এর Orders anchor `orders.html`-এ যায়।
2. `js/orders.js`-এর বর্তমান implementation search field-এ order ID ও product name মিলিয়ে দেখে এবং details, print, cancel ও reorder flow পরিচালনা করে।
3. বর্তমান `js/data.js`-এর `OrderService.create()` Firestore-এ `db.collection('orders').doc()` দিয়ে auto-generated document key নেয়; local mode-এ `MS-` + timestamp-এর শেষ ৮ digit বানায়। তাই **নতুন order-এর জন্য চাওয়া random `MS-XXXXXX` ID বর্তমানে বাস্তবায়িত নেই**।
4. Orders UI order ID-কে raw `id` থেকে নেয়. Firestore auto key থাকলে long key card/details/WhatsApp-এ raw form-এ દેખাতে পারে. Case-insensitive clean-ID normalization/generation across checkout/admin/account-ийг current code-এ নিশ্চিত করা যায় না।
5. Checkout create call-টি `js/cart-wishlist.js`-এ পাওয়া যায়, কিন্তু README অনুযায়ী বর্তমান `cart.html`/`checkout.html`-এর মূল submission logic inline; `checkout.html`-এর পূর্ণ inline script-কে এই inspection-এ অনুসরণ করা হয়নি। Order ID পরিবর্তনের আগে active checkout-এর `OrderService.create()` call confirm করতে হবে।
6. `js/orders.js`-এ skeleton failsafe/cache flow আছে বলে source-এ দেখা যায়; `js/shop-ui.js` `#shopSkeleton` overlay যোগ করে, `showContent()` তা সরায়। Runtime Firebase delay/console error এখানে পরীক্ষা করা হয়নি।

## ৬. বিদ্যমান documentation ও অন্যান্য ফাইল

- `README.md` — project overview, page/file inventory, key flows ও storage summary। **Orders-এর বর্ণনা পুরোনো:** এটি `js/account.js`-কে orders page behavior বলে, কিন্তু বর্তমান `orders.html` সরাসরি `js/orders.js` load করে।
- `PROJECT_DETAILS.md` — architecture, services, flows, storage/Firebase paths ও maintenance notes। এখানেও Orders implementation-এ `js/account.js` বলা আছে; বর্তমান page source-এর সঙ্গে আপডেট করা দরকার।
- `file.md` — অতিরিক্ত project note/document; আলাদা করে content যাচাই না করে নির্দিষ্ট কাজ নির্ধারণ করা হয়নি।
- `fayarbass.file` — Firestore security rules source; স্থানীয় ফাইল সম্পাদনা করলেই Firebase-এ deploy হয় না।
- `cupons.txt` — coupon-সম্পর্কিত text file; এক লাইনের। Page/runtime logic `js/coupons.js` ও `js/data.js`-এ।

## ৭. সংক্ষিপ্ত করণীয়

- Order ID feature চাইলে `js/data.js`-এর `OrderService.create()`-কে collision check/Firestore-safe create-সহ আপডেট করতে হবে; checkout যেন service-generated ID-টাই ব্যবহার করে তা যাচাই করতে হবে।
- `js/orders.js`, `js/admin.js`, `js/account.js`-এ ID display/search/lookup একই formatter দিয়ে সমন্বয় করা উচিত; পুরোনো Firestore document key-ও backward-compatible রাখতে হবে।
- README ও PROJECT_DETAILS-এর Orders implementation বর্ণনা `js/orders.js`-এ সংশোধন করা উচিত।
- Report-এ লেখা “পর্যবেক্ষণ”গুলো source review-এর ফল; preview-তে চালিয়ে Firebase ও browser behavior আলাদাভাবে যাচাই করা প্রয়োজন।
