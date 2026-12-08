import { useEffect, useState } from 'react';
import { Globe, MapPin } from 'lucide-react';
import { CompanyLocationMap } from '../../components/CompanyLocationMap';
import { ResilientImage } from '../../components/ResilientImage';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog } from '../../services/dataService';
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_WEBSITE_CONTENT,
} from '../../services/seedData';
import type { CompanySettings, WebsiteContent } from '../../types/domain';

export function AboutPage() {
  const { language, setLanguage, t } = useLanguage();
  const [settings, setSettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);
  const [cms, setCms] = useState<WebsiteContent>(INITIAL_WEBSITE_CONTENT);
  const [showFullCommitment, setShowFullCommitment] = useState(false);

  useEffect(() => {
    void fetchPublicCatalog().then((res) => {
      setSettings(res.companySettings);
      setCms(res.websiteContent);
    });
  }, []);

  const commitmentText =
    language === 'am' ? cms.aboutCommitmentAm : cms.aboutCommitmentEn;

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-14 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end lg:px-8">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {t.about.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-300">
              {t.about.subtitle}
            </p>
          </div>

          {/* Language Switcher inside About Us Page */}
          <div className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/20 bg-white/10 p-1">
            <Globe className="ml-2 h-4 w-4 text-brand-green-400" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('am')}
              className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                language === 'am'
                  ? 'bg-white text-navy-950'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              አማርኛ
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-white text-navy-950'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
              {t.about.overviewTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {language === 'am' ? settings.overviewAm : settings.overviewEn}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                  {t.about.missionTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {language === 'am' ? settings.missionAm : settings.missionEn}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                  {t.about.visionTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {language === 'am' ? settings.visionAm : settings.visionEn}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <ResilientImage
                src="/src/assets/images/about_quality_lab_1796749590075.jpg"
                alt="AFRICANS CHEMICAL Quality & Compliance Operations"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-green-700 dark:text-brand-green-400"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-base font-semibold text-navy-900 dark:text-white">
                    {t.about.locationTitle}
                  </h3>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {language === 'am' ? settings.locationAm : settings.locationEn}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            {t.about.valuesTitle}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.about.valuesList.map((val, idx) => (
              <div
                key={val.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="font-mono text-xs font-semibold text-brand-green-700 dark:text-brand-green-400">
                  0{idx + 1}.
                </span>
                <h3 className="font-display mt-2 text-base font-semibold text-navy-900 dark:text-white">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {val.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-navy-100 bg-navy-50/70 p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
            {t.about.commitmentTitle}
          </h2>
          <p
            className={`mt-2 max-w-4xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base ${
              showFullCommitment ? '' : 'line-clamp-2'
            }`}
          >
            {commitmentText}
          </p>
          <button
            type="button"
            onClick={() => setShowFullCommitment((p) => !p)}
            className="mt-2.5 text-xs font-semibold text-navy-800 hover:underline dark:text-sky-300"
          >
            {showFullCommitment ? t.common.readLess : t.common.readMore}
          </button>
        </div>

        {/* Interactive Location Map */}
        <div className="mt-10">
          <CompanyLocationMap
            lat={settings.mapLat}
            lng={settings.mapLng}
            plusCode={settings.mapPlusCode}
            addressLabel={language === 'am' ? settings.locationAm : settings.locationEn}
            language={language}
            compact
          />
        </div>
      </section>
    </div>
  );
}
