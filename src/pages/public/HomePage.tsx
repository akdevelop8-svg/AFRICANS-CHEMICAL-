import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  FileCheck2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog } from '../../services/dataService';
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_EQUIPMENT_ITEMS,
  INITIAL_WEBSITE_CONTENT,
} from '../../services/seedData';
import type {
  CompanySettings,
  EquipmentItem,
  WebsiteContent,
} from '../../types/domain';

export function HomePage() {
  const { language, t } = useLanguage();
  const { customer } = useAuth();
  const { addItem, savePendingCartEquipment } = useCart();
  const navigate = useNavigate();

  const [settings, setSettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);
  const [cms, setCms] = useState<WebsiteContent>(INITIAL_WEBSITE_CONTENT);
  const [equipment, setEquipment] = useState<EquipmentItem[]>(
    INITIAL_EQUIPMENT_ITEMS.filter((e) => e.publicationStatus === 'PUBLISHED'),
  );
  const [addedId, setAddedId] = useState<string | null>(null);
  const [showMoreIntro, setShowMoreIntro] = useState(false);

  useEffect(() => {
    void fetchPublicCatalog().then((res) => {
      setSettings(res.companySettings);
      setCms(res.websiteContent);
      setEquipment(res.equipmentItems);
    });
  }, []);

  const handleQuickBuy = (item: EquipmentItem) => {
    if (!customer) {
      savePendingCartEquipment(item.id);
      navigate('/login?next=/checkout');
      return;
    }
    const ok = addItem(item, 1);
    if (ok) {
      setAddedId(item.id);
      setTimeout(() => setAddedId(null), 1600);
    }
  };

  const trustIcons = [ShieldCheck, MessageCircle, FileCheck2, Building2];

  return (
    <div className="bg-white dark:bg-slate-950">
      {/* 1. Minimal Corporate Hero (Unique Hero Image) */}
      <section className="relative overflow-hidden bg-navy-900 text-white dark:bg-slate-900">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center lg:grid-cols-12">
          <div className="relative z-10 px-4 py-12 sm:px-6 sm:py-16 lg:col-span-6 lg:py-20 lg:pl-8 lg:pr-10">
            <p className="text-xs font-semibold tracking-wide text-sky-300">
              {language === 'am' ? cms.heroSubheadlineAm : cms.heroSubheadlineEn}
            </p>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
              {language === 'am' ? cms.heroHeadlineAm : cms.heroHeadlineEn}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {language === 'am' ? cms.heroBodyAm : cms.heroBodyEn}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/equipment"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-brand-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-green-700"
              >
                <span>{t.home.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/35 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                <span>{t.home.ctaSecondary}</span>
              </Link>
            </div>
          </div>

          <div className="relative min-h-[260px] sm:min-h-[340px] lg:col-span-6 lg:h-full lg:min-h-[420px]">
            <div className="relative h-full overflow-hidden lg:border-l-4 lg:border-brand-green-600">
              <ResilientImage
                src="/src/assets/images/hero_supply_facility_1796767592273.jpg"
                alt="AFRICANS CHEMICAL industrial supply operations"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Clean 4-Item Trust Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
          {t.home.trustItems.map((item, idx) => {
            const Icon = trustIcons[idx % trustIcons.length];
            return (
              <div key={item.title} className="flex items-center gap-3 p-4 sm:p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800 dark:bg-slate-800 dark:text-brand-green-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xs font-bold text-navy-900 dark:text-white sm:text-sm">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Concise Company Introduction (Read More + Office No. 200 Card — Zero Repeated Images) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/70 lg:grid-cols-12 sm:p-8">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold tracking-wider uppercase text-brand-green-700 dark:text-brand-green-400">
              AFRICANS CHEMICAL
            </span>
            <h2 className="font-display mt-1.5 text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
              {t.home.introHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {t.home.introBody}
            </p>
            {showMoreIntro && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.home.introExtra}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowMoreIntro((p) => !p)}
              className="mt-3 text-xs font-semibold text-navy-800 hover:underline dark:text-sky-300"
            >
              {showMoreIntro ? t.common.readLess : t.common.readMore}
            </button>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-brand-green-700 dark:text-brand-green-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-navy-900 dark:text-white">
                  {t.home.locationCardTitle}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {language === 'am' ? settings.locationAm : settings.locationEn}
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {settings.mapPlusCode}
                </p>
              </div>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-green-700 hover:underline dark:text-brand-green-400"
            >
              <span>{t.contact.title}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Side-by-Side Responsive Equipment Catalogue (2 col mobile / 3 col tablet / 4 col desktop) */}
      <section className="border-y border-slate-200 bg-slate-50 py-14 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
                {t.home.catalogPreviewHeading}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {t.home.catalogPreviewSub}
              </p>
            </div>
            <Link
              to="/equipment"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-navy-800 hover:text-brand-green-700 dark:text-sky-300 dark:hover:text-brand-green-400"
            >
              <span>{t.home.viewAllEquipment}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {equipment.slice(0, 4).map((item) => (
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
                <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                  <p className="truncate text-[11px] font-semibold text-brand-green-700 dark:text-brand-green-400">
                    {language === 'am' ? item.categoryAm : item.categoryEn}
                  </p>
                  <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold text-navy-900 dark:text-white sm:text-base">
                    <Link to={`/equipment/${item.id}`} className="hover:underline">
                      {language === 'am' ? item.nameAm : item.nameEn}
                    </Link>
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {language === 'am' ? item.descriptionAm : item.descriptionEn}
                  </p>

                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-1 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                    <span className="font-mono text-xs font-bold tabular-nums text-navy-900 dark:text-white sm:text-sm">
                      {item.priceEtb !== null
                        ? `${item.priceEtb.toLocaleString()} ETB`
                        : '—'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {t.equipment.availabilityLabels[item.availability]}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Link
                      to={`/equipment/${item.id}`}
                      className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-200 px-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {t.equipment.viewDetails}
                    </Link>
                    <button
                      type="button"
                      disabled={
                        item.availability === 'OUT_OF_STOCK' ||
                        item.priceEtb === null
                      }
                      onClick={() => handleQuickBuy(item)}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg bg-brand-green-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {addedId === item.id
                          ? t.equipment.addedToCart
                          : t.equipment.addToCart}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Safety CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-2xl bg-navy-950 p-7 text-white dark:border dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-brand-green-500">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider">
                SDS & GHS Governance
              </span>
            </div>
            <h2 className="font-display mt-2 text-xl font-bold">
              {t.home.safetyBannerTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              {t.home.safetyBannerDesc}
            </p>
          </div>
          <Link
            to="/safety"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-brand-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700"
          >
            {t.home.safetyBannerCta}
          </Link>
        </div>
      </section>

      {/* 7. Clean Contact Strip */}
      <section className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white sm:text-2xl">
              {t.home.contactSectionTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {t.home.contactSectionSub}
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-navy-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
          >
            <span>{t.home.contactSectionCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
