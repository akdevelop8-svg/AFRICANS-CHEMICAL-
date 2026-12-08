import {
  Activity,
  AlertTriangle,
  Eye,
  FileText,
  MessageSquare,
  Package,
  ShoppingBag,
  Users,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type {
  ActivityLog,
  CustomerProfile,
  EquipmentItem,
  EquipmentOrder,
  GeneralEnquiry,
  InternalProduct,
  NewsPost,
  SafetyDocument,
  WebsiteEvent,
} from '../../types/domain';
import {
  computeAnalyticsSummary,
  computeDashboardMetrics,
} from '../../utils/dashboardStats';

interface AdminOverviewSectionProps {
  products: InternalProduct[];
  equipmentItems: EquipmentItem[];
  customerProfiles: CustomerProfile[];
  equipmentOrders: EquipmentOrder[];
  newsPosts: NewsPost[];
  enquiries: GeneralEnquiry[];
  safetyDocuments: SafetyDocument[];
  websiteEvents: WebsiteEvent[];
  activityLogs: ActivityLog[];
}

export function AdminOverviewSection({
  products,
  equipmentItems,
  customerProfiles,
  equipmentOrders,
  newsPosts,
  enquiries,
  safetyDocuments,
  websiteEvents,
  activityLogs,
}: AdminOverviewSectionProps) {
  const { language, t } = useLanguage();
  const metrics = computeDashboardMetrics({
    products,
    equipmentItems,
    customers: customerProfiles,
    orders: equipmentOrders,
    newsPosts,
    enquiries,
    safetyDocuments,
    events: websiteEvents,
  });

  const analytics = computeAnalyticsSummary(websiteEvents);
  const nonPublishedEquipmentCount =
    metrics.totalEquipmentCount - metrics.publishedEquipmentCount;

  const statCards = [
    {
      label: language === 'am' ? 'የታተሙ መሣሪያዎች' : 'Published Equipment',
      value: metrics.publishedEquipmentCount,
      sub: `${nonPublishedEquipmentCount} draft / pending`,
      icon: Wrench,
      accent: 'text-brand-green-700 dark:text-brand-green-400',
    },
    {
      label: language === 'am' ? 'የተመዘገቡ ደንበኞች' : 'Customer Accounts',
      value: metrics.customerAccountsCount,
      sub: 'Registered commerce accounts',
      icon: Users,
      accent: 'text-navy-800 dark:text-sky-400',
    },
    {
      label: language === 'am' ? 'የመሣሪያ ትዕዛዞች' : 'Equipment Orders',
      value: metrics.equipmentOrdersCount,
      sub: `${metrics.pendingOrdersCount} pending review`,
      icon: ShoppingBag,
      accent: 'text-brand-green-700 dark:text-brand-green-400',
    },
    {
      label: language === 'am' ? 'የገጽ እይታዎች (እውነተኛ)' : 'Page Views (Tracked)',
      value: analytics.totalPageViews,
      sub: `${analytics.equipmentViews} equipment detail views`,
      icon: Eye,
      accent: 'text-navy-800 dark:text-sky-400',
    },
    {
      label: t.admin.stats.totalProducts,
      value: metrics.totalInternalProducts,
      sub: `${metrics.awaitingReviewRecords} awaiting review`,
      icon: Package,
      accent: 'text-navy-900 dark:text-sky-300',
    },
    {
      label: t.admin.stats.highRisk,
      value: metrics.highRiskRecords,
      sub: `${metrics.mediumRiskRecords} medium · ${metrics.lowRiskRecords} low`,
      icon: AlertTriangle,
      accent: 'text-red-700 dark:text-red-400',
    },
    {
      label: t.admin.stats.totalEnquiries,
      value: enquiries.length,
      sub: `${metrics.pendingEnquiriesCount} open / in review`,
      icon: MessageSquare,
      accent: 'text-navy-800 dark:text-sky-400',
    },
    {
      label: language === 'am' ? 'ክለሳ የሚፈልጉ SDS' : 'SDS Needing Review',
      value: metrics.expiringOrExpiredSdsCount,
      sub: `${safetyDocuments.length} total private SDS`,
      icon: FileText,
      accent: 'text-amber-700 dark:text-amber-400',
    },
  ];

  const totalRiskPool =
    metrics.lowRiskRecords + metrics.mediumRiskRecords + metrics.highRiskRecords || 1;
  const lowPct = Math.round((metrics.lowRiskRecords / totalRiskPool) * 100);
  const medPct = Math.round((metrics.mediumRiskRecords / totalRiskPool) * 100);
  const highPct = Math.max(0, 100 - lowPct - medPct);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums text-navy-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Equipment Orders */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">
            Recent Equipment Orders
          </h2>
          {equipmentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              No equipment orders placed yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {equipmentOrders.slice(0, 5).map((ord) => (
                <li
                  key={ord.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-navy-900 dark:text-white">
                      {ord.orderNumber}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {ord.customerName}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs font-bold tabular-nums text-navy-900 dark:text-white">
                      {ord.totalEtb.toLocaleString()} ETB
                    </p>
                    <p className="font-mono text-[11px] font-semibold text-brand-green-700 dark:text-brand-green-400">
                      {ord.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* SDS-Backed Risk Summary Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">
            {language === 'am'
              ? 'በSDS የተረጋገጠ የውስጥ ስጋት ስርጭት'
              : 'Private SDS-Backed Internal Risk Summary'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Derived strictly from private verified Safety Data Sheets
          </p>

          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#e2e8f0"
                className="dark:stroke-slate-700"
                strokeWidth="14"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#16a34a"
                strokeWidth="14"
                strokeDasharray={`${(lowPct / 100) * 289} 289`}
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#d97706"
                strokeWidth="14"
                strokeDasharray={`${(medPct / 100) * 289} 289`}
                strokeDashoffset={-((lowPct / 100) * 289)}
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#dc2626"
                strokeWidth="14"
                strokeDasharray={`${(highPct / 100) * 289} 289`}
                strokeDashoffset={-(((lowPct + medPct) / 100) * 289)}
                transform="rotate(-90 60 60)"
              />
              <text
                x="60"
                y="64"
                textAnchor="middle"
                className="fill-navy-900 font-display text-lg font-bold tabular-nums dark:fill-white"
              >
                {metrics.totalInternalProducts}
              </text>
            </svg>

            <div className="w-full space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-xs bg-brand-green-600" />
                  LOW
                </span>
                <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">
                  {metrics.lowRiskRecords} ({lowPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-600" />
                  MEDIUM
                </span>
                <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">
                  {metrics.mediumRiskRecords} ({medPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-xs bg-red-600" />
                  HIGH
                </span>
                <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">
                  {metrics.highRiskRecords} ({highPct}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Snapshot */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">
            Recent Audit Trail Activity
          </h2>
        </div>
        <ul className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
          {activityLogs.slice(0, 5).map((log) => (
            <li
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-navy-900 dark:text-white">
                  {log.action}
                </span>
                <span className="ml-2 text-slate-600 dark:text-slate-300">{log.details}</span>
              </div>
              <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                {log.actorEmail} · {log.createdAt.slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
