import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Sun,
  Moon,
  Menu,
  X,
  User,
  ShieldCheck,
  Utensils,
  LogOut,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Navbar() {
  const { darkMode, toggleDarkMode, currency, toggleCurrency } = useTheme();
  const { itemCount, setIsDrawerOpen } = useCart();
  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const { addToast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  const isHome = pathname === '/';
  const isOverHero = isHome && !darkMode;

  const handleSignOut = () => {
    logout();
    setMobileMenuOpen(false);
    addToast('Signed out', 'info');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 xl:px-4 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
      isActive
        ? 'bg-white text-[#1C1815] shadow-sm'
        : isOverHero
        ? 'text-white hover:text-white hover:bg-white/15'
        : 'text-white/90 hover:text-white hover:bg-white/15'
    }`;

  const navCapsuleClass = isOverHero
    ? 'bg-[#4B3F38]/55 border-white/30 shadow-sm'
    : 'bg-[#2B231E]/85 dark:bg-[#1C1815]/90 border-[#4A3D34] dark:border-brand-darkBorder shadow-md';

  const glassPillClass = isOverHero
    ? 'bg-white/20 hover:bg-white/30 border-white/35 text-white backdrop-blur-md shadow-xs'
    : 'bg-[#2B231E]/85 hover:bg-[#3A3029] dark:bg-[#1C1815]/90 border-[#4A3D34] dark:border-brand-darkBorder text-white backdrop-blur-md shadow-sm';

  return (
    <header
      className={`z-30 w-full max-w-full py-4 bg-transparent ${
        isHome ? 'absolute top-0 left-0 right-0' : 'relative'
      }`}
    >
      <style>{`
        @keyframes brandEntrance {
          0% {
            opacity: 0;
            transform: translateX(-14px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes brandShimmer {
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
        .animate-brand-entrance {
          animation: brandEntrance 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .brand-title-shimmer-hero {
          background: linear-gradient(90deg, #FFFFFF 0%, #FFE2C2 35%, #FF9E44 50%, #FFE2C2 65%, #FFFFFF 100%);
          background-size: 220% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: brandShimmer 5.5s ease-in-out infinite;
        }
        .brand-title-shimmer-solid {
          background: linear-gradient(90deg, #292421 0%, #E86A17 50%, #292421 100%);
          background-size: 220% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: brandShimmer 5.5s ease-in-out infinite;
        }
        .dark .brand-title-shimmer-solid {
          background: linear-gradient(90deg, #F7F2EC 0%, #FF8A3D 50%, #F7F2EC 100%);
          background-size: 220% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 xl:gap-4">
        {/* Left: Brand Logo & Heading */}
        <Link
          to="/"
          className="animate-brand-entrance flex items-center gap-2 sm:gap-2.5 min-w-0 shrink group"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform duration-300">
            <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span
            className={`font-serif font-bold text-sm sm:text-base xl:text-lg tracking-tight truncate transition-transform duration-300 group-hover:translate-x-0.5 ${
              isOverHero
                ? 'brand-title-shimmer-hero drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]'
                : 'brand-title-shimmer-solid'
            }`}
          >
            Online Food Ordering Website
          </span>
        </Link>

        {/* Center: Unified Dark Espresso Translucent Pill Capsule */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-1 px-1.5 py-1.5 rounded-full border backdrop-blur-md transition-colors shrink-0 ${navCapsuleClass}`}
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Menu
          </NavLink>
          <NavLink to="/restaurants" className={navLinkClass}>
            Restaurants
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right: Separate Glass Pill Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open shopping cart"
            className={`inline-flex items-center gap-1.5 px-3 xl:px-4 py-2 rounded-full text-xs xl:text-sm font-semibold border transition-colors tabular-nums shrink-0 ${glassPillClass}`}
          >
            <ShoppingBag className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="hidden sm:inline">Cart</span>
            <span>({itemCount})</span>
          </button>

          <button
            type="button"
            onClick={toggleCurrency}
            title="Switch display currency"
            className={`hidden sm:inline-flex items-center px-2.5 xl:px-3 py-2 rounded-full text-xs font-bold border transition-colors tabular-nums shrink-0 ${glassPillClass}`}
          >
            {currency}
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className={`w-9 h-9 xl:w-10 xl:h-10 rounded-full border flex items-center justify-center transition-colors shrink-0 ${glassPillClass}`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-1.5 shrink-0">
              <Link
                to={user?.role === 'admin' ? '/admin' : '/buyer'}
                className="inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-2 rounded-full text-xs xl:text-sm font-semibold bg-brand-orange text-white hover:bg-brand-orangeHover shadow-sm transition-colors whitespace-nowrap"
              >
                {user?.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                ) : (
                  <User className="w-4 h-4 shrink-0" />
                )}
                <span>{user?.name || (user?.role === 'admin' ? 'Admin' : 'Buyer')}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                aria-label="Sign out"
                className={`w-9 h-9 xl:w-10 xl:h-10 rounded-full border flex items-center justify-center transition-colors shrink-0 ${glassPillClass}`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('buyer')}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-2 rounded-full text-xs xl:text-sm font-semibold bg-brand-orange text-white hover:bg-brand-orangeHover shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className={`lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center shrink-0 ${glassPillClass}`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 mx-3.5 rounded-2xl bg-white/95 dark:bg-brand-darkCard/95 backdrop-blur-md border border-[#E9D7C5] dark:border-brand-darkBorder shadow-xl px-4 py-4 space-y-3">
          <div className="flex flex-col gap-1.5">
            {[
              { label: 'Home', to: '/' },
              { label: 'Menu', to: '/menu' },
              { label: 'Restaurants', to: '/restaurants' },
              { label: 'About Us', to: '/about' },
              { label: 'Contact', to: '/contact' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 px-2 rounded-lg text-sm font-semibold text-brand-charcoal dark:text-[#F7F2EC] hover:bg-brand-peach/50 hover:text-brand-orange"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-[#EFE0D0] dark:border-brand-darkBorder flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/buyer'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 btn-primary py-2 text-xs rounded-full"
                >
                  Open {user?.role === 'admin' ? 'Admin' : 'Buyer'} Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="btn-secondary px-4 py-2 text-xs rounded-full"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('buyer');
                  }}
                  className="flex-1 btn-secondary py-2 text-xs rounded-full"
                >
                  Buyer Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('admin');
                  }}
                  className="flex-1 btn-primary py-2 text-xs rounded-full"
                >
                  Admin Sign In
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
