import { useEffect, useRef, useState } from 'react';
import {
  X,
  UtensilsCrossed,
  ChevronDown,
  Check,
  Image as ImageIcon,
  Link2,
  Upload,
  AlertCircle,
  Sparkles,
  Flame,
  Leaf,
  Clock,
  DollarSign,
  FileText,
  Store,
  Tag,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

const MAX_DESCRIPTION_LENGTH = 180;
const MIN_DESCRIPTION_LENGTH = 10;
const PREP_TIME_REGEX =
  /^\s*\d+(?:\.\d+)?\s*(?:min|mins|minute|minutes|hr|hrs|hour|hours)\s*$/i;

function CustomSelect({
  label,
  icon: Icon,
  value,
  options,
  placeholder = 'Select an option',
  error,
  onChange,
  onBlur,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        if (open) {
          setOpen(false);
          onBlur?.();
        }
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open, onBlur]);

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5">
        {label} <span className="text-red-500">*</span>
      </label>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`w-full px-3.5 py-2.5 rounded-2xl text-left text-sm flex items-center justify-between gap-2 bg-white dark:bg-brand-darkBg border transition-all duration-200 cursor-pointer ${
          error
            ? 'border-red-500 ring-2 ring-red-500/20'
            : open
            ? 'border-brand-orange ring-2 ring-brand-orange/25 shadow-md'
            : 'border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange/60'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {Icon && <Icon className="w-4 h-4 text-brand-orange shrink-0" />}
          <span
            className={`truncate ${
              selectedOption
                ? 'font-semibold text-brand-charcoal dark:text-white'
                : 'text-[#9A8C81] dark:text-[#8E8278]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#7B6E65] dark:text-[#A99E94] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-brand-orange' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-30 mt-1.5 w-full max-h-56 overflow-y-auto rounded-2xl bg-white dark:bg-brand-darkCard border border-[#E6D2BE] dark:border-brand-darkBorder shadow-xl p-1.5 space-y-0.5"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-brand-orange text-white font-semibold'
                    : 'text-brand-charcoal dark:text-[#E8DFD5] hover:bg-brand-peach/55 dark:hover:bg-brand-darkBorder'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export default function FoodFormModal({
  isOpen,
  initialDish,
  categories = [],
  restaurants = [],
  onClose,
  onSave,
}) {
  const { addToast } = useToast();
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [restaurantId, setRestaurantId] = useState('');
  const [price, setPrice] = useState('');
  const [prepTime, setPrepTime] = useState('');
  const [imageSource, setImageSource] = useState('url'); // 'url' | 'file'
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFilePreview, setUploadedFilePreview] = useState('');
  const [description, setDescription] = useState('');
  const [isVeg, setIsVeg] = useState(false);
  const [isSpicy, setIsSpicy] = useState(false);
  const [popular, setPopular] = useState(false);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categoryOptions = (categories || []).map((c) => ({
    value: typeof c === 'string' ? c : c.name,
    label: typeof c === 'string' ? c : c.name,
  }));

  const kitchenOptions = (restaurants || []).map((r) => ({
    value: r.id,
    label: r.name,
  }));

  useEffect(() => {
    if (!isOpen) return;

    if (initialDish) {
      const existingImg = initialDish.image || DEFAULT_IMG;
      const isDataUrl = existingImg.startsWith('data:image/');
      setName(initialDish.name || '');
      setCategory(initialDish.category || '');
      setRestaurantId(initialDish.restaurantId || '');
      setPrice(initialDish.price ?? '');
      setPrepTime(initialDish.prepTime || '');
      setImageSource(isDataUrl ? 'file' : 'url');
      setImageUrl(isDataUrl ? '' : existingImg);
      setUploadedFileName(isDataUrl ? 'Saved dish image' : '');
      setUploadedFilePreview(isDataUrl ? existingImg : '');
      setDescription(initialDish.description || '');
      setIsVeg(Boolean(initialDish.isVeg));
      setIsSpicy(Boolean(initialDish.isSpicy));
      setPopular(Boolean(initialDish.popular));
    } else {
      setName('');
      setCategory('');
      setRestaurantId('');
      setPrice('');
      setPrepTime('');
      setImageSource('url');
      setImageUrl('');
      setUploadedFileName('');
      setUploadedFilePreview('');
      setDescription('');
      setIsVeg(false);
      setIsSpicy(false);
      setPopular(false);
    }

    setErrors({});
    setTouched({});
    setSubmitting(false);
  }, [initialDish, isOpen]);

  if (!isOpen) return null;

  const activeImageValue = imageSource === 'file' ? uploadedFilePreview : imageUrl.trim();

  const validateField = (field, override = {}) => {
    const valName = (override.name ?? name).trim();
    const valCategory = override.category ?? category;
    const valKitchen = override.restaurantId ?? restaurantId;
    const valPrice = override.price ?? price;
    const valPrepTime = (override.prepTime ?? prepTime).trim();
    const valSource = override.imageSource ?? imageSource;
    const valImageUrl = (override.imageUrl ?? imageUrl).trim();
    const valFilePreview = override.uploadedFilePreview ?? uploadedFilePreview;
    const valDescription = (override.description ?? description).trim();
    const valVeg = override.isVeg ?? isVeg;
    const valSpicy = override.isSpicy ?? isSpicy;
    const valPopular = override.popular ?? popular;

    switch (field) {
      case 'name': {
        if (!valName) return 'Dish name is required.';
        if (valName.length < 3) {
          return 'Dish name must be at least 3 characters (2-character names are not allowed).';
        }
        if (valName.length > 80) return 'Dish name must be 80 characters or fewer.';
        return '';
      }
      case 'category': {
        if (!valCategory) return 'Please select a category.';
        return '';
      }
      case 'restaurantId': {
        if (!valKitchen) return 'Please select a partner kitchen.';
        return '';
      }
      case 'price': {
        if (valPrice === '' || valPrice === null || valPrice === undefined) {
          return 'Base price is required.';
        }
        const numericPrice = Number(valPrice);
        if (Number.isNaN(numericPrice) || numericPrice <= 0) {
          return 'Enter a valid price greater than 0.';
        }
        return '';
      }
      case 'prepTime': {
        if (!valPrepTime) {
          return 'Prep time is required (specify minutes or hours, e.g. "20 min" or "1 hr").';
        }
        if (!PREP_TIME_REGEX.test(valPrepTime)) {
          return 'Include "minutes" or "hours" (e.g., "20 min" or "1.5 hours").';
        }
        return '';
      }
      case 'image': {
        if (valSource === 'file') {
          if (!valFilePreview) return 'Please choose an image file from your device.';
          return '';
        }
        if (!valImageUrl) return 'Please enter an image link or switch to Upload File.';
        const isValidUrl =
          /^https?:\/\/.+/i.test(valImageUrl) || valImageUrl.startsWith('/');
        if (!isValidUrl) {
          return 'Enter a valid image link starting with http://, https://, or /.';
        }
        return '';
      }
      case 'description': {
        if (!valDescription) return 'Description is required.';
        if (valDescription.length < MIN_DESCRIPTION_LENGTH) {
          return `Description must be at least ${MIN_DESCRIPTION_LENGTH} characters (${valDescription.length}/${MIN_DESCRIPTION_LENGTH}).`;
        }
        if (valDescription.length > MAX_DESCRIPTION_LENGTH) {
          return `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`;
        }
        return '';
      }
      case 'tags': {
        if (!valVeg && !valSpicy && !valPopular) {
          return 'Select at least one option: Vegetarian, Spicy, or Popular Dish.';
        }
        return '';
      }
      default:
        return '';
    }
  };

  const runFullValidation = () => {
    const fields = [
      'name',
      'category',
      'restaurantId',
      'price',
      'prepTime',
      'image',
      'description',
      'tags',
    ];
    const nextErrors = {};
    for (const field of fields) {
      const msg = validateField(field);
      if (msg) nextErrors[field] = msg;
    }
    return nextErrors;
  };

  const hasDishChanges = (nextPayload) => {
    if (!initialDish) return true;
    const origName = (initialDish.name || '').trim();
    const origCategory = initialDish.category || '';
    const origRestaurantId = initialDish.restaurantId || '';
    const origPrice = Number(initialDish.price ?? 0);
    const origPrepTime = (initialDish.prepTime || '').trim();
    const origDescription = (initialDish.description || '').trim();
    const origImage = (initialDish.image || '').trim();
    const origVeg = Boolean(initialDish.isVeg);
    const origSpicy = Boolean(initialDish.isSpicy);
    const origPopular = Boolean(initialDish.popular);

    return (
      nextPayload.name !== origName ||
      nextPayload.category !== origCategory ||
      nextPayload.restaurantId !== origRestaurantId ||
      nextPayload.price !== origPrice ||
      nextPayload.prepTime !== origPrepTime ||
      nextPayload.description !== origDescription ||
      nextPayload.image !== origImage ||
      nextPayload.isVeg !== origVeg ||
      nextPayload.isSpicy !== origSpicy ||
      nextPayload.popular !== origPopular
    );
  };

  const handleFieldBlur = (field, override = {}) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const msg = validateField(field, override);
    setErrors((prev) => {
      const updated = { ...prev };
      if (msg) updated[field] = msg;
      else delete updated[field];
      return updated;
    });
  };

  const handleTagToggle = (tagKey, nextValue) => {
    const nextState = {
      isVeg: tagKey === 'isVeg' ? nextValue : isVeg,
      isSpicy: tagKey === 'isSpicy' ? nextValue : isSpicy,
      popular: tagKey === 'popular' ? nextValue : popular,
    };
    if (tagKey === 'isVeg') setIsVeg(nextValue);
    if (tagKey === 'isSpicy') setIsSpicy(nextValue);
    if (tagKey === 'popular') setPopular(nextValue);

    setTouched((prev) => ({ ...prev, tags: true }));
    const tagErr = validateField('tags', nextState);
    setErrors((prev) => {
      const updated = { ...prev };
      if (tagErr) updated.tags = tagErr;
      else delete updated.tags;
      return updated;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setTouched((prev) => ({ ...prev, image: true }));

    if (!file) {
      setUploadedFileName('');
      setUploadedFilePreview('');
      handleFieldBlur('image', { imageSource: 'file', uploadedFilePreview: '' });
      return;
    }

    if (!file.type.startsWith('image/')) {
      const msg = 'Please select a valid image file (PNG, JPG, WEBP).';
      setUploadedFileName('');
      setUploadedFilePreview('');
      setErrors((prev) => ({ ...prev, image: msg }));
      addToast(msg, 'error', { title: 'Invalid File Type', duration: 3000 });
      return;
    }

    const maxBytes = 3 * 1024 * 1024;
    if (file.size > maxBytes) {
      const msg = 'Image file size must be 3 MB or smaller.';
      setUploadedFileName('');
      setUploadedFilePreview('');
      setErrors((prev) => ({ ...prev, image: msg }));
      addToast(msg, 'error', { title: 'File Too Large', duration: 3000 });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = typeof reader.result === 'string' ? reader.result : '';
      setUploadedFileName(file.name);
      setUploadedFilePreview(resultStr);
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated.image;
        return updated;
      });
      addToast(`Loaded "${file.name}" for dish preview.`, 'success', {
        title: 'Image Attached',
        duration: 2400,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    setTouched({
      name: true,
      category: true,
      restaurantId: true,
      price: true,
      prepTime: true,
      image: true,
      description: true,
      tags: true,
    });

    const nextErrors = runFullValidation();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      addToast(Object.values(nextErrors)[0], 'error', {
        title: 'Please Fix Form Errors',
        duration: 3400,
      });
      return;
    }

    const restObj =
      (restaurants || []).find((r) => r.id === restaurantId) || restaurants?.[0];

    const payload = {
      name: name.trim(),
      category,
      restaurantId,
      restaurantName: restObj?.name || 'Partner Kitchen',
      price: Number(price),
      prepTime: prepTime.trim(),
      description: description.trim(),
      image: activeImageValue,
      isVeg,
      isSpicy,
      popular,
    };

    if (initialDish && !hasDishChanges(payload)) {
      addToast('No changes were made to this dish.', 'info', {
        title: 'No Changes Detected',
        duration: 2800,
      });
      return;
    }

    setSubmitting(true);
    try {
      onSave(payload);
      addToast(
        initialDish ? `"${payload.name}" updated.` : `"${payload.name}" added to menu.`,
        'success',
        {
          title: initialDish ? 'Dish Updated' : 'Dish Created',
          duration: 3000,
        }
      );
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase = (field) =>
    `w-full px-3.5 py-2.5 rounded-2xl text-sm bg-white dark:bg-brand-darkBg text-brand-charcoal dark:text-white placeholder-[#9A8C81] dark:placeholder-[#8E8278] border focus:outline-none transition-all duration-200 ${
      errors[field]
        ? 'border-red-500 ring-2 ring-red-500/20'
        : 'border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange/60 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20'
    }`;

  const descLength = description.length;
  const isDescTooShort = descLength > 0 && descLength < MIN_DESCRIPTION_LENGTH;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-form-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs p-3 sm:p-5 flex items-center justify-center overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-brand-cream dark:bg-brand-darkCard border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xl overflow-hidden my-auto"
      >
        {/* Sticky Header */}
        <div className="px-5 sm:px-6 py-4 bg-white/90 dark:bg-brand-darkBg/80 border-b border-[#EEDCC8] dark:border-brand-darkBorder flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="food-form-modal-title"
                className="text-lg sm:text-xl font-extrabold text-brand-charcoal dark:text-white tracking-tight"
              >
                {initialDish ? 'Edit Dish' : 'Add New Dish'}
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                Complete every required field to save the dish.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#7B6E65] dark:text-[#A99E94] hover:text-brand-charcoal dark:hover:text-white hover:bg-brand-peach/50 dark:hover:bg-brand-darkBorder transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="food-form-modal-form"
          onSubmit={handleSubmit}
          noValidate
          className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1"
        >
          <div>
            <label
              htmlFor="dish-name-input"
              className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
            >
              Dish Name <span className="text-red-500">*</span>
            </label>
            <input
              id="dish-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (touched.name || errors.name) {
                  setErrors((prev) => ({
                    ...prev,
                    name: validateField('name', { name: next }),
                  }));
                }
              }}
              onBlur={() => handleFieldBlur('name')}
              placeholder="e.g., Crispy Truffle Chicken Burger (min 3 chars)"
              className={inputBase('name')}
            />
            {errors.name && (
              <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomSelect
              label="Category"
              icon={Tag}
              value={category}
              options={categoryOptions}
              placeholder="Select category"
              error={errors.category}
              onChange={(val) => {
                setCategory(val);
                setTouched((prev) => ({ ...prev, category: true }));
                setErrors((prev) => ({
                  ...prev,
                  category: validateField('category', { category: val }),
                }));
              }}
              onBlur={() => handleFieldBlur('category')}
            />

            <div>
              <label
                htmlFor="dish-price-input"
                className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
              >
                Base Price (USD) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="dish-price-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPrice(next);
                    if (touched.price || errors.price) {
                      setErrors((prev) => ({
                        ...prev,
                        price: validateField('price', { price: next }),
                      }));
                    }
                  }}
                  onBlur={() => handleFieldBlur('price')}
                  placeholder="14.99"
                  className={`${inputBase('price')} pl-9 tabular-nums`}
                />
              </div>
              {errors.price && (
                <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.price}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomSelect
              label="Partner Kitchen"
              icon={Store}
              value={restaurantId}
              options={kitchenOptions}
              placeholder="Select kitchen"
              error={errors.restaurantId}
              onChange={(val) => {
                setRestaurantId(val);
                setTouched((prev) => ({ ...prev, restaurantId: true }));
                setErrors((prev) => ({
                  ...prev,
                  restaurantId: validateField('restaurantId', { restaurantId: val }),
                }));
              }}
              onBlur={() => handleFieldBlur('restaurantId')}
            />

            <div>
              <label
                htmlFor="dish-prep-input"
                className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
              >
                Prep Time (Minutes or Hours) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="dish-prep-input"
                  type="text"
                  value={prepTime}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPrepTime(next);
                    if (touched.prepTime || errors.prepTime) {
                      setErrors((prev) => ({
                        ...prev,
                        prepTime: validateField('prepTime', { prepTime: next }),
                      }));
                    }
                  }}
                  onBlur={() => handleFieldBlur('prepTime')}
                  placeholder="e.g., 18 min or 1 hour"
                  className={`${inputBase('prepTime')} pl-9`}
                />
              </div>
              {errors.prepTime && (
                <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.prepTime}</span>
                </p>
              )}
            </div>
          </div>

          {/* Image Source Toggle: Link vs File Upload */}
          <div className="rounded-2xl p-4 bg-white/75 dark:bg-brand-darkBg/60 border border-[#E6D2BE] dark:border-brand-darkBorder space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-brand-charcoal dark:text-white flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-brand-orange" />
                <span>
                  Dish Image <span className="text-red-500">*</span>
                </span>
              </span>

              <div className="inline-flex rounded-xl p-0.5 bg-brand-cream dark:bg-brand-darkCard border border-[#E6D2BE] dark:border-brand-darkBorder">
                <button
                  type="button"
                  onClick={() => {
                    setImageSource('url');
                    if (touched.image || errors.image) {
                      setErrors((prev) => ({
                        ...prev,
                        image: validateField('image', { imageSource: 'url' }),
                      }));
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    imageSource === 'url'
                      ? 'bg-brand-orange text-white shadow-xs'
                      : 'text-[#7B6E65] dark:text-[#A99E94] hover:text-brand-charcoal dark:hover:text-white'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Image Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setImageSource('file');
                    if (touched.image || errors.image) {
                      setErrors((prev) => ({
                        ...prev,
                        image: validateField('image', { imageSource: 'file' }),
                      }));
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    imageSource === 'file'
                      ? 'bg-brand-orange text-white shadow-xs'
                      : 'text-[#7B6E65] dark:text-[#A99E94] hover:text-brand-charcoal dark:hover:text-white'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                </button>
              </div>
            </div>

            {imageSource === 'url' ? (
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => {
                  const next = e.target.value;
                  setImageUrl(next);
                  if (touched.image || errors.image) {
                    setErrors((prev) => ({
                      ...prev,
                      image: validateField('image', { imageSource: 'url', imageUrl: next }),
                    }));
                  }
                }}
                onBlur={() => handleFieldBlur('image', { imageSource: 'url' })}
                placeholder="https://images.unsplash.com/photo-..."
                className={inputBase('image')}
              />
            ) : (
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-brand-orange/15 text-brand-orange hover:bg-brand-orange hover:text-white border border-brand-orange/30 transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadedFileName ? 'Change Image File' : 'Choose Image File'}</span>
                  </button>
                  <span className="text-xs text-[#7B6E65] dark:text-[#A99E94] truncate max-w-xs">
                    {uploadedFileName || 'No file chosen (PNG, JPG, WEBP up to 3 MB)'}
                  </span>
                </div>
              </div>
            )}

            {activeImageValue && !errors.image && (
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={activeImageValue}
                  alt="Dish preview"
                  className="w-14 h-14 rounded-xl object-cover border border-[#E6D2BE] dark:border-brand-darkBorder shrink-0"
                />
                <span className="text-xs text-[#7B6E65] dark:text-[#A99E94] truncate">
                  {imageSource === 'file' ? uploadedFileName : imageUrl}
                </span>
              </div>
            )}

            {errors.image && (
              <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.image}</span>
              </p>
            )}
          </div>

          {/* Description + Live Character Counter Below Box */}
          <div>
            <label
              htmlFor="dish-description-input"
              className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-[#9A8C81] absolute left-3.5 top-3 pointer-events-none" />
              <textarea
                id="dish-description-input"
                rows={3}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={description}
                onChange={(e) => {
                  const next = e.target.value;
                  setDescription(next);
                  if (touched.description || errors.description) {
                    setErrors((prev) => ({
                      ...prev,
                      description: validateField('description', { description: next }),
                    }));
                  }
                }}
                onBlur={() => handleFieldBlur('description')}
                placeholder={`Enter at least ${MIN_DESCRIPTION_LENGTH} characters describing the dish...`}
                className={`${inputBase('description')} pl-10 resize-y min-h-[84px]`}
              />
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
              <span
                className={`font-medium ${
                  isDescTooShort
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[#7B6E65] dark:text-[#A99E94]'
                }`}
              >
                Min {MIN_DESCRIPTION_LENGTH} characters required
              </span>
              <span
                className={`font-semibold tabular-nums ${
                  descLength >= MAX_DESCRIPTION_LENGTH
                    ? 'text-red-500'
                    : isDescTooShort
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[#7B6E65] dark:text-[#A99E94]'
                }`}
              >
                {descLength}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>

            {errors.description && (
              <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          {/* Dietary & Tag Checkboxes with Required Selection Validation */}
          <div className="pt-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isVeg}
                  onChange={(e) => handleTagToggle('isVeg', e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-orange cursor-pointer"
                />
                <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                <span>Vegetarian</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isSpicy}
                  onChange={(e) => handleTagToggle('isSpicy', e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-orange cursor-pointer"
                />
                <Flame className="w-3.5 h-3.5 text-red-500" />
                <span>Spicy</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={popular}
                  onChange={(e) => handleTagToggle('popular', e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-orange cursor-pointer"
                />
                <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                <span>Popular Dish</span>
              </label>
            </div>

            {errors.tags && (
              <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.tags}</span>
              </p>
            )}
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-4 bg-white/90 dark:bg-brand-darkBg/80 border-t border-[#EEDCC8] dark:border-brand-darkBorder flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5] bg-brand-peach/50 dark:bg-brand-darkCard hover:bg-brand-peach dark:hover:bg-brand-darkBorder border border-[#E6D2BE] dark:border-brand-darkBorder transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="food-form-modal-form"
            disabled={submitting}
            className="px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Saving...' : initialDish ? 'Save Changes' : 'Create Dish'}
          </button>
        </div>
      </div>
    </div>
  );
}