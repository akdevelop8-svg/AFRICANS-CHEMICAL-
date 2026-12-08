import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { placeCustomerEquipmentOrder } from '../../services/dataService';
import type { EquipmentOrder } from '../../types/domain';
import { validateCheckoutForm } from '../../utils/validation';

export function CheckoutPage() {
  const { language, t } = useLanguage();
  const { customer } = useAuth();
  const { resolvedItems, subtotalEtb, clearCart } = useCart();
  const [phone, setPhone] = useState(customer?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<EquipmentOrder | null>(null);

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <CheckCircle2
            className="mx-auto h-12 w-12 text-brand-green-600"
            aria-hidden="true"
          />
          <h1 className="font-display mt-4 text-2xl font-bold text-navy-900 dark:text-white">
            {t.commerce.orderSuccessTitle}
          </h1>
          <p className="mt-2 font-mono text-sm font-semibold text-brand-green-700 dark:text-brand-green-400">
            {placedOrder.orderNumber}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {language === 'am'
              ? 'የመሣሪያ ትዕዛዝዎ ተመዝግቧል። ሁኔታውን በደንበኛ መለያዎ ውስጥ መከታተል ይችላሉ።'
              : 'Your permitted equipment order has been recorded. You can track its processing status in your customer account.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/account"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-navy-900 px-6 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600"
            >
              {t.nav.myAccount}
            </Link>
            <Link
              to="/equipment"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 px-6 text-sm font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            >
              {t.commerce.browseEquipment}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (resolvedItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-navy-900 dark:text-white">
          {t.commerce.emptyCart}
        </p>
        <Link
          to="/equipment"
          className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white dark:bg-brand-green-600"
        >
          {t.commerce.browseEquipment}
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customer) {
      setError('Please sign in or register a customer account first.');
      return;
    }

    const errors = validateCheckoutForm({
      customerName: customer.fullName,
      customerPhone: phone,
      deliveryAddress,
    });
    const firstError = Object.values(errors)[0];
    if (firstError) {
      setError('Please enter a valid contact phone and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeCustomerEquipmentOrder({
        customer,
        phone,
        deliveryAddress,
        orderNotes,
        items: resolvedItems.map(({ item, quantity, lineTotal }) => ({
          equipmentId: item.id,
          equipmentNameEn: item.nameEn,
          equipmentNameAm: item.nameAm,
          equipmentSku: item.sku,
          unitPriceEtb: item.priceEtb ?? 0,
          quantity,
          lineTotalEtb: lineTotal,
        })),
      });
      clearCart();
      setPlacedOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-12 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold">
            {t.commerce.checkoutTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-300">{t.commerce.checkoutNotice}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {!customer ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <Lock className="mx-auto h-10 w-10 text-navy-800 dark:text-brand-green-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-xl font-bold text-navy-900 dark:text-white">
              {language === 'am'
                ? 'ትዕዛዝ ለማስገባት የደንበኛ መለያ ያስፈልጋል'
                : 'Sign In Required for Equipment Checkout'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {language === 'am'
                ? 'ትዕዛዝዎን ለመመዝገብ እና ሁኔታውን ለመከታተል እባክዎ ይግቡ ወይም አዲስ መለያ ይፍጠሩ።'
                : 'Sign in or register a customer account so your equipment order can be tracked securely.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/login?next=/checkout"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-navy-900 px-6 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600"
              >
                {t.commerce.loginTitle}
              </Link>
              <Link
                to="/register?next=/checkout"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white hover:bg-brand-green-700"
              >
                {t.commerce.registerTitle}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7"
            >
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <span>{t.commerce.checkoutNotice}</span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={customer.fullName}
                    className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Email
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={customer.email}
                    className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Contact Phone *
                </label>
                <input
                  id="checkout-phone"
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+251 9..."
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Delivery / Pickup Coordination Address *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Sub-city, Industrial Zone, Addis Ababa"
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Order Notes (Optional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={3}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[46px] w-full rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : t.commerce.placeOrder}
              </button>
            </form>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                  Order Summary
                </h2>
                <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {resolvedItems.map(({ item, quantity, lineTotal }) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-navy-900 dark:text-white">
                          {language === 'am' ? item.nameAm : item.nameEn}
                        </p>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {item.sku} × {quantity}
                        </p>
                      </div>
                      <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">
                        {lineTotal.toLocaleString()} ETB
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {t.commerce.subtotal}
                  </span>
                  <span className="font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-white">
                    {subtotalEtb.toLocaleString()} ETB
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
