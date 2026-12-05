import { Link } from 'react-router-dom';
import { Star, Clock, Bike, MapPin } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../utils/formatters';

export default function RestaurantCard({ restaurant, index = 0 }) {
  const { currency } = useTheme();

  const {
    id,
    name,
    cuisine,
    rating = 4.8,
    reviewCount = 240,
    deliveryTime = '20-30 min',
    deliveryFee = 2.99,
    location = 'Downtown Culinary District',
    priceTier = '$$',
    badge = 'Top Rated',
    image,
  } = restaurant;

  const bottomPillClass =
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF2E8] dark:bg-white/5 border border-[#EFE0D0] dark:border-white/10 shadow-[0_2px_6px_rgba(28,24,21,0.05)] group-hover:-translate-y-0.5 group-hover:border-[#E6CEB5] dark:group-hover:border-white/20 group-hover:bg-[#FFF5EA] dark:group-hover:bg-white/10 group-hover:shadow-[0_6px_14px_rgba(28,24,21,0.1)] hover:!bg-[#FFF0E0] dark:hover:!bg-brand-orange/20 hover:!border-brand-orange/55 hover:!text-brand-charcoal dark:hover:!text-white hover:!-translate-y-1 hover:!shadow-[0_10px_20px_rgba(232,106,23,0.22)] transition-all duration-300';

  return (
    <Link
      to={`/restaurants?selected=${encodeURIComponent(id)}`}
      style={{ animationDelay: `${120 + index * 95}ms` }}
      className="animate-home-ltr group relative h-full flex flex-col rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder overflow-hidden shadow-[0_10px_26px_rgba(28,24,21,0.07)] hover:border-brand-orange/65 hover:-translate-y-2 hover:shadow-[0_24px_46px_rgba(28,24,21,0.18)] dark:hover:shadow-[0_24px_46px_rgba(0,0,0,0.55)] transition-all duration-300"
    >
      {/* Top Shimmer Accent Line on Hover */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-0.5 z-20 rounded-full bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Restaurant Banner Image */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#F5ECE2] dark:bg-brand-darkBg">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15 opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

        {/* Top-Left Promo / Highlight Pill */}
        {badge && (
          <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold text-white bg-brand-orange shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 transition-all duration-200">
            {badge}
          </span>
        )}

        {/* Top-Right Price Tier Pill */}
        <span className="absolute top-3.5 right-3.5 z-10 inline-flex items-center justify-center min-w-[2.1rem] h-8 px-2.5 rounded-full text-xs font-extrabold bg-white/95 text-[#1E1916] shadow-md hover:-translate-y-0.5 hover:scale-105 hover:shadow-xl hover:shadow-black/25 transition-all duration-200 tabular-nums">
          {priceTier}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        {/* Title, Rating & Cuisine */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h3 className="font-display font-extrabold text-base sm:text-lg text-brand-charcoal dark:text-white leading-snug truncate rounded-lg px-1 -mx-1 group-hover:text-brand-orange group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_6px_12px_rgba(232,106,23,0.2)] transition-all duration-200">
              {name}
            </h3>
            <p className="text-xs sm:text-[13px] font-medium text-[#6E6259] dark:text-[#B8ADA3] truncate group-hover:-translate-y-0.5 group-hover:text-brand-charcoal/90 dark:group-hover:text-white transition-all duration-200">
              {cuisine}
            </p>
          </div>

          {/* Rating Pill */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF7ED] dark:bg-white/5 border border-[#F2DEC8] dark:border-white/10 text-xs font-extrabold text-brand-charcoal dark:text-white shrink-0 shadow-2xs group-hover:-translate-y-0.5 group-hover:border-brand-orange/40 group-hover:shadow-md transition-all duration-200 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{rating}</span>
            <span className="text-[#8B7D73] dark:text-[#9E9389] font-semibold">
              ({reviewCount})
            </span>
          </div>
        </div>

        {/* Bottom Metadata Pills: Prep Time, Delivery Fee, Location */}
        <div className="pt-3.5 border-t border-[#F3E7DA] dark:border-brand-darkBorder/70 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#6E6259] dark:text-[#B8ADA3]">
          <span className={`${bottomPillClass} shrink-0 tabular-nums`}>
            <Clock className="w-3.5 h-3.5 text-brand-orange shrink-0" />
            <span>{deliveryTime}</span>
          </span>

          <span className={`${bottomPillClass} shrink-0 tabular-nums`}>
            <Bike className="w-3.5 h-3.5 text-brand-orange shrink-0" />
            <span>
              {deliveryFee === 0
                ? 'Free delivery'
                : `${formatPrice(deliveryFee, currency)} delivery`}
            </span>
          </span>

          <span className={bottomPillClass}>
            <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
            <span>{location}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
