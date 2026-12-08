import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { AppRole, NewsPost } from '../../types/domain';
import { getRolePermissions } from '../../utils/rbac';

interface NewsManagerProps {
  role: AppRole;
  actorName: string;
  posts: NewsPost[];
  onSavePost: (post: NewsPost, isNew: boolean) => void;
}

export function AdminNewsSection({
  role,
  actorName,
  posts,
  onSavePost,
}: NewsManagerProps) {
  const { language } = useLanguage();
  const perms = getRolePermissions(role);
  const [editing, setEditing] = useState<NewsPost | null>(null);
  const [isNew, setIsNew] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {language === 'am'
            ? 'የታተሙ ማስታወቂያዎች ወዲያውኑ በሕዝብ ዜና ገጽ ላይ ይታያሉ።'
            : 'Published posts appear live on the public News & Updates page.'}
        </p>
        {perms.canManageNews && (
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing({
                id: `news-${Date.now()}`,
                slug: `update-${Date.now()}`,
                titleEn: '',
                titleAm: '',
                summaryEn: '',
                summaryAm: '',
                bodyEn: '',
                bodyAm: '',
                categoryEn: 'Company Announcement',
                categoryAm: 'የኩባንያ ማስታወቂያ',
                isPublished: false,
                publishedAt: null,
                authorName: actorName,
                updatedAt: new Date().toISOString(),
              });
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-green-600 px-4 text-xs font-semibold text-white hover:bg-brand-green-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'am' ? 'አዲስ ማስታወቂያ' : 'New Announcement'}</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span
                  className={`font-mono font-semibold ${
                    post.isPublished
                      ? 'text-brand-green-700 dark:text-brand-green-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {post.isPublished ? 'PUBLISHED' : 'DRAFT'}
                </span>
                <span>·</span>
                <span>{language === 'am' ? post.categoryAm : post.categoryEn}</span>
              </div>
              <h3 className="font-display mt-1 text-base font-bold text-navy-900 dark:text-white">
                {language === 'am' ? post.titleAm : post.titleEn}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {language === 'am' ? post.summaryAm : post.summaryEn}
              </p>
            </div>

            {perms.canManageNews && (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setEditing(post);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSavePost(
                      {
                        ...post,
                        isPublished: !post.isPublished,
                        publishedAt: !post.isPublished
                          ? new Date().toISOString()
                          : post.publishedAt,
                        updatedAt: new Date().toISOString(),
                      },
                      false,
                    )
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
                    post.isPublished
                      ? 'bg-navy-900 hover:bg-navy-800 dark:bg-slate-700 dark:hover:bg-slate-600'
                      : 'bg-brand-green-600 hover:bg-brand-green-700'
                  }`}
                >
                  {post.isPublished ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editing.titleEn.trim() || !editing.titleAm.trim()) return;
              onSavePost(
                {
                  ...editing,
                  publishedAt: editing.isPublished
                    ? editing.publishedAt || new Date().toISOString()
                    : null,
                  updatedAt: new Date().toISOString(),
                },
                isNew,
              );
              setEditing(null);
            }}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                {isNew ? 'Create News Announcement' : 'Edit Announcement'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Title (English)"
                value={editing.titleEn}
                onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                required
                placeholder="Title (Amharic)"
                value={editing.titleAm}
                onChange={(e) => setEditing({ ...editing, titleAm: e.target.value })}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                placeholder="Summary (English)"
                value={editing.summaryEn}
                onChange={(e) => setEditing({ ...editing, summaryEn: e.target.value })}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                placeholder="Summary (Amharic)"
                value={editing.summaryAm}
                onChange={(e) => setEditing({ ...editing, summaryAm: e.target.value })}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <textarea
              rows={3}
              placeholder="Full Body (English)"
              value={editing.bodyEn}
              onChange={(e) => setEditing({ ...editing, bodyEn: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <textarea
              rows={3}
              placeholder="Full Body (Amharic)"
              value={editing.bodyAm}
              onChange={(e) => setEditing({ ...editing, bodyAm: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={editing.isPublished}
                onChange={(e) =>
                  setEditing({ ...editing, isPublished: e.target.checked })
                }
              />
              <span>Publish immediately to public News page</span>
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[40px] rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white hover:bg-brand-green-700"
              >
                Save Post
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
