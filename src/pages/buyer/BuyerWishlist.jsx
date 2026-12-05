import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Search,
  UtensilsCrossed,
  Star,
  Wallet,
  Sparkles,
  Clock,
  Flame,
  Leaf,
  Plus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export default function BuyerWishlist({ onCustomize }) {
  const { dishes = [], wishlist = [], toggleWishlist } = useStore();
  const { addToCart, setIsDrawerOpen } = useCart();
  const { currency } = useTheme();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const isAdminAccount =
    user?.role === 'admin' ||
    normalizeEmail(user?.email) === 'adminworkspace@foodordering.demo';

  const buyerEmail =
    !isAdminAccount && String(user?.email || '').trim()
      ? String(user.email).trim()
      : 'demobuyer@foodordering.demo';

  const savedDishes = useMemo(() => {
    const ids = Array.isArray(wishlist) ? wishlist : [];
    return (Array.isArray(dishes) ? dishes : []).filter((d) => ids.includes(d.id));
  }, [dishes, wishlist]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(savedDishes.map((d) => d.category).filter(Boolean))
    );
    return ['All', ...unique];
  }, [savedDishes]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return savedDishes.filter((dish) => {
      const catMatch = selectedCategory === 'All' || dish.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        String(dish.name || '').toLowerCase().includes(q) ||
        String(dish.category || '').toLowerCase().includes(q) ||
        String(dish.restaurantName || '').toLowerCase().includes(q)
      );
    });
  }, [savedDishes, searchQuery, selectedCategory]);

  const totalSavedValue = useMemo(
    () => savedDishes.reduce((sum, d) => sum + (Number(d.price) || 0), 0),
    [savedDishes]
  );

  const averageRating = useMemo(() => {
    if (savedDishes.length === 0) return '0.0';
    const sum = savedDishes.reduce((acc, d) => acc + (Number(d.rating) || 4.8), 0);
    return (sum / savedDishes.length).toFixed(1);
  }, [savedDishes]);

  const handleQuickAdd = (dish) => {
    addToCart(dish, {
      size: dish.sizes?.[0]?.label || 'Regular',
      spiceLevel: 'Mild',
      addons: [],
      notes: '',
      quantity: 1,
      unitPrice: Number(dish.price) || 0,
    });
    addToast(`Added "${dish.name}" to your cart.`, 'success', {
      title: 'Added to Cart',
      duration: 2200,
    });
  };

  const handleOpenCustomize = (dish) => {
    if (typeof onCustomize === 'function') {
      onCustomize(dish);
    } else {
      navigate('/buyer/orders?browseMenu=1', { state: { openBuyerMenu: true } });
    }
  };

  const handleAddAllToCart = () => {
    if (savedDishes.length === 0) return;
    savedDishes.forEach((dish) => {
      addToCart(dish, {
        size: dish.sizes?.[0]?.label || 'Regular',
        spiceLevel: 'Mild',
        addons: [],
        notes: '',
        quantity: 1,
        unitPrice: Number(dish.price) || 0,
      });
    });
    setIsDrawerOpen(true);
    addToast(
      `Added ${savedDishes.length} saved ${savedDishes.length === 1 ? 'dish' : 'dishes'} to your cart.`,
      'success',
      {
        title: 'Wishlist Added to Cart',
        duration: 2500,
      }
    );
  };

  if (savedDishes.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your saved wishlist is empty"
        description={`Tap the heart icon on any dish to save favorites for ${buyerEmail} and reorder anytime.`}
        actionLabel="Explore Menu"
        onAction={() =>
          navigate('/buyer/orders?browseMenu=1', { state: { openBuyerMenu: true } })
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Saved Favorites • Curated Collection</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white tracking-tight mt-0.5">
            Your Saved Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Favorite dishes saved for <strong>{buyerEmail}</strong> for quick ordering later.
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
            onClick={handleAddAllToCart}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add All to Cart ({savedDishes.length})</span>
          </button>
        </div>
      </div>

      {/* 3 Standalone Wishlist KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="group/stat food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-rose-500/55 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover/stat:text-brand-charcoal dark:group-hover/stat:text-white transition-colors">
              Saved Dishes
            </span>
            <span className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0 transition-all duration-200 group-hover/stat:scale-105 group-hover/stat:bg-rose-500 group-hover/stat:text-white group-hover/stat:shadow-md group-hover/stat:shadow-rose-500/30">
              <Heart className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {savedDishes.length}
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Ready for one-click carting
            </p>
          </div>
        </div>

        <div className="group/stat food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-emerald-600/55 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover/stat:text-brand-charcoal dark:group-hover/stat:text-white transition-colors">
              Combined Value
            </span>
            <span className="w-11 h-11 rounded-2xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 transition-all duration-200 group-hover/stat:scale-105 group-hover/stat:bg-emerald-600 group-hover/stat:text-white group-hover/stat:shadow-md group-hover/stat:shadow-emerald-600/30">
              <Wallet className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {formatPrice(totalSavedValue, currency)}
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Across all favorited items
            </p>
          </div>
        </div>

        <div className="group/stat food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-amber-500/55 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover/stat:text-brand-charcoal dark:group-hover/stat:text-white transition-colors">
              Average Dish Rating
            </span>
            <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 transition-all duration-200 group-hover/stat:scale-105 group-hover/stat:bg-amber-500 group-hover/stat:text-white group-hover/stat:shadow-md group-hover/stat:shadow-amber-500/30">
              <Star className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {averageRating} ★
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Chef-crafted top picks
            </p>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Toolbar */}
      <div className="food-card p-4 sm:p-5 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.08)] transition-all duration-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm group/search transition-transform duration-200 hover:-translate-y-0.5">
            <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved dishes or categories..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-2xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs hover:border-brand-orange/70 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md transition-all duration-200"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-md'
                      : 'bg-brand-cream/80 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/65 hover:bg-brand-peach/55 hover:text-brand-charcoal dark:hover:text-white hover:-translate-y-0.5 hover:shadow-sm'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Saved Dish Grid */}
      {filteredDishes.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No saved dishes match your filter
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredDishes.map((dish) => {
            const isWishlisted = Array.isArray(wishlist) && wishlist.includes(dish.id);
            const dishRating = (Number(dish.rating) || 4.8).toFixed(1);

            return (
              <div
                key={dish.id}
                onClick={() => handleOpenCustomize(dish)}
                className="group food-card overflow-hidden flex flex-col justify-between rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/55 hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(28,24,21,0.14)] transition-all duration-300 cursor-pointer"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-brand-cream dark:bg-brand-darkBg">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-brand-charcoal shadow-xs tabular-nums">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{dishRating}</span>
                      </span>

                      {dish.isVeg && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white shadow-xs">
                          <Leaf className="w-3 h-3" />
                          <span>Veg</span>
                        </span>
                      )}

                      {dish.isSpicy && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-red-600 text-white shadow-xs">
                          <Flame className="w-3 h-3" />
                          <span>Spicy</span>
                        </span>
                      )}
                    </div>

                    {typeof toggleWishlist === 'function' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(dish.id);
                        }}
                        aria-label={`Remove ${dish.name} from wishlist`}
                        className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-brand-charcoal shadow-sm hover:-translate-y-0.5 hover:scale-105 hover:shadow-md absolute top-3 right-3 flex items-center justify-center transition-all duration-200 cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 transition-colors ${
                            isWishlisted
                              ? 'fill-red-500 text-red-500'
                              : 'text-[#8A7C72] group-hover:text-brand-orange'
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full font-semibold text-brand-orange bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/60 hover:-translate-y-0.5 hover:shadow-2xs transition-all duration-200 truncate">
                        {dish.category}
                      </span>
                      {dish.prepTime && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium text-[#6E6259] dark:text-[#B8ADA3] bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/60 hover:-translate-y-0.5 hover:shadow-2xs transition-all duration-200 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-[#7B6E65] dark:text-[#A99E94]" />
                          <span>{dish.prepTime}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-base text-brand-charcoal dark:text-white line-clamp-1">
                      {dish.name}
                    </h3>

                    <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3] line-clamp-2 leading-relaxed">
                      {dish.description || dish.restaurantName}
                    </p>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 flex items-center justify-between gap-3">
                  <div className="tabular-nums">
                    <p className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
                      {formatPrice(dish.price, currency)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenCustomize(dish);
                      }}
                      className="text-[11px] font-medium text-[#8A7C72] dark:text-[#A99E94] hover:text-brand-orange group-hover:text-brand-orange transition-colors cursor-pointer"
                    >
                      Customize options
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickAdd(dish);
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
