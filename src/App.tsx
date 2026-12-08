import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminDashboardRouter } from './pages/admin/AdminDashboardRouter';
import { AboutPage } from './pages/public/AboutPage';
import { CartPage } from './pages/public/CartPage';
import { CheckoutPage } from './pages/public/CheckoutPage';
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

  useEffect(() => {
    const onQuota = () => setMapQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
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
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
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
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
