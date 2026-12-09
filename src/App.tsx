import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { OFFICIAL_LOGO_URL } from './services/seedData';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminDashboardRouter } from './pages/admin/AdminDashboardRouter';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import {
  CustomerAccountPage,
  CustomerRegisterPage,
  LoginPage,
} from './pages/public/CustomerAuthPages';
import { EquipmentDetailPage } from './pages/public/EquipmentDetailPage';
import { EquipmentPage } from './pages/public/EquipmentPage';
import { HomePage } from './pages/public/HomePage';
import { SafetyPage } from './pages/public/SafetyPage';

export default function App() {
  const [mapQuotaError, setMapQuotaError] = useState(false);
  const [showStartupLoader, setShowStartupLoader] = useState(true);

  useEffect(() => {
    const onQuota = () => setMapQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowStartupLoader(false), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
            {mapQuotaError && (
              <div
                role="alert"
                className="flex items-center justify-center gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900 dark:border-amber-700/60 dark:bg-amber-950 dark:text-amber-200"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Google Maps preview limit reached or unavailable. Use Open in
                  Google Maps on Contact or About Us for live directions.
                </span>
              </div>
            )}
            <BrowserRouter>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/services" element={<Navigate to="/" replace />} />
                  <Route path="/equipment" element={<EquipmentPage />} />
                  <Route path="/equipment/:id" element={<EquipmentDetailPage />} />
                  <Route path="/cart" element={<Navigate to="/equipment" replace />} />
                  <Route path="/checkout" element={<Navigate to="/equipment" replace />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<CustomerRegisterPage />} />
                  <Route path="/account" element={<CustomerAccountPage />} />
                  <Route path="/safety" element={<SafetyPage />} />
                  <Route path="/news" element={<Navigate to="/" replace />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>

                <Route path="/admin/login" element={<Navigate to="/login" replace />} />
                <Route path="/admin/*" element={<AdminDashboardRouter />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
            {showStartupLoader && (
              <div role="status" aria-live="polite" className="fixed inset-0 z-[100] flex min-h-screen flex-col items-center justify-center gap-5 bg-navy-950 text-white">
                <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-brand-green-500/35 bg-white/5 p-3 shadow-2xl shadow-brand-green-900/30">
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-green-400 border-r-sky-300" style={{ animation: 'ac-logo-spin 2.8s linear infinite' }} />
                  <img src={OFFICIAL_LOGO_URL} alt="AFRICANS CHEMICAL" className="h-full w-full rounded-full object-contain" />
                </div>
                <div className="text-center"><p className="font-display text-lg font-bold tracking-[0.18em]">AFRICANS CHEMICAL</p><p className="mt-2 text-xs tracking-wide text-slate-300">Preparing your experience...</p></div>
                <style>{'@keyframes ac-logo-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }'}</style>
              </div>
            )}
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
