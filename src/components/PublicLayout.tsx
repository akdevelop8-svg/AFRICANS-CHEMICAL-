import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Globe,
  MapPin,
  Menu,
  Moon,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react';
import { PublicNotificationInbox } from './PublicNotificationInbox';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { fetchPublicCatalog, trackWebsiteEvent } from '../services/dataService';
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_WEBSITE_CONTENT,
  OFFICIAL_LOGO_URL,
} from '../services/seedData';
import type { CompanySettings, WebsiteContent } from '../types/domain';

export function PublicLayout() {
  const { language, setLanguage, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, customer } = useAuth();
  const { totalCount } = useCart();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settings, setSettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);
  const [cms, setCms] = useState<WebsiteContent>(INITIAL_WEBSITE_CONTENT);

  useEffect(() => {
    void fetchPublicCatalog().then((res) => {
      setSettings(res.companySettings);
      setCms(res.websiteContent);
    });
  }, [location.pathname]);

  useEffect(() => {
    window.scrollTo(0, 0);
    void trackWebsiteEvent('page_view', location.pathname);
  }, [location.pathname]);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/about', label: t.nav.about },
    { to: '/equipment', label: t.nav.equipment },
    { to: '/safety', label: t.nav.safety },
    { to: '/contact', label: t.nav.contact },
  ];

  const accountHref = user ? '/admin' : customer ? '/account' : '/login';
  const accountLabel = user
    ? t.nav.dashboard
    : customer
      ? customer.fullName.split(' ')[0]
      : t.nav.login;

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Slim Top Utility Bar (No Address at Top of Website) */}
      <div className="bg-navy-950 text-xs text-slate-200 dark:border-b dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? t.theme.toggleToLight : t.theme.toggleToDark
              }
              title={theme === 'dark' ? t.theme.light : t.theme.dark}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-white/15 bg-navy-900 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-navy-800 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'dark' ? t.theme.light : t.theme.dark}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={`${t.lang.label}: ${t.lang.switchTo}`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-brand-green-600/60 bg-navy-900 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-navy-800 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <Globe className="h-3.5 w-3.5 text-brand-green-500" aria-hidden="true" />
              <span>
                {t.lang.amharic} | {t.lang.english}
              </span>
            </button>

            <Link
              to={accountHref}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-navy-800 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-navy-700 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
            >
              <User className="h-3.5 w-3.5 text-sky-300 dark:text-white" aria-hidden="true" />
              <span>{accountLabel}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Header with Single Official Logo */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900"
          >
            <img
              src={OFFICIAL_LOGO_URL}
              alt="AFRICANS CHEMICAL Official Logo"
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-full border border-slate-200 bg-white object-contain dark:border-slate-700"
            />
            <div className="leading-tight">
              <span className="block font-display text-base font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-lg">
                AFRICANS
              </span>
              <span className="block text-[11px] font-bold tracking-widest text-brand-green-700 dark:text-brand-green-400">
                CHEMICAL
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-4 xl:gap-5 lg:flex"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                      : 'text-slate-700 hover:bg-navy-50 hover:text-navy-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <PublicNotificationInbox variant="header" />

            <Link
              to="/cart"
              aria-label={`${t.nav.cart} (${totalCount})`}
              className="relative inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-navy-900 shadow-xs transition-colors hover:border-navy-800 hover:bg-navy-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="ml-1.5 font-mono text-xs font-bold tabular-nums text-brand-green-700 dark:text-brand-green-400">
                {totalCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.menu}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Drawer (No Admin Portal Button) */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden"
          >
            <div className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[42px] rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-2">
                <Link
                  to={accountHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                >
                  <User
                    className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400"
                    aria-hidden="true"
                  />
                  <span>{accountLabel}</span>
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Corporate Footer (Wordmark Only - No Duplicate Logo, No Admin Portal Link) */}
      <footer className="border-t border-slate-200 bg-navy-950 text-slate-300 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div>
                <p className="font-display text-lg font-extrabold tracking-tight text-white">
                  {t.brandName}
                </p>
                <p className="text-xs font-semibold text-brand-green-500">
                  {t.brandSubtitleAm}
                </p>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                {language === 'am' ? cms.footerNoteAm : cms.footerNoteEn}
              </p>
              <div className="mt-5 flex items-start gap-2.5 text-sm text-slate-200">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-500"
                  aria-hidden="true"
                />
                <div>
                  <span className="block text-xs font-medium text-slate-400">
                    {t.footer.locationLabel}
                  </span>
                  <span>
                    {language === 'am' ? settings.locationAm : settings.locationEn}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-4">
              <h2 className="font-display text-sm font-semibold text-white">
                {t.footer.navigation}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                {navItems.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-slate-300 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/cart"
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {t.nav.cart}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h2 className="font-display text-sm font-semibold text-white">
                {t.lang.label} & {t.theme.label}
              </h2>
              <div className="mt-4 inline-flex rounded-lg border border-white/15 bg-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setLanguage('am')}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    language === 'am'
                      ? 'bg-white text-navy-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.lang.amharic}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    language === 'en'
                      ? 'bg-white text-navy-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t.lang.english}
                </button>
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  )}
                  <span>{theme === 'dark' ? t.theme.light : t.theme.dark}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-400">
            {t.footer.copyright}
          </div>
        </div>
      </footer>
    </div>
  );
}
