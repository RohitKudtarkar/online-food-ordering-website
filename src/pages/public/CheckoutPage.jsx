import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Wallet, Truck, ShieldAlert, AlertCircle, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice, generateOrderId } from '../../utils/formatters';
import { validateEmail, validateName, validateRequired } from '../../utils/validators';
import EmptyState from '../../components/common/EmptyState';

const CHECKOUT_BG_IMAGE =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=481&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

const MIN_ADDRESS = 6;
const MAX_ADDRESS = 140;
const MIN_NOTES = 10;
const MAX_NOTES = 150;

const PAYMENT_OPTIONS = [
  { label: 'Demo Card •••• 4242', icon: CreditCard },
  { label: 'Demo Digital Wallet', icon: Wallet },
  { label: 'Pay on Delivery (Demo)', icon: Truck },
];

export default function CheckoutPage() {
  const {
    cartItems,
    subtotal,
    discount,
    deliveryFee,
    tax,
    total,
    appliedCoupon,
    useRewardDiscount,
    clearCart,
  } = useCart();
  const { placeOrder } = useStore();
  const { user, awardLoyaltyPoints } = useAuth();
  const { currency } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const isAdminAccount =
    user?.role === 'admin' ||
    String(user?.email || '').trim().toLowerCase() === 'adminworkspace@foodordering.demo';

  const activeBuyer = !isAdminAccount && user ? user : null;

  const [firstName, setFirstName] = useState(
    activeBuyer?.firstName ||
      (activeBuyer?.name ? activeBuyer.name.trim().split(/\s+/)[0] : '') ||
      ''
  );
  const [lastName, setLastName] = useState(
    activeBuyer?.lastName ||
      (activeBuyer?.name && activeBuyer.name.trim().split(/\s+/).length > 1
        ? activeBuyer.name.trim().split(/\s+/).slice(1).join(' ')
        : '') ||
      ''
  );
  const [email, setEmail] = useState(
    activeBuyer?.email || 'demobuyer@foodordering.demo'
  );
  const [addressLine, setAddressLine] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (!activeBuyer) {
      setEmail((prev) => prev || 'demobuyer@foodordering.demo');
      return;
    }
    const nameParts = String(activeBuyer.name || '').trim().split(/\s+/).filter(Boolean);
    setFirstName((prev) => prev || activeBuyer.firstName || nameParts[0] || '');
    setLastName(
      (prev) =>
        prev ||
        activeBuyer.lastName ||
        (nameParts.length > 1 ? nameParts.slice(1).join(' ') : '') ||
        ''
    );
    setEmail((prev) => prev || activeBuyer.email || 'demobuyer@foodordering.demo');
  }, [activeBuyer]);

  const validateField = (field, value) => {
    switch (field) {
      case 'firstName': {
        const res = validateName?.(value, 'First name');
        if (typeof res === 'string' && res.trim()) return res;
        if (!value?.trim()) return 'First name is required.';
        if (value.trim().length < 2) return 'First name must be at least 2 characters.';
        return '';
      }
      case 'lastName': {
        const res = validateName?.(value, 'Last name');
        if (typeof res === 'string' && res.trim()) return res;
        if (!value?.trim()) return 'Last name is required.';
        if (value.trim().length < 2) return 'Last name must be at least 2 characters.';
        return '';
      }
      case 'email': {
        const res = validateEmail?.(value);
        if (typeof res === 'string' && res.trim()) return res;
        if (!value?.trim()) return 'Email address is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) {
          return 'Please enter a valid email address.';
        }
        return '';
      }
      case 'addressLine': {
        if (value.length > MAX_ADDRESS) {
          return `Delivery address must be ${MAX_ADDRESS} characters or fewer.`;
        }
        const res = validateRequired?.(value, 'Delivery address', MIN_ADDRESS);
        if (typeof res === 'string' && res.trim()) return res;
        if (!value?.trim()) return 'Delivery address is required.';
        if (value.trim().length < MIN_ADDRESS) {
          return `Delivery address must be at least ${MIN_ADDRESS} characters.`;
        }
        return '';
      }
      case 'instructions': {
        if (value.length > MAX_NOTES) {
          return `Delivery instructions must be ${MAX_NOTES} characters or fewer.`;
        }
        if (!value?.trim()) {
          return `Delivery instructions are required (at least ${MIN_NOTES} characters).`;
        }
        if (value.trim().length < MIN_NOTES) {
          return `Delivery instructions must be at least ${MIN_NOTES} characters.`;
        }
        return '';
      }
      case 'paymentMethod': {
        if (!value || !PAYMENT_OPTIONS.some((opt) => opt.label === value)) {
          return 'Please select a payment method to continue.';
        }
        return '';
      }
      default:
        return '';
    }
  };

  const updateFieldError = (field, value) => {
    const msg = validateField(field, value);
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[field] = msg;
      else delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field, setter, maxLen) => (e) => {
    const raw = e.target.value;
    const val = typeof maxLen === 'number' ? raw.slice(0, maxLen) : raw;
    setter(val);
    if (touched[field] || errors[field]) {
      updateFieldError(field, val);
    }
  };

  const handleFieldBlur = (field, value) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    updateFieldError(field, value);
  };

  const handleSelectPayment = (label) => {
    const nextPayment = paymentMethod === label ? '' : label;
    setPaymentMethod(nextPayment);
    setTouched((prev) => ({ ...prev, paymentMethod: true }));
    updateFieldError('paymentMethod', nextPayment);
  };

  const discountLabel = (() => {
    const parts = [];
    if (appliedCoupon?.code) parts.push(appliedCoupon.code);
    if (useRewardDiscount && subtotal > 10) parts.push('200 pts Reward');
    return parts.length > 0 ? `Discounts (${parts.join(' + ')})` : 'Discounts';
  })();

  const backgroundBackdrop = (
    <>
      <style>{`
        .checkout-white-panel {
          background-color: #FFFFFF;
        }
        .dark .checkout-white-panel {
          background-color: #1F1A17;
        }
      `}</style>
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <img
          src={CHECKOUT_BG_IMAGE}
          alt="Freshly baked golden croissants stacked on a rustic wooden board with no people"
          className="w-full h-full object-cover object-center"
        />
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(23, 18, 15, 0.72) 0%, rgba(23, 18, 15, 0.64) 45%, rgba(23, 18, 15, 0.86) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>
    </>
  );

  if (placedOrder) {
    return (
      <div className="relative min-h-screen w-full">
        {backgroundBackdrop}
        <div className="relative z-10 max-w-2xl mx-auto px-4 py-14">
          <div className="checkout-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 sm:p-8 text-center space-y-5 shadow-[0_20px_48px_rgba(0,0,0,0.28)] hover:border-brand-orange/60 hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(0,0,0,0.36)] transition-all duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                Demo Order Confirmed
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-1">
                Thank You, {placedOrder.customerName}!
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-1 tabular-nums">
                Order ID: <strong>{placedOrder.id}</strong> • Earned{' '}
                <strong>+{placedOrder.pointsEarned} loyalty points</strong>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#EAD9C7] dark:border-brand-darkBorder text-left text-xs sm:text-sm space-y-1.5">
              <p>
                <strong>Delivering to:</strong> {placedOrder.address}
              </p>
              {placedOrder.instructions && (
                <p>
                  <strong>Instructions:</strong> {placedOrder.instructions}
                </p>
              )}
              <p>
                <strong>Payment (Simulated):</strong> {placedOrder.paymentMethod}
              </p>
              {placedOrder.couponCode && (
                <p>
                  <strong>Promo Applied:</strong> {placedOrder.couponCode}
                </p>
              )}
              <p className="tabular-nums">
                <strong>Total Paid (Demo):</strong> {formatPrice(placedOrder.total, currency)}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/buyer/orders')}
                className="px-6 py-3 rounded-full text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                Track Order Status
              </button>
              <Link
                to="/buyer/orders"
                className="px-6 py-3 rounded-full text-sm font-bold bg-white dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
              >
                Order More Food
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="relative min-h-screen w-full">
        {backgroundBackdrop}
        <div className="relative z-10 max-w-3xl mx-auto px-4 py-14">
          <div className="checkout-white-panel rounded-3xl p-4 sm:p-6 shadow-[0_20px_48px_rgba(0,0,0,0.28)]">
            <EmptyState
              title="No items in your cart to checkout"
              description="Add some dishes first so you can test the multi-step demo checkout flow."
              actionLabel="Explore Menu"
              onAction={() => navigate('/buyer/orders')}
            />
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      addressLine: true,
      instructions: true,
      paymentMethod: true,
    });

    const nextErrors = {};
    const checks = {
      firstName,
      lastName,
      email,
      addressLine,
      instructions,
      paymentMethod,
    };

    Object.entries(checks).forEach(([key, val]) => {
      const msg = validateField(key, val);
      if (msg) nextErrors[key] = msg;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      addToast(Object.values(nextErrors)[0], 'error', {
        title: 'Please Check Checkout Details',
        duration: 3000,
      });
      return;
    }

    setErrors({});
    const numericTotal = Number(total) || Number(subtotal) || 0;
    const pointsEarned = Math.max(50, Math.round(numericTotal * 10));
    const redeemedReward = Boolean(useRewardDiscount && subtotal > 10);
    const orderObj = {
      id: generateOrderId ? generateOrderId() : `ORD-${Date.now().toString().slice(-6)}`,
      customerName: `${firstName.trim()} ${lastName.trim()}`,
      customerEmail: email.trim(),
      userEmail: email.trim(),
      address: addressLine.trim(),
      instructions: instructions.trim(),
      paymentMethod,
      couponCode: appliedCoupon?.code || null,
      usedRewardDiscount: redeemedReward,
      items: cartItems,
      subtotal,
      discount,
      deliveryFee,
      tax,
      total: numericTotal,
      status: 'Order Placed',
      createdAt: new Date().toISOString(),
      pointsEarned,
    };

    if (typeof placeOrder === 'function') {
      placeOrder(orderObj);
    } else if (typeof awardLoyaltyPoints === 'function') {
      if (redeemedReward) {
        awardLoyaltyPoints(-200, `Redeemed loyalty reward on order ${orderObj.id}`);
      }
      awardLoyaltyPoints(pointsEarned, `Earned from order ${orderObj.id}`);
    }
    if (typeof clearCart === 'function') {
      clearCart();
    }

    setPlacedOrder(orderObj);
    addToast(`Order ${orderObj.id} placed successfully! (Demo order)`, 'success', {
      title: 'Demo Order Confirmed',
      duration: 3200,
    });
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 text-sm rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg border text-brand-charcoal dark:text-white placeholder-[#8B7D73] transition-all duration-300 focus:outline-none ${
      errors[field]
        ? 'border-red-500 ring-2 ring-red-500/20 shadow-[0_8px_20px_rgba(239,68,68,0.16)] hover:border-red-600'
        : 'border-[#E5D3C1] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 focus:shadow-lg'
    }`;

  return (
    <div className="relative min-h-screen w-full">
      {backgroundBackdrop}

      <div className="relative z-10 max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
        <div className="mb-6 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-peach/75 dark:bg-brand-orange/15 border border-[#E8D5C2] dark:border-brand-darkBorder text-xs font-extrabold uppercase tracking-wider text-brand-orange shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default select-none">
            <ShieldAlert className="w-4 h-4 text-brand-orange" />
            Simulated Checkout • Demo Mode
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white tracking-tight">
            Complete Your Order
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3]">
            Review your delivery address, payment option, and order summary below.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left: Delivery & Payment Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="checkout-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 space-y-4 shadow-[0_14px_34px_rgba(28,24,21,0.08)] hover:border-brand-orange/55 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_rgba(28,24,21,0.13)] transition-all duration-300">
              <h2 className="text-lg font-bold text-brand-charcoal dark:text-white">
                1. Customer & Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-charcoal dark:text-stone-200 mb-1">
                    First Name (min 2 chars) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={firstName}
                    onChange={handleFieldChange('firstName', setFirstName)}
                    onBlur={handleFieldBlur('firstName', firstName)}
                    placeholder="Enter first name"
                    className={inputClass('firstName')}
                  />
                  {errors.firstName && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      <span>{errors.firstName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-charcoal dark:text-stone-200 mb-1">
                    Last Name (min 2 chars) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={lastName}
                    onChange={handleFieldChange('lastName', setLastName)}
                    onBlur={handleFieldBlur('lastName', lastName)}
                    placeholder="Enter last name"
                    className={inputClass('lastName')}
                  />
                  {errors.lastName && (
                    <p
                      role="alert"
                      className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      <span>{errors.lastName}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-charcoal dark:text-stone-200 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={handleFieldChange('email', setEmail)}
                  onBlur={handleFieldBlur('email', email)}
                  placeholder="Enter email address"
                  className={inputClass('email')}
                />
                {errors.email && (
                  <p
                    role="alert"
                    className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-charcoal dark:text-stone-200 mb-1">
                  Delivery Address (min {MIN_ADDRESS} chars) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="addressLine"
                  maxLength={MAX_ADDRESS}
                  value={addressLine}
                  onChange={handleFieldChange('addressLine', setAddressLine, MAX_ADDRESS)}
                  onBlur={handleFieldBlur('addressLine', addressLine)}
                  placeholder={`Enter delivery address (at least ${MIN_ADDRESS} characters)`}
                  className={inputClass('addressLine')}
                />
                <div className="flex items-start justify-between gap-2 mt-1">
                  <div className="flex-1">
                    {errors.addressLine && (
                      <p
                        role="alert"
                        className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                        <span>{errors.addressLine}</span>
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      addressLine.length >= MAX_ADDRESS
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-[#7B6E65] dark:text-[#A99E94]'
                    }`}
                  >
                    {addressLine.length}/{MAX_ADDRESS}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-charcoal dark:text-stone-200 mb-1">
                  Delivery Instructions (min {MIN_NOTES} chars) <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  name="instructions"
                  maxLength={MAX_NOTES}
                  value={instructions}
                  onChange={handleFieldChange('instructions', setInstructions, MAX_NOTES)}
                  onBlur={handleFieldBlur('instructions', instructions)}
                  placeholder={`Gate code, drop-off spot, or call instructions (${MIN_NOTES}–${MAX_NOTES} chars)...`}
                  className={`${inputClass('instructions')} resize-y`}
                />
                <div className="flex items-start justify-between gap-2 mt-1">
                  <div className="flex-1">
                    {errors.instructions && (
                      <p
                        role="alert"
                        className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                        <span>{errors.instructions}</span>
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      instructions.length >= MAX_NOTES
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-[#7B6E65] dark:text-[#A99E94]'
                    }`}
                  >
                    {instructions.length}/{MAX_NOTES}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Selection (Simulated) */}
            <div className="checkout-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 space-y-4 shadow-[0_14px_34px_rgba(28,24,21,0.08)] hover:border-brand-orange/55 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_rgba(28,24,21,0.13)] transition-all duration-300">
              <h2 className="text-lg font-bold text-brand-charcoal dark:text-white">
                2. Payment Method (Simulated Demo) <span className="text-red-500">*</span>
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleSelectPayment(opt.label)}
                      className={`w-fit px-3.5 py-2.5 rounded-2xl border text-left inline-flex items-center gap-2 shadow-2xs hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] transition-all duration-200 cursor-pointer ${
                        active
                          ? 'border-brand-orange bg-[#FFF3E6] dark:bg-brand-orange/20 shadow-sm'
                          : errors.paymentMethod
                          ? 'border-red-400 bg-[#FFFDF9] dark:bg-brand-darkBg hover:border-red-500'
                          : 'border-[#E8D5C2] dark:border-brand-darkBorder bg-[#FFFDF9] dark:bg-brand-darkBg hover:border-brand-orange/65'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-brand-orange shrink-0" />
                      <span className="text-xs font-bold text-brand-charcoal dark:text-white">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.paymentMethod && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.paymentMethod}</span>
                </p>
              )}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="checkout-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 space-y-4 sticky top-24 shadow-[0_14px_34px_rgba(28,24,21,0.08)] hover:border-brand-orange/55 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_rgba(28,24,21,0.13)] transition-all duration-300">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-brand-charcoal dark:text-white">
                  Order Summary ({cartItems.length})
                </h2>
                {appliedCoupon?.code && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-500/20 hover:border-emerald-500/50 hover:shadow-md hover:shadow-emerald-500/15 cursor-default select-none">
                    <Tag className="w-3 h-3" />
                    <span>{appliedCoupon.code}</span>
                  </span>
                )}
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.signature} className="flex justify-between gap-3 text-xs sm:text-sm">
                    <div>
                      <p className="font-bold text-brand-charcoal dark:text-white">
                        {item.quantity}x {item.name}
                      </p>
                      <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                        {item.size} • {item.spiceLevel}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums text-brand-charcoal dark:text-white">
                      {formatPrice(item.unitPrice * item.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-4 border-t border-[#F1E2D2] dark:border-brand-darkBorder text-xs sm:text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#6E6259] dark:text-[#B8ADA3]">Subtotal</span>
                  <span className="text-brand-charcoal dark:text-white">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>{discountLabel}</span>
                    <span>-{formatPrice(discount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#6E6259] dark:text-[#B8ADA3]">Delivery Fee</span>
                  <span className="text-brand-charcoal dark:text-white">
                    {deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee, currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6259] dark:text-[#B8ADA3]">Tax (8%)</span>
                  <span className="text-brand-charcoal dark:text-white">
                    {formatPrice(tax, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-brand-charcoal dark:text-white pt-2 border-t border-[#E8D5C2] dark:border-brand-darkBorder">
                  <span>Total</span>
                  <span>{formatPrice(total, currency)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 active:scale-[0.99] transition-all duration-300 cursor-pointer"
              >
                Place Demo Order
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
