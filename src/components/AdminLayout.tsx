import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FolderTree,
  Globe,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  Newspaper,
  Search,
  Send,
  Settings,
  ShoppingBag,
  Sun,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { OFFICIAL_LOGO_URL } from '../services/seedData';
import type { SiteMessage } from '../types/domain';
import { getRolePermissions } from '../utils/rbac';

export type AdminSectionKey =
  | 'overview'
  | 'websiteContent'
  | 'equipment'
  | 'products'
  | 'safety'
  | 'categories'
  | 'customers'
  | 'orders'
  | 'news'
  | 'enquiries'
  | 'messages'
  | 'analytics'
  | 'users'
  | 'logs'
  | 'settings';

interface AdminLayoutProps {
  activeSection: AdminSectionKey;
  onSelectSection: (section: AdminSectionKey) => void;
  globalSearch: string;
  onGlobalSearchChange: (q: string) => void;
  notifications: {
    pendingOrders: number;
    newEnquiries: number;
    awaitingReviews: number;
    sdsNeedingReview: number;
    unreadMessages: number;
  };
  recentUserMessages: SiteMessage[];
  onQuickReplyMessage: (params: {
    threadId: string;
    recipientTarget: string;
    senderName: string;
    body: string;
  }) => Promise<void>;
  children: React.ReactNode;
}

