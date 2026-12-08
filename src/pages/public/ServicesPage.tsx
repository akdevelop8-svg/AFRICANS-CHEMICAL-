import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function ServicesPage() {
  const { t } = useLanguage();
  const [expandedNum, setExpandedNum] = useState<string | null>(null);

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-14 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.services.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {t.services.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>{t.services.disclaimer}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {t.services.items.map((service) => {
            const expanded = expandedNum === service.num;
            return (
              <article
                key={service.num}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-7"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-semibold text-brand-green-700 dark:text-brand-green-400">
                    {service.num}
                  </span>
                  <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                    {service.title}
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {service.summary}
                </p>

                {expanded && (
                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    {service.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-600 dark:text-brand-green-400"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={() => setExpandedNum(expanded ? null : service.num)}
                  className="mt-4 text-xs font-semibold text-navy-800 hover:underline dark:text-sky-300"
                >
                  {expanded ? t.common.readLess : t.common.readMore}
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
              {t.home.ctaPrimary}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.contact.subtitle}
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 dark:bg-brand-green-600"
          >
            {t.nav.contact}
          </Link>
        </div>
      </section>
    </div>
  );
}
