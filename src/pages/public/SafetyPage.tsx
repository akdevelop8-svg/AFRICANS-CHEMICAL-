import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function SafetyPage() {
  const { language, t } = useLanguage();

  const ghsConceptCards = [
    {
      code: 'GHS05',
      title: language === 'am' ? 'መበላሸት / ዝገት (Corrosion)' : 'Corrosion Hazard',
      desc:
        language === 'am'
          ? 'በቆዳ፣ በዓይን ወይም በብረት ላይ ጉዳት ሊያደርሱ የሚችሉ ንጥረ ነገሮችን ለመለየት በSDS ውስጥ ይጠቀሳል።'
          : 'Used in formal GHS classifications for substances capable of severe skin/eye damage or metal corrosion.',
    },
    {
      code: 'GHS07',
      title: language === 'am' ? 'የጤና ማስጠንቀቂያ (Exclamation)' : 'Irritation / General Hazard',
      desc:
        language === 'am'
          ? 'ለቆዳ ወይም ለዓይን መቆጣት እና ለተወሰኑ የጤና ማስጠንቀቂያዎች በSDS መሠረት የሚመደብ ምልክት።'
          : 'Indicates specific acute or irritation hazard categories recorded in Section 2 of an official SDS.',
    },
    {
      code: 'GHS09',
      title: language === 'am' ? 'የአካባቢ ጥበቃ (Environment)' : 'Aquatic Environment',
      desc:
        language === 'am'
          ? 'በውሃ አካላት እና በአካባቢ ላይ ሊኖር የሚችለውን ተጽዕኖ በመደበኛ የSDS ግምገማ መሠረት ያሳያል።'
          : 'Communicates documented environmental and aquatic toxicity classifications verified by suppliers.',
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-14 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.safety.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {t.safety.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>{t.safety.notice}</p>
        </div>

        <div className="mt-10 space-y-5">
          {t.safety.sections.map((section) => (
            <article
              key={section.num}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-7"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-semibold text-brand-green-700 dark:text-brand-green-400">
                  {section.num}
                </span>
                <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white sm:text-xl">
                  {section.title}
                </h2>
              </div>
              <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                {section.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
              {language === 'am'
                ? 'የጂ.ኤች.ኤስ (GHS) ምደባ ክፍሎች ምሳሌ (ትምህርታዊ ማብራሪያ)'
                : 'Examples of Standard GHS Communication Elements (Educational Reference)'}
            </h2>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ghsConceptCards.map((card) => (
              <div
                key={card.code}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                  {card.code}
                </p>
                <h3 className="font-display mt-1.5 text-base font-semibold text-navy-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
