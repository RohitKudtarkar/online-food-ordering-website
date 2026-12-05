import { useEffect, useRef, useState } from 'react';
import {
  X,
  TicketPercent,
  ChevronDown,
  Check,
  AlertCircle,
  DollarSign,
  Percent,
  Calendar,
  Tag,
  Sparkles,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const DISCOUNT_TYPE_OPTIONS = [
  {
    value: 'percent',
    label: 'Percentage (%)',
    badge: '%',
    subtitle: 'Percentage off the eligible order total',
  },
  {
    value: 'flat',
    label: 'Flat Amount ($)',
    badge: '$',
    subtitle: 'Fixed dollar amount deducted from total',
  },
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isPastDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const inputDate = new Date(y, m - 1, d);
  inputDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return inputDate.getTime() < today.getTime();
}

function CustomTypeDropdown({ value, error, onChange, onBlur }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const selectedOption = DISCOUNT_TYPE_OPTIONS.find((opt) => opt.value === value);
  const SelectedIcon =
    value === 'flat' ? DollarSign : value === 'percent' ? Percent : Sparkles;

  useEffect(() => {
    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        if (open) {
          setOpen(false);
          onBlur?.();
        }
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, onBlur]);

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5">
        Type <span className="text-red-500">*</span>
      </label>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full px-3.5 py-2.5 rounded-2xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 bg-white dark:bg-brand-darkBg border transition-all duration-200 cursor-pointer ${
          error
            ? 'border-red-500 ring-2 ring-red-500/20'
            : open
            ? 'border-brand-orange ring-2 ring-brand-orange/25 shadow-md'
            : 'border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange/65 hover:shadow-xs'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          <span className="w-6 h-6 rounded-lg bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
            <SelectedIcon className="w-3.5 h-3.5" />
          </span>
          <span
            className={`truncate ${
              selectedOption
                ? 'font-bold text-brand-charcoal dark:text-white'
                : 'text-[#9A8C81] dark:text-[#8E8278]'
            }`}
          >
            {selectedOption ? selectedOption.label : 'Select discount type'}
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
          className="coupon-dropdown-enter absolute left-0 z-40 mt-2 w-64 rounded-3xl bg-white/95 dark:bg-[#1D1815]/95 backdrop-blur-xl border border-[#E6D2BE] dark:border-brand-darkBorder shadow-[0_20px_45px_rgba(28,24,21,0.2)] dark:shadow-[0_22px_50px_rgba(0,0,0,0.65)] p-1.5 space-y-1"
        >
          {DISCOUNT_TYPE_OPTIONS.map((option) => {
            const isSelected = option.value === value;
            const OptionIcon = option.value === 'flat' ? DollarSign : Percent;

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
                className={`w-full px-3 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-brand-orange to-[#F07A28] text-white shadow-sm shadow-brand-orange/25'
                    : 'text-brand-charcoal dark:text-[#E8DFD5] hover:bg-brand-peach/55 dark:hover:bg-brand-darkBorder/80 hover:translate-x-0.5'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-brand-orange/15 text-brand-orange'
                    }`}
                  >
                    <OptionIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{option.label}</p>
                    <p
                      className={`text-[11px] truncate ${
                        isSelected
                          ? 'text-white/85'
                          : 'text-[#7B6E65] dark:text-[#A99E94]'
                      }`}
                    >
                      {option.subtitle}
                    </p>
                  </div>
                </div>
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

export default function CouponFormModal({
  isOpen,
  initialCoupon = null,
  onClose,
  onSave,
}) {
  const { addToast } = useToast();
  const todayStr = getTodayDateString();

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (initialCoupon) {
      setCode((initialCoupon.code || '').toUpperCase());
      setDiscountType(initialCoupon.discountType || 'percent');
      setValue(initialCoupon.value ?? '');
      setMinOrder(initialCoupon.minOrder ?? '');
      setExpiryDate(initialCoupon.expiryDate || '');
    } else {
      setCode('');
      setDiscountType('');
      setValue('');
      setMinOrder('');
      setExpiryDate('');
    }

    setErrors({});
    setTouched({});
    setSubmitting(false);
  }, [initialCoupon, isOpen]);

  if (!isOpen) return null;

  const validateField = (field, override = {}) => {
    const valCode = (override.code ?? code).trim().toUpperCase();
    const valType = override.discountType ?? discountType;
    const valDiscount = override.value ?? value;
    const valMinOrder = override.minOrder ?? minOrder;
    const valExpiry = (override.expiryDate ?? expiryDate).trim();

    switch (field) {
      case 'code': {
        if (!valCode) return 'Promo code is required.';
        if (valCode.length < 3) {
          return 'Promo code must be at least 3 characters (e.g., VIP).';
        }
        if (valCode.length > 16) {
          return 'Promo code must be 16 characters or fewer.';
        }
        if (!/^[A-Z0-9_-]+$/.test(valCode)) {
          return 'Use only letters, numbers, hyphens, or underscores.';
        }
        return '';
      }
      case 'discountType': {
        if (!valType) return 'Please select a discount type.';
        return '';
      }
      case 'value': {
        if (valDiscount === '' || valDiscount === null || valDiscount === undefined) {
          return 'Discount value is required.';
        }
        const num = Number(valDiscount);
        if (Number.isNaN(num) || num <= 0) {
          return 'Enter a discount value greater than 0.';
        }
        if (valType === 'percent' && num > 100) {
          return 'Percentage discount cannot exceed 100%.';
        }
        return '';
      }
      case 'minOrder': {
        if (valMinOrder === '' || valMinOrder === null || valMinOrder === undefined) {
          return 'Minimum order amount is required.';
        }
        const num = Number(valMinOrder);
        if (Number.isNaN(num) || num <= 0) {
          return 'Enter a minimum order greater than $0.';
        }
        return '';
      }
      case 'expiryDate': {
        if (!valExpiry) return 'Expiry date is required.';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(valExpiry)) {
          return 'Please select a valid expiry date.';
        }
        if (isPastDate(valExpiry)) {
          return 'Expiry date cannot be a past date.';
        }
        return '';
      }
      default:
        return '';
    }
  };

  const runFullValidation = () => {
    const fields = ['code', 'discountType', 'value', 'minOrder', 'expiryDate'];
    const nextErrors = {};
    for (const field of fields) {
      const msg = validateField(field);
      if (msg) nextErrors[field] = msg;
    }
    return nextErrors;
  };

  const hasCouponChanges = (payload) => {
    if (!initialCoupon) return true;
    return (
      payload.code !== (initialCoupon.code || '').trim().toUpperCase() ||
      payload.discountType !== (initialCoupon.discountType || 'percent') ||
      payload.value !== Number(initialCoupon.value ?? 0) ||
      payload.minOrder !== Number(initialCoupon.minOrder ?? 0) ||
      payload.expiryDate !== (initialCoupon.expiryDate || '').trim()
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    setTouched({
      code: true,
      discountType: true,
      value: true,
      minOrder: true,
      expiryDate: true,
    });

    const nextErrors = runFullValidation();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      addToast(Object.values(nextErrors)[0], 'error', {
        title: 'Please Complete All Fields',
        duration: 3400,
      });
      return;
    }

    const cleanCode = code.trim().toUpperCase();
    const numValue = Number(value);
    const numMinOrder = Number(minOrder);

    const payload = {
      code: cleanCode,
      discountType,
      value: numValue,
      minOrder: numMinOrder,
      maxDiscount: discountType === 'flat' ? numValue : initialCoupon?.maxDiscount || 15,
      expiryDate,
    };

    if (initialCoupon && !hasCouponChanges(payload)) {
      addToast('No changes were made to this coupon.', 'info', {
        title: 'No Changes Detected',
        duration: 2800,
      });
      return;
    }

    setSubmitting(true);
    try {
      onSave(payload);
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase = (field) =>
    `w-full px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm bg-white dark:bg-brand-darkBg text-brand-charcoal dark:text-white placeholder-[#9A8C81] dark:placeholder-[#8E8278] border focus:outline-none transition-all duration-200 ${
      errors[field]
        ? 'border-red-500 ring-2 ring-red-500/20'
        : 'border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange/65 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20'
    }`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs p-3 sm:p-5 flex items-center justify-center overflow-y-auto"
    >
      <style>{`
        @keyframes couponDropdownPop {
          0% {
            opacity: 0;
            transform: translateY(-6px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .coupon-dropdown-enter {
          animation: couponDropdownPop 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl bg-brand-cream dark:bg-brand-darkCard border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xl overflow-hidden my-auto"
      >
        {/* Sticky Header */}
        <div className="px-5 sm:px-6 py-4 bg-white/90 dark:bg-brand-darkBg/80 border-b border-[#EEDCC8] dark:border-brand-darkBorder flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
              <TicketPercent className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="coupon-modal-title"
                className="text-lg sm:text-xl font-extrabold text-brand-charcoal dark:text-white tracking-tight"
              >
                {initialCoupon ? 'Edit Promo Coupon' : 'Create Promo Coupon'}
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                {initialCoupon
                  ? 'Update discount rules, minimum spend, or expiry date.'
                  : 'Fill in all fields below to publish a new promo code.'}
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
          id="coupon-form-modal-form"
          onSubmit={handleSubmit}
          noValidate
          className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1"
        >
          {/* Coupon Code */}
          <div>
            <label
              htmlFor="coupon-code-input"
              className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
            >
              Coupon Code <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="coupon-code-input"
                type="text"
                maxLength={16}
                value={code}
                onChange={(e) => {
                  const next = e.target.value.toUpperCase();
                  setCode(next);
                  if (touched.code || errors.code) {
                    setErrors((prev) => ({
                      ...prev,
                      code: validateField('code', { code: next }),
                    }));
                  }
                }}
                onBlur={() => handleFieldBlur('code')}
                placeholder="e.g., VIP25 or VIP (min 3 chars)"
                className={`${inputBase('code')} pl-9 uppercase tracking-wider font-bold`}
              />
            </div>
            {errors.code && (
              <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.code}</span>
              </p>
            )}
          </div>

          {/* Type + Discount Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomTypeDropdown
              value={discountType}
              error={errors.discountType}
              onChange={(nextType) => {
                setDiscountType(nextType);
                setTouched((prev) => ({ ...prev, discountType: true }));
                setErrors((prev) => ({
                  ...prev,
                  discountType: validateField('discountType', { discountType: nextType }),
                  ...(touched.value || errors.value
                    ? { value: validateField('value', { discountType: nextType, value }) }
                    : {}),
                }));
              }}
              onBlur={() => handleFieldBlur('discountType')}
            />

            <div>
              <label
                htmlFor="coupon-value-input"
                className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
              >
                Discount Value <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="w-7 h-7 rounded-lg bg-brand-peach/75 dark:bg-brand-darkBorder text-brand-orange font-extrabold text-xs flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                  $
                </span>
                <input
                  id="coupon-value-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={discountType === 'percent' ? '100' : undefined}
                  value={value}
                  onChange={(e) => {
                    const next = e.target.value;
                    setValue(next);
                    if (touched.value || errors.value) {
                      setErrors((prev) => ({
                        ...prev,
                        value: validateField('value', { value: next }),
                      }));
                    }
                  }}
                  onBlur={() => handleFieldBlur('value')}
                  placeholder="15"
                  className={`${inputBase('value')} pl-11 pr-9 tabular-nums font-semibold`}
                />
                {discountType && (
                  <span className="text-xs font-bold text-[#7B6E65] dark:text-[#A99E94] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    {discountType === 'percent' ? '%' : '$'}
                  </span>
                )}
              </div>
              {errors.value && (
                <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.value}</span>
                </p>
              )}
            </div>
          </div>

          {/* Min Order + Expiry Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="coupon-min-order-input"
                className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
              >
                Min Order ($) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="w-7 h-7 rounded-lg bg-brand-peach/75 dark:bg-brand-darkBorder text-brand-orange font-extrabold text-xs flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                  $
                </span>
                <input
                  id="coupon-min-order-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={minOrder}
                  onChange={(e) => {
                    const next = e.target.value;
                    setMinOrder(next);
                    if (touched.minOrder || errors.minOrder) {
                      setErrors((prev) => ({
                        ...prev,
                        minOrder: validateField('minOrder', { minOrder: next }),
                      }));
                    }
                  }}
                  onBlur={() => handleFieldBlur('minOrder')}
                  placeholder="20"
                  className={`${inputBase('minOrder')} pl-11 tabular-nums font-semibold`}
                />
              </div>
              {errors.minOrder && (
                <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.minOrder}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="coupon-expiry-input"
                className="block text-xs font-bold text-brand-charcoal dark:text-white mb-1.5"
              >
                Expiry Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="coupon-expiry-input"
                  type="date"
                  min={todayStr}
                  value={expiryDate}
                  onChange={(e) => {
                    const next = e.target.value;
                    setExpiryDate(next);
                    if (touched.expiryDate || errors.expiryDate) {
                      setErrors((prev) => ({
                        ...prev,
                        expiryDate: validateField('expiryDate', { expiryDate: next }),
                      }));
                    }
                  }}
                  onBlur={() => handleFieldBlur('expiryDate')}
                  className={`${inputBase('expiryDate')} pl-9 tabular-nums`}
                />
              </div>
              {errors.expiryDate && (
                <p role="alert" className="flex items-center gap-1 text-xs font-semibold text-red-500 mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.expiryDate}</span>
                </p>
              )}
            </div>
          </div>

          {/* Live Offer Preview Banner */}
          <div className="rounded-2xl px-4 py-3 bg-white/80 dark:bg-brand-darkBg/70 border border-[#E8D5C2] dark:border-brand-darkBorder flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-brand-orange shrink-0" />
              <span className="text-xs text-[#6E6259] dark:text-[#B8ADA3] truncate">
                Offer Summary:{' '}
                <strong className="text-brand-charcoal dark:text-white">
                  {code.trim() || 'CODE'}
                </strong>{' '}
                —{' '}
                {discountType === 'percent'
                  ? `${Number(value) || 0}% off`
                  : discountType === 'flat'
                  ? `$${Number(value) || 0} off`
                  : `${Number(value) || 0} discount`}{' '}
                on orders ≥ ${Number(minOrder) || 0}
              </span>
            </div>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-4 bg-white/90 dark:bg-brand-darkBg/80 border-t border-[#EEDCC8] dark:border-brand-darkBorder flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5] bg-brand-peach/50 dark:bg-brand-darkCard border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-peach dark:hover:bg-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="coupon-form-modal-form"
            disabled={submitting}
            className="px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
          >
            {submitting ? 'Saving...' : initialCoupon ? 'Save Changes' : 'Save Coupon'}
          </button>
        </div>
      </div>
    </div>
  );
}