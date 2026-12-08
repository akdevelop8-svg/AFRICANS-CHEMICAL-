import { useMemo, useState, type FormEvent } from 'react';
import { Megaphone, MessageCircle, Send, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { SiteMessage } from '../../types/domain';
import { validateSiteMessageBody } from '../../utils/validation';

interface AdminMessagesSectionProps {
  messages: SiteMessage[];
  actorName: string;
  onSendMessage: (params: {
    threadId: string;
    recipientTarget: string;
    senderName: string;
    body: string;
  }) => Promise<void>;
  onMarkThreadRead: (threadId: string) => void;
}

interface MessageThreadSummary {
  threadId: string;
  participantName: string;
  participantContact: string;
  lastBody: string;
  lastAt: string;
  unreadCount: number;
  items: SiteMessage[];
}

export function AdminMessagesSection({
  messages,
  actorName,
  onSendMessage,
  onMarkThreadRead,
}: AdminMessagesSectionProps) {
  const { language } = useLanguage();
  const [selectedThreadId, setSelectedThreadId] = useState<string>('broadcast');
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const threads = useMemo<MessageThreadSummary[]>(() => {
    const grouped = new Map<string, SiteMessage[]>();
    for (const msg of messages) {
      if (msg.recipientTarget === 'ALL_USERS' || msg.threadId === 'broadcast') {
        continue;
      }
      const key = msg.threadId;
      const list = grouped.get(key) || [];
      list.push(msg);
      grouped.set(key, list);
    }

    const result: MessageThreadSummary[] = [];
    for (const [threadId, list] of grouped.entries()) {
      const sorted = [...list].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
      const userMsg = sorted.find((m) => m.senderKind === 'USER');
      const last = sorted[sorted.length - 1];
      result.push({
        threadId,
        participantName: userMsg?.senderName || 'Website Visitor',
        participantContact: userMsg?.senderContact || '',
        lastBody: last.body,
        lastAt: last.createdAt,
        unreadCount: sorted.filter(
          (m) => m.senderKind === 'USER' && !m.isReadByAdmin,
        ).length,
        items: sorted,
      });
    }

    return result.sort(
      (a, b) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime(),
    );
  }, [messages]);

  const broadcastMessages = useMemo(
    () =>
      [...messages]
        .filter((m) => m.recipientTarget === 'ALL_USERS')
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [messages],
  );

  const activeThread =
    selectedThreadId === 'broadcast'
      ? null
      : threads.find((t) => t.threadId === selectedThreadId) || null;

  const displayedItems =
    selectedThreadId === 'broadcast'
      ? broadcastMessages
      : activeThread?.items || [];

  const handleSelectThread = (id: string) => {
    setSelectedThreadId(id);
    setError(null);
    if (id !== 'broadcast') {
      onMarkThreadRead(id);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateSiteMessageBody(replyText);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSending(true);
    try {
      await onSendMessage({
        threadId: selectedThreadId,
        recipientTarget:
          selectedThreadId === 'broadcast' ? 'ALL_USERS' : selectedThreadId,
        senderName: actorName || 'AFRICANS CHEMICAL',
        body: replyText,
      });
      setReplyText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Broadcast + Conversation Threads */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
        <h2 className="font-display text-sm font-bold text-navy-900 dark:text-white">
          {language === 'am'
            ? 'የተጠቃሚ መልዕክቶች እና ማሳወቂያዎች'
            : 'Conversations & Broadcasts'}
        </h2>

        <button
          type="button"
          onClick={() => handleSelectThread('broadcast')}
          className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-xs transition-colors ${
            selectedThreadId === 'broadcast'
              ? 'border-brand-green-600 bg-brand-green-50 text-navy-900 dark:border-brand-green-500 dark:bg-brand-green-950/40 dark:text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          <Megaphone
            className="h-4 w-4 shrink-0 text-brand-green-700 dark:text-brand-green-400"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {language === 'am'
                ? 'ለሁሉም ተጠቃሚዎች ማሳወቂያ ላክ'
                : 'Broadcast to All Users'}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {broadcastMessages.length} notice(s)
            </p>
          </div>
        </button>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {threads.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {language === 'am'
                ? 'ከተጠቃሚዎች የመጣ መልዕክት የለም።'
                : 'No messages from website users yet.'}
            </p>
          ) : (
            threads.map((th) => {
              const active = selectedThreadId === th.threadId;
              return (
                <button
                  key={th.threadId}
                  type="button"
                  onClick={() => handleSelectThread(th.threadId)}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-navy-50 text-navy-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <User
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold">
                        {th.participantName}
                      </span>
                      {th.unreadCount > 0 && (
                        <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-green-600 px-1 font-mono text-[10px] font-bold text-white">
                          {th.unreadCount}
                        </span>
                      )}
                    </div>
                    {th.participantContact && (
                      <p className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {th.participantContact}
                      </p>
                    )}
                    <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {th.lastBody}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Active Thread & Reply Composer */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <MessageCircle
              className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">
                {selectedThreadId === 'broadcast'
                  ? language === 'am'
                    ? 'የሁሉም ተጠቃሚዎች ማሳወቂያ'
                    : 'Public Notification Broadcast'
                  : activeThread?.participantName || 'Conversation'}
              </h3>
              {activeThread?.participantContact && (
                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {activeThread.participantContact}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-5 dark:bg-slate-950/60" style={{ minHeight: '320px', maxHeight: '460px' }}>
          {displayedItems.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              No messages in this thread yet.
            </p>
          ) : (
            displayedItems.map((msg) => {
              const isAdmin = msg.senderKind === 'ADMIN';
              return (
                <div
                  key={msg.id}
                  className={`max-w-xl rounded-xl border p-3.5 text-xs ${
                    isAdmin
                      ? 'ml-auto border-navy-200 bg-navy-900 text-white dark:border-brand-green-700/50 dark:bg-brand-green-900/50'
                      : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold">
                      {isAdmin ? msg.senderName : msg.senderName}
                    </span>
                    <time
                      className={`font-mono text-[10px] tabular-nums ${
                        isAdmin ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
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

        <form
          onSubmit={handleSubmit}
          className="space-y-2 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          {error && (
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          )}
          <div className="flex items-end gap-3">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                selectedThreadId === 'broadcast'
                  ? language === 'am'
                    ? 'ለሁሉም የድረ-ገጹ ተጠቃሚዎች ማሳወቂያ ይጻፉ...'
                    : 'Send a notification message to all website visitors & customers...'
                  : language === 'am'
                    ? 'ምላሽ ይጻፉ...'
                    : 'Write a direct reply to this person...'
              }
              className="flex-1 resize-none rounded-lg border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-navy-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-brand-green-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-green-700 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {selectedThreadId === 'broadcast'
                  ? language === 'am'
                    ? 'አሰራጭ'
                    : 'Send Notice'
                  : language === 'am'
                    ? 'መልስ ላክ'
                    : 'Send Reply'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
