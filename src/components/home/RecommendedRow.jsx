import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Heart,
  Clock,
  Plus,
  Flame,
  Leaf,
  ArrowRight,
  Sparkles,
  X,
  Check,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatters';

const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Extra Spicy'];

const DEFAULT_POPULAR_DISHES = [
  {
    id: 'dish-wagyu-burger',
    name: 'Truffle Wagyu Smash Burger',
    kitchen: 'Ember & Brioche',
    category: 'Burgers',
    prepTime: '18 min',
    rating: 4.9,
    isVeg: false,
    isSpicy: false,
    price: 16.5,
    description:
      'Double seared patty, aged white cheddar, roasted black truffle aioli, caramelized shallots, and brioche bun.',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'dish-burrata-pizza',
    name: 'Burrata & Roasted Fig Pizza',
    kitchen: 'Forno Vivo Pizzeria',
    category: 'Pizza',
    prepTime: '22 min',
    rating: 4.8,
    isVeg: true,
    isSpicy: false,
    price: 18.99,
    description:
      '72-hour fermented sourdough crust topped with creamy Apulian burrata, charred figs, wild arugula, and hot honey.',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'dish-salmon-poke',
    name: 'Citrus Salmon & Avocado Poke',
    kitchen: 'Verdant Bowl Co.',
    category: 'Healthy Bowls',
    prepTime: '14 min',
    rating: 4.9,
    isVeg: false,
    isSpicy: false,
    price: 15.75,
    description:
      'Sashimi-grade salmon, Hass avocado, edamame, pickled ginger, crispy sesame rice, and yuzu ponzu glaze.',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'dish-calabrian-rigatoni',
    name: 'Spicy Calabrian Rigatoni',
    kitchen: 'Forno Vivo Pizzeria',
    category: 'Pasta',
    prepTime: '20 min',
    rating: 4.7,
    isVeg: true,
    isSpicy: true,
    price: 17.25,
    description:
      'Bronze-die rigatoni tossed in slow-simmered San Marzano tomato cream, Calabrian chili, garlic, and aged parmesan.',
    image:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=85',
  },
];

