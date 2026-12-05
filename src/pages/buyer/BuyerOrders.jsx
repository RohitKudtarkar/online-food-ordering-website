import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  RotateCcw,
  Star,
  X,
  AlertCircle,
  Search,
  ShoppingBag,
  Plus,
  UtensilsCrossed,
  Flame,
  Leaf,
  Clock,
  ArrowLeft,
  Heart,
  Check,
  MapPin,
  PackageCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/formatters';
import { validateRequired } from '../../utils/validators';
import OrderTracker from '../../components/buyer/OrderTracker';
import EmptyState from '../../components/common/EmptyState';

const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Extra Spicy'];
const ORDER_FILTERS = ['All', 'Order Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
const MIN_REVIEW_LENGTH = 2;

const RATING_LABELS = {
  1: 'Needs Improvement',
  2: 'Below Expectations',
  3: 'Good & Satisfying',
  4: 'Great Flavor & Quality',
  5: 'Exceptional Dish!',
};

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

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
  const [spiceLevel, setSpiceLevel] = useState(dish?.spiceLevel || 'Mild');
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
        <div className="relative h-48 sm:h-52 shrink-0 bg-brand-cream dark:bg-brand-darkBg">
          <img
            src={dish.image}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization modal"
            className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-brand-charcoal shadow-md hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg transition-all duration-200 flex items-center justify-center absolute top-3.5 right-3.5 cursor-pointer"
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
              {(dish.restaurantName || 'PARTNER KITCHEN').toUpperCase()} •{' '}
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
                        ? 'bg-brand-peach/55 dark:bg-brand-orange/15 border-brand-orange shadow-xs'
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
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${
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
                      className={`w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs cursor-pointer ${
                        checked
                          ? 'bg-brand-peach/45 dark:bg-brand-orange/15 border-brand-orange'
                          : 'bg-white dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/55'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-white">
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
              className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl bg-brand-cream/65 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all duration-200"
            />
            <div className="flex justify-end">
              <span className="text-[#7B6E65] dark:text-[#A99E94] text-[11px] font-semibold tabular-nums">
                {notes.length}/120
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F1E2D2] dark:border-brand-darkBorder flex items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-2xl border border-[#E6D2BE] dark:border-brand-darkBorder bg-brand-cream/60 dark:bg-brand-darkBg shadow-2xs hover:border-brand-orange/65 hover:bg-white dark:hover:bg-brand-darkCard hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 font-extrabold text-sm text-brand-charcoal dark:text-white hover:bg-brand-peach/60 rounded-l-2xl transition-colors cursor-pointer"
              >
                −
              </button>
              <span className="px-3 text-xs sm:text-sm font-extrabold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-9 h-9 font-extrabold text-sm text-brand-charcoal dark:text-white hover:bg-brand-peach/60 rounded-r-2xl transition-colors cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 py-2.5 px-5 rounded-2xl text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer tabular-nums"
            >
              Add to Cart • {formatPrice(lineTotal, currency)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BuyerOrders() {
  const {
    orders,
    dishes = [],
    categories = [],
    wishlist = [],
    toggleWishlist,
    addReview,
  } = useStore();
  const { addToCart, setIsDrawerOpen, itemCount } = useCart();
  const { currency } = useTheme();
  const { user } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const [showInDashboardMenu, setShowInDashboardMenu] = useState(
    Boolean(location.state?.openBuyerMenu || searchParams.get('browseMenu') === '1')
  );
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [customizingDish, setCustomizingDish] = useState(null);
  const [customizeOpenKey, setCustomizeOpenKey] = useState(0);
  const [pinnedCategoryDishes, setPinnedCategoryDishes] = useState({});
  const [pinnedPrepDishes, setPinnedPrepDishes] = useState({});

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewErr, setReviewErr] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (location.state?.openBuyerMenu || params.get('browseMenu') === '1') {
      setShowInDashboardMenu(true);
    }
  }, [location.key, location.search, location.state]);

  const openCustomizationForDish = (dish) => {
    setCustomizeOpenKey((k) => k + 1);
    setCustomizingDish({ ...dish });
  };

  const isAdminAccount =
    user?.role === 'admin' ||
    normalizeEmail(user?.email) === 'adminworkspace@foodordering.demo';

  const buyerEmail =
    !isAdminAccount && String(user?.email || '').trim()
      ? String(user.email).trim()
      : 'demobuyer@foodordering.demo';

  const currentEmail = normalizeEmail(buyerEmail);

  const userOrders = useMemo(() => {
    if (!currentEmail) return [];
    return (Array.isArray(orders) ? orders : []).filter(
      (o) =>
        normalizeEmail(o.userEmail) === currentEmail ||
        normalizeEmail(o.customerEmail) === currentEmail
    );
  }, [orders, currentEmail]);

  const totalOrderSpend = useMemo(
    () => userOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [userOrders]
  );

  const activeOrdersCount = useMemo(
    () => userOrders.filter((o) => o.status !== 'Delivered').length,
    [userOrders]
  );

  const visibleOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return userOrders.filter((ord) => {
      const statusOk = statusFilter === 'All' || ord.status === statusFilter;
      if (!statusOk) return false;
      if (!q) return true;
      const itemsText = (ord.items || []).map((i) => i.name).join(' ').toLowerCase();
      return (
        String(ord.id || '').toLowerCase().includes(q) ||
        String(ord.address || '').toLowerCase().includes(q) ||
        itemsText.includes(q)
      );
    });
  }, [userOrders, orderSearch, statusFilter]);

  const categoryTabs = useMemo(() => {
    const names = (Array.isArray(categories) ? categories : [])
      .map((c) => (typeof c === 'string' ? c : c.name))
      .filter(Boolean);
    return ['All', ...Array.from(new Set(names))];
  }, [categories]);

  const filteredMenuDishes = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return (Array.isArray(dishes) ? dishes : []).filter((dish) => {
      const catOk = selectedCategory === 'All' || dish.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        String(dish.name || '').toLowerCase().includes(q) ||
        String(dish.category || '').toLowerCase().includes(q) ||
        String(dish.restaurantName || '').toLowerCase().includes(q)
      );
    });
  }, [dishes, menuSearch, selectedCategory]);

  const handleQuickAddDish = (dish) => {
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

  const handleConfirmCustomizedDish = ({
    dish,
    size,
    spiceLevel,
    addons,
    notes,
    quantity,
    unitPrice,
  }) => {
    addToCart(dish, {
      size,
      spiceLevel,
      addons,
      notes,
      quantity,
      unitPrice,
    });
    setCustomizingDish(null);
    setIsDrawerOpen(true);
  };

  const handleReorder = (order) => {
    (order.items || []).forEach((item) => {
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
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    const err = validateRequired(comment, 'Review comment', MIN_REVIEW_LENGTH);
    if (err) {
      setReviewErr(err);
      addToast(err, 'error');
      return;
    }

    const reviewerName =
      !isAdminAccount &&
      (user?.name?.trim() || `${user?.firstName || ''} ${user?.lastName || ''}`.trim())
        ? user?.name?.trim() || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
        : 'Demo Buyer';

    addReview({
      dishId: reviewTarget.dishId,
      dishName: reviewTarget.dishName,
      userName: reviewerName,
      rating,
      comment: comment.trim(),
    });
    setReviewTarget(null);
    setComment('');
    setRating(5);
    setReviewErr('');
  };

  if (showInDashboardMenu) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              Buyer Hub Menu • {buyerEmail}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
              Explore & Order Dishes
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3]">
              Click any dish name or description, or “Customize options” to tailor your meal, or click + Add for quick carting.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowInDashboardMenu(false)}
              className="w-fit inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-white dark:bg-brand-darkCard text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/65 hover:bg-brand-peach/45 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Orders ({userOrders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="w-fit inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 transition-all duration-200 cursor-pointer tabular-nums shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Open Cart ({itemCount})</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Card */}
        <div className="food-card overflow-visible p-4 sm:p-5 space-y-3.5 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.08)] transition-all duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[230px] max-w-md group/search transition-transform duration-200 hover:-translate-y-0.5">
              <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search dishes, categories, or kitchens..."
                className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-2xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs hover:border-brand-orange/70 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto overflow-y-visible py-1.5 px-1">
            {categoryTabs.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-md'
                      : 'bg-brand-cream/80 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/60 hover:bg-brand-peach/65 dark:hover:bg-brand-darkBorder hover:text-brand-charcoal dark:hover:text-white hover:-translate-y-0.5 hover:shadow-xs'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Homepage-Styled Dish Grid */}
        {filteredMenuDishes.length === 0 ? (
          <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <p className="text-base font-bold text-brand-charcoal dark:text-white">
              No dishes match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setMenuSearch('');
                setSelectedCategory('All');
              }}
              className="w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredMenuDishes.map((dish) => {
              const isWishlisted = Array.isArray(wishlist) && wishlist.includes(dish.id);
              const dishRating = (Number(dish.rating) || 4.8).toFixed(1);
              const isCategoryPinned = Boolean(pinnedCategoryDishes[dish.id]);
              const isPrepPinned = Boolean(pinnedPrepDishes[dish.id]);

              return (
                <div
                  key={dish.id}
                  className="group food-card overflow-hidden flex flex-col justify-between rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/55 hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(28,24,21,0.14)] transition-all duration-300"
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
                          aria-label={
                            isWishlisted
                              ? `Remove ${dish.name} from wishlist`
                              : `Add ${dish.name} to wishlist`
                          }
                          className="w-9 h-9 rounded-full bg-white hover:bg-white text-brand-charcoal shadow-sm hover:-translate-y-0.5 hover:scale-105 hover:shadow-md absolute top-3 right-3 flex items-center justify-center transition-all duration-200 cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 transition-colors duration-200 ${
                              isWishlisted
                                ? 'fill-red-500 text-red-500'
                                : 'fill-none text-[#8A7C72] hover:text-red-500'
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPinnedCategoryDishes((prev) => ({
                              ...prev,
                              [dish.id]: true,
                            }));
                          }}
                          className={`px-2.5 py-0.5 rounded-full font-semibold text-brand-orange border truncate transition-all duration-200 cursor-pointer ${
                            isCategoryPinned
                              ? '-translate-y-0.5 bg-white dark:bg-brand-darkCard border-brand-orange/65 shadow-md'
                              : 'bg-brand-cream/75 dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:border-brand-orange/60 hover:bg-white dark:hover:bg-brand-darkCard'
                          }`}
                        >
                          {dish.category}
                        </button>
                        {dish.prepTime && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPinnedPrepDishes((prev) => ({
                                ...prev,
                                [dish.id]: true,
                              }));
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium border shrink-0 tabular-nums transition-all duration-200 cursor-pointer ${
                              isPrepPinned
                                ? '-translate-y-0.5 bg-white dark:bg-brand-darkCard border-brand-orange/65 text-brand-orange shadow-md'
                                : 'text-[#6E6259] dark:text-[#B8ADA3] bg-brand-cream/75 dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:border-brand-orange/60 hover:bg-white dark:hover:bg-brand-darkCard hover:text-brand-orange'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{dish.prepTime}</span>
                          </button>
                        )}
                      </div>

                      <h3
                        onClick={() => openCustomizationForDish(dish)}
                        className="font-extrabold text-base text-brand-charcoal dark:text-white line-clamp-1 group-hover:text-brand-orange transition-colors cursor-pointer"
                      >
                        {dish.name}
                      </h3>

                      <p
                        onClick={() => openCustomizationForDish(dish)}
                        className="text-xs text-[#6E6259] dark:text-[#B8ADA3] line-clamp-2 leading-relaxed cursor-pointer"
                      >
                        {dish.description || dish.restaurantName}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 flex items-center justify-between gap-3">
                    <div className="rounded-2xl px-2 py-1 border border-transparent group-hover:border-[#EAD7C4] dark:group-hover:border-white/10 group-hover:bg-[#FFF8F1] dark:group-hover:bg-white/5 group-hover:-translate-y-0.5 group-hover:shadow-sm transition-all duration-200 tabular-nums">
                      <p className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white leading-none">
                        {formatPrice(dish.price, currency)}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCustomizationForDish(dish);
                        }}
                        className="inline-block text-[11px] font-medium text-[#8A7C72] dark:text-[#A99E94] hover:text-brand-orange group-hover:text-brand-orange mt-1 transition-colors cursor-pointer"
                      >
                        Customize options
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAddDish(dish);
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

        {customizingDish && (
          <DishCustomizeModal
            key={`${customizingDish.id}-${customizeOpenKey}`}
            dish={customizingDish}
            currency={currency}
            onClose={() => setCustomizingDish(null)}
            onConfirmAdd={handleConfirmCustomizedDish}
          />
        )}
      </div>
    );
  }

  if (userOrders.length === 0) {
    return (
      <EmptyState
        title="No orders placed on your account yet"
        description={`Orders placed with ${buyerEmail} will appear here for live tracking and one-click reordering.`}
        actionLabel="Explore Menu"
        onAction={() => setShowInDashboardMenu(true)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Explore Menu CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <PackageCheck className="w-3.5 h-3.5" />
            Order History & Live Kitchen Tracker
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white tracking-tight mt-0.5">
            Your Orders, Live Tracking & Reviews
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Viewing order history for <strong>{buyerEmail}</strong>. Track stages, reorder meals, or leave a dish rating.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowInDashboardMenu(true)}
          className="w-fit inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer shrink-0"
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>Explore Menu</span>
        </button>
      </div>

      {/* Standalone 3 Order Summary Cards (Matching Overview KPI Card Height) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="group/stat food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/55 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover/stat:text-brand-charcoal dark:group-hover/stat:text-white transition-colors">
              Total Orders
            </span>
            <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 transition-all duration-200 group-hover/stat:scale-105 group-hover/stat:bg-brand-orange group-hover/stat:text-white group-hover/stat:shadow-md group-hover/stat:shadow-brand-orange/30">
              <ShoppingBag className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {userOrders.length}
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Placed under your account
            </p>
          </div>
        </div>

        <div className="group/stat food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover/stat:text-brand-charcoal dark:group-hover/stat:text-white transition-colors">
              Active Deliveries
            </span>
            <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 transition-all duration-200 group-hover/stat:scale-105 group-hover/stat:bg-amber-500 group-hover/stat:text-white group-hover/stat:shadow-md group-hover/stat:shadow-amber-500/30">
              <Truck className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-orange">
              {activeOrdersCount}
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              In kitchen or on the way
            </p>
          </div>
        </div>

        <div className="group/stat food-card min-h-[136px] p-5 flex flex-col justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-emerald-600/50 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.1)] transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] group-hover/stat:text-brand-charcoal dark:group-hover/stat:text-white transition-colors">
              Total Order Value
            </span>
            <span className="w-11 h-11 rounded-2xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 transition-all duration-200 group-hover/stat:scale-105 group-hover/stat:bg-emerald-600 group-hover/stat:text-white group-hover/stat:shadow-md group-hover/stat:shadow-emerald-600/30">
              <Wallet className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white">
              {formatPrice(totalOrderSpend, currency)}
            </p>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-1">
              Cumulative demo spend
            </p>
          </div>
        </div>
      </div>

      {/* Separate Search & Filter Toolbar */}
      <div className="food-card overflow-visible p-4 sm:p-5 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.08)] transition-all duration-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm group/search transition-transform duration-200 hover:-translate-y-0.5">
            <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search order ID, dish, or address..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-2xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs hover:border-brand-orange/70 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md transition-all duration-200"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto overflow-y-visible py-1.5 px-1">
            {ORDER_FILTERS.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-md'
                      : 'bg-brand-cream/80 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/65 hover:bg-brand-peach/55 hover:text-brand-charcoal dark:hover:text-white hover:-translate-y-0.5 hover:shadow-sm'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Orders List */}
      {visibleOrders.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No matching orders found
          </p>
          <button
            type="button"
            onClick={() => {
              setOrderSearch('');
              setStatusFilter('All');
            }}
            className="w-fit inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrders.map((order) => {
            const totalItemsCount = (order.items || []).reduce(
              (sum, i) => sum + (Number(i.quantity) || 1),
              0
            );

            return (
              <div
                key={order.id}
                className="food-card p-5 sm:p-6 space-y-5 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/55 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(28,24,21,0.12)] transition-all duration-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#F1E2D2] dark:border-brand-darkBorder">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-brand-peach/70 dark:bg-brand-orange/15 text-brand-orange border border-brand-orange/25 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 tabular-nums">
                        {order.id}
                      </span>
                      <span className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94] tabular-nums">
                        {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal dark:text-white">
                      Placed on {formatDate(order.createdAt)}
                    </h2>

                    {order.address && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#7B6E65] dark:text-[#A99E94]">
                        <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                        <span>{order.address}</span>
                      </p>
                    )}
                  </div>

                  <div className="text-right tabular-nums space-y-1">
                    <p className="text-xl font-extrabold text-brand-charcoal dark:text-white">
                      {formatPrice(order.total, currency)}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full bg-brand-peach/80 dark:bg-brand-darkBorder text-brand-orange border border-brand-orange/25 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                      <span>{order.status}</span>
                    </span>
                  </div>
                </div>

                <OrderTracker status={order.status} />

                {/* Ordered Items */}
                <div className="space-y-2.5 pt-2">
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${order.id}-${item.dishId}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border border-[#EFE0D0]/80 dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/50 hover:bg-brand-peach/35 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-xl object-cover shrink-0 shadow-2xs"
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-brand-charcoal dark:text-white truncate">
                            {item.quantity}x {item.name}
                          </p>
                          <p className="text-[11px] text-[#7B6E65] dark:text-[#A99E94] truncate">
                            {item.size} • {item.spiceLevel}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReviewTarget({ dishId: item.dishId, dishName: item.name });
                          setReviewErr('');
                        }}
                        className="w-fit inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-brand-orange bg-white dark:bg-brand-darkCard border border-[#E5D3C1] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange hover:bg-brand-peach/45 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer shrink-0"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>Rate Dish</span>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 transition-all duration-200 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reorder Entire Order</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Attractive & Interactive Dish Review Modal */}
      {reviewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setReviewTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EBD8C5] dark:border-brand-darkBorder shadow-[0_28px_64px_rgba(28,24,21,0.34)] overflow-hidden"
          >
            {/* Warm Header */}
            <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-[#FFF6EC] via-[#FFFBF5] to-[#FFF2E2] dark:from-[#261E19] dark:via-[#1F1A17] dark:to-[#29201A] border-b border-[#F1E2D2] dark:border-brand-darkBorder flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-orange/15 text-brand-orange border border-brand-orange/25">
                  <Star className="w-3 h-3 fill-brand-orange text-brand-orange" />
                  <span>Verified Diner Review</span>
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-brand-charcoal dark:text-white leading-snug">
                  {reviewTarget.dishName}
                </h3>
                <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                  Share your experience to help fellow diners
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                aria-label="Close review modal"
                className="w-9 h-9 rounded-full bg-white dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder text-brand-charcoal dark:text-white flex items-center justify-center shadow-2xs hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} noValidate className="p-6 space-y-5">
              {/* Interactive Star Rating Card */}
              <div className="p-4 rounded-2xl bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/50 transition-colors space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal dark:text-white">
                    Your Rating
                  </label>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400/20 text-amber-800 dark:text-amber-300 border border-amber-400/35 tabular-nums">
                    {rating}.0 • {RATING_LABELS[rating]}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-0.5">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = starVal <= rating;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setRating(starVal)}
                        aria-label={`Rate ${starVal} out of 5 stars`}
                        className={`flex-1 py-2.5 rounded-xl border flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-brand-darkCard border-amber-400/70 shadow-2xs'
                            : 'bg-white/60 dark:bg-brand-darkCard/60 border-[#E8D5C2] dark:border-brand-darkBorder hover:border-amber-300'
                        }`}
                      >
                        <Star
                          className={`w-6 h-6 transition-transform duration-200 ${
                            active
                              ? 'fill-amber-400 text-amber-400 scale-105'
                              : 'text-[#C5B9AE] hover:text-amber-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feedback Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-brand-charcoal dark:text-white">
                  <span>Your Feedback (min {MIN_REVIEW_LENGTH} chars)</span>
                  <span
                    className={`tabular-nums font-bold ${
                      comment.length >= 200
                        ? 'text-brand-orange'
                        : 'text-[#7B6E65] dark:text-[#A99E94]'
                    }`}
                  >
                    {comment.length}/220
                  </span>
                </div>

                <textarea
                  rows={3}
                  maxLength={220}
                  value={comment}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setComment(nextVal);
                    if (reviewErr) {
                      setReviewErr(
                        validateRequired(nextVal, 'Review comment', MIN_REVIEW_LENGTH) || ''
                      );
                    }
                  }}
                  placeholder="How was the flavor, portion size, freshness, and packaging?"
                  className={`w-full px-4 py-3 text-sm rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs transition-all duration-200 hover:border-brand-orange/65 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:shadow-sm focus:outline-none resize-none ${
                    reviewErr
                      ? 'border-red-500 ring-2 ring-red-500/20'
                      : 'border-[#E8D5C2] dark:border-brand-darkBorder focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md'
                  }`}
                />

                {reviewErr && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    <span>{reviewErr}</span>
                  </p>
                )}
              </div>

              {/* Footer Action Buttons with Lift, Hover & Shadow */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F1E2D2] dark:border-brand-darkBorder">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-brand-cream/85 dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-peach/65 hover:border-brand-orange/60 hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 fill-white text-white" />
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
