import { useMemo, useState } from 'react';
import {
  Users,
  Search,
  Mail,
  ShoppingBag,
  DollarSign,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../utils/formatters';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminCustomers() {
  const { orders } = useStore();
  const { currency } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('spend'); // 'spend' | 'orders' | 'name'

  const customers = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const map = new Map();

    for (const order of list) {
      const rawName = (order.customerName || 'Guest Customer').trim();
      const rawEmail = (
        order.customerEmail ||
        order.userEmail ||
        `${rawName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@example.com`
      )
        .trim()
        .toLowerCase();

      const key = rawEmail || rawName.toLowerCase();
      const orderTotal = Number(order.total) || 0;

      if (!map.has(key)) {
        map.set(key, {
          id: key,
          name: rawName,
          email: rawEmail,
          ordersCount: 1,
          totalSpend: orderTotal,
        });
      } else {
        const existing = map.get(key);
        existing.ordersCount += 1;
        existing.totalSpend += orderTotal;
      }
    }

    return Array.from(map.values());
  }, [orders]);

  const summary = useMemo(() => {
    const totalCustomers = customers.length;
    const totalOrders = customers.reduce((sum, c) => sum + c.ordersCount, 0);
    const totalSpend = customers.reduce((sum, c) => sum + c.totalSpend, 0);
    return { totalCustomers, totalOrders, totalSpend };
  }, [customers]);

  const visibleCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = !q
      ? customers
      : customers.filter(
          (c) =>
            c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
        );

    return [...filtered].sort((a, b) => {
      if (sortBy === 'orders') return b.ordersCount - a.ordersCount;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return b.totalSpend - a.totalSpend;
    });
  }, [customers, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
          <Users className="w-3.5 h-3.5" />
          Customer Insights
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
          Customer Directory
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
          Aggregated customer order volume and demo spend across storefront orders.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="group food-card px-5 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Total Customers
            </p>
            <p className="text-2xl font-extrabold text-brand-charcoal dark:text-white mt-1">
              {summary.totalCustomers}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center transition-all duration-200 group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/30">
            <Users className="w-5 h-5" />
          </span>
        </div>

        <div className="group food-card px-5 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-amber-500/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Total Orders
            </p>
            <p className="text-2xl font-extrabold text-brand-charcoal dark:text-white mt-1">
              {summary.totalOrders}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center transition-all duration-200 group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/30">
            <ShoppingBag className="w-5 h-5" />
          </span>
        </div>

        <div className="group food-card px-5 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-emerald-500/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Total Spend
            </p>
            <p className="text-2xl font-extrabold text-brand-orange mt-1">
              {formatPrice(summary.totalSpend, currency)}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center transition-all duration-200 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-emerald-500/30">
            <DollarSign className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Search & Sort Bar */}
      <div className="food-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
        <div className="relative flex-1 max-w-md group/search">
          <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer by name or email..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] hover:border-brand-orange/60 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7B6E65] dark:text-[#A99E94] mr-1 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-brand-orange" />
            Sort:
          </span>
          {[
            { id: 'spend', label: 'Top Spend' },
            { id: 'orders', label: 'Most Orders' },
            { id: 'name', label: 'Name A–Z' },
          ].map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-md'
                    : 'bg-brand-cream/70 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] hover:bg-brand-peach/65 dark:hover:bg-brand-darkBorder hover:text-brand-charcoal dark:hover:text-white hover:-translate-y-0.5'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Customer Directory Table */}
      {visibleCustomers.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No customers found
          </p>
          <p className="text-xs sm:text-sm text-[#7B6E65] dark:text-[#A99E94] max-w-md mx-auto">
            No customer matches your current search query.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Search</span>
          </button>
        </div>
      ) : (
        <div className="food-card overflow-x-auto border border-[#EFE0D0] dark:border-brand-darkBorder shadow-xs">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-brand-cream/65 dark:bg-brand-darkBg/70 border-b border-[#EFE0D0] dark:border-brand-darkBorder text-[11px] uppercase tracking-wider text-[#7B6E65] dark:text-[#A99E94]">
                <th className="py-3.5 px-5 font-extrabold">Customer</th>
                <th className="py-3.5 px-5 font-extrabold">Email</th>
                <th className="py-3.5 px-5 font-extrabold text-center">Orders</th>
                <th className="py-3.5 px-5 font-extrabold text-right">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E2D2] dark:divide-brand-darkBorder">
              {visibleCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="group bg-white dark:bg-brand-darkCard hover:bg-brand-peach/55 dark:hover:bg-brand-orange/15 hover:shadow-[inset_3px_0_0_0_#ea580c] transition-all duration-200"
                >
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-brand-peach/75 dark:bg-brand-darkBg text-brand-orange font-extrabold text-xs flex items-center justify-center shrink-0 border border-[#E6D2BE] dark:border-brand-darkBorder group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange group-hover:scale-105 group-hover:shadow-sm transition-all duration-200">
                        {getInitials(customer.name)}
                      </span>
                      <span className="font-bold text-brand-charcoal dark:text-white group-hover:translate-x-0.5 transition-transform duration-200">
                        {customer.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-[#6E6259] dark:text-[#B8ADA3]">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-brand-orange/75 shrink-0" />
                      <span className="truncate">{customer.email}</span>
                    </span>
                  </td>
                  <td className="py-4 px-5 text-center tabular-nums">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2.5 py-1 rounded-full text-xs font-extrabold bg-brand-cream dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder group-hover:bg-white dark:group-hover:bg-brand-darkCard transition-colors">
                      {customer.ordersCount}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right font-extrabold text-brand-orange tabular-nums">
                    {formatPrice(customer.totalSpend, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}