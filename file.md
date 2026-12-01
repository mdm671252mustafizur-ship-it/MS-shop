```text
.
├── README.md
├── account.html
├── address.html
├── admin.html
├── cart.html
├── checkout.html
├── coupons.html
├── dots-loader.html
├── fayarbass.file
├── file.md
├── index.html
├── orders.html
├── product.html
├── profile.html
├── scrept.js
├── settings.html
├── skeleton-loader.html
├── wishlist.html
├── css/
│   ├── account-pages.css
│   ├── admin.css
│   ├── brand.css
│   ├── common.css
│   ├── home.css
│   ├── store-footer.css
│   └── styles.css
└── js/
    ├── account-auth.js
    ├── account.js
    ├── admin.js
    ├── cart-wishlist.js
    ├── common.js
    ├── data.js
    ├── firebase-config.js
    ├── home.js
    └── shop-ui.js
```

## Address Book (`address.html`)

The address page is a self-contained HTML page. It includes its form, styling, Bangladesh division/district data, validation, rendering, and address CRUD logic inline; it does not load a separate address JavaScript file. Its current interactions include:

- Add and edit addresses with recipient name, mobile number, division, district, area/thana, and detailed address.
- Validate required fields and Bangladeshi mobile numbers (11 digits, starting with `01` and a valid operator prefix); spaces and hyphens are normalized before validation and saving.
- Search saved addresses, set one default, and delete with a confirmation step. Deleting the default selects another remaining address as default.
- Show address totals, default location, empty/no-results states, and toast feedback.
- Use English interface text and a responsive violet/blue/teal/pink theme with light and dark system palettes.

Address records currently live only in the page's JavaScript memory. They are cleared on reload; the standalone page does not currently connect its CRUD actions to `ShopData`, localStorage, or Firebase. No new files were created for these address-book features; all implementation remains in `address.html`.