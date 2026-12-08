import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, UploadCloud, X } from 'lucide-react';
import type { AppRole, CompanySettings, WebsiteContent } from '../../types/domain';
import { getRolePermissions } from '../../utils/rbac';

interface AdminWebsiteCmsSectionProps {
  role: AppRole;
  websiteContent: WebsiteContent;
  companySettings: CompanySettings;
  onSaveCms: (cms: WebsiteContent, settings: CompanySettings) => void;
}

export function AdminWebsiteCmsSection({
  role,
  websiteContent,
  companySettings,
  onSaveCms,
}: AdminWebsiteCmsSectionProps) {
  const perms = getRolePermissions(role);
  const [cmsForm, setCmsForm] = useState<WebsiteContent>(websiteContent);
  const [settingsForm, setSettingsForm] =
    useState<CompanySettings>(companySettings);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handlePublish = (e?: FormEvent) => {
    e?.preventDefault();
    if (!perms.canManageWebsiteContent) return;
    const now = new Date().toISOString();
    onSaveCms(
      { ...cmsForm, updatedAt: now },
      { ...settingsForm, updatedAt: now },
    );
    setPreviewOpen(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
            Website Content CMS (Live Bilingual Copy)
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Edit homepage hero headlines, about commitments, company details, and footer copy without touching code.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Preview Before Publish</span>
          </button>
          {perms.canManageWebsiteContent && (
            <button
              type="button"
              onClick={() => handlePublish()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-green-600 px-4 text-xs font-semibold text-white hover:bg-brand-green-700"
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              <span>Publish Website Copy</span>
            </button>
          )}
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-brand-green-600/30 bg-brand-green-50 p-3 text-xs font-semibold text-brand-green-700 dark:border-brand-green-500/30 dark:bg-brand-green-900/20 dark:text-brand-green-400">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Website content published and synced to public website pages.</span>
        </div>
      )}

      <form onSubmit={handlePublish} className="space-y-6">
        {/* Hero Copy */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">
            Homepage Hero Section
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hero Headline (English)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.heroHeadlineEn}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, heroHeadlineEn: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hero Headline (Amharic)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.heroHeadlineAm}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, heroHeadlineAm: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Supporting Tagline (English)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.heroSubheadlineEn}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, heroSubheadlineEn: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Supporting Tagline (Amharic)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.heroSubheadlineAm}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, heroSubheadlineAm: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hero Body Copy (English)
              </label>
              <textarea
                rows={3}
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.heroBodyEn}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, heroBodyEn: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hero Body Copy (Amharic)
              </label>
              <textarea
                rows={3}
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.heroBodyAm}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, heroBodyAm: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
          </div>
        </div>

        {/* Company Overview, Mission, Location & Contact */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">
            Corporate Overview, Mission & Verified Address
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Location (English)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={settingsForm.locationEn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, locationEn: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Location (Amharic)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={settingsForm.locationAm}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, locationAm: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Official Phone (Optional — leave blank if unverified)
              </label>
              <input
                type="text"
                disabled={!perms.canManageWebsiteContent}
                value={settingsForm.contactPhone}
                placeholder="Not configured"
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Official Email (Optional — leave blank if unverified)
              </label>
              <input
                type="email"
                disabled={!perms.canManageWebsiteContent}
                value={settingsForm.contactEmail}
                placeholder="Not configured"
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Overview (English)
              </label>
              <textarea
                rows={3}
                disabled={!perms.canManageWebsiteContent}
                value={settingsForm.overviewEn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, overviewEn: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Overview (Amharic)
              </label>
              <textarea
                rows={3}
                disabled={!perms.canManageWebsiteContent}
                value={settingsForm.overviewAm}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, overviewAm: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                About Commitment Banner (English)
              </label>
              <textarea
                rows={2}
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.aboutCommitmentEn}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, aboutCommitmentEn: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Footer Note (English)
              </label>
              <textarea
                rows={2}
                disabled={!perms.canManageWebsiteContent}
                value={cmsForm.footerNoteEn}
                onChange={(e) =>
                  setCmsForm({ ...cmsForm, footerNoteEn: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Preview Before Publish Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                Website CMS Live Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-navy-900 p-8 text-white">
              <p className="text-xs font-semibold text-sky-300">
                {cmsForm.heroSubheadlineEn}
              </p>
              <h4 className="font-display mt-2 text-2xl font-extrabold">
                {cmsForm.heroHeadlineEn}
              </h4>
              <p className="mt-3 text-sm text-slate-200">{cmsForm.heroBodyEn}</p>
            </div>
            <div className="space-y-2 p-6 text-xs text-slate-600 dark:text-slate-300">
              <p>
                <strong>Amharic Headline:</strong> {cmsForm.heroHeadlineAm}
              </p>
              <p>
                <strong>Location:</strong> {settingsForm.locationEn}
              </p>
              <p>
                <strong>Footer Note:</strong> {cmsForm.footerNoteEn}
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/60">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Close Preview
              </button>
              {perms.canManageWebsiteContent && (
                <button
                  type="button"
                  onClick={() => handlePublish()}
                  className="min-h-[38px] rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white hover:bg-brand-green-700"
                >
                  Confirm & Publish Live
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
