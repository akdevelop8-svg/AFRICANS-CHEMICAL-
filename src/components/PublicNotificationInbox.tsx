import { useEffect, useState } from 'react';
import { Bell, Megaphone, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  fetchPublicNotifications,
  markPublicNoticeRead,
} from '../services/dataService';
import type { SiteMessage } from '../types/domain';

interface PublicNotificationInboxProps {
  variant?: 'topbar' | 'header';
}

export function PublicNotificationInbox({
  variant = 'header',
}: PublicNotificationInboxProps) {
  const { language } = useLanguage();
  const { customer } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<SiteMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const notices = await fetchPublicNotifications(customer?.id ?? null);
      setMessages(notices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    const onUpdate = () => void refresh();
    window.addEventListener('ac-messages-updated', onUpdate);
    window.addEventListener('storage', onUpdate);
    const poll = window.setInterval(onUpdate, 25000);
    return () => {
      window.clearInterval(poll);
      window.removeEventListener('ac-messages-updated', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, [customer?.id]);

  const unreadCount = messages.filter((message) => !message.isReadByUser).length;

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) void refresh();
  };

  const handleMarkRead = async (messageId: string) => {
    try {
      await markPublicNoticeRead(messageId, customer?.id ?? null);
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId ? { ...message, isReadByUser: true } : message,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update notification.');
    }
  };

  const triggerClass =
    variant === 'topbar'
      ? 'relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-white/15 bg-navy-900 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-navy-800 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
      : 'relative inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-navy-900 shadow-xs transition-colors hover:border-navy-800 hover:bg-navy-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={language === 'am' ? `ማሳወቂያዎች (${unreadCount})` : `Notifications (${unreadCount})`}
        aria-expanded={open}
        data-testid="public-notification-bell"
        className={triggerClass}
      >
        <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
        {variant === 'topbar' && (
          <span className="hidden sm:inline">{language === 'am' ? 'ማሳወቂያ' : 'Notifications'}</span>
        )}
        {unreadCount > 0 && (
          <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-green-600 px-1 font-mono text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'am' ? 'የAdmin ማሳወቂያዎች' : 'Admin notifications'}
          className="fixed inset-x-3 top-16 z-50 mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[390px]"
        >
          <div className="flex items-center justify-between border-b border-slate-200 bg-navy-950 px-4 py-3 text-white dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-green-400" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold">
                  {language === 'am' ? 'ማሳወቂያዎች' : 'Notifications'}
                </h2>
                <p className="text-[11px] text-slate-300">
                  {language === 'am'
                    ? 'ከAFRICANS CHEMICAL Admin የተላኩ መረጃዎች'
                    : 'Announcements sent by AFRICANS CHEMICAL Admin'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="max-h-96 space-y-2.5 overflow-y-auto bg-slate-50 p-3.5 dark:bg-slate-950/60">
            {loading && (
              <p className="py-5 text-center text-xs text-slate-500">
                {language === 'am' ? 'በመጫን ላይ...' : 'Loading notifications...'}
              </p>
            )}
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}
            {!loading && messages.length === 0 && !error && (
              <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {language === 'am' ? 'እስካሁን ማሳወቂያ የለም።' : 'No notifications yet.'}
              </p>
            )}
            {messages.map((message) => (
              <article
                key={message.id}
                className={`rounded-xl border p-3 text-xs ${
                  message.isReadByUser
                    ? 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                    : 'border-brand-green-600/40 bg-brand-green-50 dark:border-brand-green-700/50 dark:bg-brand-green-950/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900 dark:text-brand-green-400">
                    {message.recipientTarget === 'ALL_USERS' ? (
                      <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {message.senderName}
                  </span>
                  <time className="font-mono text-[10px] text-slate-400">
                    {new Date(message.createdAt).toLocaleString(language === 'am' ? 'am-ET' : 'en-GB')}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-800 dark:text-slate-100">
                  {message.body}
                </p>
                {!message.isReadByUser && customer && (
                  <button
                    type="button"
                    onClick={() => void handleMarkRead(message.id)}
                    className="mt-2 text-[11px] font-semibold text-brand-green-700 hover:underline dark:text-brand-green-400"
                  >
                    {language === 'am' ? 'እንደተነበበ ምልክት አድርግ' : 'Mark as read'}
                  </button>
                )}
              </article>
            ))}
          </div>
          {!customer && (
            <div className="border-t border-slate-200 px-4 py-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {language === 'am'
                ? 'ለግል ማሳወቂያዎች ወደ ደንበኛ አካውንትዎ ይግቡ።'
                : 'Sign in to receive notifications addressed to your account.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
