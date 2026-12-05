import { Link } from 'react-router-dom';
import {
  Utensils,
  ArrowUpRight,
  User,
  ShieldCheck,
  Heart,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { openAuthModal } = useAuth();
  const currentYear = new Date().getFullYear();

  const exploreLinks = [
    { label: 'Home', to: '/' },
    { label: 'Full Menu', to: '/menu' },
    { label: 'Partner Restaurants', to: '/restaurants' },
    { label: 'About Our Kitchens', to: '/about' },
  ];

  const supportLinks = [
    { label: 'Contact Support', to: '/contact' },
    { label: 'Help & FAQ', to: '/faq' },
    { label: 'Buyer Workspace', action: () => openAuthModal('buyer') },
    { label: 'Admin Dashboard', action: () => openAuthModal('admin') },
  ];

  return (
    <footer className="mt-12 border-t border-[#EAD7C4] dark:border-brand-darkBorder bg-[#FFF9F2] dark:bg-[#14110F] text-brand-charcoal dark:text-[#F7F2EC] overflow-hidden">
      <style>{`
        @keyframes footerRiseUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-footer-rise {
          animation: footerRiseUp 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-10">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[#EFE0D0] dark:border-brand-darkBorder/80">
          {/* Brand Column (6 cols) */}
          <div className="animate-footer-rise md:col-span-6 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center shadow-md shadow-brand-orange/25 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-brand-orange/35 transition-all duration-300 shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
              <span className="font-serif font-bold text-lg sm:text-xl tracking-tight text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors duration-200">
                Online Food Ordering Website
              </span>
            </Link>

            <p className="text-sm text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed max-w-md">
              Curated artisanal kitchens delivering freshly prepared meals straight to your
              doorstep. Customize portions, spice levels, and toppings with instant interactive
              tracking.
            </p>

            {/* Quick Workspace Access Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal('buyer')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-sm shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/35 transition-all duration-300 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span>Buyer Demo</span>
              </button>

              <button
                type="button"
                onClick={() => openAuthModal('admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-brand-charcoal dark:text-white bg-white dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-brand-orange" />
                <span>Admin Demo</span>
              </button>
            </div>
          </div>

          {/* Explore Links (3 cols) */}
          <div
            style={{ animationDelay: '90ms' }}
            className="animate-footer-rise md:col-span-3 space-y-3.5"
          >
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange bg-white dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-2xs">
              Explore
            </span>
            <ul className="space-y-2.5">
              {exploreLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1 text-sm font-medium text-[#6E6259] dark:text-[#B8ADA3] hover:text-brand-orange hover:translate-x-1 transition-all duration-200"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Access Links (3 cols) */}
          <div
            style={{ animationDelay: '160ms' }}
            className="animate-footer-rise md:col-span-3 space-y-3.5"
          >
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange bg-white dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-2xs">
              Support
            </span>
            <ul className="space-y-2.5">
              {supportLinks.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-1 text-sm font-medium text-[#6E6259] dark:text-[#B8ADA3] hover:text-brand-orange hover:translate-x-1 transition-all duration-200"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={item.action}
                      className="group inline-flex items-center gap-1 text-sm font-medium text-[#6E6259] dark:text-[#B8ADA3] hover:text-brand-orange hover:translate-x-1 transition-all duration-200 cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Portfolio Demonstration Notice */}
        <div className="my-6 px-4 py-3 rounded-2xl bg-white/85 dark:bg-brand-darkCard/80 border border-[#EAD7C4] dark:border-brand-darkBorder flex items-start gap-2.5 text-xs text-[#6E6259] dark:text-[#B8ADA3] shadow-2xs">
          <Info className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-brand-charcoal dark:text-white">
              Portfolio Demonstration Note:
            </strong>{' '}
            This web application is built for portfolio demonstration purposes only. All menu
            items, promo codes, loyalty rewards, accounts, and checkout/order flows use simulated
            demo data—no real payments, real orders, or external emails are processed.
          </p>
        </div>

        {/* Bottom Copyright & Status Strip */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7D7067] dark:text-[#A99E94]">
          <p className="font-medium text-center sm:text-left">
            © {currentYear} Online Food Ordering Website. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder font-semibold text-brand-charcoal dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Kitchens Online</span>
            </span>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder font-semibold text-brand-charcoal dark:text-white shadow-2xs hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200">
              <span>Crafted with</span>
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
