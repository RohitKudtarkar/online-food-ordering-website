import { useState } from 'react';
import { Star, Heart, Clock, Plus, Flame, Leaf } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

export default function FoodCard({ dish, onCustomize }) {
  const { currency } = useTheme();
  const { addToCart, addItem } = useCart();
  const { addToast } = useToast();
  const [isFav, setIsFav] = useState(false);

  const kitchenLabel = dish.kitchen?.trim() || dish.category?.trim() || '';

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFav((prev) => {
      const next = !prev;
      addToast(
        next ? `Saved ${dish.name} to favorites` : `Removed ${dish.name} from favorites`,
        'info',
        { duration: 2000 }
      );
      return next;
    });
  };

  const handleAddDish = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cartFn = addToCart || addItem;
    if (cartFn) {
      cartFn({
        id: dish.id,
        name: dish.name,
        price: dish.price,
        image: dish.image,
        quantity: 1,
        options: { portion: 'Regular', spice: dish.isSpicy ? 'Medium' : 'Mild' },
      });
    }
    addToast(`${dish.name} added to your cart`, 'success', {
      title: 'Added to Cart',
      duration: 2200,
    });
  };

  return (
    <article
      onClick={() => onCustomize && onCustomize(dish)}
      className="group relative h-full flex flex-col rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder overflow-hidden shadow-[0_10px_26px_rgba(28,24,21,0.07)] hover:border-brand-orange/65 hover:-translate-y-2 hover:shadow-[0_24px_46px_rgba(28,24,21,0.18)] dark:hover:shadow-[0_24px_46px_rgba(0,0,0,0.55)] transition-all duration-300 cursor-pointer"
    >
      {/* Top Shimmer Accent Line on Hover */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-0.5 z-20 rounded-full bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Top Dish Photo Area */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#F5ECE2] dark:bg-brand-darkBg">
        <img
          src={dish.image}
          alt={dish.name}
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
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

        {/* Top-Right Heart Button */}
        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={isFav ? `Remove ${dish.name} from favorites` : `Save ${dish.name} to favorites`}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-md backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:shadow-xl hover:shadow-black/25 cursor-pointer ${
            isFav
              ? 'bg-white text-rose-500 shadow-rose-500/25'
              : 'bg-white/95 text-[#7D7067] hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-transform duration-300 ${
              isFav ? 'fill-rose-500 scale-110' : 'fill-none'
            }`}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          {/* Kitchen / Category & Prep Time Pills */}
          <div className="flex items-center justify-between gap-2 text-xs">
            {kitchenLabel ? (
              <span className="inline-block px-2.5 py-0.5 rounded-full font-semibold text-brand-orange bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/15 truncate shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:border-brand-orange/40 transition-all duration-200">
                {kitchenLabel}
              </span>
            ) : (
              <span />
            )}

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[#7D7067] dark:text-[#A99E94] bg-[#FAF2E8] dark:bg-white/5 border border-[#EFE0D0]/80 dark:border-white/10 shrink-0 tabular-nums shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
              <Clock className="w-3.5 h-3.5" />
              <span>{dish.prepTime || '20 min'}</span>
            </span>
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
            <span className="inline-block text-[11px] font-medium text-[#8B7D73] dark:text-[#9E9389] mt-1">
              Customize options
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddDish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover border border-brand-orange shadow-md shadow-brand-orange/25 hover:-translate-y-1 hover:scale-105 hover:shadow-xl hover:shadow-brand-orange/40 active:scale-95 transition-all duration-300 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}