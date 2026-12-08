import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPublicCatalog } from '../../services/dataService';
import { INITIAL_NEWS_POSTS } from '../../services/seedData';
import type { NewsPost } from '../../types/domain';

export function NewsPage() {
  const { language, t } = useLanguage();
  const [posts, setPosts] = useState<NewsPost[]>(INITIAL_NEWS_POSTS);
  const [query, setQuery] = useState('');
  const [activePost, setActivePost] = useState<NewsPost | null>(null);

  useEffect(() => {
    void fetchPublicCatalog().then((res) => setPosts(res.newsPosts));
  }, []);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => {
      const haystack = `${p.titleEn} ${p.titleAm} ${p.summaryEn} ${p.summaryAm} ${p.categoryEn} ${p.categoryAm}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, query]);

  return (
    <div className="bg-white dark:bg-slate-950">
      <section className="border-b border-slate-200 bg-navy-950 py-14 text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {t.news.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {t.news.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-md">
          <label htmlFor="news-search" className="sr-only">
            {t.news.searchPlaceholder}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="news-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.news.searchPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {t.news.empty}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {language === 'am' ? post.categoryAm : post.categoryEn}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time className="tabular-nums">
                      {(post.publishedAt || post.updatedAt).slice(0, 10)}
                    </time>
                  </div>
                  <h2 className="font-display mt-2 text-xl font-bold text-navy-900 dark:text-white">
                    {language === 'am' ? post.titleAm : post.titleEn}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {language === 'am' ? post.summaryAm : post.summaryEn}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-brand-green-600"
                  >
                    {t.news.readMore}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {language === 'am'
                      ? activePost.categoryAm
                      : activePost.categoryEn}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time className="tabular-nums">
                    {(activePost.publishedAt || activePost.updatedAt).slice(
                      0,
                      10,
                    )}
                  </time>
                </div>
                <h2
                  id="news-modal-title"
                  className="font-display mt-2 text-2xl font-bold text-navy-900 dark:text-white"
                >
                  {language === 'am' ? activePost.titleAm : activePost.titleEn}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label={t.news.closeArticle}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
              {language === 'am' ? activePost.bodyAm : activePost.bodyEn}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
