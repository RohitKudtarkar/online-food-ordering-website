import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Award,
  Heart,
  RotateCcw,
  ArrowRight,
  Gift,
  Sparkles,
  UtensilsCrossed,
  Clock,
  MapPin,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/formatters';

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export default function BuyerOverview() {
  const {
    orders = [],
    dishes = [],
    wishlist = [],
    addresses = [],
    activityLog = [],
  } = useStore();
  const { addToCart, setIsDrawerOpen } = useCart();
  const { currency } = useTheme();
  const { user, userActivity = [] } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const isAdminAccount =
    user?.role === 'admin' ||
    normalizeEmail(user?.email) === 'adminworkspace@foodordering.demo';

  const buyerName =
    !isAdminAccount &&
    (String(user?.name || '').trim() ||
      `${user?.firstName || ''} ${user?.lastName || ''}`.trim())
      ? String(user?.name || '').trim() ||
        `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
      : 'Demo Buyer';

  const buyerEmail =
    !isAdminAccount && String(user?.email || '').trim()
      ? String(user.email).trim()
      : 'demobuyer@foodordering.demo';

  const normEmail = normalizeEmail(buyerEmail);

  const buyerOrders = useMemo(() => {
    if (!normEmail) return [];
    return (Array.isArray(orders) ? orders : []).filter(
      (o) =>
        normalizeEmail(o.userEmail) === normEmail ||
        normalizeEmail(o.customerEmail) === normEmail
    );
  }, [orders, normEmail]);

  const totalSpend = useMemo(
    () => buyerOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [buyerOrders]
  );

  const latestOrder = buyerOrders[0] || null;

  const loyaltyPoints = !isAdminAccount ? Number(user?.loyaltyPoints ?? 420) : 420;
  const tierTarget = 1000;
  const tierPercent = Math.min(100, Math.round((loyaltyPoints / tierTarget) * 100));
  const redeemableUsd = Math.floor(loyaltyPoints / 200) * 5;
  const formattedRedeemableValue = formatPrice(redeemableUsd, currency);

  const buyerAddressesCount = useMemo(() => {
    const list = Array.isArray(addresses) ? addresses : [];
    const scoped = list.filter(
      (a) => !a.userEmail || normalizeEmail(a.userEmail) === normEmail
    );
    return scoped.length;
  }, [addresses, normEmail]);

  const recentActivities = useMemo(() => {
    if (Array.isArray(userActivity) && userActivity.length > 0 && !isAdminAccount) {
      return userActivity.slice(0, 5);
    }
    const fromStore = (Array.isArray(activityLog) ? activityLog : []).filter(
      (item) => normalizeEmail(item.userEmail) === normEmail
    );
    if (fromStore.length > 0) return fromStore.slice(0, 5);
    return [
      {
        id: 'demo-act-1',
        action: 'Signed in to Buyer dining workspace',
        time: 'Today',
      },
      {
        id: 'demo-act-2',
        action: '420 loyalty points active in Demo Rewards Club',
        time: 'Today',
      },
    ];
  }, [userActivity, isAdminAccount, activityLog, normEmail]);

  const handleReorderLastMeal = () => {
    if (!latestOrder || !Array.isArray(latestOrder.items) || latestOrder.items.length === 0) {
      addToast('No previous order found yet — explore the menu to place your first meal!', 'info', {
        title: 'Start Your First Order',
        duration: 2800,
      });
      navigate('/buyer/orders?browseMenu=1', { state: { openBuyerMenu: true } });
      return;
    }

    latestOrder.items.forEach((item) => {
      const matched = dishes.find((d) => d.id === item.dishId) || {
        id: item.dishId,
        name: item.name,
        price: item.unitPrice,
        image: item.image,
        restaurantName: 'Partner Kitchen',
      };
      addToCart(matched, {
        size: item.size,
        spiceLevel: item.spiceLevel,
        addons: item.addons || [],
        notes: item.notes || '',
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice,
      });
    });

    setIsDrawerOpen(true);
    addToast(`Added items from ${latestOrder.id} back to your cart.`, 'success', {
      title: 'Meal Reordered',
      duration: 2400,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Greeting Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <Sparkles className="w-3.5 h-3.5" />
            Buyer Workspace Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white tracking-tight mt-0.5">
            Welcome back, {buyerName}!
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Track your orders, recent account activity, saved favorites, and reward points.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              navigate('/buyer/orders?browseMenu=1', { state: { openBuyerMenu: true } })
            }
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-white dark:bg-brand-darkCard text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/65 hover:bg-brand-peach/50 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            <UtensilsCrossed className="w-4 h-4 text-brand-orange" />
            <span>Explore Menu</span>
          </button>

          <button
            type="button"
            onClick={handleReorderLastMeal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reorder Last Meal</span>
          </button>
        </div>
      </div>

      {/* 3 Primary Buyer KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <Link
          to="/buyer/orders"
          className="group food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/55 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover:text-brand-charcoal dark:group-hover:text-white transition-colors">
              Your Orders
            </span>
            <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/30">
              <ShoppingBag className="w-5 h-5" />
            </span>
          </div>

          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {buyerOrders.length}
            </p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-bold text-brand-orange bg-brand-cream/85 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs group-hover:border-brand-orange/65 group-hover:bg-brand-peach/55 dark:group-hover:bg-brand-orange/15 group-hover:-translate-y-0.5 group-hover:shadow-sm transition-all duration-200">
              <span>View your order history</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>

        <div className="group food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover:text-brand-charcoal dark:group-hover:text-white transition-colors">
              Your Total Spend (Demo)
            </span>
            <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/30">
              <Award className="w-5 h-5" />
            </span>
          </div>

          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {formatPrice(totalSpend, currency)}
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Across your demo orders
            </p>
          </div>
        </div>

        <Link
          to="/buyer/wishlist"
          className="group food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-rose-500/50 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover:text-brand-charcoal dark:group-hover:text-white transition-colors">
              Saved Wishlist
            </span>
            <span className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300 flex items-center justify-center transition-all duration-200 group-hover:scale-105 group-hover:bg-rose-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-rose-500/30">
              <Heart className="w-5 h-5" />
            </span>
          </div>

          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {Array.isArray(wishlist) ? wishlist.length : 0}
            </p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-bold text-brand-orange bg-brand-cream/85 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs group-hover:border-brand-orange/65 group-hover:bg-brand-peach/55 dark:group-hover:bg-brand-orange/15 group-hover:-translate-y-0.5 group-hover:shadow-sm transition-all duration-200">
              <span>Manage favorites</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </div>

      {/* Demo Rewards Club Card */}
      <div
        onClick={() => navigate('/buyer/profile')}
        className="group relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-r from-[#EA6412] via-[#DC560C] to-[#BA4306] border border-amber-200/20 shadow-[0_18px_40px_rgba(220,86,12,0.34)] hover:-translate-y-1.5 hover:border-amber-200/60 hover:ring-2 hover:ring-amber-200/60 hover:shadow-[0_28px_56px_rgba(220,86,12,0.5)] transition-all duration-300 cursor-pointer"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full bg-white/15 blur-xl group-hover:scale-115 transition-transform duration-500"
        />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/18 border border-white/25 backdrop-blur-xs group-hover:bg-white/25 transition-colors">
              <Award className="w-3.5 h-3.5 text-amber-200" />
              <span>Demo Rewards Club</span>
            </span>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums pt-1">
              {loyaltyPoints} pts
            </h2>

            <p className="text-xs sm:text-sm text-amber-50/95 tabular-nums">
              Earn ~10 pts per {formatPrice(1, currency)} spent • {loyaltyPoints} pts ={' '}
              <strong>{formattedRedeemableValue} off</strong>
            </p>
          </div>

          <span className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 group-hover:bg-white group-hover:text-[#D94E07] group-hover:border-white group-hover:shadow-lg group-hover:shadow-black/20">
            <Gift className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
          </span>
        </div>

        {/* Gold Tier Progress Bar */}
        <div className="relative z-10 mt-5 space-y-2 tabular-nums">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Gold Tier Progress</span>
            <span>
              {loyaltyPoints}/{tierTarget} pts ({tierPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div
              style={{ width: `${tierPercent}%` }}
              className="h-full rounded-full bg-white transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* Bottom Split: Latest Order Spotlight + Recent Account Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Latest Order Spotlight */}
        <div className="lg:col-span-7 food-card p-5 sm:p-6 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:shadow-[0_14px_30px_rgba(28,24,21,0.08)] transition-all duration-200 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
                Latest Order Spotlight
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                Quick status check and one-click reorder
              </p>
            </div>
            <Link
              to="/buyer/orders"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-brand-orange bg-brand-cream/80 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/65 hover:bg-brand-peach/55 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 shrink-0"
            >
              <span>All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!latestOrder ? (
            <div className="p-5 rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-center space-y-3">
              <p className="text-sm font-bold text-brand-charcoal dark:text-white">
                No orders placed yet
              </p>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                Browse our chef-crafted menu and place a demo order to see live tracking here.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate('/buyer/orders?browseMenu=1', { state: { openBuyerMenu: true } })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>Explore Menu</span>
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder space-y-3 hover:border-brand-orange/45 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold text-brand-orange tabular-nums">
                    {latestOrder.id}
                  </span>
                  <p className="text-sm font-bold text-brand-charcoal dark:text-white">
                    {formatDate(latestOrder.createdAt)}
                  </p>
                </div>

                <div className="text-right tabular-nums">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{latestOrder.status}</span>
                  </span>
                  <p className="text-sm font-extrabold text-brand-charcoal dark:text-white mt-0.5">
                    {formatPrice(latestOrder.total, currency)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3] line-clamp-1">
                {(latestOrder.items || [])
                  .map((it) => `${it.quantity}x ${it.name}`)
                  .join(', ')}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E8D5C2] dark:border-brand-darkBorder">
                <Link
                  to="/buyer/orders"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-brand-orange bg-white dark:bg-brand-darkCard border border-[#E5D3C1] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange hover:bg-brand-peach/45 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
                >
                  <span>Track Live Status</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={handleReorderLastMeal}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reorder</span>
                </button>
              </div>
            </div>
          )}

          {/* Saved Addresses Quick Pill */}
          <Link
            to="/buyer/addresses"
            className="flex items-center justify-between px-4 py-3 rounded-2xl bg-brand-cream/55 dark:bg-brand-darkBg/70 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:bg-brand-peach/45 transition-all duration-200"
          >
            <span className="inline-flex items-center gap-2 text-xs font-bold text-brand-charcoal dark:text-white">
              <MapPin className="w-4 h-4 text-brand-orange" />
              <span>Saved Delivery Addresses ({buyerAddressesCount})</span>
            </span>
            <ArrowRight className="w-4 h-4 text-brand-orange" />
          </Link>
        </div>

        {/* Recent Account Activity */}
        <div className="group lg:col-span-5 food-card p-5 sm:p-6 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:shadow-[0_14px_30px_rgba(28,24,21,0.08)] transition-all duration-200 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
                Recent Activity
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                Latest actions on your account
              </p>
            </div>
            <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/30">
              <Activity className="w-5 h-5" />
            </span>
          </div>

          <div className="divide-y divide-[#F1E2D2] dark:divide-brand-darkBorder">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="py-2.5 px-2 rounded-xl hover:bg-brand-cream/65 dark:hover:bg-brand-darkBg/70 transition-colors space-y-0.5"
              >
                <div className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-orange mt-1.5 shrink-0" />
                  <p className="text-xs font-semibold text-brand-charcoal dark:text-[#E8DFD5] leading-snug">
                    {act.action}
                  </p>
                </div>
                {act.time && (
                  <p className="inline-flex items-center gap-1 text-[11px] text-[#8A7C72] dark:text-[#A99E94] pl-4 tabular-nums">
                    <Clock className="w-3 h-3 text-brand-orange/75" />
                    <span>{act.time}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
