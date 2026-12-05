import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, Tag, Sparkles, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/formatters';
import EmptyState from './EmptyState';

function formatCouponOffer(coupon, currency) {
  if (!coupon) return '';
  if (coupon.discountType === 'percent') {
    const capText =
      Number(coupon.maxDiscount) > 0
        ? ` up to ${formatPrice(Number(coupon.maxDiscount), currency)}`
        : '';
    return `${coupon.value}% OFF${capText}`;
  }
  return `${formatPrice(Number(coupon.value) || 0, currency)} OFF`;
}

export default function CartDrawer() {
  const {
    cartItems,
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
    updateQuantity,
    removeFromCart,
  } = useCart();

  const { coupons = [] } = useStore();
  const { currency } = useTheme();
  const { user, openAuthModal } = useAuth();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const availableCoupons = useMemo(() => {
    const now = Date.now();
    return (Array.isArray(coupons) ? coupons : []).filter((c) => {
      if (!c?.code || !c?.active) return false;
      if (c.expiryDate && new Date(c.expiryDate).getTime() < now) return false;
      return true;
    });
  }, [coupons]);

  if (!isDrawerOpen) return null;

  const isInBuyerHub = pathname.startsWith('/buyer');
  const userPoints = Number(user?.loyaltyPoints) || 0;
  const hasEnoughPoints = Boolean(user) && userPoints >= 200;
  const meetsRewardSubtotal = subtotal > 10;
  const canToggleReward = hasEnoughPoints && meetsRewardSubtotal;

  const rewardHelperText = !user
    ? 'Sign in as Buyer to apply loyalty points'
    : !hasEnoughPoints
    ? `Need 200 pts (${userPoints} pts available)`
    : !meetsRewardSubtotal
    ? `Subtotal over ${formatPrice(10, currency)} required`
    : null;

  const handleRewardClick = (e) => {
    if (!user) {
      e.preventDefault();
      setIsDrawerOpen(false);
      openAuthModal('buyer', '/buyer/checkout');
      return;
    }
    if (!canToggleReward) {
      e.preventDefault();
    }
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (applyCouponCode(couponInput)) {
      setCouponInput('');
    }
  };

  const handleQuickApplyCoupon = (code) => {
    setCouponInput(code);
    if (applyCouponCode(code)) {
      setCouponInput('');
    }
  };

  const handleBrowseMenu = () => {
    setIsDrawerOpen(false);
    if (isInBuyerHub) {
      navigate('/buyer/orders?browseMenu=1', { state: { openBuyerMenu: true } });
      return;
    }
    navigate('/menu');
  };

  const handleCheckout = () => {
    setIsDrawerOpen(false);
    if (!user) {
      openAuthModal('buyer', '/buyer/checkout');
      return;
    }
    navigate('/buyer/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs transition-opacity duration-300"
      onClick={() => setIsDrawerOpen(false)}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white dark:bg-brand-darkCard border-l border-[#EBD8C5] dark:border-brand-darkBorder flex flex-col justify-between shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#F1E2D2] dark:border-brand-darkBorder flex items-center justify-between gap-3">
          <div>
            <h2 className="group text-lg font-extrabold text-brand-charcoal dark:text-white flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/20 text-brand-orange flex items-center justify-center shadow-2xs group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-brand-orange/30 transition-all duration-300">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <span>Your Order Cart</span>
            </h2>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Free delivery on orders over {formatPrice(30, currency)} • Demo Storefront
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="p-2 rounded-xl bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#EAD7C4] dark:border-brand-darkBorder text-brand-charcoal dark:text-white shadow-2xs hover:border-brand-orange/60 hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-full rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)]">
                <EmptyState
                  icon={ShoppingBag}
                  title="Your cart is empty"
                  description="Explore handcrafted burgers, wood-fired pizzas, and bowls to start your order."
                  actionLabel="Browse Menu"
                  onAction={handleBrowseMenu}
                />
              </div>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.signature}
                className="group flex gap-3.5 p-3.5 rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#EFE0D0] dark:border-brand-darkBorder shadow-[0_6px_18px_rgba(28,24,21,0.05)] hover:border-brand-orange/65 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(28,24,21,0.13)] transition-all duration-300"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-300"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors truncate">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.signature)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1 rounded-lg text-[#8A7C72] hover:text-red-500 hover:bg-red-500/10 hover:-translate-y-0.5 hover:shadow-xs active:scale-95 transition-all duration-200 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
                    {item.size} • {item.spiceLevel}
                  </p>
                  {item.addons?.length > 0 && (
                    <p className="text-[11px] text-brand-orange font-semibold mt-0.5 truncate">
                      + {item.addons.join(', ')}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-[11px] italic text-[#7B6E65] dark:text-[#A99E94] mt-0.5 truncate">
                      “{item.notes}”
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3 tabular-nums">
                    <div className="inline-flex items-center gap-2 bg-white dark:bg-brand-darkCard border border-[#E5D2BE] dark:border-brand-darkBorder rounded-full px-2.5 py-1 shadow-2xs hover:border-brand-orange/50 hover:shadow-sm transition-all duration-200">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.signature, -1)}
                        aria-label="Decrease item quantity"
                        className="p-0.5 rounded-full text-brand-charcoal dark:text-white hover:text-brand-orange hover:scale-110 active:scale-90 transition-all cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.signature, 1)}
                        aria-label="Increase item quantity"
                        className="p-0.5 rounded-full text-brand-charcoal dark:text-white hover:text-brand-orange hover:scale-110 active:scale-90 transition-all cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-extrabold text-brand-charcoal dark:text-white">
                      {formatPrice(item.unitPrice * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Pricing Breakdown */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-[#F1E2D2] dark:border-brand-darkBorder bg-[#FFFDF9] dark:bg-brand-darkBg/70 space-y-4">
            {/* Coupon Form & Available Offers */}
            <div className="space-y-2">
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    Coupon {appliedCoupon.code} applied
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="underline hover:text-emerald-900 dark:hover:text-emerald-200 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME20)"
                    className="flex-1 px-3.5 py-2 text-xs rounded-2xl bg-white dark:bg-brand-darkCard border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white uppercase shadow-2xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 transition-all duration-200"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full text-xs font-bold bg-white dark:bg-brand-darkCard text-brand-charcoal dark:text-white border border-[#E5D3C1] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </form>
              )}

              {availableCoupons.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7B6E65] dark:text-[#A99E94] flex items-center gap-1">
                    <Tag className="w-3 h-3 text-brand-orange" />
                    <span>Available Offers ({availableCoupons.length})</span>
                  </p>
                  <div className="flex items-center gap-1.5 overflow-x-auto pt-1.5 pb-1.5 px-0.5">
                    {availableCoupons.map((c) => {
                      const isApplied =
                        appliedCoupon?.code?.toUpperCase() === String(c.code).toUpperCase();
                      const minOrderNum = Number(c.minOrder) || 0;
                      const meetsMin = subtotal >= minOrderNum;
                      const offerLabel = formatCouponOffer(c, currency);

                      return (
                        <button
                          key={c.id || c.code}
                          type="button"
                          onClick={() =>
                            isApplied ? removeCoupon() : handleQuickApplyCoupon(c.code)
                          }
                          className={`px-3 py-1.5 rounded-xl border text-left whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer shrink-0 ${
                            isApplied
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                              : meetsMin
                              ? 'bg-white dark:bg-brand-darkCard border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/70 hover:bg-brand-peach/35'
                              : 'bg-brand-cream/55 dark:bg-brand-darkBg/70 border-[#EFE0D0] dark:border-brand-darkBorder opacity-75 hover:opacity-100'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-brand-charcoal dark:text-white">
                            <span className="text-brand-orange">{c.code}</span>
                            <span>• {offerLabel}</span>
                          </div>
                          {minOrderNum > 0 && (
                            <p className="text-[10px] text-[#7B6E65] dark:text-[#A99E94] tabular-nums">
                              Min order {formatPrice(minOrderNum, currency)}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Loyalty Points Toggle */}
            <label
              onClick={handleRewardClick}
              className={`flex items-center justify-between gap-2 text-xs p-3 rounded-2xl bg-white dark:bg-brand-darkCard border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ${
                user && !canToggleReward ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <span className="flex flex-col min-w-0">
                <span className="flex items-center gap-1.5 font-semibold text-brand-charcoal dark:text-white">
                  <Sparkles className="w-4 h-4 text-brand-orange shrink-0" />
                  <span>Redeem 200 pts for {formatPrice(5, currency)} off</span>
                </span>
                {rewardHelperText && (
                  <span className="text-[11px] text-[#7B6E65] dark:text-[#A99E94] pl-5.5 mt-0.5 tabular-nums">
                    {rewardHelperText}
                  </span>
                )}
              </span>
              <input
                type="checkbox"
                checked={Boolean(user) && useRewardDiscount}
                disabled={Boolean(user) && !canToggleReward}
                onChange={(e) => {
                  if (!user || !canToggleReward) return;
                  setUseRewardDiscount(e.target.checked);
                }}
                className="accent-brand-orange w-4 h-4 cursor-pointer shrink-0"
              />
            </label>

            {/* Summary */}
            <div className="rounded-2xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder p-3.5 space-y-1.5 text-xs sm:text-sm shadow-2xs hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 tabular-nums">
              <div className="flex justify-between text-[#6E6259] dark:text-[#B8ADA3]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Discounts & Rewards</span>
                  <span>-{formatPrice(discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6259] dark:text-[#B8ADA3]">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee, currency)}</span>
              </div>
              <div className="flex justify-between text-[#6E6259] dark:text-[#B8ADA3]">
                <span>Estimated Tax (8%)</span>
                <span>{formatPrice(tax, currency)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-brand-charcoal dark:text-white pt-2 border-t border-[#E8D5C2] dark:border-brand-darkBorder">
                <span>Total</span>
                <span>{formatPrice(total, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3 rounded-full text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 active:scale-[0.99] transition-all duration-300 cursor-pointer"
            >
              Proceed to Demo Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
