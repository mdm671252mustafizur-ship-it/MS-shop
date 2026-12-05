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
| `settings.html` | Viewport-height Settings page; Back/Settings heading ও options. 550px পর্যন্ত page/card background, border ও shadow থাকে না। English/Bengali language selector `msshop-language`-এ পছন্দ সংরক্ষণ করে; shared `js/language.js` সব HTML পেজে dictionary-based translations প্রয়োগ করে (অমিল text ইংরেজিতেই থাকে)। Password & Security, Rules ও Help placeholder; logout `UserService.signOut()` করে `account.html`-এ redirect করে। Admin Panel `admin.html` link। `js/account.js` নয়, page-এর inline code এবং `js/language.js` ব্যবহৃত হয়। |
| `admin.html` | Admin dashboard shell; data ও dashboard logic `js/admin.js`। |
| `skeleton-loader.html` | Skeleton loader-এর standalone visual/demo। |
| `dots-loader.html` | Dots loader-এর standalone visual/demo। |

`settings.html`-এর inline CSS body-কে viewport height-এ রাখে এবং page scroll বন্ধ করে; 550px পর্যন্ত page/card background, border ও shadow সরানো হয়।

## ২. JavaScript ফাইল ও দায়িত্ব

| ফাইল | কাজ / বর্তমান অবস্থা |
|---|---|
| `js/data.js` | কেন্দ্রীয় `window.ShopData` adapter: Firebase setup/auth, product/cart/wishlist/order/coupon/user/location service এবং localStorage fallback। |
| `js/common.js` | Shared drawer open/close, account label/sign-out, search, cart/wishlist badges, footer contact/social settings hydration ও toast। Language translation আলাদা `js/language.js` module করে। |
| `js/shop-ui.js` | Page skeleton overlay, skeleton dismissal (`showContent`) এবং dots loader তৈরি/সরানোর shared helper। |
| `js/home.js` | Storefront পণ্য লোড/render, search/sort, quick view, favorites ও add-to-cart। |
| `js/language.js` | Shared English/Bengali dictionary translator; saved language, dynamic text, common text attributes, and cross-tab preference changes সামলায়। Preference না থাকলে English default। |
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

## ৫. Orders/Order ID সংক্রান্ত পর্যবেক্ষণ

1. `orders.html`-এ shared header/drawer/footer, `css/orders.css` এবং `js/orders.js` যুক্ত আছে।
2. Checkout-এর inline logic `ShopData.generateOrderId()` ব্যবহার করে; `js/data.js`-এ generatorটি ছয়-অক্ষরের random `MS-XXXXXX` ID বানায় এবং পরিচিত ID-এর সঙ্গে collision এড়ানোর চেষ্টা করে। Live checkout Firestore document ID হিসেবেও এই ID ব্যবহার করে।
3. `OrderService.create()`-তেও একই generator ব্যবহৃত হয়। Local order `msshop-orders`-এ থাকে; Firebase order `orders` collection-এ সংরক্ষিত হয়।
4. `js/orders.js` legacy ID-কে UI-তে normalize করে এবং order search/details/cancellation flow পরিচালনা করে।
5. `js/orders.js`-এ cache/failsafe loader flow রয়েছে। এখানে code চালিয়ে Firebase বা browser runtime আচরণ পরীক্ষা করা হয়নি।

## ৬. ভাষা ও documentation

- `js/language.js` সব HTML পেজে যুক্ত। Settings-এর selector English/Bengali পছন্দ `msshop-language`-এ রাখে; কোনো saved preference না থাকলে English default। Bengali dictionary-তে না থাকা লেখা অপরিবর্তিত থাকে—এটি machine translation নয়।
- `README.md` — project overview, page/file inventory, key flows ও storage summary।
- `PROJECT_DETAILS.md` — architecture, services, flows ও storage/Firebase reference।
- `PROJECT_FILE_REPORT.md` — workspace source inspection-ভিত্তিক বাংলা ফাইল রিপোর্ট; runtime পরীক্ষা করা হয়নি।
- `file.md` — project file list।
- `fayarbass.file` — Firestore security rules source; স্থানীয় ফাইল সম্পাদনা করলেই Firebase-এ deploy হয় না।

## ৭. রক্ষণাবেক্ষণ নোট

- নতুন UI string বাংলা করতে `js/language.js`-এর Bengali dictionary-তে সংশ্লিষ্ট English string-এর translation যোগ করুন। নতুন HTML পেজ হলে সেখানে `js/language.js` যুক্ত আছে কি না নিশ্চিত করুন।
- Order ID বা order flow বদলালে checkout, `ShopData.generateOrderId()`, `OrderService` ও Orders UI-র display/search behavior একসঙ্গে পর্যালোচনা করুন।
- এই রিপোর্ট source review-এর ভিত্তিতে; browser/Firebase runtime-এ পরীক্ষা করা ফল নয়.
