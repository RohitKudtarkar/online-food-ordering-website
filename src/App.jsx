
import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import BuyerLayout from './layouts/BuyerLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import CustomizeModal from './components/common/CustomizeModal';
import AuthModal from './components/common/AuthModal';
import ToastQueue from './components/common/ToastQueue';

// Public Pages
import HomePage from './pages/public/HomePage';
import MenuPage from './pages/public/MenuPage';
import RestaurantsPage from './pages/public/RestaurantsPage';
import CheckoutPage from './pages/public/CheckoutPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import FaqPage from './pages/public/FaqPage';
import NotFoundPage from './pages/public/NotFoundPage';

// Buyer Pages
import BuyerOverview from './pages/buyer/BuyerOverview';
import BuyerOrders from './pages/buyer/BuyerOrders';
import BuyerWishlist from './pages/buyer/BuyerWishlist';
import BuyerAddresses from './pages/buyer/BuyerAddresses';
import BuyerProfile from './pages/buyer/BuyerProfile';

// Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import AdminMenu from './pages/admin/AdminMenu';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminReviews from './pages/admin/AdminReviews';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDishModal, setActiveDishModal] = useState(null);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Storefront Routes */}
        <Route
          element={
            <PublicLayout searchQuery={searchQuery} onSearchChange={setSearchQuery} />
          }
        >
          <Route index element={<HomePage onCustomize={setActiveDishModal} />} />
          <Route
            path="menu"
            element={
              <MenuPage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onCustomize={setActiveDishModal}
              />
            }
          />
          <Route path="restaurants" element={<RestaurantsPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Buyer Dashboard Routes */}
        <Route
          path="buyer"
          element={
            <ProtectedRoute requiredRole="buyer">
              <BuyerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<BuyerOverview />} />
          <Route path="orders" element={<BuyerOrders />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route
            path="wishlist"
            element={<BuyerWishlist onCustomize={setActiveDishModal} />}
          />
          <Route path="addresses" element={<BuyerAddresses />} />
          <Route path="profile" element={<BuyerProfile />} />
        </Route>

        {/* Admin Dashboard Routes */}
        <Route
          path="admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="menu" element={<AdminMenu />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="reviews" element={<AdminReviews />} />
        </Route>
      </Routes>

      {/* Global Modals & Sequential Popup Queue */}
      <CustomizeModal dish={activeDishModal} onClose={() => setActiveDishModal(null)} />
      <AuthModal />
      <ToastQueue />
    </BrowserRouter>
  );
}
