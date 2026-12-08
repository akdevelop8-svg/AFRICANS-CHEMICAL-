import { useEffect, useState, type FormEvent } from 'react';
import { Bell, Megaphone, Send, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  getOrCreateVisitorThreadId,
  getReadBroadcastIds,
  loadStore,
  markThreadReadByUser,
  sendUserSiteMessage,
} from '../services/dataService';
import type { SiteMessage } from '../types/domain';
import {
  countUnreadForPublicThread,
  getMessagesForPublicThread,
  validateSiteMessageBody,
} from '../utils/validation';

interface PublicNotificationInboxProps {
  variant?: 'topbar' | 'header';
}

export function PublicNotificationInbox({
  variant = 'header',
}: PublicNotificationInboxProps) {
  const { language } = useLanguage();
  const { customer } = useAuth();
  const threadId = customer?.id || getOrCreateVisitorThreadId();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<SiteMessage[]>(() => loadStore().siteMessages);
  const [readBroadcastIds, setReadBroadcastIds] = useState<string[]>(() =>
    getReadBroadcastIds(),
  );
  const [senderName, setSenderName] = useState(customer?.fullName || '');
  const [senderContact, setSenderContact] = useState(
    customer?.email || customer?.phone || '',
  );
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const refresh = () => {
    setMessages(loadStore().siteMessages);
    setReadBroadcastIds(getReadBroadcastIds());
  };

  useEffect(() => {
    refresh();
    const onUpdate = () => refresh();
    window.addEventListener('ac-messages-updated', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener('ac-messages-updated', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, [threadId]);

  useEffect(() => {
    if (customer) {
      setSenderName(customer.fullName);
      setSenderContact(customer.email || customer.phone);
    }
  }, [customer]);

  const threadMessages = getMessagesForPublicThread(messages, threadId);
  const unreadCount = countUnreadForPublicThread(
    messages,
    threadId,
    readBroadcastIds,
  );

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      markThreadReadByUser(threadId);
      refresh();
    }
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateSiteMessageBody(body);
    if (err) {
      setError(
        language === 'am'
          ? 'እባክዎ ትክክለኛ መልዕክት ይጻፉ።'
          : err,
      );
      return;
    }
    setError(null);
    setSending(true);
    try {
      await sendUserSiteMessage({
        threadId,
        senderName: senderName.trim() || (customer?.fullName ?? 'Website Visitor'),
        senderContact: senderContact.trim() || customer?.email || '',
        body,
      });
      setBody('');
      refresh();
    } finally {
      setSending(false);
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
        aria-label={
          language === 'am'
            ? `ማሳወቂያ እና መልዕክቶች (${unreadCount})`
            : `Notifications & Messages (${unreadCount})`
        }
        aria-expanded={open}
        data-testid="public-notification-bell"
        className={triggerClass}
      >
        <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
        {variant === 'topbar' && (
          <span className="hidden sm:inline">
            {language === 'am' ? 'መልዕክቶች' : 'Messages'}
          </span>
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
          aria-label={
            language === 'am'
              ? 'ከአስተዳዳሪ ጋር መገናኛ'
              : 'Messages & Admin Notifications'
          }
          className="fixed inset-x-3 top-16 z-50 mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[390px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-navy-950 px-4 py-3 text-white dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand-green-400" aria-hidden="true" />
              <div>
                <h2 className="font-display text-sm font-bold">
                  {language === 'am'
                    ? 'መልዕክቶች እና ማሳወቂያዎች'
                    : 'Messages & Notifications'}
                </h2>
                <p className="text-[11px] text-slate-300">
                  {language === 'am'
                    ? 'ከAFRICANS CHEMICAL አስተዳደር ጋር በቀጥታ ይነጋገሩ'
                    : 'Direct communication with AFRICANS CHEMICAL Admin'}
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

          {/* Messages Stream */}
          <div className="max-h-72 space-y-2.5 overflow-y-auto bg-slate-50 p-3.5 dark:bg-slate-950/60">
            {threadMessages.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {language === 'am'
                  ? 'ገና መልዕክት የለም። ከታች መልዕክት ይላኩ።'
                  : 'No messages yet. Send a message below.'}
              </p>
            ) : (
              threadMessages.map((msg) => {
                const isAdmin = msg.senderKind === 'ADMIN';
                const isBroadcast = msg.recipientTarget === 'ALL_USERS';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl border p-3 text-xs ${
                      isAdmin
                        ? 'border-navy-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                        : 'ml-6 border-brand-green-600/30 bg-brand-green-50 text-slate-900 dark:border-brand-green-700/50 dark:bg-brand-green-950/40 dark:text-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-navy-900 dark:text-brand-green-400">
                        {isBroadcast ? (
                          <Megaphone className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : isAdmin ? (
                          <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : null}
                        <span>
                          {isAdmin ? msg.senderName : msg.senderName || 'You'}
                        </span>
                      </span>
                      <time className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {msg.createdAt.slice(0, 16).replace('T', ' ')}
                      </time>
                    </div>
                    <p className="mt-1.5 leading-relaxed whitespace-pre-wrap">
                      {msg.body}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Send Message Form */}
          <form
            onSubmit={handleSend}
            className="space-y-2.5 border-t border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
          >
            {!customer && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={language === 'am' ? 'ስምዎ' : 'Your name'}
                  className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-navy-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="text"
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder={
                    language === 'am' ? 'ስልክ ወይም ኢሜይል' : 'Phone / Email'
                  }
                  className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-navy-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            )}

            {error && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={
                  language === 'am'
                    ? 'ለአስተዳዳሪው መልዕክት ይጻፉ...'
                    : 'Write a message to Admin...'
                }
                className="flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:border-navy-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label={language === 'am' ? 'መልዕክት ላክ' : 'Send message'}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand-green-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'am' ? 'ላክ' : 'Send'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
