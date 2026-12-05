import { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  UtensilsCrossed,
  Leaf,
  Flame,
  Sparkles,
  Clock,
  Store,
  AlertTriangle,
  X,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../utils/formatters';
import FoodFormModal from '../../components/admin/FoodFormModal';

export default function AdminMenu() {
  const { dishes = [], categories = [], restaurants = [], addDish, updateDish, deleteDish } =
    useStore();
  const { currency } = useTheme();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [dishToDelete, setDishToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const stats = useMemo(() => {
    const list = Array.isArray(dishes) ? dishes : [];
    return {
      total: list.length,
      veg: list.filter((d) => Boolean(d.isVeg)).length,
      spicy: list.filter((d) => Boolean(d.isSpicy)).length,
      popular: list.filter((d) => Boolean(d.popular)).length,
    };
  }, [dishes]);

  const categoryFilterList = useMemo(() => {
    const names = (Array.isArray(categories) ? categories : [])
      .map((c) => (typeof c === 'string' ? c : c.name))
      .filter(Boolean);
    return ['All', ...Array.from(new Set(names))];
  }, [categories]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (Array.isArray(dishes) ? dishes : []).filter((dish) => {
      const matchesCat =
        selectedCategory === 'All' || dish.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const nameMatch = String(dish.name || '').toLowerCase().includes(q);
      const catMatch = String(dish.category || '').toLowerCase().includes(q);
      const restMatch = String(dish.restaurantName || '').toLowerCase().includes(q);
      return nameMatch || catMatch || restMatch;
    });
  }, [dishes, searchQuery, selectedCategory]);

  const openCreate = () => {
    setEditingDish(null);
    setModalOpen(true);
  };

  const openEdit = (dish) => {
    setEditingDish(dish);
    setModalOpen(true);
  };

  const handleSave = (formData) => {
    if (editingDish) {
      updateDish(editingDish.id, formData);
    } else {
      addDish(formData);
    }
  };

  const handleConfirmDelete = () => {
    if (!dishToDelete) return;
    deleteDish(dishToDelete.id);
    setDishToDelete(null);
  };

  const summaryCards = [
    {
      key: 'total',
      label: 'Total Dishes',
      value: stats.total,
      icon: UtensilsCrossed,
      iconIdleClass:
        'bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange',
      iconHoverClass:
        'group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/30',
    },
    {
      key: 'veg',
      label: 'Vegetarian',
      value: stats.veg,
      icon: Leaf,
      iconIdleClass:
        'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
      iconHoverClass:
        'group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-emerald-500/30',
    },
    {
      key: 'spicy',
      label: 'Spicy Items',
      value: stats.spicy,
      icon: Flame,
      iconIdleClass:
        'bg-red-500/15 dark:bg-red-500/20 text-red-600 dark:text-red-300',
      iconHoverClass:
        'group-hover:bg-red-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-red-500/30',
    },
    {
      key: 'popular',
      label: 'Popular Picks',
      value: stats.popular,
      icon: Sparkles,
      iconIdleClass:
        'bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
      iconHoverClass:
        'group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/30',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Catalog Management
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
            Menu & Dish CRUD
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Add new dishes, edit prices or descriptions, and manage storefront items.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="w-fit inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Dish</span>
        </button>
      </div>

      {/* Catalog Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
        {summaryCards.map((card) => {
          const CardIcon = card.icon;
          return (
            <div
              key={card.key}
              className="group food-card min-h-[124px] px-5 py-5 sm:py-6 flex items-center justify-between gap-3 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.1)] transition-all duration-200"
            >
              <div className="flex flex-col justify-between h-full">
                <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94] group-hover:text-brand-charcoal dark:group-hover:text-white transition-colors">
                  {card.label}
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-2">
                  {card.value}
                </p>
              </div>
              <span
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 ${card.iconIdleClass} ${card.iconHoverClass}`}
              >
                <CardIcon className="w-5 h-5" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Search & Category Filter Bar */}
      <div className="food-card p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
        <div className="relative flex-1 max-w-md group/search transition-transform duration-200 hover:-translate-y-0.5">
          <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dish, category, or kitchen..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs hover:border-brand-orange/70 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {categoryFilterList.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-md'
                    : 'bg-brand-cream/70 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] hover:bg-brand-peach/65 dark:hover:bg-brand-darkBorder hover:text-brand-charcoal dark:hover:text-white hover:-translate-y-0.5'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Table or Empty State */}
      {filteredDishes.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No matching dishes found
          </p>
          <p className="text-xs sm:text-sm text-[#7B6E65] dark:text-[#A99E94] max-w-md mx-auto">
            Try clearing your search query or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="food-card overflow-x-auto border border-[#EFE0D0] dark:border-brand-darkBorder shadow-xs">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-brand-cream/65 dark:bg-brand-darkBg/70 border-b border-[#EFE0D0] dark:border-brand-darkBorder text-[11px] uppercase tracking-wider text-[#7B6E65] dark:text-[#A99E94]">
                <th className="py-3.5 px-5 font-extrabold">Dish</th>
                <th className="py-3.5 px-5 font-extrabold">Category</th>
                <th className="py-3.5 px-5 font-extrabold">Restaurant</th>
                <th className="py-3.5 px-5 font-extrabold">Price</th>
                <th className="py-3.5 px-5 font-extrabold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E2D2] dark:divide-brand-darkBorder">
              {filteredDishes.map((dish) => (
                <tr
                  key={dish.id}
                  className="group bg-white dark:bg-brand-darkCard hover:bg-brand-peach/50 dark:hover:bg-brand-darkBg/80 transition-colors duration-150"
                >
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-[#E6D2BE] dark:border-brand-darkBorder group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-bold text-brand-charcoal dark:text-white">
                            {dish.name}
                          </p>
                          {dish.isVeg && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              Veg
                            </span>
                          )}
                          {dish.isSpicy && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-600 dark:text-red-300">
                              Spicy
                            </span>
                          )}
                          {dish.popular && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange/15 text-brand-orange">
                              Popular
                            </span>
                          )}
                        </div>
                        {dish.prepTime && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#7B6E65] dark:text-[#A99E94] mt-0.5">
                            <Clock className="w-3 h-3 text-brand-orange/80" />
                            <span>{dish.prepTime}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-semibold bg-brand-cream dark:bg-brand-darkBg text-brand-charcoal dark:text-[#E8DFD5] border border-[#E8D5C2] dark:border-brand-darkBorder">
                      {dish.category}
                    </span>
                  </td>

                  <td className="py-4 px-5 text-[#6E6259] dark:text-[#B8ADA3]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Store className="w-3.5 h-3.5 text-brand-orange/75 shrink-0" />
                      <span>{dish.restaurantName}</span>
                    </span>
                  </td>

                  <td className="py-4 px-5 font-extrabold text-brand-charcoal dark:text-white tabular-nums">
                    {formatPrice(dish.price, currency)}
                  </td>

                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(dish)}
                        aria-label={`Edit ${dish.name}`}
                        className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-brand-peach/70 dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-orange/30 active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDishToDelete(dish)}
                        aria-label={`Delete ${dish.name}`}
                        className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shadow-2xs hover:bg-red-600 hover:text-white hover:border-red-600 hover:-translate-y-0.5 hover:shadow-md hover:shadow-red-500/30 active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      <FoodFormModal
        isOpen={modalOpen}
        initialDish={editingDish}
        categories={categories}
        restaurants={restaurants}
        onClose={() => {
          setModalOpen(false);
          setEditingDish(null);
        }}
        onSave={handleSave}
      />

      {/* Delete Confirmation Popup Modal */}
      {dishToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dish-modal-title"
          onClick={() => setDishToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EBD8C5] dark:border-brand-darkBorder p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="delete-dish-modal-title"
                    className="text-lg font-extrabold text-brand-charcoal dark:text-white"
                  >
                    Delete Dish?
                  </h2>
                  <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                    This dish will be removed from your menu catalog.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDishToDelete(null)}
                aria-label="Close delete confirmation"
                className="p-1.5 rounded-lg text-[#7B6E65] dark:text-[#A99E94] hover:bg-brand-cream dark:hover:bg-brand-darkBorder transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder flex items-center gap-3">
              {dishToDelete.image && (
                <img
                  src={dishToDelete.image}
                  alt={dishToDelete.name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-brand-charcoal dark:text-white truncate">
                  {dishToDelete.name}
                </p>
                <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] truncate">
                  {dishToDelete.category} • {dishToDelete.restaurantName}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1E2D2] dark:border-brand-darkBorder">
              <button
                type="button"
                onClick={() => setDishToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5] bg-brand-peach/50 dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-peach dark:hover:bg-brand-darkBorder hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/35 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
