import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const DEMO_BUYER_CREDENTIALS = {
  email: 'demobuyer@foodordering.demo',
  password: 'Buyer@123',
  role: 'buyer',
};

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'adminworkspace@foodordering.demo',
  password: 'Admin@123',
  role: 'admin',
};

function normalizeEmail(val) {
  return typeof val === 'string' ? val.trim().toLowerCase() : '';
}

export default function AuthModal() {
  const {
    user,
    isAuthModalOpen,
    preferredRole,
    redirectAfterAuth,
    rememberedEmail = '',
    closeAuthModal,
    login,
    register,
    requestPasswordReset,
  } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // 'signin' | 'signup' | 'forgot'
  const [mode, setMode] = useState('signin');
  const [selectedRole, setSelectedRole] = useState('buyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resetSentTo, setResetSentTo] = useState('');

  const applySignInDefaults = (savedEmail = '') => {
    const cleanedSaved = typeof savedEmail === 'string' ? savedEmail.trim() : '';
    setEmail(cleanedSaved);
    setPassword('');
    setRememberMe(Boolean(cleanedSaved));
  };

  const applyBlankFields = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setRememberMe(false);
  };

  useEffect(() => {
    if (!isAuthModalOpen) return;

    const initialRole = preferredRole === 'admin' ? 'admin' : 'buyer';
    setSelectedRole(initialRole);
    setMode('signin');
    applySignInDefaults(rememberedEmail);
    setFullName('');
    setErrorMsg('');
    setResetSentTo('');
    setShowPassword(false);
  }, [isAuthModalOpen, preferredRole, rememberedEmail]);

  useEffect(() => {
    if (!user) {
      setPassword('');
      if (mode === 'signin') {
        const cleanedSaved = typeof rememberedEmail === 'string' ? rememberedEmail.trim() : '';
        setEmail(cleanedSaved);
        setRememberMe(Boolean(cleanedSaved));
      } else {
        applyBlankFields();
      }
    }
  }, [user, rememberedEmail, mode]);

  if (!isAuthModalOpen) return null;

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setResetSentTo('');
    setShowPassword(false);

    if (nextMode === 'signin') {
      applySignInDefaults(rememberedEmail);
    } else {
      applyBlankFields();
    }
  };

  const handleSelectDemoRole = (role) => {
    setMode('signin');
    setSelectedRole(role);
    setErrorMsg('');
    setResetSentTo('');

    if (role === 'admin') {
      setEmail(DEMO_ADMIN_CREDENTIALS.email);
      setPassword(DEMO_ADMIN_CREDENTIALS.password);
    } else {
      setEmail(DEMO_BUYER_CREDENTIALS.email);
      setPassword(DEMO_BUYER_CREDENTIALS.password);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setResetSentTo('');

    if (typeof requestPasswordReset === 'function') {
      const res = requestPasswordReset(email);
      if (!res?.ok) {
        const msg = res?.error || 'Please enter a valid email address.';
        setErrorMsg(msg);
        addToast(msg, 'error');
        return;
      }
      const targetEmail = res.email || email.trim();
      setResetSentTo(targetEmail);
      addToast(
        `Password reset instructions have been sent to ${targetEmail}. Password reset is a demo feature and no email was sent.`,
        'success',
        {
          title: 'Reset Link Sent',
          duration: 3800,
        }
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = fullName.trim().replace(/\s+/g, ' ');
    const cleanEmail = email.trim();
    const cleanPassword = password;

    if (mode === 'signup') {
      const nameParts = cleanName.split(' ').filter(Boolean);
      if (
        !cleanName ||
        nameParts.length < 2 ||
        nameParts[0].length < 2 ||
        nameParts[nameParts.length - 1].length < 2
      ) {
        const msg =
          'Please enter your full name (first and last name, at least 2 characters each).';
        setErrorMsg(msg);
        addToast(msg, 'error');
        return;
      }
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      const msg = 'Please enter a valid email address.';
      setErrorMsg(msg);
      addToast(msg, 'error');
      return;
    }

    if (!cleanPassword || cleanPassword.length < 8) {
      const msg = 'Password must be at least 8 characters.';
      setErrorMsg(msg);
      addToast(msg, 'error');
      return;
    }

    const normEmail = normalizeEmail(cleanEmail);
    const isDemoBuyer =
      normEmail === normalizeEmail(DEMO_BUYER_CREDENTIALS.email) &&
      cleanPassword === DEMO_BUYER_CREDENTIALS.password;
    const isDemoAdmin =
      normEmail === normalizeEmail(DEMO_ADMIN_CREDENTIALS.email) &&
      cleanPassword === DEMO_ADMIN_CREDENTIALS.password;

    if (
      normEmail === normalizeEmail(DEMO_ADMIN_CREDENTIALS.email) &&
      !isDemoAdmin
    ) {
      const msg = 'Incorrect password. Please try again.';
      setErrorMsg(msg);
      addToast(msg, 'error');
      return;
    }

    if (
      normEmail === normalizeEmail(DEMO_BUYER_CREDENTIALS.email) &&
      !isDemoBuyer
    ) {
      const msg = 'Incorrect password. Please try again.';
      setErrorMsg(msg);
      addToast(msg, 'error');
      return;
    }

    const resolvedRole = isDemoAdmin
      ? 'admin'
      : isDemoBuyer
      ? 'buyer'
      : selectedRole;

    if (mode === 'signup') {
      if (typeof register === 'function') {
        const res = await register({
          name: cleanName,
          email: cleanEmail,
          password: cleanPassword,
          role: selectedRole,
          rememberMe: false,
        });
        if (res && res.ok === false) {
          const msg = res.error || 'Could not create account.';
          setErrorMsg(msg);
          addToast(msg, 'error');
          return;
        }
      }
      addToast(
        `${
          selectedRole === 'admin' ? 'Admin' : 'Buyer'
        } account created. You can now sign in.`,
        'success'
      );
      applyBlankFields();
      setMode('signin');
      return;
    }

    if (typeof login === 'function') {
      const res = await login({
        email: cleanEmail,
        password: cleanPassword,
        role: resolvedRole,
        rememberMe,
      });
      if (res && res.ok === false) {
        const msg = res.error || 'Invalid email or password.';
        setErrorMsg(msg);
        addToast(msg, 'error');
        return;
      }
    }

    const destination =
      redirectAfterAuth || (resolvedRole === 'admin' ? '/admin' : '/buyer');

    setPassword('');
    addToast(
      resolvedRole === 'admin'
        ? 'Signed in to Admin Workspace.'
        : 'Signed in to Buyer Workspace.',
      'success'
    );
    closeAuthModal();
    navigate(destination);
  };

  const primaryCtaLabel =
    mode === 'signup'
      ? selectedRole === 'admin'
        ? 'Create Admin Account'
        : 'Create Buyer Account'
      : selectedRole === 'admin'
      ? 'Sign In as Admin'
      : 'Sign In as Buyer';

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={closeAuthModal}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#1A1614] text-white border border-white/12 shadow-[0_28px_70px_rgba(0,0,0,0.65)] p-6 sm:p-7 space-y-5 my-auto"
      >
        {/* Top Kicker & Close Button */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-brand-orange/15 text-amber-300 border border-brand-orange/35">
            <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
            <span>Interactive Demo Access</span>
          </span>

          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in modal"
            className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 text-[#D7CCC3] hover:text-white border border-white/12 flex items-center justify-center hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Forgot Password View */}
        {mode === 'forgot' ? (
          <div className="space-y-5">
            <div>
              <button
                type="button"
                onClick={() => handleSwitchMode('signin')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B8ADA3] hover:text-brand-orange mb-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>

              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                Reset Password
              </h2>
              <p className="text-xs sm:text-sm text-[#B8ADA3] mt-1 leading-relaxed">
                Enter your registered account email to receive a password reset link.
              </p>
            </div>

            <form onSubmit={handleForgotSubmit} noValidate autoComplete="off" className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#D7CCC3]">
                  Email Address <span className="text-brand-orange">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9E9389] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    name="forgot-password-email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg('');
                      if (resetSentTo) setResetSentTo('');
                    }}
                    placeholder="Enter your email address"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl bg-[#241E1B] border border-white/12 text-white placeholder-[#8A7C72] focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 transition-all duration-200"
                  />
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-red-500/15 border border-red-500/35 text-xs font-semibold text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {resetSentTo && (
                <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Password reset instructions have been sent to <strong>{resetSentTo}</strong>.
                    Password reset is a demo feature and no email was sent.
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-2xl text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-lg shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Send Reset Link</span>
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Sign In / Sign Up Header */}
            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                {mode === 'signin' ? 'Welcome Back' : 'Create Your Account'}
              </h2>
              <p className="text-xs sm:text-sm text-[#B8ADA3] mt-1 leading-relaxed">
                {mode === 'signin'
                  ? 'Sign in with your account or select a demo workspace role below.'
                  : 'Create a new account to access the Buyer or Admin workspace.'}
              </p>
            </div>

            {/* Sign In / Sign Up Switch */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#120F0D] border border-white/10">
              <button
                type="button"
                onClick={() => handleSwitchMode('signin')}
                className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-[#1A1614] shadow-sm'
                    : 'text-[#B8ADA3] hover:text-white'
                }`}
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={() => handleSwitchMode('signup')}
                className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-[#1A1614] shadow-sm'
                    : 'text-[#B8ADA3] hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#D7CCC3]">
                    Full Name <span className="text-brand-orange">*</span>
                  </label>
                  <input
                    type="text"
                    name="signup-full-name"
                    autoComplete="off"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 text-sm rounded-2xl bg-[#241E1B] border border-white/12 text-white placeholder-[#8A7C72] focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 transition-all duration-200"
                  />
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#D7CCC3]">
                  Email Address <span className="text-brand-orange">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9E9389] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    name={mode === 'signup' ? 'signup-email' : 'signin-email'}
                    autoComplete="off"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Enter your email address"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl bg-[#241E1B] border border-white/12 text-white placeholder-[#8A7C72] focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#D7CCC3]">
                  Password <span className="text-brand-orange">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9E9389] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name={mode === 'signup' ? 'signup-password' : 'signin-password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-2.5 text-sm rounded-2xl bg-[#241E1B] border border-white/12 text-white placeholder-[#8A7C72] focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="w-8 h-8 rounded-full text-[#9E9389] hover:text-white flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Account Role Selector (Sign Up only) */}
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#D7CCC3]">
                    Account Role <span className="text-brand-orange">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedRole('buyer')}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold border flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer ${
                        selectedRole === 'buyer'
                          ? 'bg-brand-orange/15 text-amber-200 border-brand-orange shadow-sm'
                          : 'bg-[#241E1B] text-[#D7CCC3] border-white/12 hover:border-brand-orange/55 hover:text-white'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 text-brand-orange shrink-0" />
                      <span>Buyer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedRole('admin')}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold border flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer ${
                        selectedRole === 'admin'
                          ? 'bg-brand-orange/15 text-amber-200 border-brand-orange shadow-sm'
                          : 'bg-[#241E1B] text-[#D7CCC3] border-white/12 hover:border-brand-orange/55 hover:text-white'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 text-brand-orange shrink-0" />
                      <span>Admin</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#9E9389]">
                    Demo mode: role selection is enabled to preview both dashboards.
                  </p>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-red-500/15 border border-red-500/35 text-xs font-semibold text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Remember me & Forgot password (Sign In only) */}
              {mode === 'signin' && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 text-[#D7CCC3] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded accent-brand-orange cursor-pointer"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleSwitchMode('forgot')}
                    className="font-semibold text-white underline underline-offset-4 hover:text-brand-orange transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* Primary Submit Button */}
              <button
                type="submit"
                className="w-full py-3 px-5 rounded-2xl text-sm font-extrabold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-lg shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                {primaryCtaLabel}
              </button>
            </form>

            {/* Demo Role Selectors (Sign In only) */}
            {mode === 'signin' && (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-center text-[#9E9389]">
                  Select Workspace Role
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectDemoRole('buyer')}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold border flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer ${
                      selectedRole === 'buyer'
                        ? 'bg-brand-orange/15 text-amber-200 border-brand-orange shadow-sm'
                        : 'bg-[#241E1B] text-[#D7CCC3] border-white/12 hover:border-brand-orange/55 hover:text-white'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-brand-orange shrink-0" />
                    <span>Demo Buyer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectDemoRole('admin')}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold border flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer ${
                      selectedRole === 'admin'
                        ? 'bg-brand-orange/15 text-amber-200 border-brand-orange shadow-sm'
                        : 'bg-[#241E1B] text-[#D7CCC3] border-white/12 hover:border-brand-orange/55 hover:text-white'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-brand-orange shrink-0" />
                    <span>Demo Admin</span>
                  </button>
                </div>

                <p className="text-[11px] text-center text-[#9E9389] tabular-nums">
                  Demo Buyer: <strong className="text-[#E8DFD5]">Buyer@123</strong> • Demo Admin:{' '}
                  <strong className="text-[#E8DFD5]">Admin@123</strong>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}