import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, ShoppingBag } from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog, submitCustomerEquipmentPurchaseRequest, trackWebsiteEvent } from '../../services/dataService';
import type { EquipmentItem, EquipmentOrder } from '../../types/domain';

type ContactMethod = 'PHONE' | 'TELEGRAM';

export function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { customer } = useAuth();
  const [item, setItem] = useState<EquipmentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [showBuyForm, setShowBuyForm] = useState(false);
  const [contactMethod, setContactMethod] = useState<ContactMethod>('PHONE');
  const [contactValue, setContactValue] = useState('');
  const [buyError, setBuyError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<EquipmentOrder | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    void fetchPublicCatalog().then((res) => {
      if (!mounted) return;
      const found = res.equipmentItems.find((entry) => entry.id === id) || null;
      setItem(found);
      setLoading(false);
      if (found) void trackWebsiteEvent('equipment_view', `/equipment/${found.id}`, found.id);
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  useEffect(() => {
    if (customer?.phone) setContactValue(customer.phone);
  }, [customer?.phone]);

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500 dark:text-slate-400">Loading...</div>;
  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">{language === 'am' ? 'መሣሪያው አልተገኘም' : 'Equipment Listing Unavailable'}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{language === 'am' ? 'ይህ መሣሪያ ከሕዝብ ካታሎግ አልታተመም ወይም ተነስቷል።' : 'This equipment item is not published in the public catalogue.'}</p>
        <Link to="/equipment" className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white dark:bg-brand-green-600"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><span>{t.commerce.browseEquipment}</span></Link>
      </div>
    );
  }

  const isAm = language === 'am';
  const shortText = isAm ? item.descriptionAm || item.descriptionEn : item.descriptionEn || item.descriptionAm;
  const fullText = isAm ? item.fullDescriptionAm || item.fullDescriptionEn || shortText : item.fullDescriptionEn || item.fullDescriptionAm || shortText;
  const specsText = isAm ? item.specificationsAm || item.specificationsEn : item.specificationsEn || item.specificationsAm;
  const categoryText = isAm ? item.categoryAm || item.categoryEn : item.categoryEn || item.categoryAm;

  const handleBuyRequest = async (event: FormEvent) => {
    event.preventDefault();
    setBuyError(null);
    if (!customer) {
      navigate(`/login?next=${encodeURIComponent(`/equipment/${item.id}`)}`);
      return;
    }
    const contact = contactValue.trim();
    if (contactMethod === 'PHONE' && contact.replace(/[^0-9]/g, '').length < 7) {
      setBuyError(isAm ? 'ትክክለኛ የስልክ ቁጥር ያስገቡ።' : 'Enter a valid phone number.');
      return;
    }
    if (contactMethod === 'TELEGRAM' && !/^@?[A-Za-z0-9_]{5,32}$/.test(contact)) {
      setBuyError(isAm ? 'ትክክለኛ Telegram username ያስገቡ።' : 'Enter a valid Telegram username.');
      return;
    }
    setSubmitting(true);
    try {
      const order = await submitCustomerEquipmentPurchaseRequest({
        customerId: customer.id,
        fullName: customer.fullName,
        phone: contact,
        email: customer.email,
        deliveryAddress: 'To be arranged directly with AFRICANS CHEMICAL',
        orderNotes: `Contact method: ${contactMethod}. Equipment: ${item.nameEn || item.nameAm}. Quantity: ${quantity}.`,
        items: [{
          equipmentId: item.id,
          equipmentNameEn: item.nameEn,
          equipmentNameAm: item.nameAm || item.nameEn,
          equipmentSku: item.sku,
          unitPriceEtb: item.priceEtb ?? 0,
          quantity,
          lineTotalEtb: (item.priceEtb ?? 0) * quantity,
        }],
      });
      setPlacedOrder(order);
      setShowBuyForm(false);
    } catch (error) {
      setBuyError(error instanceof Error ? error.message : (isAm ? 'የግዢ ጥያቄውን መላክ አልተቻለም።' : 'Unable to send the purchase request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link to="/equipment" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-brand-green-700 dark:text-sky-300 dark:hover:text-brand-green-400"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><span>{t.equipment.title}</span></Link>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <ResilientImage src={item.imageUrl} alt={isAm ? item.nameAm || item.nameEn : item.nameEn || item.nameAm} className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 text-xs"><span className="font-bold uppercase tracking-wider text-brand-green-700 dark:text-brand-green-400">{categoryText}</span><span className="text-slate-300 dark:text-slate-700">|</span><span className="font-mono text-slate-500 dark:text-slate-400">{t.equipment.skuLabel}: {item.sku}</span></div>
            <h1 className="font-display mt-3 text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">{isAm ? item.nameAm || item.nameEn : item.nameEn || item.nameAm}</h1>
            <div className="mt-5 flex flex-wrap items-baseline gap-6 border-y border-slate-200 py-4 dark:border-slate-800">
              <div><span className="block text-xs text-slate-500 dark:text-slate-400">{t.equipment.priceLabel}</span><span className="font-mono text-2xl font-bold tabular-nums text-navy-900 dark:text-white">{item.priceEtb !== null ? `${item.priceEtb.toLocaleString()} ETB` : '—'}</span></div>
              <div><span className="block text-xs text-slate-500 dark:text-slate-400">Status</span><span className={`text-sm font-semibold ${item.availability === 'OUT_OF_STOCK' ? 'text-red-600 dark:text-red-400' : 'text-brand-green-700 dark:text-brand-green-400'}`}>{t.equipment.availabilityLabels[item.availability]}</span>{item.stockQuantity !== null && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{isAm ? `በክምችት ያለ፡ ${item.stockQuantity}` : `Available quantity: ${item.stockQuantity}`}</span>}</div>
            </div>
            <div className="mt-5">
              {shortText && <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">{shortText}</p>}
              {fullText && fullText !== shortText && <div className="mt-3">{showFullDesc && <p className="mb-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{fullText}</p>}<button type="button" onClick={() => setShowFullDesc((v) => !v)} className="text-xs font-semibold text-navy-800 hover:underline dark:text-sky-300">{showFullDesc ? t.common.readLess : t.common.readMore}</button></div>}
              {specsText && <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-white">{isAm ? 'ቴክኒካዊ ዝርዝሮች' : 'Specifications'}</p><p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{specsText}</p></div>}
            </div>
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-navy-100 bg-navy-50 p-4 text-xs text-navy-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"><Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-800 dark:text-sky-300" aria-hidden="true" /><span>{t.equipment.notice}</span></div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="min-h-[44px] px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800" aria-label="Decrease quantity">-</button>
                <span className="min-w-[40px] text-center font-mono text-sm font-semibold tabular-nums dark:text-white">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => Math.min(99, item.stockQuantity ?? 99, q + 1))} className="min-h-[44px] px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" disabled={item.availability === 'OUT_OF_STOCK' || item.stockQuantity === 0 || item.priceEtb === null || Boolean(placedOrder)} onClick={() => { setBuyError(null); if (!customer) { navigate(`/login?next=${encodeURIComponent(`/equipment/${item.id}`)}`); return; } setShowBuyForm((v) => !v); }} className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white hover:bg-brand-green-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"><ShoppingBag className="h-4 w-4" aria-hidden="true" /><span>{customer ? (isAm ? 'ግዛ' : 'Buy') : (isAm ? 'ወደ መለያ ግባ' : 'Sign in to Buy')}</span></button>
            </div>
            {buyError && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200">{buyError}</div>}
            {showBuyForm && customer && !placedOrder && (
              <form onSubmit={handleBuyRequest} className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                <div><p className="font-semibold text-navy-900 dark:text-white">{isAm ? 'የግዢ ጥያቄ' : 'Purchase inquiry'}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{isAm ? `የተመረጠው መጠን: ${quantity}` : `Selected quantity: ${quantity}`}</p></div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setContactMethod('PHONE')} className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${contactMethod === 'PHONE' ? 'border-brand-green-600 bg-brand-green-50 text-brand-green-800 dark:bg-brand-green-900/30 dark:text-brand-green-300' : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>{isAm ? 'ስልክ ቁጥር' : 'Phone number'}</button>
                  <button type="button" onClick={() => setContactMethod('TELEGRAM')} className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${contactMethod === 'TELEGRAM' ? 'border-brand-green-600 bg-brand-green-50 text-brand-green-800 dark:bg-brand-green-900/30 dark:text-brand-green-300' : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>Telegram username</button>
                </div>
                <div><label htmlFor="buy-contact" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">{contactMethod === 'PHONE' ? (isAm ? 'ስልክ ቁጥር' : 'Phone number') : 'Telegram username'}</label><input id="buy-contact" type={contactMethod === 'PHONE' ? 'tel' : 'text'} required maxLength={40} value={contactValue} onChange={(e) => setContactValue(e.target.value)} placeholder={contactMethod === 'PHONE' ? '+251 9...' : '@username'} className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" /></div>
                <button type="submit" disabled={submitting} className="min-h-[44px] w-full rounded-lg bg-brand-green-600 px-5 text-sm font-semibold text-white hover:bg-brand-green-700 disabled:opacity-60">{submitting ? (isAm ? 'በመላክ ላይ...' : 'Sending...') : 'Buy'}</button>
                <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">{isAm ? 'ይህ የግዢ ጥያቄ ብቻ ነው፤ ክፍያ በድረ-ገጹ አይፈጸምም። ድርጅቱ በመረጡት መንገድ ያገኝዎታል።' : 'This sends an inquiry only. No payment is made on the website. The company will contact you using the selected method.'}</p>
              </form>
            )}
            {placedOrder && <div role="status" className="mt-5 rounded-xl border border-brand-green-500/40 bg-brand-green-50 p-5 dark:bg-brand-green-900/20"><CheckCircle2 className="h-7 w-7 text-brand-green-700 dark:text-brand-green-400" /><p className="mt-2 font-semibold text-navy-900 dark:text-white">{isAm ? 'የግዢ ጥያቄዎ ተልኳል' : 'Purchase inquiry sent'}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{isAm ? 'አስተዳደሩ በመረጡት የመገናኛ መንገድ ያነጋግርዎታል።' : 'The Admin team will contact you using the contact details you provided.'}</p><p className="mt-2 font-mono text-xs font-semibold text-brand-green-800 dark:text-brand-green-300">{placedOrder.orderNumber}</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
