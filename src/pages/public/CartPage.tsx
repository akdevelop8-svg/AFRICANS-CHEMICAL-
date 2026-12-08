import { Link } from 'react-router-dom';
import { ArrowRight, Info, ShoppingBag, Trash2 } from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';

export function CartPage() {
  const { language, t } = useLanguage();
  const {
    resolvedItems,
    subtotalEtb,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-12 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold">{t.commerce.cartTitle}</h1>
          <p className="mt-2 text-sm text-slate-300">{t.equipment.notice}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {resolvedItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <ShoppingBag
              className="mx-auto h-10 w-10 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-3 text-base font-semibold text-navy-900 dark:text-white">
              {t.commerce.emptyCart}
            </p>
            <Link
              to="/equipment"
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white hover:bg-brand-green-700"
            >
              <span>{t.commerce.browseEquipment}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {resolvedItems.map(({ item, quantity, lineTotal }) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={language === 'am' ? item.nameAm : item.nameEn}
                      className="h-20 w-24 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {item.sku}
                      </p>
                      <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">
                        {language === 'am' ? item.nameAm : item.nameEn}
                      </h2>
                      <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {(item.priceEtb ?? 0).toLocaleString()} ETB × {quantity}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, quantity - 1)}
                        className="min-h-[36px] px-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="min-w-[32px] text-center font-mono text-sm font-semibold tabular-nums dark:text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, quantity + 1)}
                        className="min-h-[36px] px-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <p className="min-w-[110px] text-right font-mono text-sm font-bold tabular-nums text-navy-900 dark:text-white">
                      {lineTotal.toLocaleString()} ETB
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove item"
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
                >
                  Clear equipment cart
                </button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                  {t.commerce.subtotal}
                </h2>
                <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white">
                  {subtotalEtb.toLocaleString()} ETB
                </p>

                <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                  <span>{t.commerce.checkoutNotice}</span>
                </div>

                <Link
                  to="/checkout"
                  className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-brand-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700"
                >
                  <span>{t.commerce.proceedCheckout}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
