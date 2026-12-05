import { useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Plus,
  Home,
  Briefcase,
  Building2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Pencil,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const QUICK_LABELS = [
  { label: 'Home', icon: Home },
  { label: 'Work', icon: Briefcase },
  { label: 'Studio', icon: Building2 },
];

const PREDEFINED_ADDRESS_DEFAULTS = {
  home: {
    label: 'Home',
    recipientName: 'Demo Buyer',
    street: '742 Evergreen Terrace, Apt 4B',
    city: 'Downtown District',
    postalCode: '123456',
  },
  'studio office': {
    label: 'Studio Office',
    recipientName: 'Demo Buyer',
    street: '450 Mercer Creative Hub, Floor 3',
    city: 'Westside Quarter',
    postalCode: '123456',
  },
};

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function getPredefinedPreset(addr) {
  const normLabel = String(addr?.label || '')
    .trim()
    .toLowerCase();
  const normStreet = String(addr?.street || '')
    .trim()
    .toLowerCase();

  if (normLabel === 'home' || normStreet.includes('742 evergreen terrace')) {
    return PREDEFINED_ADDRESS_DEFAULTS.home;
  }

  if (
    normLabel === 'studio office' ||
    normStreet.includes('450 mercer creative hub')
  ) {
    return PREDEFINED_ADDRESS_DEFAULTS['studio office'];
  }

  return null;
}

export default function BuyerAddresses() {
  const storeCtx = useStore();
  const { user } = useAuth();
  const { addToast } = useToast();
  const formCardRef = useRef(null);

  const isAdminAccount =
    user?.role === 'admin' ||
    normalizeEmail(user?.email) === 'adminworkspace@foodordering.demo';

  const buyerEmail =
    !isAdminAccount && String(user?.email || '').trim()
      ? String(user.email).trim()
      : 'demobuyer@foodordering.demo';

  const normEmail = normalizeEmail(buyerEmail);

  const [localAddresses, setLocalAddresses] = useState([]);
  const [editedOverrides, setEditedOverrides] = useState({});

  const baseAddresses = useMemo(() => {
    const source = Array.isArray(storeCtx?.addresses)
      ? storeCtx.addresses
      : localAddresses;
    return source.map((item) =>
      editedOverrides[item.id] ? { ...item, ...editedOverrides[item.id] } : item
    );
  }, [storeCtx?.addresses, localAddresses, editedOverrides]);

  const userAddresses = useMemo(() => {
    return baseAddresses.filter(
      (addr) => !addr.userEmail || normalizeEmail(addr.userEmail) === normEmail
    );
  }, [baseAddresses, normEmail]);

  const [editingId, setEditingId] = useState(null);
  const [editingSnapshot, setEditingSnapshot] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [label, setLabel] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (field, value) => {
    const trimmed = String(value ?? '').trim();
    switch (field) {
      case 'label':
        if (!trimmed) return 'Address label is required.';
        if (trimmed.length < 3) return 'Address label must be at least 3 characters.';
        return '';
      case 'recipientName': {
        if (!trimmed) return 'Recipient full name is required.';
        const parts = trimmed.split(/\s+/).filter(Boolean);
        if (parts.length < 2 || parts.some((p) => p.length < 2)) {
          return 'Please enter both first and last name.';
        }
        return '';
      }
      case 'street':
        if (!trimmed) return 'Street & apartment details are required.';
        if (trimmed.length < 6) return 'Street & apartment must be at least 6 characters.';
        return '';
      case 'city':
        if (!trimmed) return 'City or district is required.';
        if (trimmed.length < 3) return 'City / district must be at least 3 characters.';
        return '';
      case 'postalCode':
        if (!/^\d{6}$/.test(trimmed)) {
          return 'Postal / ZIP code must be exactly 6 digits.';
        }
        return '';
      default:
        return '';
    }
  };

  const runFieldValidation = (field, value) => {
    const msg = validateField(field, value);
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[field] = msg;
      else delete next[field];
      return next;
    });
    return msg;
  };

  const resetForm = (shouldScroll = false) => {
    setEditingId(null);
    setEditingSnapshot(null);
    setLabel('');
    setRecipientName('');
    setStreet('');
    setCity('');
    setPostalCode('');
    setIsDefault(false);
    setErrors({});
    setTouched({});
    if (shouldScroll && formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleEditAddress = (addr) => {
    const preset = getPredefinedPreset(addr);
    const nextLabel = String(addr.label || '').trim() || preset?.label || '';
    const nextRecipient =
      String(addr.recipientName || '').trim() || preset?.recipientName || '';
    const nextStreet = String(addr.street || '').trim() || preset?.street || '';
    const nextCity = String(addr.city || '').trim() || preset?.city || '';
    const rawPostal = String(addr.postalCode || '').trim();
    const nextPostal = /^\d{6}$/.test(rawPostal)
      ? rawPostal
      : preset?.postalCode || '';
    const nextDefault = Boolean(addr.isDefault);

    setEditingId(addr.id);
    setEditingSnapshot({
      label: nextLabel.trim(),
      recipientName: nextRecipient.trim(),
      street: nextStreet.trim(),
      city: nextCity.trim(),
      postalCode: nextPostal.trim(),
      isDefault: nextDefault,
    });
    setLabel(nextLabel);
    setRecipientName(nextRecipient);
    setStreet(nextStreet);
    setCity(nextCity);
    setPostalCode(nextPostal);
    setIsDefault(nextDefault);
    setErrors({});
    setTouched({});
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSetDefault = (addrId) => {
    if (typeof storeCtx?.setDefaultAddress === 'function') {
      storeCtx.setDefaultAddress(addrId);
    } else if (typeof storeCtx?.updateAddress === 'function') {
      storeCtx.updateAddress(addrId, { isDefault: true });
    } else {
      setLocalAddresses((prev) =>
        prev.map((item) => ({ ...item, isDefault: item.id === addrId }))
      );
    }
    setEditedOverrides((prev) => {
      const next = {};
      Object.entries(prev).forEach(([id, data]) => {
        next[id] = { ...data, isDefault: id === addrId };
      });
      if (!next[addrId]) {
        next[addrId] = { isDefault: true };
      }
      return next;
    });
    addToast('Updated your default delivery address.', 'success', {
      title: 'Default Address Updated',
      duration: 2200,
    });
  };

  const handleConfirmDeleteAddress = () => {
    if (!deleteTarget) return;
    const addrId = deleteTarget.id;
    const addrLabel = deleteTarget.label || 'Address';

    if (typeof storeCtx?.deleteAddress === 'function') {
      storeCtx.deleteAddress(addrId);
    } else if (typeof storeCtx?.removeAddress === 'function') {
      storeCtx.removeAddress(addrId);
    } else {
      setLocalAddresses((prev) => prev.filter((item) => item.id !== addrId));
    }

    setEditedOverrides((prev) => {
      const next = { ...prev };
      delete next[addrId];
      return next;
    });

    if (editingId === addrId) {
      resetForm();
    }

    setDeleteTarget(null);
    addToast(`Deleted "${addrLabel}" from your saved addresses.`, 'success', {
      title: 'Address Deleted',
      duration: 2400,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      label: true,
      recipientName: true,
      street: true,
      city: true,
      postalCode: true,
    });

    const nextErrors = {};
    const fields = {
      label: runFieldValidation('label', label),
      recipientName: runFieldValidation('recipientName', recipientName),
      street: runFieldValidation('street', street),
      city: runFieldValidation('city', city),
      postalCode: runFieldValidation('postalCode', postalCode),
    };

    Object.entries(fields).forEach(([key, msg]) => {
      if (msg) nextErrors[key] = msg;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      addToast(Object.values(nextErrors)[0], 'error', {
        title: 'Check Address Details',
        duration: 2800,
      });
      return;
    }

    const payload = {
      id: editingId || `ADDR-${Date.now().toString().slice(-6)}`,
      userEmail: buyerEmail,
      label: label.trim(),
      recipientName: recipientName.trim(),
      street: street.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      isDefault,
    };

    if (editingId) {
      const hasNoChanges =
        editingSnapshot &&
        editingSnapshot.label === payload.label &&
        editingSnapshot.recipientName === payload.recipientName &&
        editingSnapshot.street === payload.street &&
        editingSnapshot.city === payload.city &&
        editingSnapshot.postalCode === payload.postalCode &&
        editingSnapshot.isDefault === payload.isDefault;

      if (hasNoChanges) {
        addToast('No changes were made to this address.', 'info', {
          title: 'No Changes Made',
          duration: 2400,
        });
        resetForm();
        return;
      }

      if (typeof storeCtx?.updateAddress === 'function') {
        storeCtx.updateAddress(editingId, payload);
      }

      setLocalAddresses((prev) =>
        prev.map((item) => {
          if (item.id === editingId) return payload;
          return isDefault ? { ...item, isDefault: false } : item;
        })
      );

      setEditedOverrides((prev) => {
        const next = { ...prev };
        if (isDefault) {
          Object.keys(next).forEach((key) => {
            next[key] = { ...next[key], isDefault: false };
          });
        }
        next[editingId] = payload;
        return next;
      });

      addToast(`Updated "${payload.label}" address.`, 'success', {
        title: 'Address Updated',
        duration: 2400,
      });
    } else {
      if (typeof storeCtx?.addAddress === 'function') {
        storeCtx.addAddress(payload);
      } else {
        setLocalAddresses((prev) => {
          const base = isDefault
            ? prev.map((item) => ({ ...item, isDefault: false }))
            : prev;
          return [payload, ...base];
        });
      }
      addToast(`Saved "${payload.label}" to your addresses.`, 'success', {
        title: 'Address Saved',
        duration: 2400,
      });
    }

    resetForm();
  };

  const inputClass = (field) =>
    `w-full px-4 py-2.5 text-xs sm:text-sm rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border text-brand-charcoal dark:text-white placeholder-[#9A8C81] shadow-2xs transition-all duration-200 hover:border-brand-orange/70 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:-translate-y-0.5 hover:shadow-md focus:outline-none ${
      errors[field]
        ? 'border-red-500 ring-2 ring-red-500/20 hover:border-red-600'
        : 'border-[#E8D5C2] dark:border-brand-darkBorder focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md'
    }`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <MapPin className="w-3.5 h-3.5" />
            <span>Delivery Locations • {userAddresses.length} Saved</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white tracking-tight mt-0.5">
            Your Saved Delivery Addresses
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Manage delivery locations saved for <strong>{buyerEmail}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => resetForm(true)}
          className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {/* Empty State or Saved Addresses Grid */}
      {userAddresses.length === 0 ? (
        <div className="food-card p-6 sm:p-7 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.08)] transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-brand-charcoal dark:text-white">
                No delivery addresses saved on your account yet
              </h2>
              <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
                Add one below to keep it ready for fast checkout and live kitchen deliveries.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {QUICK_LABELS.map(({ label: quickLabel, icon: Icon }) => (
              <button
                key={quickLabel}
                type="button"
                onClick={() => setLabel(quickLabel)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs cursor-pointer ${
                  label === quickLabel
                    ? 'bg-brand-orange text-white border-brand-orange shadow-xs'
                    : 'bg-brand-cream/75 dark:bg-brand-darkBg text-brand-charcoal dark:text-[#E8DFD5] border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/65 hover:bg-brand-peach/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{quickLabel}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userAddresses.map((addr) => (
            <div
              key={addr.id}
              className="group food-card p-5 rounded-3xl border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/55 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(28,24,21,0.11)] transition-all duration-200 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 group-hover:bg-brand-orange group-hover:text-white transition-colors">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <h2 className="text-base font-extrabold text-brand-charcoal dark:text-white">
                      {addr.label}
                    </h2>
                  </div>

                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Default</span>
                    </span>
                  )}
                </div>

                {addr.recipientName && (
                  <p className="text-xs font-bold text-brand-charcoal dark:text-[#E8DFD5]">
                    {addr.recipientName}
                  </p>
                )}
                <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed">
                  {addr.street}
                </p>
                <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] tabular-nums">
                  {addr.city}
                  {addr.postalCode ? ` • ${addr.postalCode}` : ''}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F1E2D2] dark:border-brand-darkBorder flex flex-wrap items-center justify-between gap-2">
                {!addr.isDefault ? (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr.id)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold text-brand-orange bg-brand-cream/80 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange hover:bg-brand-peach/50 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 cursor-pointer"
                  >
                    Set as Default
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#8A7C72] dark:text-[#A99E94]">
                    Primary checkout location
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditAddress(addr)}
                    aria-label={`Edit ${addr.label}`}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(addr)}
                    aria-label={`Delete ${addr.label}`}
                    className="p-2 rounded-full bg-white dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder text-[#8A7C72] hover:text-red-600 hover:border-red-400 hover:bg-red-500/10 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Address Form Card */}
      <div
        ref={formCardRef}
        className="food-card p-6 sm:p-7 rounded-3xl border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:shadow-[0_16px_38px_rgba(28,24,21,0.09)] transition-all duration-200"
      >
        <div className="flex items-start sm:items-center justify-between gap-3 mb-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal dark:text-white">
              {editingId ? 'Edit Delivery Address' : 'Add New Address'}
            </h2>
            <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-0.5">
              Enter complete delivery location details for accurate doorstep drop-off.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={() => resetForm(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 bg-brand-cream/80 dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
                Address Label (min 3 chars) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => {
                  const val = e.target.value;
                  setLabel(val);
                  if (touched.label || errors.label) {
                    runFieldValidation('label', val);
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, label: true }));
                  runFieldValidation('label', label);
                }}
                placeholder="Enter label (e.g. Home, Office)"
                className={inputClass('label')}
              />
              {errors.label && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.label}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
                Recipient Full Name (First & Last) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => {
                  const val = e.target.value;
                  setRecipientName(val);
                  if (touched.recipientName || errors.recipientName) {
                    runFieldValidation('recipientName', val);
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, recipientName: true }));
                  runFieldValidation('recipientName', recipientName);
                }}
                placeholder="Enter full name"
                className={inputClass('recipientName')}
              />
              {errors.recipientName && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.recipientName}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
              Street & Apt (min 6 chars) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={street}
              onChange={(e) => {
                const val = e.target.value;
                setStreet(val);
                if (touched.street || errors.street) {
                  runFieldValidation('street', val);
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, street: true }));
                runFieldValidation('street', street);
              }}
              placeholder="Enter street and apartment details"
              className={inputClass('street')}
            />
            {errors.street && (
              <p
                role="alert"
                className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                <span>{errors.street}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
                City / District (min 3 chars) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  const val = e.target.value;
                  setCity(val);
                  if (touched.city || errors.city) {
                    runFieldValidation('city', val);
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, city: true }));
                  runFieldValidation('city', city);
                }}
                placeholder="Enter city or district"
                className={inputClass('city')}
              />
              {errors.city && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.city}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
                Postal / ZIP Code (6 digits) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={postalCode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setPostalCode(val);
                  if (touched.postalCode || errors.postalCode) {
                    runFieldValidation('postalCode', val);
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, postalCode: true }));
                  runFieldValidation('postalCode', postalCode);
                }}
                placeholder="Enter 6-digit postal code"
                className={`${inputClass('postalCode')} tabular-nums`}
              />
              {errors.postalCode && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.postalCode}</span>
                </p>
              )}
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 pt-1 text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5] hover:text-brand-orange transition-colors cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded accent-brand-orange cursor-pointer"
            />
            <span>Set as default delivery address</span>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? 'Update Address' : 'Save Address'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EBD8C5] dark:border-brand-darkBorder shadow-[0_28px_64px_rgba(28,24,21,0.34)] overflow-hidden"
          >
            <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-[#FFF5F5] via-[#FFFBF8] to-[#FFF2E8] dark:from-[#2B1D1D] dark:via-[#1F1A17] dark:to-[#271F1A] border-b border-[#F1E2D2] dark:border-brand-darkBorder flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="w-11 h-11 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Confirm Removal
                  </span>
                  <h3 className="text-lg font-extrabold text-brand-charcoal dark:text-white leading-snug">
                    Delete Saved Address?
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close confirmation dialog"
                className="w-8 h-8 rounded-full bg-white dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder text-brand-charcoal dark:text-white flex items-center justify-center shadow-2xs hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-3.5 rounded-2xl bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder space-y-1">
                <p className="text-xs font-extrabold text-brand-charcoal dark:text-white">
                  {deleteTarget.label}
                </p>
                <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3]">
                  {deleteTarget.street}
                </p>
                <p className="text-[11px] text-[#7B6E65] dark:text-[#A99E94] tabular-nums">
                  {deleteTarget.city}
                  {deleteTarget.postalCode ? ` • ${deleteTarget.postalCode}` : ''}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed">
                Are you sure you want to delete this delivery address? You can always add it again later.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F1E2D2] dark:border-brand-darkBorder">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-brand-cream/85 dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-peach/65 hover:border-brand-orange/60 hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleConfirmDeleteAddress}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Address</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}