import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
  UtensilsCrossed,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import FoodCard from '../../components/common/FoodCard';

const MENU_BG_IMAGE =
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1920&q=85';

const CATEGORIES = [
  'All',
  'Burgers & Grill',
  'Artisanal Pizza',
  'Healthy Bowls',
  'Handmade Pasta',
  'Asian Fusion',
  'Desserts & Drinks',
];

const SORT_OPTIONS = [
  { id: 'popular', label: 'Sort: Popular' },
  { id: 'rating', label: 'Sort: Highest Rated' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

export default function MenuPage({ onCustomize }) {
  const { dishes } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'spicy'
  const [sortBy, setSortBy] = useState('popular');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const filteredDishes = useMemo(() => {
    return dishes
      .filter((dish) => {
        const matchesCat =
          selectedCategory === 'All' || dish.category === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          dish.name.toLowerCase().includes(q) ||
          dish.description?.toLowerCase().includes(q) ||
          dish.kitchen?.toLowerCase().includes(q);
        const matchesDiet =
          dietFilter === 'all' ||
          (dietFilter === 'veg' && dish.isVeg) ||
          (dietFilter === 'spicy' && dish.isSpicy);
        return matchesCat && matchesSearch && matchesDiet;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return Number(Boolean(b.popular)) - Number(Boolean(a.popular));
      });
  }, [dishes, selectedCategory, searchQuery, dietFilter, sortBy]);

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Sort: Popular';

  return (
    <div className="relative min-h-screen w-full">
      <style>{`
        @keyframes menuRiseUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes dropdownPop {
          0% {
            opacity: 0;
            transform: translateY(-6px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-menu-rise {
          animation: menuRiseUp 0.68s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .animate-dropdown-pop {
          animation: dropdownPop 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .menu-white-panel {
          background-color: #FFFFFF;
        }
        .dark .menu-white-panel {
          background-color: #1F1A17;
        }
      `}</style>

      {/* Clear Full-Viewport Culinary Background Image */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <img
          src={MENU_BG_IMAGE}
          alt="Abundant Mediterranean culinary spread"
          className="w-full h-full object-cover object-center"
        />
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(23, 18, 15, 0.72) 0%, rgba(23, 18, 15, 0.64) 45%, rgba(23, 18, 15, 0.84) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Page Header */}
        <div className="animate-menu-rise mb-8 space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-amber-300/50 text-amber-200 text-xs font-semibold shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/35 transition-all duration-300 cursor-default select-none">
            <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
            <span>Curated Full Menu • Interactive Demo</span>
          </span>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-0.5">
            <div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] text-white tracking-tight leading-[1.12] drop-shadow-xs">
                Explore Every Signature Dish
              </h1>
              <p className="text-sm sm:text-base text-stone-200/90 mt-1.5 max-w-2xl leading-relaxed">
                Filter by kitchen category, dietary preference, or spice level and customize every
                order to your taste.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white bg-black/40 hover:bg-black/55 backdrop-blur-md border border-white/25 hover:border-brand-orange/60 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 transition-all duration-300 cursor-default tabular-nums shrink-0">
              <UtensilsCrossed className="w-3.5 h-3.5 text-brand-orange" />
              <span>{filteredDishes.length} dishes available</span>
            </span>
          </div>
        </div>

        {/* Strong Solid White Search & Filter Panel (Distraction-Free) */}
        <div
          style={{ animationDelay: '80ms' }}
          className="animate-menu-rise menu-white-panel relative z-20 rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder shadow-[0_20px_48px_rgba(0,0,0,0.28)] p-4 sm:p-5 mb-8 space-y-3.5"
        >
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            {/* Search Box with Lift, Hover & Shadow */}
            <div className="relative flex-1 min-w-0 group transition-all duration-300 hover:-translate-y-0.5">
              <Search className="w-4 h-4 text-[#8B7D73] group-hover:text-brand-orange transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, ingredients, or partner kitchens..."
                className="w-full pl-11 pr-10 py-2.5 rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#E5D3C1] dark:border-brand-darkBorder text-sm text-brand-charcoal dark:text-white placeholder-[#8B7D73] shadow-xs hover:border-brand-orange/65 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 focus:shadow-lg transition-all duration-300"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#8B7D73] hover:text-brand-charcoal dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Diet Pills & Custom Sort Dropdown */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {[
                { id: 'all', label: 'All Diets' },
                { id: 'veg', label: 'Vegetarian' },
                { id: 'spicy', label: 'Spicy' },
              ].map((diet) => (
                <button
                  key={diet.id}
                  type="button"
                  onClick={() => setDietFilter(diet.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${
                    dietFilter === diet.id
                      ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-brand-orange/30 hover:shadow-lg hover:shadow-brand-orange/40'
                      : 'bg-[#FFFDF9] dark:bg-brand-darkBg text-brand-charcoal dark:text-stone-200 border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:text-brand-orange hover:shadow-md'
                  }`}
                >
                  {diet.label}
                </button>
              ))}

              {/* Custom Sleek Sort Dropdown */}
              <div ref={sortRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setSortOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap bg-[#FFFDF9] dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                  <span>{currentSortLabel}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#7D7067] shrink-0 transition-transform duration-200 ${
                      sortOpen ? 'rotate-180 text-brand-orange' : ''
                    }`}
                  />
                </button>

                {sortOpen && (
                  <div
                    role="listbox"
                    className="menu-white-panel animate-dropdown-pop absolute right-0 mt-2 w-52 rounded-2xl border border-[#EAD7C4] dark:border-brand-darkBorder shadow-[0_18px_40px_rgba(28,24,21,0.18)] p-1.5 z-40"
                  >
                    {SORT_OPTIONS.map((option) => {
                      const isSelected = sortBy === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSortBy(option.id);
                            setSortOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                            isSelected
                              ? 'bg-brand-orange text-white shadow-xs'
                              : 'text-brand-charcoal dark:text-stone-200 hover:bg-[#FFF3E6] dark:hover:bg-white/10 hover:text-brand-orange'
                          }`}
                        >
                          <span>{option.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Single-Line Scrollable Category Pill Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1.5 px-0.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${
                    active
                      ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-brand-orange/30 hover:shadow-lg hover:shadow-brand-orange/40'
                      : 'bg-[#FFFDF9] dark:bg-brand-darkBg text-[#5E524A] dark:text-[#C5B9AE] border-[#EAD7C4] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:text-brand-orange hover:shadow-md'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dishes Grid */}
        {filteredDishes.length === 0 ? (
          <div className="menu-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-12 text-center shadow-xl">
            <p className="font-display font-bold text-lg text-brand-charcoal dark:text-white">
              No dishes match your current filters
            </p>
            <p className="text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-1">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setDietFilter('all');
              }}
              className="mt-4 px-5 py-2.5 rounded-full text-xs font-bold bg-brand-orange text-white hover:bg-brand-orangeHover shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredDishes.map((dish, idx) => (
              <div
                key={dish.id}
                style={{ animationDelay: `${110 + (idx % 8) * 55}ms` }}
                className="animate-menu-rise h-full"
              >
                <FoodCard dish={dish} onCustomize={onCustomize} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
