import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  hashPassword,
  verifyPassword,
  PBKDF2_ALGORITHM,
  PBKDF2_HASH,
  PBKDF2_ITERATIONS,
} from '../utils/passwordUtils';

const AuthContext = createContext(null);

const STORAGE_KEY = 'food_demo_user';
const LEGACY_REMEMBERED_EMAIL_KEY = 'food_demo_remembered_email';
const USERS_STORAGE_KEY = 'ofow_auth_users';
const USER_ACTIVITY_KEY = 'ofow_user_activity';

const DEMO_ACCOUNTS = {
  buyer: {
    id: 'buyer-101',
    name: 'Demo Buyer',
    firstName: 'Demo',
    lastName: 'Buyer',
    email: 'demobuyer@foodordering.demo',
    role: 'buyer',
    avatar: 'DB',
    loyaltyPoints: 420,
    demoSecret: 'Buyer@123',
  },
  admin: {
    id: 'admin-01',
    name: 'Admin Workspace',
    firstName: 'Admin',
    lastName: 'Workspace',
    email: 'adminworkspace@foodordering.demo',
    role: 'admin',
    avatar: 'AW',
    demoSecret: 'Admin@123',
  },
};

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function getInitials(name, fallback = 'FK') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase() || fallback;
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedLocal = localStorage.getItem(STORAGE_KEY);
      if (savedLocal) return JSON.parse(savedLocal);
      const savedSession = sessionStorage.getItem(STORAGE_KEY);
      return savedSession ? JSON.parse(savedSession) : null;
    } catch {
      return null;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState(() =>
    loadJson(USERS_STORAGE_KEY, [])
  );

  // Kept in memory only so page refresh always starts clean
  const [rememberedEmail, setRememberedEmail] = useState('');

  const [activityByUser, setActivityByUser] = useState(() =>
    loadJson(USER_ACTIVITY_KEY, {})
  );

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [preferredRole, setPreferredRole] = useState('buyer');
  const [redirectAfterAuth, setRedirectAfterAuth] = useState(null);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_REMEMBERED_EMAIL_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const existing = loadJson(USERS_STORAGE_KEY, []);
        const byEmail = new Map(
          existing
            .filter((u) => u && typeof u.email === 'string')
            .map((u) => [normalizeEmail(u.email), u])
        );

        let changed = false;
        for (const key of Object.keys(DEMO_ACCOUNTS)) {
          const demo = DEMO_ACCOUNTS[key];
          const norm = normalizeEmail(demo.email);
          const current = byEmail.get(norm);
          const existingDigest = current?.password || current?.hash;
          const existingSalt = current?.passwordSalt || current?.salt;
          const isValidHexDigest =
            typeof existingDigest === 'string' && /^[0-9a-fA-F]{64}$/.test(existingDigest.trim());

          const secretMatchesCurrent =
            current &&
            existingDigest &&
            existingSalt &&
            isValidHexDigest &&
            current.demoSecretVersion === demo.demoSecret &&
            (await verifyPassword(
              demo.demoSecret,
              existingDigest,
              existingSalt,
              typeof current.iterations === 'number' && current.iterations > 0
                ? current.iterations
                : PBKDF2_ITERATIONS
            ));

          if (!secretMatchesCurrent) {
            const hashed = await hashPassword(demo.demoSecret);
            byEmail.set(norm, {
              id: demo.id,
              name: demo.name,
              firstName: current?.firstName || demo.firstName,
              lastName: current?.lastName || demo.lastName,
              email: demo.email,
              role: demo.role,
              avatar: demo.avatar,
              loyaltyPoints: current?.loyaltyPoints ?? demo.loyaltyPoints ?? 0,
              orderAlerts: current?.orderAlerts ?? current?.notifyOrders ?? true,
              promoAlerts: current?.promoAlerts ?? current?.notifyPromos ?? true,
              notifyOrders: current?.notifyOrders ?? current?.orderAlerts ?? true,
              notifyPromos: current?.notifyPromos ?? current?.promoAlerts ?? true,
              passwordSalt: hashed.salt,
              password: hashed.hash,
              algorithm: hashed.algorithm,
              digest: hashed.digest,
              iterations: hashed.iterations,
              demoSecretVersion: demo.demoSecret,
              createdAt: current?.createdAt || new Date().toISOString(),
            });
            changed = true;
          }
        }

        if (active && changed) {
          const merged = Array.from(byEmail.values());
          setRegisteredUsers(merged);
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
        }
      } catch {
        // Ignore initialization error if crypto unavailable
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(registeredUsers));
    } catch {
      // Ignore storage errors
    }
  }, [registeredUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(USER_ACTIVITY_KEY, JSON.stringify(activityByUser));
    } catch {
      // Ignore storage errors
    }
  }, [activityByUser]);

  useEffect(() => {
    try {
      if (user) {
        const ordersFlag = Boolean(user.orderAlerts ?? user.notifyOrders ?? true);
        const promosFlag = Boolean(user.promoAlerts ?? user.notifyPromos ?? true);
        const sessionPayload = {
          id: user.id,
          name: user.name,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          loyaltyPoints: user.loyaltyPoints ?? 0,
          orderAlerts: ordersFlag,
          promoAlerts: promosFlag,
          notifyOrders: ordersFlag,
          notifyPromos: promosFlag,
          rememberMe: Boolean(user.rememberMe),
        };
        if (user.rememberMe) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionPayload));
          sessionStorage.removeItem(STORAGE_KEY);
        } else {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionPayload));
          localStorage.removeItem(STORAGE_KEY);
        }
      } else {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [user]);

  const recordUserActivityForEmail = (targetEmail, action) => {
    const norm = normalizeEmail(targetEmail);
    if (!norm || !action) return;
    const timestamp = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const entry = {
      id: `uact-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      time: `Today, ${timestamp}`,
      createdAt: new Date().toISOString(),
    };
    setActivityByUser((prev) => {
      const prevList = Array.isArray(prev[norm]) ? prev[norm] : [];
      return {
        ...prev,
        [norm]: [entry, ...prevList.slice(0, 29)],
      };
    });
  };

  const recordUserActivity = (action) => {
    if (!user?.email) return;
    recordUserActivityForEmail(user.email, action);
  };

  const awardLoyaltyPoints = (pointsToAdd, reason = 'Earned loyalty reward points') => {
    const delta = Number(pointsToAdd) || 0;
    if (!user?.email || delta === 0) return;

    const norm = normalizeEmail(user.email);
    const currentPoints = Number(user.loyaltyPoints ?? 0);
    const nextPoints = Math.max(0, currentPoints + delta);

    setUser((prev) =>
      prev
        ? {
            ...prev,
            loyaltyPoints: nextPoints,
          }
        : prev
    );

    setRegisteredUsers((prev) =>
      prev.map((acc) =>
        normalizeEmail(acc.email) === norm
          ? {
              ...acc,
              loyaltyPoints: nextPoints,
            }
          : acc
      )
    );

    recordUserActivityForEmail(
      user.email,
      `${reason} (${delta > 0 ? `+${delta}` : delta} pts)`
    );
  };

  const findAccountByEmail = (email) => {
    const norm = normalizeEmail(email);
    if (!norm) return null;
    const fromState = registeredUsers.find((u) => normalizeEmail(u.email) === norm);
    if (fromState) return fromState;
    const fromStorage = loadJson(USERS_STORAGE_KEY, []);
    return (
      (Array.isArray(fromStorage) ? fromStorage : []).find(
        (u) => normalizeEmail(u.email) === norm
      ) || null
    );
  };

  const checkEmailExists = (email) => Boolean(findAccountByEmail(email));

  const openAuthModal = (role = 'buyer', redirectPath = null) => {
    setPreferredRole(role);
    setRedirectAfterAuth(redirectPath);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setRedirectAfterAuth(null);
  };

  const login = async ({ email, password, role, rememberMe = false }) => {
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const normEmail = normalizeEmail(cleanEmail);

    if (!cleanEmail) {
      return { ok: false, field: 'email', error: 'Email address is required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return { ok: false, field: 'email', error: 'Please enter a valid email address.' };
    }
    if (!password || !password.trim()) {
      return { ok: false, field: 'password', error: 'Password is required.' };
    }
    if (password.length < 8) {
      return {
        ok: false,
        field: 'password',
        error: 'Password must be at least 8 characters.',
      };
    }

    const account = findAccountByEmail(normEmail);
    if (!account) {
      return {
        ok: false,
        field: 'email',
        error: 'No account found with this email address.',
      };
    }

    const storedPasswordDigest = account.password || account.hash;
    const storedPasswordSalt = account.passwordSalt || account.salt;

    if (!storedPasswordDigest || !storedPasswordSalt) {
      return {
        ok: false,
        field: 'password',
        error: 'Stored credentials are not in a valid hashed format. Please register again.',
      };
    }

    const iterations =
      typeof account.iterations === 'number' && account.iterations > 0
        ? account.iterations
        : PBKDF2_ITERATIONS;

    const isValid = await verifyPassword(
      password,
      storedPasswordDigest,
      storedPasswordSalt,
      iterations
    );
    if (!isValid) {
      return {
        ok: false,
        field: 'password',
        error: 'Incorrect password. Please try again.',
      };
    }

    const activeRole = role || account.role || 'buyer';
    const shouldRemember = Boolean(rememberMe);
    const ordersFlag = Boolean(account.orderAlerts ?? account.notifyOrders ?? true);
    const promosFlag = Boolean(account.promoAlerts ?? account.notifyPromos ?? true);

    const sessionUser = {
      id: account.id,
      name: account.name,
      firstName: account.firstName,
      lastName: account.lastName,
      email: account.email,
      role: activeRole,
      avatar: account.avatar || getInitials(account.name),
      loyaltyPoints: account.loyaltyPoints ?? 420,
      orderAlerts: ordersFlag,
      promoAlerts: promosFlag,
      notifyOrders: ordersFlag,
      notifyPromos: promosFlag,
      rememberMe: shouldRemember,
    };

    setRememberedEmail(shouldRemember ? account.email : '');
    setUser(sessionUser);
    setIsAuthModalOpen(false);
    recordUserActivityForEmail(
      account.email,
      `Signed in to ${activeRole === 'admin' ? 'Admin' : 'Buyer'} workspace`
    );

    return { ok: true };
  };

  const register = async ({ name, email, password, role }) => {
    const cleanName = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const normEmail = normalizeEmail(cleanEmail);

    if (!cleanName) {
      return { ok: false, field: 'name', error: 'Full name is required.' };
    }
    const nameParts = cleanName.split(' ').filter(Boolean);
    if (nameParts.length < 2) {
      return {
        ok: false,
        field: 'name',
        error: 'Please enter both first name and last name (at least 2 characters each).',
      };
    }
    if (nameParts[0].length < 2) {
      return {
        ok: false,
        field: 'name',
        error: 'First name must be at least 2 characters.',
      };
    }
    if (nameParts[nameParts.length - 1].length < 2) {
      return {
        ok: false,
        field: 'name',
        error: 'Last name must be at least 2 characters.',
      };
    }

    if (!cleanEmail) {
      return { ok: false, field: 'email', error: 'Email address is required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return { ok: false, field: 'email', error: 'Please enter a valid email address.' };
    }
    if (checkEmailExists(normEmail)) {
      return {
        ok: false,
        field: 'email',
        error: 'An account with this email address already exists.',
      };
    }

    if (!password || !password.trim()) {
      return { ok: false, field: 'password', error: 'Password is required.' };
    }
    if (password.length < 8) {
      return {
        ok: false,
        field: 'password',
        error: 'Password must be at least 8 characters.',
      };
    }

    const hashed = await hashPassword(password);
    const activeRole = role || 'buyer';
    const initials = getInitials(cleanName);

    const newAccount = {
      id: `${activeRole}-${Date.now()}`,
      name: cleanName,
      firstName: nameParts[0],
      lastName: nameParts.slice(1).join(' '),
      email: cleanEmail,
      role: activeRole,
      avatar: initials,
      loyaltyPoints: activeRole === 'buyer' ? 200 : 0,
      orderAlerts: true,
      promoAlerts: false,
      notifyOrders: true,
      notifyPromos: false,
      passwordSalt: hashed.salt,
      password: hashed.hash,
      algorithm: hashed.algorithm || PBKDF2_ALGORITHM,
      digest: hashed.digest || PBKDF2_HASH,
      iterations: hashed.iterations || PBKDF2_ITERATIONS,
      createdAt: new Date().toISOString(),
    };

    setRegisteredUsers((prev) => {
      const nextList = [newAccount, ...prev];
      try {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
      return nextList;
    });

    recordUserActivityForEmail(cleanEmail, 'Registered new account');

    return { ok: true, email: cleanEmail };
  };

  const requestPasswordReset = (email) => {
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const normEmail = normalizeEmail(cleanEmail);

    if (!cleanEmail) {
      return { ok: false, error: 'Email address is required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!checkEmailExists(normEmail)) {
      return { ok: false, error: 'No account found with this email address.' };
    }

    recordUserActivityForEmail(cleanEmail, 'Requested password reset link (Demo)');
    return { ok: true, email: cleanEmail };
  };

  const updateProfile = ({
    name,
    firstName,
    lastName,
    orderAlerts,
    promoAlerts,
    notifyOrders,
    notifyPromos,
  }) => {
    if (!user?.email) return;
    const norm = normalizeEmail(user.email);
    const updatedName =
      typeof name === 'string' && name.trim()
        ? name.trim()
        : `${firstName || ''} ${lastName || ''}`.trim() || user.name;
    const updatedAvatar = getInitials(updatedName, user.avatar || 'FK');
    const nextOrders = Boolean(orderAlerts ?? notifyOrders ?? user.orderAlerts ?? true);
    const nextPromos = Boolean(promoAlerts ?? notifyPromos ?? user.promoAlerts ?? true);

    setUser((prev) =>
      prev
        ? {
            ...prev,
            name: updatedName,
            firstName: firstName ?? prev.firstName,
            lastName: lastName ?? prev.lastName,
            avatar: updatedAvatar,
            orderAlerts: nextOrders,
            promoAlerts: nextPromos,
            notifyOrders: nextOrders,
            notifyPromos: nextPromos,
          }
        : prev
    );

    setRegisteredUsers((prev) =>
      prev.map((acc) =>
        normalizeEmail(acc.email) === norm
          ? {
              ...acc,
              name: updatedName,
              firstName: firstName ?? acc.firstName,
              lastName: lastName ?? acc.lastName,
              avatar: updatedAvatar,
              orderAlerts: nextOrders,
              promoAlerts: nextPromos,
              notifyOrders: nextOrders,
              notifyPromos: nextPromos,
            }
          : acc
      )
    );
  };

  const switchRole = (targetRole) => {
    const nextRole = targetRole === 'admin' ? 'admin' : 'buyer';
    const demo = DEMO_ACCOUNTS[nextRole];
    const shouldRemember = Boolean(user?.rememberMe);

    const currentMatchesRole = user?.role === nextRole;
    const isAdminUser =
      user?.role === 'admin' ||
      normalizeEmail(user?.email) === normalizeEmail(DEMO_ACCOUNTS.admin.email);

    const nextUser =
      currentMatchesRole && (!isAdminUser || nextRole === 'admin')
        ? { ...user, role: nextRole }
        : {
            id: demo.id,
            name: demo.name,
            firstName: demo.firstName,
            lastName: demo.lastName,
            email: demo.email,
            role: demo.role,
            avatar: demo.avatar,
            loyaltyPoints: demo.loyaltyPoints ?? 420,
            orderAlerts: true,
            promoAlerts: true,
            notifyOrders: true,
            notifyPromos: true,
            rememberMe: shouldRemember,
          };

    setUser(nextUser);
    recordUserActivityForEmail(
      nextUser.email,
      `Switched workspace view to ${nextRole === 'admin' ? 'Admin' : 'Buyer'}`
    );
  };

  const logout = () => {
    const shouldKeepEmail = Boolean(user?.rememberMe);
    const currentEmail = user?.email ? user.email.trim() : '';

    if (currentEmail) {
      recordUserActivityForEmail(currentEmail, 'Signed out of session');
    }

    setRememberedEmail(shouldKeepEmail && currentEmail ? currentEmail : '');
    setUser(null);
    setRedirectAfterAuth(null);
    window.dispatchEvent(new Event('ofow-logout'));
  };

  const currentUserKey = normalizeEmail(user?.email);
  const userActivity = currentUserKey ? activityByUser[currentUserKey] || [] : [];

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'guest',
        isAuthenticated: Boolean(user),
        registeredUsers,
        rememberedEmail,
        userActivity,
        isAuthModalOpen,
        preferredRole,
        redirectAfterAuth,
        openAuthModal,
        closeAuthModal,
        checkEmailExists,
        login,
        register,
        requestPasswordReset,
        updateProfile,
        switchRole,
        awardLoyaltyPoints,
        recordUserActivity,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
