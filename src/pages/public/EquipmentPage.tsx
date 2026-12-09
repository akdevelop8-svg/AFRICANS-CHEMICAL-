import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Search, ShoppingCart } from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog } from '../../services/dataService';
import {
  INITIAL_EQUIPMENT_CATEGORIES,
  INITIAL_EQUIPMENT_ITEMS,
} from '../../services/seedData';
import type { EquipmentCategory, EquipmentItem } from '../../types/domain';

export function EquipmentPage() {
  const { language, t } = useLanguage();
  const { addItem } = useCart();

  const [items, setItems] = useState<EquipmentItem[]>(
    INITIAL_EQUIPMENT_ITEMS.filter((e) => e.publicationStatus === 'PUBLISHED'),
  );
  const [categories, setCategories] = useState<EquipmentCategory[]>(
    INITIAL_EQUIPMENT_CATEGORIES,
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    void fetchPublicCatalog().then((res) => {
      setItems(res.equipmentItems);
      setCategories(res.equipmentCategories);
    });
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch =
        selectedCategory === 'ALL' || item.categoryId === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const text = `${item.nameEn} ${item.nameAm} ${item.sku} ${item.descriptionEn} ${item.descriptionAm}`.toLowerCase();
      return text.includes(q);
    });
  }, [items, selectedCategory, query]);

  const handleAdd = (item: EquipmentItem) => {
    const ok = addItem(item, 1);
    if (ok) {
      setAddedId(item.id);
      setTimeout(() => setAddedId(null), 1600);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-14 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.equipment.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {t.equipment.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>{t.equipment.notice}</p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === 'ALL'
                  ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {t.equipment.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {language === 'am' ? cat.nameAm : cat.nameEn}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.equipment.searchPlaceholder}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {t.equipment.empty}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <Link
                  to={`/equipment/${item.id}`}
                  className="block aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800"
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={language === 'am' ? item.nameAm : item.nameEn}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-semibold text-brand-green-700 dark:text-brand-green-400">
                      {language === 'am' ? item.categoryAm : item.categoryEn}
                    </span>
                    <span className="hidden font-mono text-slate-500 dark:text-slate-400 sm:inline">
                      {item.sku}
                    </span>
                  </div>
                  <h2 className="font-display mt-1.5 line-clamp-2 text-sm font-bold text-navy-900 dark:text-white sm:text-base">
                    <Link to={`/equipment/${item.id}`} className="hover:underline">
                      {language === 'am' ? item.nameAm : item.nameEn}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {language === 'am' ? item.descriptionAm : item.descriptionEn}
                  </p>

                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div>
                      <span className="block text-[10px] font-medium text-slate-400">
                        {t.equipment.priceLabel}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-navy-900 dark:text-white sm:text-base">
                        {item.priceEtb !== null
                          ? `${item.priceEtb.toLocaleString()} ETB`
                          : '—'}
                      </span>
                      {item.stockQuantity !== null && (
                        <span className="mt-1 block text-[10px] text-slate-500 dark:text-slate-400">
                          {language === 'am' ? `በክምችት ያለ፡ ${item.stockQuantity}` : `Available: ${item.stockQuantity}`}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        item.availability === 'OUT_OF_STOCK'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-brand-green-700 dark:text-brand-green-400'
                      }`}
                    >
                      {t.equipment.availabilityLabels[item.availability]}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Link
                      to={`/equipment/${item.id}`}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {t.equipment.viewDetails}
                    </Link>
                    <button
                      type="button"
                      disabled={
                        item.availability === 'OUT_OF_STOCK' ||
                        item.stockQuantity === 0 ||
                        item.priceEtb === null
                      }
                      onClick={() => handleAdd(item)}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-brand-green-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {item.availability === 'OUT_OF_STOCK'
                          ? t.equipment.unavailable
                          : addedId === item.id
                            ? t.equipment.addedToCart
                            : t.equipment.addToCart}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
