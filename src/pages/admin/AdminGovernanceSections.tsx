import { useState, type FormEvent } from 'react';
import { CheckCircle2, Database, MapPin, Plus, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import type {
  ActivityLog,
  AppRole,
  CompanySettings,
  EnquiryStatus,
  GeneralEnquiry,
  StaffUser,
} from '../../types/domain';
import { getRolePermissions } from '../../utils/rbac';

/* --- General Enquiries --- */
export function AdminEnquiriesSection({
  role,
  enquiries,
  onUpdateEnquiry,
}: {
  role: AppRole;
  enquiries: GeneralEnquiry[];
  onUpdateEnquiry: (next: GeneralEnquiry) => void;
}) {
  const perms = getRolePermissions(role);

  return (
    <div className="space-y-4">
      {enquiries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No general corporate enquiries received yet.
        </div>
      ) : (
        enquiries.map((enq) => (
          <div
            key={enq.id}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-brand-green-700 dark:text-brand-green-400">
                    {enq.enquiryTopic}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">{enq.createdAt.slice(0, 10)}</span>
                </div>
                <h3 className="font-display mt-1 text-base font-bold text-navy-900 dark:text-white">
                  {enq.subject}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {enq.fullName}
                  {enq.organization ? ` (${enq.organization})` : ''} ·{' '}
                  {enq.phoneOrContact}
                </p>
              </div>

              <select
                aria-label={`Status for ${enq.subject}`}
                disabled={!perms.canManageEnquiries}
                value={enq.status}
                onChange={(e) =>
                  onUpdateEnquiry({
                    ...enq,
                    status: e.target.value as EnquiryStatus,
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs font-semibold text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="NEW">NEW</option>
                <option value="IN_REVIEW">IN_REVIEW</option>
                <option value="RESPONDED">RESPONDED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {enq.message}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

/* --- Staff Management (OWNER only) --- */
export function AdminUsersSection({
  role,
  users,
  onSaveUser,
}: {
  role: AppRole;
  users: StaffUser[];
  onSaveUser: (u: StaffUser, isNew: boolean) => void;
}) {
  const perms = getRolePermissions(role);
  const [creating, setCreating] = useState<StaffUser | null>(null);

  if (!perms.canManageUsers) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200">
        Only the OWNER account can authorize administrator accounts and change staff roles.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          5-Role RBAC permissions are enforced strictly by the OWNER account and PostgreSQL RLS.
        </p>
        <button
          type="button"
          onClick={() =>
            setCreating({
              id: `usr-${Date.now()}`,
              fullName: '',
              username: '',
              email: '',
              department: 'Operations',
              role: 'VIEWER',
              isActive: true,
              createdAt: new Date().toISOString(),
            })
          }
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-navy-900 px-4 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Authorize Staff Account</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Staff Member</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-navy-900 dark:text-white">
                    {u.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {u.email}
                  </p>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">
                  {u.username}
                </td>
                <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                  {u.department}
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Role for ${u.fullName}`}
                    value={u.role}
                    onChange={(e) =>
                      onSaveUser({ ...u, role: e.target.value as AppRole }, false)
                    }
                    className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="OWNER">OWNER</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                    <option value="CATALOG_MANAGER">CATALOG_MANAGER</option>
                    <option value="VIEWER">VIEWER</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      onSaveUser({ ...u, isActive: !u.isActive }, false)
                    }
                    className={`rounded-md px-3 py-1 font-mono text-xs font-semibold ${
                      u.isActive
                        ? 'bg-brand-green-50 text-brand-green-700 dark:bg-brand-green-700/20 dark:text-brand-green-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {u.isActive ? 'ACTIVE' : 'DISABLED'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {creating && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!creating.fullName.trim() || !creating.email.trim()) return;
              onSaveUser(
                {
                  ...creating,
                  username:
                    creating.username.trim() || creating.email.split('@')[0],
                },
                true,
              );
              setCreating(null);
            }}
            className="w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                Authorize Staff Account
              </h3>
              <button
                type="button"
                onClick={() => setCreating(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={creating.fullName}
              onChange={(e) => setCreating({ ...creating, fullName: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              placeholder="Staff Login Username"
              value={creating.username}
              onChange={(e) => setCreating({ ...creating, username: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="email"
              required
              placeholder="Staff Email"
              value={creating.email}
              onChange={(e) => setCreating({ ...creating, email: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              placeholder="Department"
              value={creating.department}
              onChange={(e) =>
                setCreating({ ...creating, department: e.target.value })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <select
              value={creating.role}
              onChange={(e) =>
                setCreating({ ...creating, role: e.target.value as AppRole })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
              <option value="CATALOG_MANAGER">CATALOG_MANAGER</option>
              <option value="VIEWER">VIEWER</option>
              <option value="OWNER">OWNER</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(null)}
                className="min-h-[40px] rounded-lg border border-slate-200 px-4 text-xs dark:border-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-navy-900 px-5 text-xs font-semibold text-white dark:bg-brand-green-600"
              >
                Save Staff Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* --- Activity Logs --- */
export function AdminLogsSection({ logs }: { logs: ActivityLog[] }) {
  const [search, setSearch] = useState('');
  const filtered = logs.filter((l) =>
    `${l.actorEmail} ${l.action} ${l.entityType} ${l.details}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter activity logs..."
        className="min-h-[40px] w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {log.createdAt.slice(0, 19).replace('T', ' ')}
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-navy-900 dark:text-white">
                    {log.actorEmail}
                  </span>{' '}
                  <span className="font-mono text-[11px] text-brand-green-700 dark:text-brand-green-400">
                    ({log.actorRole})
                  </span>
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-navy-900 dark:text-slate-200">
                  {log.action}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {log.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* --- Settings & Verified Map Pin Location --- */
export function AdminSettingsSection({
  role,
  settings,
  onSaveSettings,
}: {
  role: AppRole;
  settings: CompanySettings;
  onSaveSettings: (next: CompanySettings) => void;
}) {
  const { language, setLanguage } = useLanguage();
  const perms = getRolePermissions(role);
  const [form, setForm] = useState<CompanySettings>(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!perms.canManageSettings) return;
    onSaveSettings({
      ...form,
      defaultLanguage: language,
      updatedAt: new Date().toISOString(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          <Database className="h-5 w-5 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
            Supabase Backend & Storage Configuration
          </h2>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {isSupabaseConfigured
            ? 'Live Supabase client environment detected.'
            : 'Running in Local Preview Mode. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and apply supabase/migrations/001–004 for cloud sync.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:grid-cols-2">
          <div>
            <span className="font-semibold text-navy-900 dark:text-white">
              Private SDS Bucket:{' '}
            </span>
            <span className="font-mono">safety-documents</span>
          </div>
          <div>
            <span className="font-semibold text-navy-900 dark:text-white">
              Public Media Bucket:{' '}
            </span>
            <span className="font-mono">equipment-media</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-2.5">
          <MapPin className="h-5 w-5 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
            Verified Office Address & Interactive Map Coordinates
          </h2>
        </div>

        {saved && (
          <div className="flex items-center gap-2 rounded-lg border border-brand-green-600/30 bg-brand-green-50 p-3 text-xs text-brand-green-700 dark:bg-brand-green-700/15 dark:text-brand-green-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>Office location and portal settings saved.</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Verified Address (English)
            </label>
            <input
              type="text"
              disabled={!perms.canManageSettings}
              value={form.locationEn}
              onChange={(e) => setForm({ ...form, locationEn: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Verified Address (Amharic)
            </label>
            <input
              type="text"
              disabled={!perms.canManageSettings}
              value={form.locationAm}
              onChange={(e) => setForm({ ...form, locationAm: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Map Latitude
            </label>
            <input
              type="number"
              step="0.0001"
              disabled={!perms.canManageSettings}
              value={form.mapLat}
              onChange={(e) =>
                setForm({ ...form, mapLat: Number(e.target.value) || 9.0319 })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Map Longitude
            </label>
            <input
              type="number"
              step="0.0001"
              disabled={!perms.canManageSettings}
              value={form.mapLng}
              onChange={(e) =>
                setForm({ ...form, mapLng: Number(e.target.value) || 38.7324 })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Google Maps Plus Code Reference
            </label>
            <input
              type="text"
              disabled={!perms.canManageSettings}
              value={form.mapPlusCode}
              onChange={(e) => setForm({ ...form, mapPlusCode: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Active Display Language (Amharic Default)
            </label>
          </div>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => setLanguage('am')}
              className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold ${
                language === 'am'
                  ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                  : 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              አማርኛ (Amharic)
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold ${
                language === 'en'
                  ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                  : 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {perms.canManageSettings && (
          <button
            type="submit"
            className="min-h-[40px] rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white hover:bg-brand-green-700"
          >
            Save Settings & Map Coordinates
          </button>
        )}
      </form>
    </div>
  );
}