export function AdminLayout({
  activeSection,
  onSelectSection,
  globalSearch,
  onGlobalSearchChange,
  notifications,
  recentUserMessages,
  onQuickReplyMessage,
  children,
}: AdminLayoutProps) {
  const { user, signOut } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [replyThreadId, setReplyThreadId] = useState<string | null>(null);
  const [quickReply, setQuickReply] = useState('');

  const perms = getRolePermissions(user?.role);

  const navItems: {
    key: AdminSectionKey;
    label: string;
    icon: typeof LayoutDashboard;
    visible: boolean;
  }[] = [
    { key: 'overview', label: t.admin.sections.overview, icon: LayoutDashboard, visible: perms.canViewDashboard },
    { key: 'websiteContent', label: t.admin.sections.websiteContent, icon: LayoutTemplate, visible: perms.canManageWebsiteContent },
    { key: 'equipment', label: t.admin.sections.equipment, icon: Wrench, visible: perms.canManageEquipmentCatalog || perms.canViewDashboard },
    { key: 'products', label: t.admin.sections.products, icon: ClipboardList, visible: perms.canViewDashboard },
    { key: 'safety', label: t.admin.sections.safety, icon: FileCheck2, visible: perms.canViewDashboard },
    { key: 'categories', label: t.admin.sections.categories, icon: FolderTree, visible: perms.canViewDashboard },
    { key: 'customers', label: t.admin.sections.customers, icon: UserCheck, visible: perms.canViewDashboard },
    { key: 'orders', label: t.admin.sections.orders, icon: ShoppingBag, visible: perms.canViewDashboard },
    { key: 'news', label: t.admin.sections.news, icon: Newspaper, visible: perms.canViewDashboard },
    { key: 'enquiries', label: t.admin.sections.enquiries, icon: MessageSquare, visible: perms.canViewDashboard },
    { key: 'messages', label: t.admin.sections.messages, icon: MessageCircle, visible: perms.canViewDashboard },
    { key: 'analytics', label: t.admin.sections.analytics, icon: BarChart3, visible: perms.canViewAnalytics },
    { key: 'users', label: t.admin.sections.users, icon: Users, visible: perms.canManageUsers },
    { key: 'logs', label: t.admin.sections.logs, icon: Activity, visible: perms.canViewActivityLogs },
    { key: 'settings', label: t.admin.sections.settings, icon: Settings, visible: perms.canViewDashboard },
  ];

  const activeLabel =
    navItems.find((n) => n.key === activeSection)?.label || t.admin.portalTitle;
  const totalNotifications =
    notifications.unreadMessages +
    notifications.pendingOrders +
    notifications.newEnquiries +
    notifications.awaitingReviews +
    notifications.sdsNeedingReview;

  const renderNav = () => (
    <nav aria-label="Admin dashboard sections" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems
        .filter((item) => item.visible)
        .map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onSelectSection(item.key);
                setSidebarOpen(false);
              }}
              className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                active
                  ? 'bg-brand-green-600 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-navy-950 text-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
          <img
            src={OFFICIAL_LOGO_URL}
            alt="AFRICANS CHEMICAL"
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 rounded-full border border-white/25 bg-white object-contain"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-white">
              {t.brandName}
            </p>
            <p className="truncate text-[11px] text-brand-green-500">
              {t.admin.portalTitle}
            </p>
          </div>
        </div>
        {renderNav()}
        <div className="border-t border-white/10 p-4 text-xs text-slate-300">
          <p className="truncate font-semibold text-white">{user?.fullName}</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-brand-green-500">
            {user?.role}
          </p>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy-950 text-white dark:bg-slate-900">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="font-display text-sm font-bold">
                {t.admin.portalTitle}
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 md:inline">
                {t.admin.portalTitle}
              </span>
              <span className="hidden text-slate-300 dark:text-slate-700 md:inline">
                /
              </span>
              <h1 className="truncate font-display text-base font-bold text-navy-900 dark:text-white">
                {activeLabel}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Global Search */}
            <div className="relative hidden md:block">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder="Search workspace..."
                className="min-h-[38px] w-44 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 focus:border-navy-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-brand-green-500 lg:w-56"
              />
            </div>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.theme.toggleToLight : t.theme.toggleToDark}
              title={theme === 'dark' ? t.theme.light : t.theme.dark}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-navy-800" aria-hidden="true" />
              )}
            </button>

            {/* Notification Popover (Messages + Action Queue) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                data-testid="admin-notification-bell"
                className="relative inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {totalNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-green-600 px-1 font-mono text-[10px] font-bold text-white">
                    {totalNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:w-96">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    <p className="font-display text-xs font-bold text-navy-900 dark:text-white">
                      {language === 'am' ? 'መልዕክቶች እና ማሳወቂያዎች' : 'Messages & Notifications'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSection('messages');
                        setNotifOpen(false);
                      }}
                      className="text-[11px] font-semibold text-brand-green-700 hover:underline dark:text-brand-green-400"
                    >
                      {language === 'am' ? 'ሁሉንም ይክፈቱ' : 'Open Inbox'}
                    </button>
                  </div>

                  {/* Direct People & Customer Messages */}
                  <div className="max-h-60 space-y-2 overflow-y-auto border-b border-slate-200 p-3 dark:border-slate-800">
                    {recentUserMessages.length === 0 ? (
                      <p className="py-2 text-center text-xs text-slate-500 dark:text-slate-400">
                        {language === 'am'
                          ? 'አዲስ የተጠቃሚ መልዕክት የለም'
                          : 'No direct user messages yet'}
                      </p>
                    ) : (
                      recentUserMessages.slice(0, 4).map((msg) => (
                        <div
                          key={msg.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/70"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-navy-900 dark:text-white">
                              {msg.senderName}
                              {!msg.isReadByAdmin && (
                                <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-green-500" />
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setReplyThreadId((prev) =>
                                  prev === msg.threadId ? null : msg.threadId,
                                )
                              }
                              className="text-[11px] font-semibold text-brand-green-700 hover:underline dark:text-brand-green-400"
                            >
                              {language === 'am' ? 'መልስ' : 'Reply'}
                            </button>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                            {msg.body}
                          </p>

                          {replyThreadId === msg.threadId && (
                            <form
                              onSubmit={async (e) => {
                                e.preventDefault();
                                if (!quickReply.trim()) return;
                                await onQuickReplyMessage({
                                  threadId: msg.threadId,
                                  recipientTarget: msg.threadId,
                                  senderName: user?.fullName || 'AFRICANS CHEMICAL',
                                  body: quickReply,
                                });
                                setQuickReply('');
                                setReplyThreadId(null);
                              }}
                              className="mt-2 flex gap-1.5"
                            >
                              <input
                                type="text"
                                value={quickReply}
                                onChange={(e) => setQuickReply(e.target.value)}
                                placeholder={
                                  language === 'am' ? 'ምላሽ ይጻፉ...' : 'Type reply...'
                                }
                                className="min-h-[32px] flex-1 rounded border border-slate-300 bg-white px-2 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                              />
                              <button
                                type="submit"
                                aria-label="Send quick reply"
                                className="inline-flex min-h-[32px] items-center justify-center rounded bg-brand-green-600 px-2.5 text-white hover:bg-brand-green-700"
                              >
                                <Send className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </form>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Operational Action Queue */}
                  <ul className="space-y-2 p-4 text-xs text-slate-700 dark:text-slate-300">
                    <li className="flex items-center justify-between">
                      <span>Pending equipment orders</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection('orders');
                          setNotifOpen(false);
                        }}
                        className="font-mono font-bold text-navy-800 hover:underline dark:text-brand-green-400"
                      >
                        {notifications.pendingOrders}
                      </button>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>New enquiries</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection('enquiries');
                          setNotifOpen(false);
                        }}
                        className="font-mono font-bold text-navy-800 hover:underline dark:text-brand-green-400"
                      >
                        {notifications.newEnquiries}
                      </button>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Records awaiting review</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection('products');
                          setNotifOpen(false);
                        }}
                        className="font-mono font-bold text-navy-800 hover:underline dark:text-brand-green-400"
                      >
                        {notifications.awaitingReviews}
                      </button>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>SDS needing review</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection('safety');
                          setNotifOpen(false);
                        }}
                        className="font-mono font-bold text-navy-800 hover:underline dark:text-brand-green-400"
                      >
                        {notifications.sdsNeedingReview}
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Globe className="h-3.5 w-3.5 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
              <span>{language === 'am' ? 'EN' : 'አማ'}</span>
            </button>

            <Link
              to="/"
              className="hidden min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.publicSite}</span>
            </Link>

            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.signOut}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
