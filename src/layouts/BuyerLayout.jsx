import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  MapPin,
  UserCircle,
  Sparkles,
  Utensils,
  ArrowLeftRight,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import CartDrawer from '../components/common/CartDrawer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const BANNER_SLIDES = [
  {
    url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=85',
    label: 'Gourmet Feast Table Spread',
  },
  {
    url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1920&q=85',
    label: 'Warm Grilled Dishes & Savory Plates',
  },
  {
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1920&q=85',
    label: 'Artisanal Wood-Fired Pizza',
  },
];

const BUYER_LINKS = [
  { to: '/buyer', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/buyer/orders', label: 'Orders & Track', icon: ShoppingBag },
  { to: '/buyer/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/buyer/addresses', label: 'Addresses', icon: MapPin },
  { to: '/buyer/profile', label: 'Profile & Rewards', icon: UserCircle },
];

export default function BuyerLayout() {
  const { user, switchRole, logout } = useAuth();
  const { itemCount, setIsDrawerOpen } = useCart();
  const themeCtx = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [fallbackCurrency, setFallbackCurrency] = useState('USD');

  const isDarkMode =
    typeof themeCtx?.darkMode === 'boolean'
      ? themeCtx.darkMode
      : typeof themeCtx?.isDark === 'boolean'
      ? themeCtx.isDark
      : themeCtx?.theme === 'dark';

  const activeCurrency = themeCtx?.currency || fallbackCurrency;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const isAdminAccount =
    user?.role === 'admin' ||
    String(user?.email || '').trim().toLowerCase() === 'adminworkspace@foodordering.demo';

  const displayName =
    !isAdminAccount &&
    (String(user?.name || '').trim() ||
      `${user?.firstName || ''} ${user?.lastName || ''}`.trim())
      ? String(user?.name || '').trim() ||
        `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
      : 'Demo Buyer';

  const displayEmail =
    !isAdminAccount && String(user?.email || '').trim()
      ? String(user.email).trim()
      : 'demobuyer@foodordering.demo';

  const handleToggleCurrency = () => {
    if (typeof themeCtx?.toggleCurrency === 'function') {
      themeCtx.toggleCurrency();
    } else if (typeof themeCtx?.setCurrency === 'function') {
      themeCtx.setCurrency(activeCurrency === 'USD' ? 'INR' : 'USD');
    } else {
      setFallbackCurrency((prev) => (prev === 'USD' ? 'INR' : 'USD'));
    }
  };

  const handleToggleTheme = () => {
    if (typeof themeCtx?.toggleDarkMode === 'function') {
      themeCtx.toggleDarkMode();
    } else if (typeof themeCtx?.toggleTheme === 'function') {
      themeCtx.toggleTheme();
    } else if (typeof themeCtx?.setTheme === 'function') {
      themeCtx.setTheme(isDarkMode ? 'light' : 'dark');
    } else {
      const nextDark = !document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark', nextDark);
      document.documentElement.setAttribute('data-theme', nextDark ? 'dark' : 'light');
    }
  };

  const handleSwitchToAdmin = () => {
    if (typeof switchRole === 'function') {
      switchRole('admin');
    }
    navigate('/admin');
  };

  const handleSignOut = () => {
    logout();
    addToast('Signed out of your buyer workspace.', 'info', {
      title: 'Signed Out',
      duration: 2600,
    });
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream dark:bg-brand-darkBg text-brand-charcoal dark:text-white transition-colors duration-300">
      <style>{`
        @keyframes buyerBrandEntrance {
          0% {
            opacity: 0;
            transform: translateX(-14px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes buyerBrandShimmer {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        @keyframes buyerHeadingFromLeft {
          0% {
            opacity: 0;
            transform: translateX(-32px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes buyerTextFromDown {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .buyer-brand-entrance {
          animation: buyerBrandEntrance 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .buyer-project-title-shimmer {
          background: linear-gradient(90deg, #FFFFFF 0%, #FFE2C2 35%, #FF9E44 50%, #FFE2C2 65%, #FFFFFF 100%);
          background-size: 220% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: buyerBrandShimmer 5.5s ease-in-out infinite;
        }
        .buyer-heading-ltr-enter {
          animation: buyerHeadingFromLeft 0.78s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .buyer-subtext-up-enter {
          animation: buyerTextFromDown 0.82s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both;
        }
      `}</style>

      <div className="relative overflow-hidden border-b border-[#EBD8C5] dark:border-brand-darkBorder bg-[#17120F] min-h-[300px] sm:h-80 lg:h-[360px]">
        {BANNER_SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlide;
          return (
            <img
              key={slide.url}
              src={slide.url}
              alt={slide.label}
              className={`absolute inset-0 w-full h-full object-cover object-center scale-105 brightness-110 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          );
        })}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#17120F]/90 via-[#17120F]/70 to-[#17120F]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#17120F]/65 via-transparent to-[#17120F]/55"
        />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between gap-2">
            <div className="buyer-brand-entrance flex items-center gap-2 sm:gap-3 min-w-0 group cursor-default">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300 shrink-0">
                <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="font-serif font-bold text-xs sm:text-lg tracking-tight truncate transition-transform duration-300 group-hover:translate-x-0.5 buyer-project-title-shimmer drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
                Online Food Ordering Website
              </span>
              <span className="hidden md:inline-flex text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-amber-200 backdrop-blur-md shadow-sm hover:-translate-y-0.5 hover:border-amber-300/45 transition-all duration-300 shrink-0">
                Buyer Hub
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleSwitchToAdmin}
                title="Switch to Admin"
                aria-label="Switch to Admin"
                className="group inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 hover:border-white/45 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 transition-all duration-300 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-amber-200 transition-transform duration-300 group-hover:translate-x-0.5" />
                <span className="hidden sm:inline">Switch to Admin</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="Open Cart"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 transition-all duration-300 cursor-pointer tabular-nums shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Open Cart</span>
                <span>({itemCount})</span>
              </button>

              <button
                type="button"
                onClick={handleToggleCurrency}
                title="Switch display currency (USD / INR)"
                aria-label="Switch display currency"
                className="inline-flex items-center px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs font-bold text-white bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 hover:border-white/45 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 transition-all duration-300 cursor-pointer tabular-nums"
              >
                {activeCurrency}
              </button>

              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label="Toggle dark mode"
                title="Toggle dark mode"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 hover:border-white/45 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 transition-all duration-300 cursor-pointer shrink-0"
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                aria-label="Sign Out"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs font-semibold text-white bg-white/15 hover:bg-red-500/85 backdrop-blur-md border border-white/25 hover:border-red-400/70 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 transition-all duration-300 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </header>

          <div className="my-auto max-w-2xl space-y-2.5 sm:space-y-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 hover:border-amber-200/60 px-3 sm:px-3.5 py-1 rounded-full w-fit shadow-md hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(232,106,23,0.35)] transition-all duration-300 cursor-default select-none">
              <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
              Personal Dining Hub • Demo
            </span>

            <h2 className="buyer-heading-ltr-enter font-display text-2xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight text-white leading-tight drop-shadow-xs">
              Your Curated Culinary Workspace
            </h2>

            <p className="buyer-subtext-up-enter text-xs sm:text-sm lg:text-base text-stone-100/95 leading-relaxed max-w-xl">
              Monitor live kitchen deliveries, revisit favorite dishes, manage saved addresses, and redeem demo rewards in one place.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 bg-black/35 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 w-fit ml-auto">
            {BANNER_SLIDES.map((slide, idx) => (
              <button
                key={slide.label}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Show slide ${idx + 1}: ${slide.label}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeSlide
                    ? 'w-6 bg-brand-orange'
                    : 'w-2 bg-white/45 hover:bg-brand-orange/70'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-4">
          <div className="w-fit food-card p-4 hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.12)] transition-all duration-300">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-orange">
              Buyer Portal • Demo
            </span>
            <h3 className="font-bold text-base text-brand-charcoal dark:text-white mt-0.5">
              {displayName}
            </h3>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">{displayEmail}</p>
          </div>

          <nav className="food-card p-2 flex lg:flex-col overflow-x-auto gap-1">
            {BUYER_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-orange text-white shadow-sm'
                        : 'text-brand-charcoal dark:text-[#E8DFD5] hover:bg-brand-peach/50 dark:hover:bg-brand-darkBorder hover:translate-x-0.5'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <section className="lg:col-span-9 min-w-0">
          <Outlet />
        </section>
      </div>
      <CartDrawer />
    </div>
  );
}
