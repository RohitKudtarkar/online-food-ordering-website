# 🍔 Online Food Ordering Website

An online food ordering website built with React, Vite, and Tailwind CSS, featuring dish search and category filtering, an interactive cart drawer, currency and light/dark theme toggles, and buyer and admin demo workspaces.

- 🌐 **Live Demo:** https://online-food-ordering-website-mocha.vercel.app

- 💻 **GitHub Repository:** https://github.com/RohitKudtarkar/online-food-ordering-website.git

---

## ✨ Features

- 🏪 **Public Storefront:** Hero showcase, category rail, recommended dishes, promotional banners, customer reviews showcase, restaurant listings, menu search/filtering, dish customization modal, about/contact/FAQ pages, and a 404 fallback page.
- 🛒 **Shopping Cart & Checkout:** Slide-over cart drawer with item counts, currency switching, toast notifications, and a checkout flow.
- 👤 **Buyer Workspace:** Protected buyer routes for overview, orders, checkout, wishlist, saved addresses, and profile.
- 🛡️ **Admin Workspace:** Protected admin routes for overview, menu management, orders, coupons, customers, and reviews.
- 🎨 **Theme & Responsive Design:** Light and dark mode support, responsive navigation and layouts, and client-side routing configured for Vercel via `vercel.json`.

---

## 🛠️ Tech Stack

- ⚛️ **Framework & Build Tool:** React, Vite
- 🎨 **Styling:** Tailwind CSS, PostCSS
- 🧭 **Routing & State:** React Router DOM, React Context (`AuthContext`, `CartContext`, `StoreContext`, `ThemeContext`, `ToastContext`)
- 🚀 **Deployment:** Vercel

---

## 📁 Project Structure

```text
online-food-ordering-website/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── admin/
│   │   │   ├── CouponFormModal.jsx
│   │   │   └── FoodFormModal.jsx
│   │   ├── buyer/
│   │   │   ├── LoyaltyCard.jsx
│   │   │   └── OrderTracker.jsx
│   │   ├── common/
│   │   │   ├── AuthModal.jsx
│   │   │   ├── CartDrawer.jsx
│   │   │   ├── CustomizeModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── FoodCard.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RestaurantCard.jsx
│   │   │   ├── SkeletonCard.jsx
│   │   │   └── ToastQueue.jsx
│   │   └── home/
│   │       ├── CategoryRail.jsx
│   │       ├── HeroSection.jsx
│   │       ├── PromoBanners.jsx
│   │       ├── RecommendedRow.jsx
│   │       └── ReviewsShowcase.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── CartContext.jsx
│   │   ├── StoreContext.jsx
│   │   ├── ThemeContext.jsx
│   │   └── ToastContext.jsx
│   ├── data/
│   │   └── seedData.js
│   ├── layouts/
│   │   ├── AdminLayout.jsx
│   │   ├── BuyerLayout.jsx
│   │   └── PublicLayout.jsx
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminCoupons.jsx
│   │   │   ├── AdminCustomers.jsx
│   │   │   ├── AdminMenu.jsx
│   │   │   ├── AdminOrders.jsx
│   │   │   ├── AdminOverview.jsx
│   │   │   └── AdminReviews.jsx
│   │   ├── buyer/
│   │   │   ├── BuyerAddresses.jsx
│   │   │   ├── BuyerOrders.jsx
│   │   │   ├── BuyerOverview.jsx
│   │   │   ├── BuyerProfile.jsx
│   │   │   └── BuyerWishlist.jsx
│   │   └── public/
│   │       ├── AboutPage.jsx
│   │       ├── CheckoutPage.jsx
│   │       ├── ContactPage.jsx
│   │       ├── FaqPage.jsx
│   │       ├── HomePage.jsx
│   │       ├── MenuPage.jsx
│   │       ├── NotFoundPage.jsx
│   │       └── RestaurantsPage.jsx
│   ├── utils/
│   │   ├── formatters.js
│   │   ├── passwordUtils.js
│   │   └── validators.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

---

## ⚙️ Local Setup

1. Clone the repository:

```bash
git clone [https://github.com/RohitKudtarkar/online-food-ordering-website.git](https://github.com/RohitKudtarkar/online-food-ordering-website.git)
cd online-food-ordering-website
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
```

---

## 🌐 Deployment

The application is deployed on Vercel with `npm run build` as the build command, `dist` as the output directory, and a `vercel.json` rewrite rule routing client-side paths to `/index.html`.