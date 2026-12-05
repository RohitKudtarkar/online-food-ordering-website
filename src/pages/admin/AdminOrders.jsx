import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardCheck,
  CheckCircle2,
  ChefHat,
  Bike,
  PackageCheck,
  ChevronDown,
  Check,
  Sparkles,
  Search,
  MapPin,
  Clock,
  ShoppingBag,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/formatters';

const STATUS_OPTIONS = [
  'Order Placed',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
];

const STATUS_META = {
  'Order Placed': {
    step: '01',
    subtitle: 'Awaiting kitchen review',
    dotClass: 'bg-amber-500',
    pulseClass: 'bg-amber-400',
    triggerClass:
      'bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-orange-500/10 text-amber-900 dark:text-amber-200 border-amber-500/35',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    icon: ClipboardCheck,
  },
  Confirmed: {
    step: '02',
    subtitle: 'Accepted & queued for prep',
    dotClass: 'bg-indigo-500',
    pulseClass: 'bg-indigo-400',
    triggerClass:
      'bg-gradient-to-r from-indigo-500/15 via-indigo-500/10 to-blue-500/10 text-indigo-900 dark:text-indigo-200 border-indigo-500/35',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    icon: CheckCircle2,
  },
  Preparing: {
    step: '03',
    subtitle: 'Chef actively cooking order',
    dotClass: 'bg-brand-orange',
    pulseClass: 'bg-brand-orange',
    triggerClass:
      'bg-gradient-to-r from-brand-orange/20 via-brand-orange/12 to-amber-500/10 text-brand-orange dark:text-amber-200 border-brand-orange/45',
    badgeClass: 'bg-brand-orange/15 text-brand-orange dark:text-amber-300',
    icon: ChefHat,
  },
  'Out for Delivery': {
    step: '04',
    subtitle: 'Courier en route to buyer',
    dotClass: 'bg-sky-500',
    pulseClass: 'bg-sky-400',
    triggerClass:
      'bg-gradient-to-r from-sky-500/15 via-sky-500/10 to-cyan-500/10 text-sky-900 dark:text-sky-200 border-sky-500/35',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    icon: Bike,
  },
  Delivered: {
    step: '05',
    subtitle: 'Completed & handed over',
    dotClass: 'bg-emerald-500',
    pulseClass: '',
    triggerClass:
      'bg-gradient-to-r from-emerald-500/15 via-emerald-500/10 to-teal-500/10 text-emerald-900 dark:text-emerald-200 border-emerald-500/35',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    icon: PackageCheck,
  },
};