function DishCustomizeModal({ dish, currency, onClose, onConfirmAdd }) {
  const sizes = useMemo(() => {
    if (Array.isArray(dish?.sizes) && dish.sizes.length > 0) {
      return dish.sizes;
    }
    return [
      { label: 'Regular', priceDelta: 0 },
      { label: 'Large', priceDelta: 3.5 },
    ];
  }, [dish]);

  const addons = useMemo(() => {
    if (Array.isArray(dish?.addons) && dish.addons.length > 0) {
      return dish.addons;
    }
    return [{ id: 'add-extra', name: 'Extra House Sauce', price: 1.25 }];
  }, [dish]);

  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [spiceLevel, setSpiceLevel] = useState(
    dish?.spiceLevel || (dish?.isSpicy ? 'Medium' : 'Mild')
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  if (!dish) return null;

  const activeSize = sizes[selectedSizeIdx] || sizes[0];
  const basePrice = Number(dish.price) || 0;
  const sizeDelta = Number(activeSize?.priceDelta) || 0;

  const chosenAddons = addons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = chosenAddons.reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  const unitPrice = Number((basePrice + sizeDelta + addonsTotal).toFixed(2));
  const lineTotal = Number((unitPrice * quantity).toFixed(2));

  const toggleAddon = (addonId) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    onConfirmAdd({
      dish,
      size: activeSize?.label || 'Regular',
      spiceLevel,
      addons: chosenAddons,
      notes: notes.trim(),
      quantity,
      unitPrice,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EBD8C5] dark:border-brand-darkBorder shadow-2xl overflow-hidden my-auto"
      >
        <div className="relative h-52 sm:h-56 shrink-0 bg-brand-cream dark:bg-brand-darkBg">
          <img
            src={dish.image}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization modal"
            className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-brand-charcoal shadow-md hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg transition-all duration-200 flex items-center justify-center absolute top-3.5 right-3.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleConfirm}
          className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1"
        >
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-orange">
              {(dish.restaurantName || dish.kitchen || 'PARTNER KITCHEN').toUpperCase()} •{' '}
              {(dish.category || 'MENU').toUpperCase()}
            </p>
            <h2 className="text-xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
              {dish.name}
            </h2>
            {dish.description && (
              <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-1 leading-relaxed">
                {dish.description}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white">
              Choose Portion / Size
            </label>
            <div className="grid grid-cols-2 gap-3">
              {sizes.map((sz, idx) => {
                const selected = idx === selectedSizeIdx;
                const delta = Number(sz.priceDelta) || 0;
                return (
                  <button
                    key={sz.label || idx}
                    type="button"
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`p-3.5 rounded-2xl text-left border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                      selected
                        ? 'bg-[#FFF3E6] dark:bg-brand-orange/15 border-brand-orange shadow-xs'
                        : 'bg-white dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/60'
                    }`}
                  >
                    <p className="text-sm font-extrabold text-brand-charcoal dark:text-white">
                      {sz.label}
                    </p>
                    <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-0.5 tabular-nums">
                      {delta > 0 ? `+${formatPrice(delta, currency)}` : 'Included'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white">
              Spice Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SPICE_LEVELS.map((level) => {
                const active = spiceLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSpiceLevel(level)}
                    className={`py-2 px-3 rounded-full text-xs font-bold border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${
                      active
                        ? 'bg-brand-orange text-white border-brand-orange shadow-sm shadow-brand-orange/25'
                        : 'bg-white dark:bg-brand-darkBg text-brand-charcoal dark:text-[#E8DFD5] border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/60 hover:bg-brand-peach/35'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {addons.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white">
                Extras & Toppings
              </label>
              <div className="space-y-2">
                {addons.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`w-full px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs cursor-pointer ${
                        checked
                          ? 'bg-[#FFF3E6] dark:bg-brand-orange/15 border-brand-orange'
                          : 'bg-white dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/55'
                      }`}
                    >
                      <span className="flex items-center gap-3 text-xs sm:text-sm font-bold text-brand-charcoal dark:text-white">
                        <span
                          className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                            checked
                              ? 'bg-brand-orange border-brand-orange text-white'
                              : 'border-[#B8A99C] dark:border-[#6D6056]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>{addon.name}</span>
                      </span>
                      <span className="text-xs font-extrabold text-brand-orange tabular-nums">
                        +{formatPrice(Number(addon.price) || 0, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white">
              Kitchen Instructions (Optional)
            </label>
            <input
              type="text"
              maxLength={120}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="No onions, extra napkins, ring bell..."
              className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-2xl bg-[#FAF4EC] dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all duration-200"
            />
            <div className="flex justify-end">
              <span
                className={`text-[11px] font-bold tabular-nums ${
                  notes.length >= 110
                    ? 'text-brand-orange'
                    : 'text-[#7B6E65] dark:text-[#A99E94]'
                }`}
              >
                {notes.length}/120
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F1E2D2] dark:border-brand-darkBorder flex items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-full border border-[#E6D2BE] dark:border-brand-darkBorder bg-[#FAF4EC] dark:bg-brand-darkBg shadow-xs hover:border-brand-orange/65 hover:bg-white dark:hover:bg-brand-darkCard hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 font-extrabold text-sm text-brand-charcoal dark:text-white hover:bg-brand-peach/65 hover:text-brand-orange rounded-l-full transition-colors cursor-pointer"
              >
                −
              </button>
              <span className="px-3.5 text-xs sm:text-sm font-extrabold text-brand-charcoal dark:text-white tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-10 h-10 font-extrabold text-sm text-brand-charcoal dark:text-white hover:bg-brand-peach/65 hover:text-brand-orange rounded-r-full transition-colors cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 py-3 px-6 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer tabular-nums"
            >
              Add to Cart • {formatPrice(lineTotal, currency)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RecommendedRow({ dishes }) {
  const { currency } = useTheme();
  const { addToCart, addItem, setIsDrawerOpen } = useCart();
  const { addToast } = useToast();
  const store = useStore();

  const popularDishes =
    Array.isArray(dishes) && dishes.length > 0
      ? dishes
      : Array.isArray(store?.dishes) && store.dishes.length > 0
      ? store.dishes
      : DEFAULT_POPULAR_DISHES;

  const [localFavorites, setLocalFavorites] = useState({});
  const [pinnedKitchens, setPinnedKitchens] = useState({});
  const [pinnedPrepDishes, setPinnedPrepDishes] = useState({});
  const [customizingDish, setCustomizingDish] = useState(null);
  const [customizeOpenKey, setCustomizeOpenKey] = useState(0);

  const storeWishlist = Array.isArray(store?.wishlist) ? store.wishlist : null;

  const isDishSaved = (id) => {
    if (storeWishlist) {
      return storeWishlist.includes(id);
    }
    return Boolean(localFavorites[id]);
  };

  const toggleFavorite = (e, dish) => {
    e.preventDefault();
    e.stopPropagation();

    const currentlySaved = isDishSaved(dish.id);
    if (typeof store?.toggleWishlist === 'function') {
      store.toggleWishlist(dish.id);
    } else {
      setLocalFavorites((prev) => ({ ...prev, [dish.id]: !currentlySaved }));
    }

    addToast(
      !currentlySaved
        ? `Saved ${dish.name} to wishlist`
        : `Removed ${dish.name} from wishlist`,
      'info',
      { duration: 2000 }
    );
  };

  const handlePinKitchenEffect = (e, dishId) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedKitchens((prev) => ({
      ...prev,
      [dishId]: true,
    }));
  };

  const handlePinPrepEffect = (e, dishId) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedPrepDishes((prev) => ({
      ...prev,
      [dishId]: true,
    }));
  };

  const handleOpenCustomize = (e, dish) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCustomizeOpenKey((prev) => prev + 1);
    setCustomizingDish({
      ...dish,
      restaurantName: dish.restaurantName || dish.kitchen,
    });
  };

  const handleAddDish = (e, dish) => {
    e.preventDefault();
    e.stopPropagation();
    const cartFn = addToCart || addItem;
    if (cartFn) {
      cartFn(dish, {
        size: 'Regular',
        spiceLevel: dish.isSpicy ? 'Medium' : 'Mild',
        addons: [],
        notes: '',
        quantity: 1,
        unitPrice: Number(dish.price) || 0,
      });
    }
    addToast(`${dish.name} added to your cart`, 'success', {
      title: 'Added to Cart',
      duration: 2200,
    });
  };

  const handleConfirmCustomized = ({
    dish,
    size,
    spiceLevel,
    addons,
    notes,
    quantity,
    unitPrice,
  }) => {
    const cartFn = addToCart || addItem;
    if (cartFn) {
      cartFn(dish, {
        size,
        spiceLevel,
        addons,
        notes,
        quantity,
        unitPrice,
      });
    }
    setCustomizingDish(null);
    if (typeof setIsDrawerOpen === 'function') {
      setIsDrawerOpen(true);
    }
    addToast(`${dish.name} added to your cart`, 'success', {
      title: 'Added to Cart',
      duration: 2200,
    });
  };

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      <style>{`
        @keyframes slideLeftToRight {
          0% {
            opacity: 0;
            transform: translateX(-28px) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(0);
          }
        }
        .animate-ltr {
          animation: slideLeftToRight 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Section Header */}
      <div className="animate-ltr flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange bg-white/95 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-sm hover:-translate-y-0.5 hover:border-brand-orange/60 hover:shadow-lg hover:shadow-brand-orange/20 transition-all duration-300 cursor-default select-none">
            <Sparkles className="w-3 h-3 text-brand-orange transition-transform duration-300 hover:scale-110" />
            <span>Crowd Favorites</span>
          </span>

          <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] text-brand-charcoal dark:text-white tracking-tight rounded-2xl px-1.5 py-0.5 transition-all duration-300 hover:-translate-y-0.5 hover:drop-shadow-[0_8px_18px_rgba(232,106,23,0.2)] cursor-default">
            Popular Dishes Right Now
          </h2>
        </div>

        <Link
          to="/menu"
          className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-brand-orange bg-white/95 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-sm hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-orange/30 transition-all duration-300 shrink-0 whitespace-nowrap"
        >
          <span>Full Menu</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>

      {/* 4-Column Popular Dish Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {popularDishes.slice(0, 4).map((dish, index) => {
          const isFav = isDishSaved(dish.id);
          const isKitchenPinned = Boolean(pinnedKitchens[dish.id]);
          const isPrepPinned = Boolean(pinnedPrepDishes[dish.id]);

          return (
            <div
              key={dish.id}
              onClick={(e) => handleOpenCustomize(e, dish)}
              className="cursor-pointer h-full"
            >
              <article
                style={{ animationDelay: `${120 + index * 90}ms` }}
                className="animate-ltr group relative h-full flex flex-col rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder overflow-hidden shadow-[0_10px_26px_rgba(28,24,21,0.07)] hover:border-brand-orange/65 hover:-translate-y-2 hover:shadow-[0_24px_46px_rgba(28,24,21,0.18)] dark:hover:shadow-[0_24px_46px_rgba(0,0,0,0.55)] transition-all duration-300"
              >
                {/* Top Shimmer Accent Line on Hover */}
                <div className="pointer-events-none absolute inset-x-8 top-0 h-0.5 z-20 rounded-full bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Top Dish Photo Area */}
                <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#F5ECE2] dark:bg-brand-darkBg transition-all duration-300 group-hover:shadow-inner">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 group-hover:shadow-xl"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15 opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

                  {/* Top-Left Rating & Dietary Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/95 text-[#1E1916] shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 transition-all duration-200 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{dish.rating}</span>
                    </span>

                    {dish.isVeg && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/95 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-600/35 transition-all duration-200">
                        <Leaf className="w-3 h-3" />
                        <span>Veg</span>
                      </span>
                    )}

                    {dish.isSpicy && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/95 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-600/35 transition-all duration-200">
                        <Flame className="w-3 h-3 fill-white" />
                        <span>Spicy</span>
                      </span>
                    )}
                  </div>

                  {/* Top-Right Heart / Wishlist Button */}
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(e, dish)}
                    aria-label={
                      isFav
                        ? `Remove ${dish.name} from wishlist`
                        : `Add ${dish.name} to wishlist`
                    }
                    className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center bg-white hover:bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:shadow-xl hover:shadow-black/25 cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 transition-all duration-200 ${
                        isFav
                          ? 'fill-red-500 text-red-500 scale-110'
                          : 'fill-none text-[#8A7C72] hover:text-red-500'
                      }`}
                    />
                  </button>
                </div>

                {/* Card Body */}
                <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    {/* Kitchen & Prep Time Row */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={(e) => handlePinKitchenEffect(e, dish.id)}
                        className={`min-w-0 flex-1 text-left px-2.5 py-0.5 rounded-full font-semibold text-brand-orange border truncate transition-all duration-200 cursor-pointer ${
                          isKitchenPinned
                            ? '-translate-y-0.5 bg-white dark:bg-brand-darkCard border-brand-orange/65 shadow-md'
                            : 'bg-[#FFF3E6] dark:bg-brand-orange/15 border-brand-orange/15 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:border-brand-orange/45 hover:bg-white dark:hover:bg-brand-darkCard'
                        }`}
                      >
                        <span className="truncate block">{dish.kitchen}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handlePinPrepEffect(e, dish.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border shrink-0 whitespace-nowrap tabular-nums transition-all duration-200 cursor-pointer ${
                          isPrepPinned
                            ? '-translate-y-0.5 bg-white dark:bg-brand-darkCard border-brand-orange/65 text-brand-orange shadow-md'
                            : 'text-[#7D7067] dark:text-[#A99E94] bg-[#FAF2E8] dark:bg-white/5 border-[#EFE0D0]/80 dark:border-white/10 shadow-2xs hover:-translate-y-0.5 hover:border-brand-orange/60 hover:bg-white dark:hover:bg-brand-darkCard hover:text-brand-orange hover:shadow-md'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{dish.prepTime}</span>
                      </button>
                    </div>

                    {/* Dish Name */}
                    <h3 className="font-display font-extrabold text-base sm:text-[17px] text-brand-charcoal dark:text-white leading-snug line-clamp-1 rounded-xl px-1.5 py-0.5 group-hover:text-brand-orange group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_6px_12px_rgba(232,106,23,0.22)] transition-all duration-200">
                      {dish.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-[13px] text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed line-clamp-2 rounded-xl px-1.5 py-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-charcoal/90 dark:group-hover:text-white transition-all duration-200">
                      {dish.description}
                    </p>
                  </div>

                  {/* Price + Customize + Add Button */}
                  <div className="pt-2.5 border-t border-[#F3E7DA] dark:border-brand-darkBorder/70 flex items-end justify-between gap-3">
                    <div className="rounded-2xl px-2 py-1 border border-transparent group-hover:border-[#EAD7C4] dark:group-hover:border-white/10 group-hover:bg-[#FFF8F1] dark:group-hover:bg-white/5 group-hover:-translate-y-0.5 group-hover:shadow-sm transition-all duration-200">
                      <p className="font-display font-extrabold text-lg sm:text-xl text-brand-charcoal dark:text-white tabular-nums leading-none">
                        {formatPrice(dish.price, currency)}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => handleOpenCustomize(e, dish)}
                        className="inline-block text-[11px] font-medium text-[#8B7D73] dark:text-[#9E9389] hover:text-brand-orange group-hover:text-brand-orange mt-1 transition-colors cursor-pointer"
                      >
                        Customize options
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleAddDish(e, dish)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover border border-brand-orange shadow-md shadow-brand-orange/25 hover:-translate-y-1 hover:scale-105 hover:shadow-xl hover:shadow-brand-orange/40 active:scale-95 transition-all duration-300 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {customizingDish && (
        <DishCustomizeModal
          key={`${customizingDish.id}-${customizeOpenKey}`}
          dish={customizingDish}
          currency={currency}
          onClose={() => setCustomizingDish(null)}
          onConfirmAdd={handleConfirmCustomized}
        />
      )}
    </section>
  );
}
