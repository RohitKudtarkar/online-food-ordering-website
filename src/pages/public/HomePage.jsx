import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Store } from 'lucide-react';
import HeroSection from '../../components/home/HeroSection';
import CategoryRail from '../../components/home/CategoryRail';
import PromoBanners from '../../components/home/PromoBanners';
import RecommendedRow from '../../components/home/RecommendedRow';
import ReviewsShowcase from '../../components/home/ReviewsShowcase';
import RestaurantCard from '../../components/common/RestaurantCard';
import { useStore } from '../../context/StoreContext';

export default function HomePage({ onCustomize }) {
  const { restaurants } = useStore();
  const featuredRestaurants = restaurants.slice(0, 3);
  const [customizeNonce, setCustomizeNonce] = useState(0);

  const handleSelectDish = (dish) => {
    setCustomizeNonce((n) => n + 1);
    if (typeof onCustomize === 'function') {
      onCustomize({ ...dish, _openNonce: customizeNonce + 1 });
    }
  };

  return (
    <div>
      <style>{`
        @keyframes homeSlideLTR {
          0% {
            opacity: 0;
            transform: translateX(-28px) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(0);
          }
        }
        .animate-home-ltr {
          animation: homeSlideLTR 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      <HeroSection />
      <CategoryRail />
      <PromoBanners />

      {/* Popular Dishes Section */}
      <RecommendedRow onSelectDish={handleSelectDish} />

      {/* Featured Restaurants Section */}
      <section className="py-12 sm:py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-home-ltr flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange bg-white/95 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-sm hover:-translate-y-0.5 hover:border-brand-orange/60 hover:shadow-lg hover:shadow-brand-orange/20 transition-all duration-300 cursor-default select-none">
                <Store className="w-3 h-3 text-brand-orange" />
                <span>Partner Kitchens</span>
              </span>

              <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] text-brand-charcoal dark:text-white tracking-tight rounded-2xl px-1.5 py-0.5 transition-all duration-300 hover:-translate-y-0.5 hover:drop-shadow-[0_8px_18px_rgba(232,106,23,0.2)] cursor-default">
                Recommended Restaurants
              </h2>
            </div>

            <Link
              to="/restaurants"
              className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-brand-orange bg-white/95 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-sm hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-orange/30 transition-all duration-300 shrink-0 whitespace-nowrap"
            >
              <span>All Restaurants</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {featuredRestaurants.map((rest, idx) => (
              <RestaurantCard key={rest.id} restaurant={rest} index={idx} />
            ))}
          </div>
        </div>
      </section>

      <ReviewsShowcase />
    </div>
  );
}
