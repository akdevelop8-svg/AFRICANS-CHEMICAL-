import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  loadStore,
  saveStore,
  trackWebsiteEvent,
} from '../services/dataService';
import type { AppRole, CustomerProfile } from '../types/domain';
import { resolvePostLoginDestination } from '../utils/rbac';
import {
  validateCustomerRegistration,
  validateStrongPassword,
} from '../utils/validation';

export interface AuthSessionUser {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: AppRole;
  mode: 'supabase' | 'preview';
}

export interface UnifiedSignInResult {
  ok: boolean;
  accountKind: 'STAFF' | 'CUSTOMER' | null;
  redirectTo: string | null;
}

interface AuthContextValue {
  user: AuthSessionUser | null;
  customer: CustomerProfile | null;
  loading: boolean;
  authError: string | null;
  authMessage: string | null;
  customerError: string | null;
  signInUnified: (
    identifier: string,
    password: string,
    rememberSession: boolean,
    nextPath?: string | null,
  ) => Promise<UnifiedSignInResult>;
  requestPasswordReset: (identifier: string) => Promise<boolean>;
  hasPreviewOwnerCredential: () => boolean;
  provisionPreviewOwner: (password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  registerCustomer: (input: {
    fullName: string;
    email: string;
    phone: string;
    organization: string;
    password: string;
  }) => Promise<boolean>;
  signOutCustomer: () => Promise<void>;
  clearAuthNotices: () => void;
}

const CUSTOMER_SESSION_KEY = 'ac_customer_session_id';
const STAFF_SESSION_KEY = 'ac_staff_session_id';
const CREDENTIAL_DIGESTS_KEY = 'ac_preview_cred_digests_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

async function digestPassword(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(`ac_v1:${raw}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readCredentialDigests(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CREDENTIAL_DIGESTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeCredentialDigest(accountId: string, hash: string): void {
  const current = readCredentialDigests();
  current[accountId] = hash;
  localStorage.setItem(CREDENTIAL_DIGESTS_KEY, JSON.stringify(current));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [customerError, setCustomerError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const store = loadStore();
      const savedStaffId =
        sessionStorage.getItem(STAFF_SESSION_KEY) ||
        localStorage.getItem(STAFF_SESSION_KEY);
      if (savedStaffId) {
        const matchedStaff = store.staffUsers.find(
          (s) => s.id === savedStaffId && s.isActive,
        );
        if (matchedStaff) {
          setUser({
            id: matchedStaff.id,
            email: matchedStaff.email,
            username: matchedStaff.username,
            fullName: matchedStaff.fullName,
            role: matchedStaff.role,
            mode: 'preview',
          });
        }
      }

      const savedCustomerId =
        sessionStorage.getItem(CUSTOMER_SESSION_KEY) ||
        localStorage.getItem(CUSTOMER_SESSION_KEY);
      if (savedCustomerId) {
        const found = store.customerProfiles.find(
          (c) => c.id === savedCustomerId && c.accountStatus === 'ACTIVE',
        );
        if (found) setCustomer(found);
      }

      setLoading(false);
      return;
    }

    let mounted = true;

    const syncSupabaseSession = async (userId: string, email: string) => {
      const [{ data: profile }, { data: roleRow }, { data: custRow }] =
        await Promise.all([
          supabase!
            .from('profiles')
            .select('full_name, username, is_active')
            .eq('id', userId)
            .maybeSingle(),
          supabase!
            .from('user_roles')
            .select('role')
            .eq('user_id', userId)
            .maybeSingle(),
          supabase!
            .from('customer_profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle(),
        ]);

      if (!mounted) return;

      if (roleRow?.role) {
        if (profile && profile.is_active === false) {
          await supabase!.auth.signOut();
          setUser(null);
          setAuthError('Account is deactivated. Contact AFRICANS CHEMICAL.');
          return;
        }
        setUser({
          id: userId,
          email,
          username: profile?.username || email,
          fullName: profile?.full_name || 'AFRICANS CHEMICAL',
          role: roleRow.role as AppRole,
          mode: 'supabase',
        });
        setCustomer(null);
        return;
      }

      if (custRow) {
        if (custRow.account_status === 'SUSPENDED') {
          await supabase!.auth.signOut();
          setCustomer(null);
          setCustomerError('Customer account is suspended.');
          return;
        }
        setUser(null);
        setCustomer({
          id: custRow.id,
          fullName: custRow.full_name,
          email: custRow.email,
          phone: custRow.phone,
          organization: custRow.organization || '',
          accountStatus: custRow.account_status,
          createdAt: custRow.created_at,
        });
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        void syncSupabaseSession(
          data.session.user.id,
          data.session.user.email || '',
        ).finally(() => mounted && setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        void syncSupabaseSession(session.user.id, session.user.email || '');
      } else {
        setUser(null);
        setCustomer(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const clearAuthNotices = () => {
    setAuthError(null);
    setAuthMessage(null);
    setCustomerError(null);
  };

  const resolveLoginEmail = async (identifier: string): Promise<string> => {
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) return trimmed.toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('resolve_login_email', {
        p_identifier: trimmed,
      });
      if (!error && typeof data === 'string' && data.includes('@')) {
        return data.toLowerCase();
      }
      const { data: fallbackData, error: fallbackErr } = await supabase.rpc(
        'resolve_staff_login_email',
        { p_identifier: trimmed },
      );
      if (
        !fallbackErr &&
        typeof fallbackData === 'string' &&
        fallbackData.includes('@')
      ) {
        return fallbackData.toLowerCase();
      }
    }

    const store = loadStore();
    const matched = store.staffUsers.find(
      (u) => u.username.toLowerCase() === trimmed.toLowerCase(),
    );
    return matched ? matched.email.toLowerCase() : trimmed.toLowerCase();
  };

  const signInUnified = async (
    identifier: string,
    password: string,
    rememberSession: boolean,
    nextPath?: string | null,
  ): Promise<UnifiedSignInResult> => {
    setAuthError(null);
    setAuthMessage(null);
    setCustomerError(null);

    const trimmed = identifier.trim();
    if (!trimmed || !password) {
      setAuthError('Email or username and password are required.');
      return { ok: false, accountKind: null, redirectTo: null };
    }

    if (isSupabaseConfigured && supabase) {
      setLoading(true);
      try {
        const resolvedEmail = await resolveLoginEmail(trimmed);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: resolvedEmail,
          password,
        });

        if (error || !data.user) {
          setAuthError(error?.message || 'Invalid email/username or password.');
          setLoading(false);
          return { ok: false, accountKind: null, redirectTo: null };
        }

        const [{ data: roleRow }, { data: profileRow }, { data: custRow }] =
          await Promise.all([
            supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', data.user.id)
              .maybeSingle(),
            supabase
              .from('profiles')
              .select('full_name, username, is_active')
              .eq('id', data.user.id)
              .maybeSingle(),
            supabase
              .from('customer_profiles')
              .select('*')
              .eq('id', data.user.id)
              .maybeSingle(),
          ]);

        if (roleRow?.role) {
          if (profileRow && profileRow.is_active === false) {
            await supabase.auth.signOut();
            setAuthError('This staff account has been deactivated.');
            setLoading(false);
            return { ok: false, accountKind: null, redirectTo: null };
          }

          setUser({
            id: data.user.id,
            email: data.user.email || resolvedEmail,
            username: profileRow?.username || resolvedEmail,
            fullName: profileRow?.full_name || 'AFRICANS CHEMICAL',
            role: roleRow.role as AppRole,
            mode: 'supabase',
          });
          setCustomer(null);
          setLoading(false);
          const dest = resolvePostLoginDestination('STAFF', nextPath);
          return { ok: true, accountKind: 'STAFF', redirectTo: dest };
        }

        if (custRow) {
          if (custRow.account_status === 'SUSPENDED') {
            await supabase.auth.signOut();
            setAuthError('Your customer account is currently suspended.');
            setLoading(false);
            return { ok: false, accountKind: null, redirectTo: null };
          }
          setUser(null);
          setCustomer({
            id: custRow.id,
            fullName: custRow.full_name,
            email: custRow.email,
            phone: custRow.phone,
            organization: custRow.organization || '',
            accountStatus: custRow.account_status,
            createdAt: custRow.created_at,
          });
          void trackWebsiteEvent('customer_login', '/login', custRow.id);
          setLoading(false);
          const dest = resolvePostLoginDestination('CUSTOMER', nextPath);
          return { ok: true, accountKind: 'CUSTOMER', redirectTo: dest };
        }

        await supabase.auth.signOut();
        setAuthError('No profile found for this account.');
        setLoading(false);
        return { ok: false, accountKind: null, redirectTo: null };
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
        setLoading(false);
        return { ok: false, accountKind: null, redirectTo: null };
      }
    }

    // Local preview mode verification using hashed digests (no hardcoded passwords in source)
    const store = loadStore();
    const digests = readCredentialDigests();
    const enteredHash = await digestPassword(password);
    const normalizedId = trimmed.toLowerCase();

    const matchedStaff = store.staffUsers.find(
      (s) =>
        s.email.toLowerCase() === normalizedId ||
        s.username.toLowerCase() === normalizedId,
    );

    if (matchedStaff) {
      if (!matchedStaff.isActive) {
        setAuthError('This staff account is deactivated.');
        return { ok: false, accountKind: null, redirectTo: null };
      }
      const savedHash = digests[matchedStaff.id];
      if (!savedHash) {
        setAuthError(
          'Initial owner password has not been configured yet. Use First-Time Owner Setup below.',
        );
        return { ok: false, accountKind: null, redirectTo: null };
      }
      if (savedHash !== enteredHash) {
        setAuthError('Invalid email/username or password.');
        return { ok: false, accountKind: null, redirectTo: null };
      }

      const sessionUser: AuthSessionUser = {
        id: matchedStaff.id,
        email: matchedStaff.email,
        username: matchedStaff.username,
        fullName: matchedStaff.fullName,
        role: matchedStaff.role,
        mode: 'preview',
      };
      setUser(sessionUser);
      setCustomer(null);
      localStorage.removeItem(CUSTOMER_SESSION_KEY);
      sessionStorage.removeItem(CUSTOMER_SESSION_KEY);
      if (rememberSession) {
        localStorage.setItem(STAFF_SESSION_KEY, matchedStaff.id);
        sessionStorage.removeItem(STAFF_SESSION_KEY);
      } else {
        sessionStorage.setItem(STAFF_SESSION_KEY, matchedStaff.id);
        localStorage.removeItem(STAFF_SESSION_KEY);
      }
      const dest = resolvePostLoginDestination('STAFF', nextPath);
      return { ok: true, accountKind: 'STAFF', redirectTo: dest };
    }

    const matchedCustomer = store.customerProfiles.find(
      (c) => c.email.toLowerCase() === normalizedId,
    );
    if (!matchedCustomer) {
      setAuthError('Invalid email/username or password.');
      return { ok: false, accountKind: null, redirectTo: null };
    }
    if (matchedCustomer.accountStatus === 'SUSPENDED') {
      setAuthError('This customer account is currently suspended.');
      return { ok: false, accountKind: null, redirectTo: null };
    }
    const custHash = digests[matchedCustomer.id];
    if (custHash && custHash !== enteredHash) {
      setAuthError('Invalid email/username or password.');
      return { ok: false, accountKind: null, redirectTo: null };
    }

    setUser(null);
    setCustomer(matchedCustomer);
    localStorage.removeItem(STAFF_SESSION_KEY);
    sessionStorage.removeItem(STAFF_SESSION_KEY);
    if (rememberSession) {
      localStorage.setItem(CUSTOMER_SESSION_KEY, matchedCustomer.id);
    } else {
      sessionStorage.setItem(CUSTOMER_SESSION_KEY, matchedCustomer.id);
    }
    void trackWebsiteEvent('customer_login', '/login', matchedCustomer.id);

    const dest = resolvePostLoginDestination('CUSTOMER', nextPath);
    return { ok: true, accountKind: 'CUSTOMER', redirectTo: dest };
  };

  const hasPreviewOwnerCredential = (): boolean => {
    if (isSupabaseConfigured) return true;
    const store = loadStore();
    const owner = store.staffUsers.find((u) => u.role === 'OWNER');
    if (!owner) return false;
    const digests = readCredentialDigests();
    return Boolean(digests[owner.id]);
  };

  const provisionPreviewOwner = async (password: string): Promise<boolean> => {
    setAuthError(null);
    setAuthMessage(null);
    if (isSupabaseConfigured) {
      setAuthError('Provision the owner account directly inside Supabase Auth.');
      return false;
    }
    const pwError = validateStrongPassword(password);
    if (pwError) {
      setAuthError(pwError);
      return false;
    }
    const store = loadStore();
    const owner = store.staffUsers.find((u) => u.role === 'OWNER');
    if (!owner) {
      setAuthError('Owner profile record not found.');
      return false;
    }
    const hash = await digestPassword(password);
    writeCredentialDigest(owner.id, hash);
    setAuthMessage(
      'Owner password configured for AFRICANS CHEMICAL. You can now sign in with username "AFRICANS CHEMICAL" and your password.',
    );
    return true;
  };

  const requestPasswordReset = async (identifier: string): Promise<boolean> => {
    setAuthError(null);
    setAuthMessage(null);
    if (!identifier.trim()) {
      setAuthError('Enter your email or username first.');
      return false;
    }
    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        'Password reset emails require an active Supabase connection.',
      );
      return false;
    }
    const resolvedEmail = await resolveLoginEmail(identifier);
    if (!resolvedEmail.includes('@')) {
      setAuthError('Could not find a registered email for that username.');
      return false;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(resolvedEmail, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) {
      setAuthError(error.message);
      return false;
    }
    setAuthMessage(
      `Password reset instructions sent to ${resolvedEmail}. Check your inbox.`,
    );
    return true;
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(STAFF_SESSION_KEY);
    sessionStorage.removeItem(STAFF_SESSION_KEY);
    setUser(null);
    setAuthError(null);
    setAuthMessage(null);
  };

  const registerCustomer = async (input: {
    fullName: string;
    email: string;
    phone: string;
    organization: string;
    password: string;
  }): Promise<boolean> => {
    setCustomerError(null);
    const errors = validateCustomerRegistration(input);
    const errorList = Object.values(errors);
    if (errorList.length > 0) {
      setCustomerError(errorList[0] || 'Please check your registration details.');
      return false;
    }

    const normalizedEmail = input.email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: input.password,
        options: {
          data: {
            account_type: 'customer',
            full_name: input.fullName.trim(),
            phone: input.phone.trim(),
            organization: input.organization.trim(),
          },
        },
      });
      if (error || !data.user) {
        setCustomerError(error?.message || 'Registration failed.');
        return false;
      }

      // Supabase creates the customer_profiles row from trusted Auth metadata
      // in migration 010. Do not fake an authenticated client session.
      if (!data.session) {
        setCustomerError(
          'Instant registration is not enabled in Supabase yet. Turn OFF Authentication > Sign In / Providers > Email > Confirm email, then register again. No Admin approval or OAuth provider is used.',
        );
        return false;
      }

      const created: CustomerProfile = {
        id: data.user.id,
        fullName: input.fullName.trim(),
        email: normalizedEmail,
        phone: input.phone.trim(),
        organization: input.organization.trim(),
        accountStatus: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };
      const store = loadStore();
      store.customerProfiles = [created, ...store.customerProfiles];
      saveStore(store);
      setCustomer(created);
      void trackWebsiteEvent('customer_register', '/register', created.id);
      return true;
    }

    const store = loadStore();
    if (
      store.customerProfiles.some(
        (c) => c.email.toLowerCase() === normalizedEmail,
      )
    ) {
      setCustomerError('An account with this email already exists.');
      return false;
    }

    const created: CustomerProfile = {
      id: `cust-${Date.now()}`,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      organization: input.organization.trim(),
      accountStatus: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    const pwHash = await digestPassword(input.password);
    writeCredentialDigest(created.id, pwHash);

    store.customerProfiles = [created, ...store.customerProfiles];
    saveStore(store);
    setUser(null);
    setCustomer(created);
    localStorage.setItem(CUSTOMER_SESSION_KEY, created.id);
    void trackWebsiteEvent('customer_register', '/register', created.id);
    return true;
  };

  const signOutCustomer = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(CUSTOMER_SESSION_KEY);
    sessionStorage.removeItem(CUSTOMER_SESSION_KEY);
    setCustomer(null);
    setCustomerError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        customer,
        loading,
        authError,
        authMessage,
        customerError,
        signInUnified,
        requestPasswordReset,
        hasPreviewOwnerCredential,
        provisionPreviewOwner,
        signOut,
        registerCustomer,
        signOutCustomer,
        clearAuthNotices,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
