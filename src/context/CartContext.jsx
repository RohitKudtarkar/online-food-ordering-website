import { createContext, useContext, useEffect, useState } from 'react';
import { useStore } from './StoreContext';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const CartContext = createContext();

function getCartKey(email) {
  const norm = typeof email === 'string' ? email.trim().toLowerCase() : '';
  return norm ? `ofow_cart_${norm}` : null;
}

function loadCart(key) {
  if (!key) return [];
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { addToast } = useToast();
  const { coupons } = useStore();
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState(() => loadCart(getCartKey(user?.email)));

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [useRewardDiscount, setUseRewardDiscount] = useState(false);

  // Load and merge guest cart items into the signed-in user's cart on login
  useEffect(() => {
    const key = getCartKey(user?.email);
    if (key) {
      const savedUserCart = loadCart(key);
      setCartItems((prevGuest) => {
        const merged = [...savedUserCart];
        prevGuest.forEach((guestItem) => {
          const idx = merged.findIndex((i) => i.signature === guestItem.signature);
          if (idx > -1) {
            merged[idx] = {
              ...merged[idx],
              quantity: merged[idx].quantity + guestItem.quantity,
            };
          } else {
            merged.push(guestItem);
          }
        });
        localStorage.setItem(key, JSON.stringify(merged));
        return merged;
      });
    } else {
      setCartItems([]);
    }
    setAppliedCoupon(null);
    setUseRewardDiscount(false);
  }, [user?.email]);

  // Save cart under the current user's key
  useEffect(() => {
    const key = getCartKey(user?.email);
    if (key) {
      localStorage.setItem(key, JSON.stringify(cartItems));
    }
  }, [cartItems, user?.email]);

  // Clear in-memory cart on logout without deleting saved user data
  useEffect(() => {
    const handleLogout = () => {
      setCartItems([]);
      setAppliedCoupon(null);
      setUseRewardDiscount(false);
    };
    window.addEventListener('ofow-logout', handleLogout);
    return () => window.removeEventListener('ofow-logout', handleLogout);
  }, []);

  const addToCart = (dish, options = {}) => {
    const size = options.size || dish.sizes?.[0]?.label || 'Regular';
    const spiceLevel = options.spiceLevel || (dish.isSpicy ? 'Medium' : 'Mild');
    const addons = options.addons || [];
    const notes = options.notes || '';
    const quantity = options.quantity || 1;
    const unitPrice = Number(options.unitPrice ?? dish.price);

    const signature = `${dish.id}|${size}|${spiceLevel}|${addons.sort().join(',')}|${notes}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.signature === signature);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          signature,
          dishId: dish.id,
          name: dish.name,
          image: dish.image,
          restaurantName: dish.restaurantName,
          size,
          spiceLevel,
          addons,
          notes,
          quantity,
          unitPrice,
        },
      ];
    });

    addToast(`Added ${dish.name} to cart`, 'success');
  };

  const updateQuantity = (signature, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.signature === signature ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (signature) => {
    setCartItems((prev) => prev.filter((item) => item.signature !== signature));
    addToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    setUseRewardDiscount(false);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const applyCouponCode = (rawCode) => {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      addToast('Enter a promo code first', 'error');
      return false;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      addToast('Invalid or inactive promo code', 'error');
      return false;
    }
    if (new Date(found.expiryDate) < new Date()) {
      addToast('This promo code has expired', 'error');
      return false;
    }
    if (subtotal < found.minOrder) {
      addToast(`Minimum order of $${found.minOrder} required for ${found.code}`, 'error');
      return false;
    }
    setAppliedCoupon(found);
    addToast(`Promo code ${found.code} applied!`, 'success');
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    addToast('Promo code removed', 'info');
  };

  let discount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
    if (appliedCoupon.discountType === 'percent') {
      discount = Math.min((subtotal * appliedCoupon.value) / 100, appliedCoupon.maxDiscount);
    } else {
      discount = Math.min(appliedCoupon.value, subtotal);
    }
  }
  if (useRewardDiscount && subtotal > 10) {
    discount += 5;
  }

  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 30 ? 0 : 2.99;
  const tax = Math.max(0, (subtotal - discount) * 0.08);
  const total = Math.max(0, subtotal - discount + deliveryFee + tax);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        itemCount,
        subtotal,
        discount,
        deliveryFee,
        tax,
        total,
        isDrawerOpen,
        setIsDrawerOpen,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        useRewardDiscount,
        setUseRewardDiscount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);