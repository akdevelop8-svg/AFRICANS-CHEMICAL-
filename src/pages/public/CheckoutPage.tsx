import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { submitGuestEquipmentPurchaseRequest } from '../../services/dataService';
import type { EquipmentOrder } from '../../types/domain';

export function CheckoutPage() {
  const { language, t } = useLanguage();
  const { resolvedItems, subtotalEtb, clearCart } = useCart();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<EquipmentOrder | null>(null);

  const isAm = language === 'am';

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-brand-green-600" aria-hidden="true" />
          <h1 className="font-display mt-4 text-2xl font-bold text-navy-900 dark:text-white">
            {isAm ? 'የግዢ ጥያቄዎ ተልኳል' : 'Purchase Request Received'}
          </h1>
          <p className="mt-2 font-mono text-sm font-semibold text-brand-green-700 dark:text-brand-green-400">
            {placedOrder.orderNumber}
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {isAm
              ? 'ጥያቄዎ ለድርጅቱ ተልኳል። ሰራተኞች በስልክ ወይም በመልዕክት ያገኙዎታል፤ የመጨረሻ ዋጋና የማስረከቢያ ዝርዝር በቀጥታ ይረጋገጣል።'
              : 'Your request has been sent to the company. A team member will contact you by phone or text to confirm availability, final pricing, and delivery details.'}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {isAm ? 'ይህ የግዢ ጥያቄ ነው፤ በድረ-ገጹ ላይ ክፍያ አልተፈጸመም።' : 'This is a purchase request only. No online payment has been taken.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/equipment" className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-navy-900 px-6 text-sm font-semibold text-white dark:bg-brand-green-600">
              {t.commerce.browseEquipment}
            </Link>
            <Link to="/" className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 px-6 text-sm font-semibold text-navy-900 dark:border-slate-700 dark:text-white">
              {isAm ? 'ወደ መነሻ ገጽ' : 'Back to Home'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (resolvedItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-navy-900 dark:text-white">{t.commerce.emptyCart}</p>
        <Link to="/equipment" className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white dark:bg-brand-green-600">
          {t.commerce.browseEquipment}
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError(isAm ? 'ሙሉ ስምዎን ያስገቡ።' : 'Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError(isAm ? 'ትክክለኛ የስልክ ቁጥር ያስገቡ።' : 'Please enter a valid contact phone number.');
      return;
    }
    if (deliveryAddress.trim().length < 3) {
      setError(isAm ? 'የመላኪያ ወይም የመቀበያ አድራሻ ያስገቡ።' : 'Please enter a delivery or pickup coordination address.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitGuestEquipmentPurchaseRequest({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        deliveryAddress: deliveryAddress.trim(),
        orderNotes: orderNotes.trim(),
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
      setError(err instanceof Error ? err.message : (isAm ? 'ጥያቄውን መላክ አልተቻለም።' : 'Unable to send your request. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-12 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold">{isAm ? 'የግዢ ጥያቄ ማስገቢያ' : 'Send Purchase Request'}</h1>
          <p className="mt-2 text-sm text-slate-300">{isAm ? 'የኬሚካል ያልሆኑ መሳሪያዎች ብቻ። የድርጅቱ ቡድን በስልክ ወይም በመልዕክት ያገኝዎታል።' : 'For non-chemical equipment only. The company team will follow up by phone or text.'}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex items-start gap-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-950 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
            <ClipboardList className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isAm ? 'መለያ መፍጠር አያስፈልግም። የግዢ ጥያቄዎን ይላኩ፤ ቡድኑ ያነጋግርዎታል።' : 'No customer account is required. Send the request and the team will contact you.'}</span>
          </div>

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200">{error}</div>}

          <div>
            <label htmlFor="request-name" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">{isAm ? 'ሙሉ ስም *' : 'Full name *'}</label>
            <input id="request-name" required minLength={2} maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="request-phone" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">{isAm ? 'ስልክ ቁጥር *' : 'Phone number *'}</label>
              <input id="request-phone" type="tel" required minLength={7} maxLength={24} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+251 9..." className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </div>
            <div>
              <label htmlFor="request-email" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">{isAm ? 'ኢሜይል (አማራጭ)' : 'Email (optional)'}</label>
              <input id="request-email" type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </div>
          </div>
          <div>
            <label htmlFor="request-address" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">{isAm ? 'የመላኪያ / የመቀበያ አድራሻ *' : 'Delivery / pickup address *'}</label>
            <input id="request-address" required minLength={3} maxLength={300} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} autoComplete="street-address" placeholder={isAm ? 'ክፍለ ከተማ፣ አዲስ አበባ' : 'Sub-city, Addis Ababa'} className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          </div>
          <div>
            <label htmlFor="request-message" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">{isAm ? 'ተጨማሪ መልዕክት (አማራጭ)' : 'Additional message (optional)'}</label>
            <textarea id="request-message" rows={4} maxLength={2000} value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          </div>
          <button type="submit" disabled={submitting} className="min-h-[46px] w-full rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:opacity-60">
            {submitting ? (isAm ? 'በመላክ ላይ...' : 'Sending...') : (isAm ? 'የግዢ ጥያቄ ላክ' : 'Send Purchase Request')}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">{isAm ? 'የእቃዎች ማጠቃለያ' : 'Request Summary'}</h2>
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {resolvedItems.map(({ item, quantity, lineTotal }) => (
                <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-navy-900 dark:text-white">{isAm ? item.nameAm : item.nameEn}</p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{item.sku} × {quantity}</p>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">{lineTotal.toLocaleString()} ETB</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{t.commerce.subtotal}</span>
              <span className="font-mono text-xl font-bold tabular-nums text-navy-900 dark:text-white">{subtotalEtb.toLocaleString()} ETB</span>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">{isAm ? 'የሚታየው ድምር ግምታዊ ነው። የመጨረሻ ዋጋ ከድርጅቱ ጋር ይረጋገጣል።' : 'The displayed subtotal is indicative. The company will confirm the final price with you.'}</p>
          </div>
        </aside>
      </section>
    </div>
  );
}
