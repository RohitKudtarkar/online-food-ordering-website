import { Link } from 'react-router-dom';
import { ArrowUpRight, UtensilsCrossed } from 'lucide-react';

const DEFAULT_CATEGORIES = [
  {
    id: 'burgers-grill',
    name: 'Burgers & Grill',
    count: 14,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'artisanal-pizza',
    name: 'Artisanal Pizza',
    count: 12,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'healthy-bowls',
    name: 'Healthy Bowls',
    count: 10,
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'handmade-pasta',
    name: 'Handmade Pasta',
    count: 9,
    image:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'asian-fusion',
    name: 'Asian Fusion',
    count: 11,
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'desserts-drinks',
    name: 'Desserts & Drinks',
    count: 15,
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=400&q=80',
  },
];

export default function CategoryRail({
  categories = DEFAULT_CATEGORIES,
  selectedCategory = 'All',
  onSelectCategory,
}) {
  return (
    <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <style>{`
        @keyframes sectionRiseUp {
          0% {
            opacity: 0;
            transform: translateY(22px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-rise-up {
          animation: sectionRiseUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .animate-rise-delay-1 {
          animation: sectionRiseUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
        }
      `}</style>

      {/* Section Header */}
      <div className="animate-rise-up flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-brand-orange bg-white/85 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-xs hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-orange/20 hover:border-brand-orange/60 transition-all duration-300 cursor-default select-none">
            <UtensilsCrossed className="w-3.5 h-3.5 transition-transform duration-300 hover:scale-110" />
            Categories
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] text-brand-charcoal dark:text-white tracking-tight pt-0.5 rounded-xl transition-all duration-300 hover:-translate-y-0.5 hover:drop-shadow-[0_6px_14px_rgba(232,106,23,0.18)] cursor-default">
            Craving Something Specific?
          </h2>
        </div>

        <Link
          to="/menu"
          className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-brand-orange bg-white/85 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-xs hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-orange/30 transition-all duration-300"
        >
          <span>View All</span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {/* Category Cards Grid */}
      <div className="animate-rise-delay-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
        {categories.map((category, index) => {
          const isSelected = selectedCategory === category.name;
          const cardContent = (
            <div
              style={{ animationDelay: `${100 + index * 55}ms` }}
              className={`animate-rise-up group relative h-full rounded-3xl p-4 sm:p-5 flex flex-col items-center text-center transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'bg-white dark:bg-brand-darkCard border-2 border-brand-orange shadow-xl shadow-brand-orange/20 -translate-y-1.5'
                  : 'bg-white/95 dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder shadow-[0_6px_20px_rgba(28,24,21,0.06)] hover:border-brand-orange/60 hover:-translate-y-2 hover:shadow-[0_20px_38px_rgba(28,24,21,0.16)] dark:hover:shadow-[0_20px_38px_rgba(0,0,0,0.48)]'
              }`}
            >
              {/* Subtle Top Glow on Hover */}
              <div className="pointer-events-none absolute inset-x-6 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-brand-orange/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Framed Food Image with Lift & Shadow */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden mb-3.5 shadow-md ring-1 ring-black/5 dark:ring-white/10 group-hover:-translate-y-1 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-black/20 transition-all duration-300">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {/* Category Name with Lift & Shadow */}
              <h3
                className={`font-display font-bold text-sm sm:text-[15px] leading-snug rounded-lg px-1.5 py-0.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_4px_10px_rgba(232,106,23,0.22)] ${
                  isSelected
                    ? 'text-brand-orange'
                    : 'text-brand-charcoal dark:text-white group-hover:text-brand-orange'
                }`}
              >
                {category.name}
              </h3>

              {/* Item Count Pill with Lift & Shadow */}
              <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-xs font-medium text-[#7C6F66] dark:text-[#A99E94] bg-[#FAF2E8]/70 dark:bg-white/5 border border-transparent group-hover:border-brand-orange/30 group-hover:bg-brand-orange/10 group-hover:text-brand-orange group-hover:-translate-y-0.5 group-hover:shadow-sm transition-all duration-300 tabular-nums">
                {category.count} items
              </span>
            </div>
          );

          if (onSelectCategory) {
            return (
              <button
                key={category.id || category.name}
                type="button"
                onClick={() => onSelectCategory(category.name)}
                className="text-left h-full focus:outline-none"
              >
                {cardContent}
              </button>
            );
          }

          return (
            <Link
              key={category.id || category.name}
              to={`/menu?category=${encodeURIComponent(category.name)}`}
              className="block h-full"
            >
              {cardContent}
            </Link>
          );
        })}
      </div>
    </section>
  );
}