function OrderStatusDropdown({ value, onChange, onOpenChange, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const meta = STATUS_META[value] || STATUS_META['Order Placed'];
  const ActiveIcon = meta.icon;
  const currentIndex = Math.max(0, STATUS_OPTIONS.indexOf(value));

  const setDropdownOpen = (next) => {
    const resolved = typeof next === 'function' ? next(open) : next;
    setOpen(resolved);
    onOpenChange?.(resolved);
  };

  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block min-w-[198px]">
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`group w-full px-3.5 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-2.5 backdrop-blur-xs transition-all duration-200 cursor-pointer ${
          meta.triggerClass
        } ${
          open
            ? 'ring-2 ring-brand-orange/35 border-brand-orange shadow-lg shadow-brand-orange/15 scale-[1.01]'
            : 'shadow-2xs hover:border-brand-orange/70 hover:-translate-y-0.5 hover:shadow-md'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
            {meta.pulseClass && (
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${meta.pulseClass}`}
              />
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${meta.dotClass}`} />
          </span>

          <span
            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${meta.badgeClass}`}
          >
            <ActiveIcon className="w-3.5 h-3.5" />
          </span>

          <span className="truncate tracking-tight">{value}</span>
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-brand-orange' : 'opacity-75 group-hover:opacity-100'
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="order-dropdown-enter absolute right-0 z-50 mt-2.5 w-72 rounded-3xl bg-white/95 dark:bg-[#1D1815]/95 backdrop-blur-xl border border-[#E6D2BE] dark:border-brand-darkBorder shadow-[0_22px_50px_rgba(28,24,21,0.22)] dark:shadow-[0_24px_55px_rgba(0,0,0,0.65)] overflow-hidden"
        >
          <div className="px-4 py-2.5 bg-brand-cream/80 dark:bg-brand-darkBg/90 border-b border-[#EFE0D0] dark:border-brand-darkBorder flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#7B6E65] dark:text-[#A99E94]">
              <Sparkles className="w-3 h-3 text-brand-orange" />
              Live Fulfillment Stage
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-orange/15 text-brand-orange tabular-nums">
              Step {currentIndex + 1}/{STATUS_OPTIONS.length}
            </span>
          </div>

          <div className="p-2 space-y-1">
            {STATUS_OPTIONS.map((statusOption, idx) => {
              const optMeta = STATUS_META[statusOption];
              const OptIcon = optMeta.icon;
              const isSelected = statusOption === value;
              const isCompleted = idx < currentIndex;

              return (
                <button
                  key={statusOption}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(statusOption);
                    setDropdownOpen(false);
                  }}
                  className={`group/item w-full px-3 py-2.5 rounded-2xl flex items-center justify-between gap-2.5 text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-brand-orange to-[#F07A28] text-white shadow-md shadow-brand-orange/25'
                      : 'text-brand-charcoal dark:text-[#E8DFD5] hover:bg-brand-peach/55 dark:hover:bg-brand-darkBorder/80 hover:translate-x-0.5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover/item:scale-105 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : isCompleted
                          ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                          : optMeta.badgeClass
                      }`}
                    >
                      <OptIcon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold truncate">{statusOption}</span>
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-md tabular-nums ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-black/5 dark:bg-white/10 text-[#7B6E65] dark:text-[#A99E94]'
                          }`}
                        >
                          {optMeta.step}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          isSelected
                            ? 'text-white/85'
                            : 'text-[#7B6E65] dark:text-[#A99E94]'
                        }`}
                      >
                        {optMeta.subtitle}
                      </p>
                    </div>
                  </div>

                  {isSelected ? (
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </span>
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isCompleted ? 'bg-emerald-500/70' : optMeta.dotClass
                      } opacity-65 group-hover/item:opacity-100`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOrders() {
  const { orders, updateOrderStatus } = useStore();
  const { currency } = useTheme();
  const { addToast } = useToast();

  const [openOrderId, setOpenOrderId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const stats = useMemo(() => {
    const activeKitchen = orders.filter((o) =>
      ['Order Placed', 'Confirmed', 'Preparing'].includes(o.status)
    ).length;
    const outForDelivery = orders.filter((o) => o.status === 'Out for Delivery').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    return {
      total: orders.length,
      activeKitchen,
      outForDelivery,
      delivered,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const idMatch = String(order.id || '').toLowerCase().includes(q);
      const nameMatch = String(order.customerName || '').toLowerCase().includes(q);
      const addrMatch = String(order.address || '').toLowerCase().includes(q);
      return idMatch || nameMatch || addrMatch;
    });
  }, [orders, searchQuery, statusFilter]);

  const handleStatusUpdate = (orderId, nextStatus) => {
    updateOrderStatus(orderId, nextStatus);
    addToast(`Order ${orderId} updated to "${nextStatus}".`, 'success', {
      title: 'Live Status Updated',
      duration: 2600,
    });
  };

  const summaryCards = [
    {
      key: 'total',
      label: 'Total Orders',
      value: stats.total,
      icon: ShoppingBag,
      iconIdleClass:
        'bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange',
      iconHoverClass:
        'group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/35',
    },
    {
      key: 'kitchen',
      label: 'In Kitchen',
      value: stats.activeKitchen,
      icon: ChefHat,
      iconIdleClass:
        'bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
      iconHoverClass:
        'group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/35',
    },
    {
      key: 'transit',
      label: 'In Transit',
      value: stats.outForDelivery,
      icon: Bike,
      iconIdleClass:
        'bg-sky-500/15 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300',
      iconHoverClass:
        'group-hover:bg-sky-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-sky-500/35',
    },
    {
      key: 'delivered',
      label: 'Delivered',
      value: stats.delivered,
      icon: PackageCheck,
      iconIdleClass:
        'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
      iconHoverClass:
        'group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-emerald-500/35',
    },
  ];

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes orderDropdownPop {
          0% {
            opacity: 0;
            transform: translateY(-6px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .order-dropdown-enter {
          animation: orderDropdownPop 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <ShoppingBag className="w-3.5 h-3.5" />
            Order Fulfillment Queue
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
            Manage Orders & Live Statuses
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Update any order stage here and watch it reflect immediately in the Buyer Tracker.
          </p>
        </div>
      </div>

      {/* Taller Stage Summary Cards with Icon Hover Fill */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        {summaryCards.map((card) => {
          const CardIcon = card.icon;
          return (
            <div
              key={card.key}
              className="group food-card min-h-[116px] px-5 py-5 sm:py-6 flex items-center justify-between gap-3 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.12)] transition-all duration-300"
            >
              <div className="flex flex-col justify-between h-full">
                <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94] group-hover:text-brand-charcoal dark:group-hover:text-white transition-colors">
                  {card.label}
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-2">
                  {card.value}
                </p>
              </div>
              <span
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 ${card.iconIdleClass} ${card.iconHoverClass}`}
              >
                <CardIcon className="w-5 h-5" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Search & Status Filter Bar */}
      <div className="food-card p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-brand-orange/35 transition-all duration-200">
        <div className="relative flex-1 max-w-md group/search">
          <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID, customer, or address..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] hover:border-brand-orange/60 hover:bg-white dark:hover:bg-brand-darkBg/90 hover:shadow-xs focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {['All', ...STATUS_OPTIONS].map((stage) => {
            const active = statusFilter === stage;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStatusFilter(stage)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-md'
                    : 'bg-brand-cream/70 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] border border-transparent hover:border-brand-orange/50 hover:text-brand-charcoal dark:hover:text-white hover:bg-brand-peach/65 dark:hover:bg-brand-darkBorder hover:-translate-y-0.5 hover:shadow-xs'
                }`}
              >
                {stage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No matching orders found
          </p>
          <p className="text-xs sm:text-sm text-[#7B6E65] dark:text-[#A99E94] max-w-md mx-auto">
            Try clearing your search filter or switching back to all fulfillment stages.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-brand-orange text-white hover:bg-brand-orangeHover shadow-md shadow-brand-orange/20 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/35 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-rotate-45" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isCardOpen = openOrderId === order.id;
            const itemCount = order.items?.length || 0;

            return (
              <div
                key={order.id}
                className={`food-card relative p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:shadow-[0_14px_32px_rgba(28,24,21,0.08)] transition-all duration-200 ${
                  isCardOpen ? 'z-30' : 'z-0'
                }`}
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-brand-orange/12 text-brand-orange tabular-nums">
                      {order.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#7B6E65] dark:text-[#A99E94]">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDate(order.createdAt)}
                    </span>
                    <span className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
                      • {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-bold text-base sm:text-lg text-brand-charcoal dark:text-white truncate">
                      {order.customerName}
                    </h2>
                    <p className="inline-flex items-start gap-1.5 text-xs text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0 mt-0.5" />
                      <span className="break-words">{order.address}</span>
                    </p>
                  </div>

                  {Array.isArray(order.items) && order.items.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {order.items.map((item, idx) => (
                        <span
                          key={item.id || `${order.id}-item-${idx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-brand-cream/80 dark:bg-brand-darkBg text-brand-charcoal dark:text-[#E8DFD5] border border-[#EBD8C5] dark:border-brand-darkBorder hover:bg-brand-peach/70 dark:hover:bg-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-150 cursor-default"
                        >
                          <span className="font-bold text-brand-orange tabular-nums">
                            {item.quantity || 1}x
                          </span>
                          <span>{item.name}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#F1E2D2] dark:border-brand-darkBorder tabular-nums shrink-0">
                  <div className="text-left lg:text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8A7C72] dark:text-[#A99E94]">
                      Order Total
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-brand-charcoal dark:text-white">
                      {formatPrice(order.total, currency)}
                    </span>
                  </div>

                  <OrderStatusDropdown
                    value={order.status}
                    onChange={(nextStatus) => handleStatusUpdate(order.id, nextStatus)}
                    onOpenChange={(isOpen) =>
                      setOpenOrderId((prev) =>
                        isOpen ? order.id : prev === order.id ? null : prev
                      )
                    }
                    ariaLabel={`Order status for ${order.id}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
