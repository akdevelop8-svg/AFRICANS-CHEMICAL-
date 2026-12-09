import { useMemo, useState, type FormEvent } from 'react';
import { Bell, CheckCheck, Megaphone, Send, UserRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { CustomerProfile, SiteMessage } from '../../types/domain';
import { validateSiteMessageBody } from '../../utils/validation';

interface AdminMessagesSectionProps {
  messages: SiteMessage[];
  customers: CustomerProfile[];
  actorName: string;
  onSendMessage: (params: { recipientTarget: string; senderName: string; body: string }) => Promise<void>;
  onMarkFeedbackRead: (messageId: string) => Promise<void>;
}

export function AdminMessagesSection({ messages, customers, actorName, onSendMessage, onMarkFeedbackRead }: AdminMessagesSectionProps) {
  const { language } = useLanguage();
  const [recipientTarget, setRecipientTarget] = useState('ALL_USERS');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const history = useMemo(() => [...messages].filter((message) => message.senderKind === 'ADMIN').sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [messages]);
  const feedback = useMemo(() => [...messages].filter((message) => message.senderKind === 'USER' && message.recipientTarget === 'ADMIN').sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [messages]);
  const unreadFeedback = feedback.filter((message) => !message.isReadByAdmin).length;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationError = validateSiteMessageBody(body);
    if (validationError) { setError(validationError); setSentNotice(null); return; }
    setError(null);
    setSentNotice(null);
    setSending(true);
    try {
      await onSendMessage({ recipientTarget, senderName: actorName || 'AFRICANS CHEMICAL', body });
      setBody('');
      setSentNotice(language === 'am' ? 'ማሳወቂያው ተልኳል።' : 'Notification sent successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send notification.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 xl:col-span-5">
        <div className="flex items-center gap-2"><Megaphone className="h-5 w-5 text-brand-green-600" aria-hidden="true" /><h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{language === 'am' ? 'ማሳወቂያ ላክ' : 'Send a notification'}</h2></div>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{language === 'am' ? 'ማሳወቂያው ከAdmin ወደ ደንበኞች ብቻ ይሄዳል። ደንበኞች ከዚህ መልስ አይልኩም።' : 'Notifications are one-way from Admin to customers. Customers cannot reply here.'}</p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div><label htmlFor="notice-recipient" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">{language === 'am' ? 'ተቀባይ' : 'Recipient'}</label>
            <select id="notice-recipient" value={recipientTarget} onChange={(event) => setRecipientTarget(event.target.value)} className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="ALL_USERS">{language === 'am' ? 'ሁሉም ደንበኞች' : 'All registered customers'}</option>
              {customers.map((customer) => <option key={customer.id} value={`USER:${customer.id}`}>{customer.fullName} — {customer.email}</option>)}
            </select>
          </div>
          <div><label htmlFor="notice-body" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">{language === 'am' ? 'የማሳወቂያ ይዘት' : 'Notification content'}</label>
            <textarea id="notice-body" rows={6} maxLength={2000} required value={body} onChange={(event) => setBody(event.target.value)} placeholder={language === 'am' ? 'ለደንበኞች መረጃ ይጻፉ...' : 'Write an announcement for customers...'} className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-brand-green-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <p className="mt-1 text-right text-[10px] text-slate-400">{body.length}/2000</p>
          </div>
          {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          {sentNotice && <p role="status" className="text-xs text-brand-green-700 dark:text-brand-green-400">{sentNotice}</p>}
          <button type="submit" disabled={sending || !body.trim()} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white hover:bg-brand-green-700 disabled:opacity-60"><Send className="h-4 w-4" aria-hidden="true" />{sending ? (language === 'am' ? 'በመላክ ላይ...' : 'Sending...') : (language === 'am' ? 'ማሳወቂያ ላክ' : 'Send notification')}</button>
        </form>
      </section>

      <div className="space-y-6 xl:col-span-7">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><UserRound className="h-5 w-5 text-brand-green-600" aria-hidden="true" /><h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{language === 'am' ? 'የደንበኞች ሀሳብና አስተያየት' : 'Customer feedback & suggestions'}</h2></div>
            {unreadFeedback > 0 && <span className="rounded-full bg-brand-green-600 px-2.5 py-1 text-[11px] font-bold text-white">{unreadFeedback} {language === 'am' ? 'አዲስ' : 'new'}</span>}
          </div>
          <div className="mt-4 space-y-3">
            {feedback.length === 0 ? <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">{language === 'am' ? 'ገና ሀሳብ አልደረሰም።' : 'No customer feedback received yet.'}</p> : feedback.map((message) => {
              const customer = customers.find((entry) => entry.id === message.threadId);
              return (
                <article key={message.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-white"><UserRound className="h-3.5 w-3.5 text-brand-green-600" aria-hidden="true" />{customer?.fullName || message.senderName}</span>
                    <div className="flex items-center gap-2">{!message.isReadByAdmin && <span className="rounded-full bg-brand-green-50 px-2 py-0.5 text-[10px] font-bold text-brand-green-800 dark:bg-brand-green-900/30 dark:text-brand-green-300">{language === 'am' ? 'አዲስ' : 'New'}</span>}<time className="text-[10px] text-slate-400">{new Date(message.createdAt).toLocaleString()}</time></div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-300">{message.body}</p>
                  <details className="mt-3 rounded-lg bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-800/70"><summary className="cursor-pointer font-semibold text-navy-900 dark:text-white">{language === 'am' ? 'የደንበኛውን ሙሉ መረጃ አሳይ' : 'View full customer details'}</summary>
                    <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div><dt className="text-slate-500">Full name</dt><dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{customer?.fullName || message.senderName}</dd></div>
                      <div><dt className="text-slate-500">Email</dt><dd className="mt-0.5 break-all text-slate-800 dark:text-slate-200">{customer?.email || message.senderContact || '—'}</dd></div>
                      <div><dt className="text-slate-500">Phone</dt><dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">{customer?.phone || '—'}</dd></div>
                      <div><dt className="text-slate-500">Organization</dt><dd className="mt-0.5 text-slate-800 dark:text-slate-200">{customer?.organization || '—'}</dd></div>
                      <div className="sm:col-span-2"><dt className="text-slate-500">Customer account ID</dt><dd className="mt-0.5 break-all font-mono text-slate-800 dark:text-slate-200">{message.threadId}</dd></div>
                      <div className="sm:col-span-2"><dt className="text-slate-500">Contact details sent with feedback</dt><dd className="mt-0.5 text-slate-800 dark:text-slate-200">{message.senderContact || '—'}</dd></div>
                    </dl>
                  </details>
                  {!message.isReadByAdmin && <button type="button" onClick={() => void onMarkFeedbackRead(message.id)} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-green-700 hover:underline dark:text-brand-green-400"><CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />{language === 'am' ? 'እንደታየ ምልክት አድርግ' : 'Mark as reviewed'}</button>}
                </article>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Bell className="h-5 w-5 text-brand-green-600" aria-hidden="true" /><h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{language === 'am' ? 'የተላኩ ማሳወቂያዎች' : 'Sent notifications'}</h2></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{history.length}</span></div>
          <div className="mt-4 space-y-3">
            {history.length === 0 ? <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">{language === 'am' ? 'ገና ማሳወቂያ አልተላከም።' : 'No notifications have been sent yet.'}</p> : history.map((message) => {
              const recipient = message.recipientTarget === 'ALL_USERS' ? (language === 'am' ? 'ሁሉም ደንበኞች' : 'All customers') : customers.find((customer) => message.recipientTarget === `USER:${customer.id}`)?.fullName || (language === 'am' ? 'አንድ ደንበኛ' : 'One customer');
              return <article key={message.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"><div className="flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-white"><UserRound className="h-3.5 w-3.5 text-brand-green-600" aria-hidden="true" />{recipient}</span><time className="text-[10px] text-slate-400">{new Date(message.createdAt).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-300">{message.body}</p></article>;
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
