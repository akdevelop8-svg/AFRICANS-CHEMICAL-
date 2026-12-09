import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, ShoppingCart } from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog, trackWebsiteEvent } from '../../services/dataService';
import type { EquipmentItem } from '../../types/domain';

export function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const { addItem } = useCart();

  const [item, setItem] = useState<EquipmentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => {
    setLoading(true);
    void fetchPublicCatalog().then((res) => {
      const matched = res.equipmentItems.find((e) => e.id === id) || null;
      setItem(matched);
      setLoading(false);
      if (matched) {
        void trackWebsiteEvent('equipment_view', `/equipment/${matched.id}`, matched.id);
      }
    });
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
        Loading...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
          {language === 'am' ? 'መሣሪያው አልተገኘም' : 'Equipment Listing Unavailable'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {language === 'am'
            ? 'ይህ መሣሪያ ከሕዝብ ካታሎግ አልታተመም ወይም ተነስቷል።'
            : 'This equipment item is not published in the public catalogue.'}
        </p>
        <Link
          to="/equipment"
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white dark:bg-brand-green-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.commerce.browseEquipment}</span>
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    if (addItem(item, quantity)) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2000);
    }
  };

  const fullText =
    language === 'am'
      ? item.fullDescriptionAm || item.descriptionAm
      : item.fullDescriptionEn || item.descriptionEn;
  const specsText =
    language === 'am' ? item.specificationsAm : item.specificationsEn;

  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/equipment"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-brand-green-700 dark:text-sky-300 dark:hover:text-brand-green-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.equipment.title}</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <ResilientImage
              src={item.imageUrl}
              alt={language === 'am' ? item.nameAm : item.nameEn}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-bold uppercase tracking-wider text-brand-green-700 dark:text-brand-green-400">
                {language === 'am' ? item.categoryAm : item.categoryEn}
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                {t.equipment.skuLabel}: {item.sku}
              </span>
            </div>

            <h1 className="font-display mt-3 text-2xl font-bold text-navy-900 dark:text-white sm:text-3xl">
              {language === 'am' ? item.nameAm : item.nameEn}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-6 border-y border-slate-200 py-4 dark:border-slate-800">
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  {t.equipment.priceLabel}
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums text-navy-900 dark:text-white">
                  {item.priceEtb !== null
                    ? `${item.priceEtb.toLocaleString()} ETB`
                    : '—'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Status
                </span>
                <span
                  className={`text-sm font-semibold ${
                    item.availability === 'OUT_OF_STOCK'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-brand-green-700 dark:text-brand-green-400'
                  }`}
                >
                  {t.equipment.availabilityLabels[item.availability]}
                </span>
                {item.stockQuantity !== null && (
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    {language === 'am' ? `በክምችት ያለ፡ ${item.stockQuantity}` : `Available quantity: ${item.stockQuantity}`}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                {language === 'am' ? item.descriptionAm : item.descriptionEn}
              </p>

              {fullText && fullText !== (language === 'am' ? item.descriptionAm : item.descriptionEn) && (
                <div className="mt-3">
                  {showFullDesc && (
                    <p className="mb-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {fullText}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowFullDesc((p) => !p)}
                    className="text-xs font-semibold text-navy-800 hover:underline dark:text-sky-300"
                  >
                    {showFullDesc ? t.common.readLess : t.common.readMore}
                  </button>
                </div>
              )}

              {specsText && (
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-white">
                    {language === 'am' ? 'ቴክኒካዊ ዝርዝሮች' : 'Specifications'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {specsText}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-navy-100 bg-navy-50 p-4 text-xs text-navy-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-800 dark:text-sky-300" aria-hidden="true" />
              <span>{t.equipment.notice}</span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="min-h-[44px] px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="min-w-[40px] text-center font-mono text-sm font-semibold tabular-nums dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, item.stockQuantity ?? 99, q + 1))}
                  className="min-h-[44px] px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={
                  item.availability === 'OUT_OF_STOCK' || item.stockQuantity === 0 || item.priceEtb === null
                }
                onClick={handleAdd}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
              >
                {addedFeedback ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{t.equipment.addedToCart}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    <span>{t.equipment.addToCart}</span>
                  </>
                )}
              </button>

              <Link
                to="/cart"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-navy-900 px-5 text-sm font-semibold text-navy-900 hover:bg-navy-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
              >
                {t.nav.cart}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
