import { useEffect, useState } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';

const SPICE_LEVELS = ['Mild', 'Medium', 'Hot', 'Extra Spicy'];
const MAX_NOTES_LEN = 120;

export default function CustomizeModal({ dish, onClose }) {
  const { currency } = useTheme();
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState(dish?.sizes?.[0] || { label: 'Regular', priceDelta: 0 });
  const [spiceLevel, setSpiceLevel] = useState(dish?.isSpicy ? 'Medium' : 'Mild');
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!dish) return;
    setSelectedSize(dish.sizes?.[0] || { label: 'Regular', priceDelta: 0 });
    setSpiceLevel(dish.isSpicy ? 'Medium' : 'Mild');
    setSelectedAddonIds([]);
    setQuantity(1);
    setNotes('');
  }, [dish]);

  if (!dish) return null;

  const addonsList = dish.addons || [];
  const chosenAddons = addonsList.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = chosenAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);
  const unitPrice = Number(dish.price || 0) + Number(selectedSize.priceDelta || 0) + addonsTotal;
  const lineTotal = unitPrice * quantity;

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    addToCart(dish, {
      size: selectedSize.label,
      spiceLevel,
      addons: chosenAddons.map((a) => a.name),
      notes: notes.trim(),
      quantity,
      unitPrice,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EBD8C5] dark:border-brand-darkBorder shadow-cardHover"
      >
        <div className="relative h-48 w-full">
          <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization modal"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 dark:bg-brand-darkCard text-brand-charcoal dark:text-white flex items-center justify-center shadow"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 sm:p-6 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
              {dish.restaurantName} • {dish.category}
            </span>
            <h2 className="text-xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
              {dish.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-1">
              {dish.description}
            </p>
          </div>

          {/* Size Selection */}
          {dish.sizes?.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-brand-charcoal dark:text-white mb-2">
                Choose Portion / Size
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {dish.sizes.map((sz) => {
                  const active = selectedSize.label === sz.label;
                  return (
                    <button
                      key={sz.label}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-brand-orange bg-brand-peach/50 dark:bg-brand-orange/15'
                          : 'border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/50'
                      }`}
                    >
                      <span className="block text-sm font-bold text-brand-charcoal dark:text-white">
                        {sz.label}
                      </span>
                      <span className="text-xs text-[#6E6259] dark:text-[#B8ADA3] tabular-nums">
                        {sz.priceDelta > 0 ? `+${formatPrice(sz.priceDelta, currency)}` : 'Included'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Spice Level */}
          <div>
            <label className="block text-sm font-bold text-brand-charcoal dark:text-white mb-2">
              Spice Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SPICE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    spiceLevel === lvl
                      ? 'bg-brand-orange text-white border-brand-orange'
                      : 'border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white hover:border-brand-orange/50'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Add-ons */}
          {addonsList.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-brand-charcoal dark:text-white mb-2">
                Extras & Toppings
              </label>
              <div className="space-y-2">
                {addonsList.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'border-brand-orange bg-brand-peach/40 dark:bg-brand-orange/10'
                          : 'border-[#E8D5C2] dark:border-brand-darkBorder'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="accent-brand-orange w-4 h-4 rounded"
                        />
                        <span className="text-sm font-medium text-brand-charcoal dark:text-white">
                          {addon.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-brand-orange tabular-nums">
                        +{formatPrice(addon.price, currency)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Kitchen Instructions with Live Counter */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-bold text-brand-charcoal dark:text-white">
                Kitchen Instructions (Optional)
              </label>
              <span className="text-xs text-[#7B6E65] dark:text-[#A99E94] tabular-nums">
                {notes.length}/{MAX_NOTES_LEN}
              </span>
            </div>
            <input
              type="text"
              maxLength={MAX_NOTES_LEN}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Extra napkins, sauce on the side..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-brand-cream/60 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          {/* Quantity + Add CTA */}
          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#F1E2D2] dark:border-brand-darkBorder">
            <div className="inline-flex items-center gap-3 bg-brand-cream dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder rounded-xl px-2.5 py-1.5 tabular-nums">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-1 text-brand-charcoal dark:text-white hover:text-brand-orange"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold w-5 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="p-1 text-brand-charcoal dark:text-white hover:text-brand-orange"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button type="submit" className="btn-primary flex-1 py-3 px-4 text-sm tabular-nums">
              Add to Cart • {formatPrice(lineTotal, currency)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}