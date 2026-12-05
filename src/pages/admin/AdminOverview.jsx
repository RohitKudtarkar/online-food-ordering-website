import { useMemo, useState } from 'react';
import {
  BarChart3,
  DollarSign,
  ShoppingBag,
  UtensilsCrossed,
  TicketPercent,
  TrendingUp,
  Flame,
  Clock,
  Activity,
  Star,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../utils/formatters';

function isCouponActive(coupon) {
  if (!coupon) return true;
  if (typeof coupon.active === 'boolean') return coupon.active;
  if (typeof coupon.isActive === 'boolean') return coupon.isActive;
  if (typeof coupon.paused === 'boolean') return !coupon.paused;
  return true;
}

function toTwelveHourLabel(rawClock) {
  if (!rawClock) return '';
  const cleaned = String(rawClock).trim();
  if (/\b(AM|PM)\b/i.test(cleaned)) {
    return cleaned.toUpperCase();
  }
  const match = cleaned.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return cleaned;
  const hour24 = Number(match[1]);
  const minute = match[2];
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, '0')}:${minute} ${suffix}`;
}

function formatDynamicActivityLabel(entry, now = new Date()) {
  const nowClock = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (!entry?.createdAt) {
    if (typeof entry?.time === 'string' && entry.time.trim()) {
      const parts = entry.time.split(',');
      if (parts.length >= 2) {
        const prefix = parts[0].trim();
        const clock = toTwelveHourLabel(parts.slice(1).join(','));
        return `${prefix}, ${clock}`;
      }
      return toTwelveHourLabel(entry.time);
    }
    return `Today, ${nowClock}`;
  }

  const parsed = new Date(entry.createdAt);
  if (Number.isNaN(parsed.getTime())) {
    return `Today, ${nowClock}`;
  }

  const formattedClock = parsed.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfEntryDay = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate()
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfEntryDay.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return `Today, ${formattedClock}`;
  if (diffDays === 1) return `Yesterday, ${formattedClock}`;

  const dateLabel = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `${dateLabel}, ${formattedClock}`;
}

export default function AdminOverview() {
  const { orders = [], dishes = [], coupons = [], activityLog = [] } = useStore();
  const { currency } = useTheme();
  const [hoveredDayIdx, setHoveredDayIdx] = useState(null);

  const metrics = useMemo(() => {
    const totalSales = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const totalOrders = orders.length;
    const menuItems = dishes.length;
    const activeCoupons = coupons.filter((c) => isCouponActive(c)).length;

    return {
      totalSales,
      totalOrders,
      menuItems,
      activeCoupons,
    };
  }, [orders, dishes, coupons]);

  const weeklyTrend = useMemo(() => {
    const now = new Date();
    const baseSales = metrics.totalSales > 0 ? metrics.totalSales : 180;
    const weights = [0.58, 0.72, 0.65, 0.88, 1.04, 1.24, 1.0];

    const days = Array.from({ length: 7 }, (_, idx) => {
      const offsetDays = idx - 6;
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
      const day = d.toLocaleDateString('en-US', { weekday: 'short' });
      const amount = Number(((baseSales / 6.1) * weights[idx]).toFixed(2));
      const estOrders = Math.max(
        1,
        Math.round((metrics.totalOrders || 4) * weights[idx] * 0.45)
      );

      return {
        day,
        amount,
        orders: estOrders,
      };
    });

    if (days.length > 0 && metrics.totalOrders > 0) {
      const todayIdx = days.length - 1;
      const liveDelta = Number((metrics.totalOrders * 4.25).toFixed(2));
      days[todayIdx] = {
        ...days[todayIdx],
        amount: Number((days[todayIdx].amount + liveDelta).toFixed(2)),
        orders: metrics.totalOrders,
      };
    }

    return days;
  }, [metrics.totalSales, metrics.totalOrders]);

  const maxTrendAmount = useMemo(
    () => Math.max(...weeklyTrend.map((d) => d.amount), 1),
    [weeklyTrend]
  );

  const popularDishes = useMemo(() => {
    const list = Array.isArray(dishes) ? [...dishes] : [];
    const orderQtyByDishId = new Map();
    const orderQtyByName = new Map();

    (Array.isArray(orders) ? orders : []).forEach((ord) => {
      (ord.items || []).forEach((item) => {
        const qty = Number(item.quantity) || 1;
        if (item.dishId) {
          orderQtyByDishId.set(
            item.dishId,
            (orderQtyByDishId.get(item.dishId) || 0) + qty
          );
        }
        if (item.name) {
          const key = item.name.trim().toLowerCase();
          orderQtyByName.set(key, (orderQtyByName.get(key) || 0) + qty);
        }
      });
    });

    return list
      .sort((a, b) => {
        const aOrdered =
          (orderQtyByDishId.get(a.id) || 0) +
          (orderQtyByName.get(String(a.name || '').trim().toLowerCase()) || 0);
        const bOrdered =
          (orderQtyByDishId.get(b.id) || 0) +
          (orderQtyByName.get(String(b.name || '').trim().toLowerCase()) || 0);
        if (bOrdered !== aOrdered) return bOrdered - aOrdered;

        const aIsCustom = String(a.id || '').startsWith('dish-17');
        const bIsCustom = String(b.id || '').startsWith('dish-17');
        if (bIsCustom !== aIsCustom) return Number(bIsCustom) - Number(aIsCustom);

        const popDiff = Number(Boolean(b.popular)) - Number(Boolean(a.popular));
        if (popDiff !== 0) return popDiff;

        return (Number(b.rating) || 4.8) - (Number(a.rating) || 4.8);
      })
      .slice(0, 4);
  }, [dishes, orders]);

  const recentLogs = useMemo(() => {
    const now = new Date();
    return (Array.isArray(activityLog) ? activityLog.slice(0, 6) : []).map((entry) => ({
      ...entry,
      displayTime: formatDynamicActivityLabel(entry, now),
    }));
  }, [activityLog]);

  const kpiCards = [
    {
      key: 'sales',
      label: 'Demo Sales',
      value: formatPrice(metrics.totalSales, currency),
      subtext: 'Gross order volume',
      icon: DollarSign,
      iconIdleClass:
        'bg-brand-peach/80 dark:bg-brand-orange/15 text-brand-orange',
      iconHoverClass:
        'group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/35',
    },
    {
      key: 'orders',
      label: 'Total Orders',
      value: metrics.totalOrders,
      subtext: 'Live & completed orders',
      icon: ShoppingBag,
      iconIdleClass:
        'bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
      iconHoverClass:
        'group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/35',
    },
    {
      key: 'dishes',
      label: 'Menu Items',
      value: metrics.menuItems,
      subtext: 'Published catalog dishes',
      icon: UtensilsCrossed,
      iconIdleClass:
        'bg-sky-500/15 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300',
      iconHoverClass:
        'group-hover:bg-sky-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-sky-500/35',
    },
    {
      key: 'coupons',
      label: 'Active Coupons',
      value: metrics.activeCoupons,
      subtext: 'Ready in Cart Drawer',
      icon: TicketPercent,
      iconIdleClass:
        'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
      iconHoverClass:
        'group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-emerald-500/35',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
          <BarChart3 className="w-3.5 h-3.5" />
          Workspace Analytics
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
          Admin Analytics & Activity Overview
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
          Monitor demo sales, menu catalog size, active promotions, and live admin logs.
        </p>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {kpiCards.map((card) => {
          const CardIcon = card.icon;
          return (
            <div
              key={card.key}
              className="group food-card min-h-[124px] px-4 py-5 flex items-center justify-between gap-2.5 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.1)] transition-all duration-200 min-w-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover:text-brand-charcoal dark:group-hover:text-white transition-colors truncate">
                  {card.label}
                </p>
                <p className="text-lg sm:text-xl xl:text-2xl font-extrabold text-brand-charcoal dark:text-white mt-1.5 whitespace-nowrap">
                  {card.value}
                </p>
                <p className="text-[11px] text-[#8A7C72] dark:text-[#A99E94] mt-1 truncate">
                  {card.subtext}
                </p>
              </div>

              <span
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 ${card.iconIdleClass} ${card.iconHoverClass}`}
              >
                <CardIcon className="w-5 h-5" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Revenue Trend + Top Popular Dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Demo Revenue Trend */}
        <div className="lg:col-span-7 food-card p-5 sm:p-6 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/40 hover:shadow-[0_14px_32px_rgba(28,24,21,0.08)] transition-all duration-200 flex flex-col justify-between space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
                7-Day Demo Revenue Trend
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-0.5">
                Simulated storefront sales performance across the week
              </p>
            </div>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>+18.4% vs last wk</span>
            </span>
          </div>

          {/* Interactive Bar Chart */}
          <div className="pt-2">
            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 px-1">
              {weeklyTrend.map((item, idx) => {
                const heightPct = Math.max(
                  18,
                  Math.round((item.amount / maxTrendAmount) * 100)
                );
                const isHovered = hoveredDayIdx === idx;
                const isToday = idx === weeklyTrend.length - 1;

                return (
                  <div
                    key={`${item.day}-${idx}`}
                    onMouseEnter={() => setHoveredDayIdx(idx)}
                    onMouseLeave={() => setHoveredDayIdx(null)}
                    className="h-full flex flex-col items-center justify-end gap-2 group/bar cursor-pointer"
                  >
                    <span
                      className={`text-[10px] font-extrabold tabular-nums transition-all duration-150 ${
                        isHovered
                          ? 'text-brand-orange scale-105'
                          : 'text-[#7B6E65] dark:text-[#A99E94] opacity-80'
                      }`}
                    >
                      {formatPrice(item.amount, currency)}
                    </span>

                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        title={`${item.day}: ${formatPrice(item.amount, currency)} (${item.orders} orders)`}
                        className={`w-full max-w-[38px] rounded-t-2xl transition-all duration-200 ${
                          isHovered
                            ? 'bg-gradient-to-t from-brand-orange to-[#FF8A38] shadow-md shadow-brand-orange/35 scale-x-105'
                            : isToday
                            ? 'bg-gradient-to-t from-brand-orange/85 to-brand-orange/60'
                            : 'bg-brand-peach/85 dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder group-hover/bar:bg-brand-orange/30'
                        }`}
                      />
                    </div>

                    <span
                      className={`text-xs font-bold transition-colors ${
                        isHovered || isToday
                          ? 'text-brand-charcoal dark:text-white'
                          : 'text-[#7B6E65] dark:text-[#A99E94]'
                      }`}
                    >
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top Popular Dishes */}
        <div className="group lg:col-span-5 food-card p-5 sm:p-6 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/40 hover:shadow-[0_14px_32px_rgba(28,24,21,0.08)] transition-all duration-200 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
                Top Popular Dishes
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-0.5">
                Ranked by customer engagement volume
              </p>
            </div>
            <span className="w-9 h-9 rounded-2xl bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/35">
              <Flame className="w-4 h-4" />
            </span>
          </div>

          {popularDishes.length === 0 ? (
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] py-6 text-center">
              No dishes in catalog yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {popularDishes.map((dish, index) => (
                <div
                  key={dish.id || dish.name}
                  className="group/dish flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-brand-cream/55 dark:bg-brand-darkBg/60 border border-[#EFE0D0] dark:border-brand-darkBorder hover:bg-brand-peach/55 dark:hover:bg-brand-darkBorder/80 hover:border-brand-orange/40 hover:translate-x-0.5 transition-all duration-150"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                        index === 0
                          ? 'bg-brand-orange text-white shadow-2xs'
                          : 'bg-white dark:bg-brand-darkCard text-[#7B6E65] dark:text-[#A99E94] border border-[#E6D2BE] dark:border-brand-darkBorder'
                      }`}
                    >
                      #{index + 1}
                    </span>

                    {dish.image && (
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#E6D2BE] dark:border-brand-darkBorder"
                      />
                    )}

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-brand-charcoal dark:text-white truncate">
                        {dish.name}
                      </p>
                      <p className="text-[11px] text-[#7B6E65] dark:text-[#A99E94] truncate">
                        {dish.category} • {dish.restaurantName || dish.kitchen}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-charcoal dark:text-white">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{(Number(dish.rating) || 4.8).toFixed(1)}</span>
                    </span>
                    <p className="text-[11px] font-bold text-brand-orange">
                      {formatPrice(dish.price, currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Admin Activity Log */}
      <div className="food-card p-5 sm:p-6 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/40 hover:shadow-[0_14px_32px_rgba(28,24,21,0.08)] transition-all duration-200 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
              Live Admin Activity Log
            </h2>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-0.5">
              Recent menu updates, order status changes, and promo code actions
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-brand-peach/70 dark:bg-brand-orange/15 text-brand-orange whitespace-nowrap shrink-0">
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>{recentLogs.length} Recent</span>
          </span>
        </div>

        {recentLogs.length === 0 ? (
          <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] py-4">
            No recent activity recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-[#F1E2D2] dark:divide-brand-darkBorder">
            {recentLogs.map((entry) => (
              <div
                key={entry.id}
                className="py-3 px-2.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 hover:bg-brand-cream/65 dark:hover:bg-brand-darkBg/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-brand-orange shrink-0" />
                  <p className="text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5] truncate">
                    {entry.action}
                  </p>
                </div>

                {entry.displayTime && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8A7C72] dark:text-[#A99E94] shrink-0 tabular-nums pl-4 sm:pl-0">
                    <Clock className="w-3 h-3 text-brand-orange/75" />
                    <span>{entry.displayTime}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}