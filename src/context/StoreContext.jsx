import { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ADDRESSES,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_DISHES,
  SEED_ORDERS,
  SEED_RESTAURANTS,
  SEED_REVIEWS,
} from '../data/seedData';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const StoreContext = createContext();

const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function getWishlistKey(email) {
  const norm = normalizeEmail(email);
  return norm ? `ofow_wishlist_${norm}` : null;
}

function formatActivityTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function StoreProvider({ children }) {
  const { addToast } = useToast();
  const { user, recordUserActivity, awardLoyaltyPoints } = useAuth();

  const [dishes, setDishes] = useState(() => loadStorage('ofow_dishes', SEED_DISHES));
  const [categories, setCategories] = useState(() =>
    loadStorage('ofow_categories', SEED_CATEGORIES)
  );
  const [restaurants] = useState(SEED_RESTAURANTS);
  const [orders, setOrders] = useState(() => loadStorage('ofow_orders', SEED_ORDERS));
  const [coupons, setCoupons] = useState(() => loadStorage('ofow_coupons', SEED_COUPONS));
  const [reviews, setReviews] = useState(() => loadStorage('ofow_reviews', SEED_REVIEWS));
  const [wishlist, setWishlist] = useState(() => {
    const key = getWishlistKey(user?.email);
    return key ? loadStorage(key, ['dish-1', 'dish-3']) : [];
  });
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    loadStorage('ofow_recent', ['dish-1', 'dish-2', 'dish-6'])
  );
  const [addresses, setAddresses] = useState(() =>
    loadStorage('ofow_addresses', SEED_ADDRESSES)
  );
  const [activityLog, setActivityLog] = useState(() =>
    loadStorage('ofow_activity', [
      {
        id: 'log-1',
        action: 'Seeded initial storefront catalog & menu items',
        time: 'Today, 09:30 AM',
        userEmail: null,
      },
      {
        id: 'log-2',
        action: 'Activated promotional coupon WELCOME20',
        time: 'Today, 10:00 AM',
        userEmail: null,
      },
    ])
  );

  useEffect(() => localStorage.setItem('ofow_dishes', JSON.stringify(dishes)), [dishes]);
  useEffect(
    () => localStorage.setItem('ofow_categories', JSON.stringify(categories)),
    [categories]
  );
  useEffect(() => localStorage.setItem('ofow_orders', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('ofow_coupons', JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem('ofow_reviews', JSON.stringify(reviews)), [reviews]);
  useEffect(
    () => localStorage.setItem('ofow_recent', JSON.stringify(recentlyViewed)),
    [recentlyViewed]
  );
  useEffect(
    () => localStorage.setItem('ofow_addresses', JSON.stringify(addresses)),
    [addresses]
  );
  useEffect(
    () => localStorage.setItem('ofow_activity', JSON.stringify(activityLog)),
    [activityLog]
  );

  // Load and merge guest wishlist into the signed-in user's wishlist on login
  useEffect(() => {
    const key = getWishlistKey(user?.email);
    if (key) {
      const savedUserWishlist = loadStorage(key, ['dish-1', 'dish-3']);
      setWishlist((prevGuest) => {
        const merged = Array.from(new Set([...prevGuest, ...savedUserWishlist]));
        localStorage.setItem(key, JSON.stringify(merged));
        return merged;
      });
    } else {
      setWishlist([]);
    }
  }, [user?.email]);

  // Save wishlist under the current user's key
  useEffect(() => {
    const key = getWishlistKey(user?.email);
    if (key) {
      localStorage.setItem(key, JSON.stringify(wishlist));
    }
  }, [wishlist, user?.email]);

  // Clear in-memory wishlist on logout without deleting saved user data
  useEffect(() => {
    const handleLogout = () => {
      setWishlist([]);
    };
    window.addEventListener('ofow-logout', handleLogout);
    return () => window.removeEventListener('ofow-logout', handleLogout);
  }, []);

  const logActivity = (action, explicitEmail = null) => {
    const time = formatActivityTime(new Date());
    const actorEmail = normalizeEmail(explicitEmail || user?.email) || null;
    setActivityLog((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        action,
        time: `Today, ${time}`,
        userEmail: actorEmail,
      },
      ...prev.slice(0, 29),
    ]);
    if (actorEmail && typeof recordUserActivity === 'function') {
      recordUserActivity(action);
    }
  };

  const getUserActivity = (targetEmail) => {
    const norm = normalizeEmail(targetEmail || user?.email);
    if (!norm) return [];
    return activityLog.filter((item) => normalizeEmail(item.userEmail) === norm);
  };

  const currentUserActivity = getUserActivity(user?.email);

  const toggleWishlist = (dishId) => {
    const dish = dishes.find((d) => d.id === dishId);
    setWishlist((prev) => {
      const exists = prev.includes(dishId);
      const label = dish?.name || 'dish';
      addToast(
        exists ? `Removed ${label} from wishlist` : `Saved ${label} to wishlist`,
        exists ? 'info' : 'success'
      );
      logActivity(
        exists ? `Removed "${label}" from wishlist` : `Saved "${label}" to wishlist`
      );
      return exists ? prev.filter((id) => id !== dishId) : [dishId, ...prev];
    });
  };

  const trackRecentlyViewed = (dishId) => {
    setRecentlyViewed((prev) =>
      [dishId, ...prev.filter((id) => id !== dishId)].slice(0, 6)
    );
  };

  const placeOrder = (newOrder) => {
    const ownerEmail = normalizeEmail(newOrder?.customerEmail || user?.email) || null;
    const orderWithOwner = {
      ...newOrder,
      userEmail: ownerEmail,
    };
    setOrders((prev) => [orderWithOwner, ...prev]);
    logActivity(
      `New demo order ${orderWithOwner.id} placed by ${orderWithOwner.customerName}`,
      ownerEmail
    );

    const earnedPts = Math.max(0, Math.round((Number(orderWithOwner?.total) || 0) * 10));
    if (earnedPts > 0 && typeof awardLoyaltyPoints === 'function') {
      awardLoyaltyPoints(earnedPts, `Earned from order ${orderWithOwner.id}`);
    }

    if (orderWithOwner?.usedRewardDiscount && typeof awardLoyaltyPoints === 'function') {
      awardLoyaltyPoints(-200, `Redeemed loyalty reward on order ${orderWithOwner.id}`);
    }
  };

  const updateOrderStatus = (orderId, status) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    logActivity(
      `Updated order ${orderId} status to "${status}"`,
      targetOrder?.userEmail || targetOrder?.customerEmail || null
    );
    addToast(`Order ${orderId} marked as ${status}`, 'success');
  };

  // Admin Dish CRUD
  const addDish = (dishData) => {
    const newDish = {
      ...dishData,
      id: `dish-${Date.now()}`,
      rating: 4.8,
      reviewsCount: 1,
      sizes: [
        { label: 'Regular', priceDelta: 0 },
        { label: 'Large', priceDelta: 3.5 },
      ],
      addons: [{ id: 'add-extra', name: 'Extra House Sauce', price: 1.25 }],
    };
    setDishes((prev) => [newDish, ...prev]);
    logActivity(`Added new dish "${newDish.name}"`);
    addToast(`Added "${newDish.name}" to menu`, 'success');
  };

  const updateDish = (id, dishData) => {
    setDishes((prev) => prev.map((d) => (d.id === id ? { ...d, ...dishData } : d)));
    logActivity(`Updated menu item "${dishData.name}"`);
    addToast(`Updated "${dishData.name}"`, 'success');
  };

  const deleteDish = (id) => {
    const target = dishes.find((d) => d.id === id);
    setDishes((prev) => prev.filter((d) => d.id !== id));
    logActivity(`Deleted dish "${target?.name || id}"`);
    addToast(`Removed "${target?.name || 'dish'}" from menu`, 'info');
  };

  // Coupons CRUD
  const addCoupon = (couponData) => {
    const newCoupon = { ...couponData, id: `cp-${Date.now()}`, active: true };
    setCoupons((prev) => [newCoupon, ...prev]);
    logActivity(`Created promo code ${newCoupon.code}`);
    addToast(`Promo code ${newCoupon.code} created`, 'success');
  };

  const updateCoupon = (id, couponData) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...couponData } : c))
    );
    logActivity(`Updated promo code ${couponData.code}`);
    addToast(`Promo code ${couponData.code} updated`, 'success');
  };

  const toggleCouponActive = (id) => {
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const next = !c.active;
          logActivity(`${next ? 'Activated' : 'Paused'} coupon ${c.code}`);
          addToast(`Coupon ${c.code} ${next ? 'activated' : 'paused'}`, 'info');
          return { ...c, active: next };
        }
        return c;
      })
    );
  };

  const deleteCoupon = (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    logActivity('Deleted a promo coupon');
    addToast('Coupon deleted', 'info');
  };

  // Reviews
  const addReview = (reviewData) => {
    const reviewerName =
      reviewData?.authorName ||
      reviewData?.customerName ||
      reviewData?.userName ||
      user?.name ||
      'Demo Buyer';

    const newRev = {
      ...reviewData,
      userName: reviewerName,
      authorName: reviewerName,
      customerName: reviewerName,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      featured: true,
      userEmail: normalizeEmail(user?.email) || null,
    };
    setReviews((prev) => [newRev, ...prev]);
    logActivity(`Published a review for "${newRev.dishName || 'a dish'}"`);
    addToast('Thank you! Your review has been published', 'success');
  };

  const deleteReview = (id) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    logActivity('Removed a customer review');
    addToast('Review removed', 'info');
  };

  // Addresses
  const addAddress = (addr) => {
    const created = {
      ...addr,
      id: `addr-${Date.now()}`,
      userEmail: normalizeEmail(user?.email) || null,
    };
    setAddresses((prev) => {
      const cleaned = addr.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [created, ...cleaned];
    });
    logActivity(
      `Saved delivery address "${created.label || created.street || 'Address'}"`
    );
    addToast('New delivery address saved', 'success');
  };

  const deleteAddress = (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    logActivity('Removed a saved delivery address');
    addToast('Address removed', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        dishes,
        categories,
        restaurants,
        orders,
        coupons,
        reviews,
        wishlist,
        recentlyViewed,
        addresses,
        activityLog,
        currentUserActivity,
        getUserActivity,
        toggleWishlist,
        trackRecentlyViewed,
        placeOrder,
        updateOrderStatus,
        addDish,
        updateDish,
        deleteDish,
        addCoupon,
        updateCoupon,
        toggleCouponActive,
        deleteCoupon,
        addReview,
        deleteReview,
        addAddress,
        deleteAddress,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);