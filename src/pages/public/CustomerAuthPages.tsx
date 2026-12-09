import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  PackageCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { fetchCustomerEquipmentOrders, loadStore, submitCustomerFeedback } from '../../services/dataService';
import type { EquipmentOrder } from '../../types/domain';

export function LoginPage() {
  const {
    user,
    customer,
    authError,
    authMessage,
    signInUnified,
    hasPreviewOwnerCredential,
    provisionPreviewOwner,
    clearAuthNotices,
  } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextPath = params.get('next');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showOwnerSetup, setShowOwnerSetup] = useState(false);
  const [setupPassword, setSetupPassword] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);
  const needsPreviewOwnerSetup = !isSupabaseConfigured && !hasPreviewOwnerCredential();

  useEffect(() => {
    clearAuthNotices();
  }, []);

  useEffect(() => {
    if (user) {
      navigate('/admin', { replace: true });
    } else if (customer) {
      
      navigate(nextPath && !nextPath.startsWith('/admin') ? nextPath : '/account', {
        replace: true,
      });
    }
  }, [user, customer, navigate, nextPath]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await signInUnified(
      identifier,
      password,
      rememberSession,
      nextPath,
    );
    setSubmitting(false);

    if (res.ok && res.redirectTo) {
      if (res.accountKind === 'CUSTOMER') {
        
      }
      navigate(res.redirectTo, { replace: true });
    }
  };

  const handleProvisionOwner = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await provisionPreviewOwner(setupPassword);
    if (ok) {
      setShowOwnerSetup(false);
      setSetupPassword('');
      setIdentifier('AFRICANS CHEMICAL');
    }
  };

  return (
    <div className="bg-slate-50 py-14 dark:bg-slate-950">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            {t.commerce.loginTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {t.commerce.loginSubtitle}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
            >
              {authError}
            </div>
          )}

          {authMessage && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-brand-green-500/30 bg-brand-green-50 p-3 text-xs text-brand-green-700 dark:border-brand-green-600/40 dark:bg-brand-green-700/15 dark:text-brand-green-400"
            >
              {authMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="unified-identifier"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {t.admin.identifierLabel}
              </label>
              <input
                id="unified-identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@company.com or username"
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-brand-green-500"
              />
            </div>

            <div>
              <label
                htmlFor="unified-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {t.admin.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="unified-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-brand-green-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-navy-900 dark:accent-brand-green-600"
                />
                <span>{t.admin.rememberLabel}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] w-full rounded-lg bg-navy-900 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
            >
              {submitting ? '...' : t.admin.signInBtn}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
            {language === 'am' ? 'አዲስ ደንበኛ ነዎት? ' : 'New customer? '}
            <Link
              to={`/register${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
              className="font-semibold text-brand-green-700 hover:underline dark:text-brand-green-400"
            >
              {t.commerce.registerTitle}
            </Link>
          </div>

          {/* Initial Owner Password Provisioning (ONLY visible in local preview before initial setup) */}
          {needsPreviewOwnerSetup && (
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              {!showOwnerSetup ? (
                <button
                  type="button"
                  onClick={() => setShowOwnerSetup(true)}
                  className="flex w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>First-time owner setup (AFRICANS CHEMICAL)</span>
                </button>
              ) : (
                <form
                  onSubmit={handleProvisionOwner}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60"
                >
                  <p className="text-xs font-semibold text-navy-900 dark:text-white">
                    Set strong owner password for AFRICANS CHEMICAL
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Minimum 10 characters with uppercase, lowercase, and a number.
                  </p>
                  <div className="relative">
                    <input
                      type={showSetupPassword ? 'text' : 'password'}
                      required
                      value={setupPassword}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder="Create owner password"
                      className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white pl-3 pr-9 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSetupPassword((p) => !p)}
                      aria-label="Toggle setup password"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showSetupPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="min-h-[36px] flex-1 rounded-lg bg-brand-green-600 text-xs font-semibold text-white hover:bg-brand-green-700"
                    >
                      Save Owner Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOwnerSetup(false)}
                      className="min-h-[36px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-600 dark:border-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CustomerRegisterPage() {
  const { registerCustomer, customerError } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextPath = params.get('next');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await registerCustomer({
      fullName,
      email,
      phone,
      organization,
      password,
    });
    if (ok) {
      
      navigate(nextPath && !nextPath.startsWith('/admin') ? nextPath : '/account', {
        replace: true,
      });
    }
  };

  return (
    <div className="bg-slate-50 py-14 dark:bg-slate-950">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            {t.commerce.registerTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Register to place and track permitted equipment orders.
          </p>

          {customerError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
            >
              {customerError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-fullname"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Full Name *
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="reg-email"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Email *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="reg-phone"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Phone *
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 9..."
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="reg-org"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Company / Organization (Optional)
              </label>
              <input
                id="reg-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="reg-password"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Password (min 8 characters) *
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] w-full rounded-lg bg-brand-green-600 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700"
            >
              {t.commerce.registerTitle}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
            Already registered?{' '}
            <Link
              to={`/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
              className="font-semibold text-navy-800 hover:underline dark:text-sky-300"
            >
              {t.commerce.loginTitle}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CustomerAccountPage() {
  const { customer, signOutCustomer } = useAuth();
  const { language, t } = useLanguage();
  const [orders, setOrders] = useState<EquipmentOrder[]>([]);
  const [feedbackBody, setFeedbackBody] = useState('');
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);

  useEffect(() => {
    if (!customer) {
      setOrders([]);
      return;
    }
    let active = true;
    const refreshOrders = async () => {
      try {
        const latest = await fetchCustomerEquipmentOrders(customer.id);
        if (active) setOrders(latest);
      } catch (error) {
        console.error('Unable to refresh customer orders:', error);
      }
    };
    void refreshOrders();
    const timer = window.setInterval(() => void refreshOrders(), 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, [customer?.id]);

  const handleFeedbackSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!customer) return;
    setFeedbackError(null);
    setFeedbackSent(false);
    setFeedbackSending(true);
    try {
      await submitCustomerFeedback({
        customerId: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        body: feedbackBody,
      });
      setFeedbackBody('');
      setFeedbackSent(true);
    } catch (error) {
      setFeedbackError(error instanceof Error ? error.message : 'Unable to send feedback.');
    } finally {
      setFeedbackSending(false);
    }
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">{t.commerce.accountTitle}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Please sign in to inspect your profile and equipment orders.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="inline-flex min-h-[42px] items-center rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white dark:bg-brand-green-600">{t.commerce.loginTitle}</Link>
          <Link to="/register" className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-200 px-5 text-sm font-semibold text-navy-900 dark:border-slate-700 dark:text-white">{t.commerce.registerTitle}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-12 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div><h1 className="font-display text-3xl font-bold">{t.commerce.accountTitle}</h1><p className="mt-1 text-sm text-slate-300">{customer.email}</p></div>
          <button type="button" onClick={() => void signOutCustomer()} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20">
            <LogOut className="h-4 w-4" aria-hidden="true" /><span>{t.admin.signOut}</span>
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-white dark:bg-brand-green-600"><User className="h-5 w-5" aria-hidden="true" /></div>
                <div><h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">{customer.fullName}</h2><p className="text-xs text-brand-green-700 dark:text-brand-green-400">{customer.accountStatus}</p></div>
              </div>
              <dl className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                <div><dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{customer.email}</dd></div>
                <div><dt className="text-xs text-slate-500 dark:text-slate-400">Phone</dt><dd className="font-mono text-slate-900 dark:text-slate-100">{customer.phone}</dd></div>
                {customer.organization && <div className="flex items-start gap-2"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" /><dd className="text-slate-800 dark:text-slate-200">{customer.organization}</dd></div>}
              </dl>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-8">
            <section>
              <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">{language === 'am' ? 'የትእዛዝ ታሪክና ሁኔታ' : 'Equipment Order History & Tracking'}</h2>
              {orders.length === 0 ? (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                  <PackageCheck className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{language === 'am' ? 'ገና ምንም ትእዛዝ አልተላከም።' : 'No equipment orders placed yet.'}</p>
                  <Link to="/equipment" className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white">{t.commerce.browseEquipment}</Link>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {orders.map((order) => (
                    <article key={order.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                        <div><span className="font-mono text-sm font-bold text-navy-900 dark:text-white">{order.orderNumber}</span><span className="ml-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">{order.createdAt.slice(0, 10)}</span></div>
                        <span className={`text-xs font-bold uppercase ${order.status === 'CANCELLED' ? 'text-red-600 dark:text-red-400' : 'text-brand-green-700 dark:text-brand-green-400'}`}>
                          {order.status === 'COMPLETED' ? (language === 'am' ? 'ተጠናቋል' : 'Completed') : order.status === 'CANCELLED' ? (language === 'am' ? 'አይቻልም' : 'Not possible') : t.commerce.orderStatusLabels[order.status]}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5 text-sm">
                        {order.items.map((line) => <li key={line.equipmentId} className="flex items-center justify-between text-slate-700 dark:text-slate-200"><span>{language === 'am' ? line.equipmentNameAm : line.equipmentNameEn}<span className="ml-1 font-mono text-xs text-slate-400">× {line.quantity}</span></span><span className="font-mono font-semibold tabular-nums">{line.lineTotalEtb.toLocaleString()} ETB</span></li>)}
                      </ul>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400"><span>{order.deliveryAddress}</span><span className="font-mono text-sm font-bold tabular-nums text-navy-900 dark:text-white">Total: {order.totalEtb.toLocaleString()} ETB</span></div>
                      {order.orderNotes && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{order.orderNotes}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">{language === 'am' ? 'ሀሳብና አስተያየት ላክ' : 'Share feedback or a suggestion'}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{language === 'am' ? 'ሀሳብዎ በቀጥታ ለAdmin ይደርሳል። ይህ የግል ውይይት አይደለም።' : 'Your feedback is sent privately to the Admin team. This form does not open a chat.'}</p>
              <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-3">
                <textarea rows={4} maxLength={2000} minLength={3} required value={feedbackBody} onChange={(event) => setFeedbackBody(event.target.value)} placeholder={language === 'am' ? 'ሀሳብዎን ወይም አስተያየትዎን ይጻፉ...' : 'Write your feedback or suggestion...'} className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
                {feedbackError && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{feedbackError}</p>}
                {feedbackSent && <p role="status" className="text-xs text-brand-green-700 dark:text-brand-green-400">{language === 'am' ? 'ሀሳብዎ ተልኳል። እናመሰግናለን።' : 'Feedback sent. Thank you.'}</p>}
                <button type="submit" disabled={feedbackSending || !feedbackBody.trim()} className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white hover:bg-brand-green-700 disabled:opacity-60">{feedbackSending ? (language === 'am' ? 'በመላክ ላይ...' : 'Sending...') : (language === 'am' ? 'ላክ' : 'Send feedback')}</button>
              </form>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
