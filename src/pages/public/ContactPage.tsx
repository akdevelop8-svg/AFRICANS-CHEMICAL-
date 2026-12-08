import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Info, MapPin } from 'lucide-react';
import { CompanyLocationMap } from '../../components/CompanyLocationMap';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog, submitPublicEnquiry } from '../../services/dataService';
import { INITIAL_COMPANY_SETTINGS } from '../../services/seedData';
import type { CompanySettings, EnquiryTopic } from '../../types/domain';
import {
  validateGeneralEnquiry,
  type EnquiryFormInput,
  type EnquiryValidationErrors,
} from '../../utils/validation';

const INITIAL_FORM: EnquiryFormInput = {
  fullName: '',
  organization: '',
  phoneOrContact: '',
  enquiryTopic: 'COMPANY_INFO',
  subject: '',
  message: '',
};

export function ContactPage() {
  const { language, t } = useLanguage();
  const [settings, setSettings] = useState<CompanySettings>(INITIAL_COMPANY_SETTINGS);
  const [form, setForm] = useState<EnquiryFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<EnquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    void fetchPublicCatalog().then((res) => setSettings(res.companySettings));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateGeneralEnquiry(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitPublicEnquiry({
        fullName: form.fullName.trim(),
        organization: form.organization.trim(),
        phoneOrContact: form.phoneOrContact.trim(),
        enquiryTopic: form.enquiryTopic as EnquiryTopic,
        subject: form.subject.trim(),
        message: form.message.trim(),
        preferredLanguage: language,
      });
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch {
      setSubmitError(
        language === 'am'
          ? 'መልዕክቱን መላክ አልተቻለም። እባክዎ ደግመው ይሞክሩ።'
          : 'Unable to submit enquiry. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-14 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.contact.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {t.contact.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>{t.contact.notice}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-green-700 dark:text-brand-green-400"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                    {t.contact.locationTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {language === 'am' ? settings.locationAm : settings.locationEn}
                  </p>
                </div>
              </div>

              {(settings.contactPhone || settings.contactEmail || settings.officeHoursEn) && (
                <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {settings.contactPhone && (
                    <p>
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Phone:{' '}
                      </span>
                      <span className="tabular-nums">{settings.contactPhone}</span>
                    </p>
                  )}
                  {settings.contactEmail && (
                    <p>
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Email:{' '}
                      </span>
                      <span>{settings.contactEmail}</span>
                    </p>
                  )}
                  {(language === 'am' ? settings.officeHoursAm : settings.officeHoursEn) && (
                    <p>
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Hours:{' '}
                      </span>
                      <span>
                        {language === 'am'
                          ? settings.officeHoursAm
                          : settings.officeHoursEn}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>

            <CompanyLocationMap
              lat={settings.mapLat}
              lng={settings.mapLng}
              plusCode={settings.mapPlusCode}
              addressLabel={language === 'am' ? settings.locationAm : settings.locationEn}
              language={language}
              compact
            />
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              {submitted ? (
                <div className="py-6 text-center">
                  <CheckCircle2
                    className="mx-auto h-12 w-12 text-brand-green-600"
                    aria-hidden="true"
                  />
                  <h2 className="font-display mt-4 text-xl font-bold text-navy-900 dark:text-white">
                    {t.contact.successTitle}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                    {t.contact.successBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 min-h-[44px] rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600"
                  >
                    {t.contact.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
                    {t.contact.formTitle}
                  </h2>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-fullName"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {t.contact.fields.fullName}
                      </label>
                      <input
                        id="enquiry-fullName"
                        type="text"
                        value={form.fullName}
                        onChange={(e) =>
                          setForm({ ...form, fullName: e.target.value })
                        }
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {t.contact.validation[errors.fullName]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-organization"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {t.contact.fields.organization}
                      </label>
                      <input
                        id="enquiry-organization"
                        type="text"
                        value={form.organization}
                        onChange={(e) =>
                          setForm({ ...form, organization: e.target.value })
                        }
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-phone"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {t.contact.fields.phoneOrContact}
                      </label>
                      <input
                        id="enquiry-phone"
                        type="text"
                        value={form.phoneOrContact}
                        onChange={(e) =>
                          setForm({ ...form, phoneOrContact: e.target.value })
                        }
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      {errors.phoneOrContact && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {t.contact.validation[errors.phoneOrContact]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-topic"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {t.contact.fields.topic}
                      </label>
                      <select
                        id="enquiry-topic"
                        value={form.enquiryTopic}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            enquiryTopic: e.target.value as EnquiryTopic,
                          })
                        }
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <option value="COMPANY_INFO">
                          {t.contact.topics.COMPANY_INFO}
                        </option>
                        <option value="BUSINESS_PARTNERSHIP">
                          {t.contact.topics.BUSINESS_PARTNERSHIP}
                        </option>
                        <option value="GENERAL_WEBSITE">
                          {t.contact.topics.GENERAL_WEBSITE}
                        </option>
                      </select>
                      {errors.enquiryTopic && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {t.contact.validation[errors.enquiryTopic]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-subject"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t.contact.fields.subject}
                    </label>
                    <input
                      id="enquiry-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {errors.subject && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {t.contact.validation[errors.subject]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {t.contact.fields.message}
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {t.contact.validation[errors.message]}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-green-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:opacity-60"
                  >
                    {submitting
                      ? t.contact.fields.submitting
                      : t.contact.fields.submit}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
