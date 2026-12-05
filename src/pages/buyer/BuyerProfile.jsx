import { useEffect, useState } from 'react';
import {
  Award,
  Gift,
  UserCheck,
  Lock,
  Bell,
  Tag,
  Pencil,
  Check,
  X,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function isSingleWordName(val) {
  const trimmed = String(val || '').trim();
  return /^[A-Za-z]{2,}$/.test(trimmed);
}

export default function BuyerProfile() {
  const { currency } = useTheme();
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const isAdminAccount =
    user?.role === 'admin' ||
    normalizeEmail(user?.email) === 'adminworkspace@foodordering.demo';

  const nameParts = !isAdminAccount
    ? String(user?.name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
    : [];

  const initialFirstName = !isAdminAccount
    ? user?.firstName || nameParts[0] || 'Demo'
    : 'Demo';

  const initialLastName = !isAdminAccount
    ? user?.lastName ||
      (nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Buyer')
    : 'Buyer';

  const initialOrderAlerts =
    !isAdminAccount && typeof user?.orderAlerts === 'boolean' ? user.orderAlerts : true;

  const initialPromoAlerts =
    !isAdminAccount && typeof user?.promoAlerts === 'boolean' ? user.promoAlerts : true;

  const buyerEmail =
    !isAdminAccount && String(user?.email || '').trim()
      ? String(user.email).trim()
      : 'demobuyer@foodordering.demo';

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [orderAlerts, setOrderAlerts] = useState(initialOrderAlerts);
  const [promoAlerts, setPromoAlerts] = useState(initialPromoAlerts);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isEditing) {
      setFirstName(initialFirstName);
      setLastName(initialLastName);
      setOrderAlerts(initialOrderAlerts);
      setPromoAlerts(initialPromoAlerts);
      setErrors({});
    }
  }, [initialFirstName, initialLastName, initialOrderAlerts, initialPromoAlerts, isEditing]);

  const loyaltyPoints = !isAdminAccount ? Number(user?.loyaltyPoints ?? 420) : 420;
  const tierTarget = 1000;
  const tierPercent = Math.min(100, Math.round((loyaltyPoints / tierTarget) * 100));
  const redeemableValue = (Math.floor(loyaltyPoints / 200) * 5).toFixed(2);

  const validateNameField = (field, value) => {
    const trimmed = String(value || '').trim();
    if (!trimmed) {
      return `${field === 'firstName' ? 'First name' : 'Last name'} is required.`;
    }
    if (!isSingleWordName(trimmed)) {
      return 'Must be at least 2 letters with a single word (no spaces or numbers).';
    }
    return '';
  };

  const handleStartEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setErrors({});
    setIsEditing(true);
  };

  const handleCancelEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFirstName(initialFirstName);
    setLastName(initialLastName);
    setOrderAlerts(initialOrderAlerts);
    setPromoAlerts(initialPromoAlerts);
    setErrors({});
    setIsEditing(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!isEditing) return;

    const firstErr = validateNameField('firstName', firstName);
    const lastErr = validateNameField('lastName', lastName);

    const nextErrors = {};
    if (firstErr) nextErrors.firstName = firstErr;
    if (lastErr) nextErrors.lastName = lastErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      addToast(Object.values(nextErrors)[0], 'error', {
        title: 'Check Profile Details',
        duration: 2800,
      });
      return;
    }

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();

    const hasChanges =
      cleanFirst !== initialFirstName ||
      cleanLast !== initialLastName ||
      orderAlerts !== initialOrderAlerts ||
      promoAlerts !== initialPromoAlerts;

    if (!hasChanges) {
      setErrors({});
      setIsEditing(false);
      addToast('No changes were made to your profile.', 'info', {
        title: 'View Mode',
        duration: 2000,
      });
      return;
    }

    if (typeof updateProfile === 'function') {
      updateProfile({
        firstName: cleanFirst,
        lastName: cleanLast,
        name: `${cleanFirst} ${cleanLast}`,
        orderAlerts,
        promoAlerts,
      });
    }

    setErrors({});
    setIsEditing(false);
    addToast('Your profile and notification settings have been saved.', 'success', {
      title: 'Profile Saved',
      duration: 2400,
    });
  };

  const fieldClass = (field) =>
    `w-full px-4 py-2.5 text-xs sm:text-sm rounded-2xl border transition-all duration-200 focus:outline-none ${
      !isEditing
        ? 'bg-brand-cream/55 dark:bg-brand-darkBg/65 border-[#EFE0D0] dark:border-brand-darkBorder text-brand-charcoal dark:text-white cursor-default'
        : errors[field]
        ? 'bg-white dark:bg-brand-darkBg border-red-500 ring-2 ring-red-500/20 text-brand-charcoal dark:text-white hover:border-red-600'
        : 'bg-brand-cream/65 dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white shadow-2xs hover:border-brand-orange/70 hover:bg-white dark:hover:bg-brand-darkBg/95 hover:-translate-y-0.5 hover:shadow-md focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:shadow-md'
    }`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Account Settings & Loyalty Perks</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white tracking-tight mt-0.5">
            Profile, Rewards & Notifications
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Manage account details and notification preferences for <strong>{buyerEmail}</strong>.
          </p>
        </div>
      </div>

      {/* Demo Rewards Club Banner */}
      <div className="group relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-r from-[#EA6412] via-[#DC560C] to-[#BA4306] border border-amber-200/20 shadow-[0_18px_40px_rgba(220,86,12,0.34)] hover:-translate-y-1.5 hover:border-amber-200/60 hover:ring-2 hover:ring-amber-200/60 hover:shadow-[0_28px_56px_rgba(220,86,12,0.5)] transition-all duration-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full bg-white/15 blur-xl group-hover:scale-115 transition-transform duration-500"
        />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/18 border border-white/25 backdrop-blur-xs group-hover:bg-white/25 transition-colors">
              <Award className="w-3.5 h-3.5 text-amber-200" />
              <span>Demo Rewards Club</span>
            </span>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums pt-1">
              {loyaltyPoints} pts
            </h2>

            <p className="text-xs sm:text-sm text-amber-50/95 tabular-nums">
              Earn ~10 pts per {formatPrice(1, currency)} spent • {loyaltyPoints} pts ={' '}
              <strong>${redeemableValue} off</strong>
            </p>
          </div>

          <span className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105 group-hover:bg-white group-hover:text-[#D94E07] group-hover:border-white group-hover:shadow-lg group-hover:shadow-black/20">
            <Gift className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
          </span>
        </div>

        {/* Gold Tier Progress */}
        <div className="relative z-10 mt-5 space-y-2 tabular-nums">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Gold Tier Progress</span>
            <span>
              {loyaltyPoints}/{tierTarget} pts ({tierPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div
              style={{ width: `${tierPercent}%` }}
              className="h-full rounded-full bg-white transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* Account Details & Notification Settings Card */}
      <div className="food-card p-6 sm:p-7 rounded-3xl border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:shadow-[0_16px_38px_rgba(28,24,21,0.09)] transition-all duration-200">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#F1E2D2] dark:border-brand-darkBorder">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 transition-colors hover:bg-brand-orange hover:text-white">
              <UserCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal dark:text-white">
                Account Details
              </h2>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                Personal identity and delivery alert preferences
              </p>
            </div>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-2xs transition-all duration-200 ${
              isEditing
                ? 'bg-brand-orange/15 text-brand-orange border-brand-orange/35'
                : 'bg-brand-cream/85 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] border-[#E6D2BE] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            {isEditing ? 'Editing Mode' : 'View Mode'}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} noValidate className="pt-5 space-y-5">
          {/* First Name & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
                First Name (min 2 letters, single word) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                readOnly={!isEditing}
                value={firstName}
                onChange={(e) => {
                  const val = e.target.value;
                  setFirstName(val);
                  if (errors.firstName) {
                    const err = validateNameField('firstName', val);
                    setErrors((prev) => {
                      const next = { ...prev };
                      if (err) next.firstName = err;
                      else delete next.firstName;
                      return next;
                    });
                  }
                }}
                placeholder="Demo"
                className={fieldClass('firstName')}
              />
              {errors.firstName && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.firstName}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
                Last Name (min 2 letters, single word) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                readOnly={!isEditing}
                value={lastName}
                onChange={(e) => {
                  const val = e.target.value;
                  setLastName(val);
                  if (errors.lastName) {
                    const err = validateNameField('lastName', val);
                    setErrors((prev) => {
                      const next = { ...prev };
                      if (err) next.lastName = err;
                      else delete next.lastName;
                      return next;
                    });
                  }
                }}
                placeholder="Buyer"
                className={fieldClass('lastName')}
              />
              {errors.lastName && (
                <p
                  role="alert"
                  className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 mt-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  <span>{errors.lastName}</span>
                </p>
              )}
            </div>
          </div>

          {/* Read-only Email Address */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-brand-charcoal dark:text-white mb-1.5">
              <span>Email Address</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7B6E65] dark:text-[#A99E94]">
                <Lock className="w-3 h-3" />
                <span>Read-only</span>
              </span>
            </div>
            <input
              type="email"
              readOnly
              value={buyerEmail}
              className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-2xl bg-brand-cream/55 dark:bg-brand-darkBg/65 border border-[#EFE0D0] dark:border-brand-darkBorder text-[#6E6259] dark:text-[#B8ADA3] cursor-not-allowed"
            />
          </div>

          {/* Notification Settings */}
          <div className="pt-1 space-y-2.5">
            <h3 className="text-sm font-extrabold text-brand-charcoal dark:text-white">
              Notification Settings
            </h3>

            <div className="space-y-2.5">
              <label
                className={`group/notif flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/60 hover:bg-white dark:hover:bg-brand-darkCard hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ${
                  isEditing ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0 transition-all duration-200 group-hover/notif:bg-brand-orange group-hover/notif:text-white">
                    <Bell className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5]">
                    Live kitchen & delivery progress alerts
                  </span>
                </div>

                <input
                  type="checkbox"
                  disabled={!isEditing}
                  checked={orderAlerts}
                  onChange={(e) => setOrderAlerts(e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-orange cursor-pointer disabled:cursor-default"
                />
              </label>

              <label
                className={`group/notif flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-brand-cream/65 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder shadow-2xs hover:border-brand-orange/60 hover:bg-white dark:hover:bg-brand-darkCard hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ${
                  isEditing ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 transition-all duration-200 group-hover/notif:bg-amber-500 group-hover/notif:text-white">
                    <Tag className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5]">
                    Special coupon drops & loyalty bonus updates
                  </span>
                </div>

                <input
                  type="checkbox"
                  disabled={!isEditing}
                  checked={promoAlerts}
                  onChange={(e) => setPromoAlerts(e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-orange cursor-pointer disabled:cursor-default"
                />
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold bg-brand-cream/85 dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-peach/65 hover:border-brand-orange/60 hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}