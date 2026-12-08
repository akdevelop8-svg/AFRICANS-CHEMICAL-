import type {
  CustomerProfile,
  EquipmentItem,
  EquipmentOrder,
  GeneralEnquiry,
  InternalProduct,
  NewsPost,
  SafetyDocument,
  WebsiteEvent,
} from '../types/domain';

export interface DashboardMetrics {
  totalVisitors: number;
  publishedWebsitePages: number;
  publishedEquipmentCount: number;
  totalEquipmentCount: number;
  customerAccountsCount: number;
  equipmentOrdersCount: number;
  pendingOrdersCount: number;
  pendingEnquiriesCount: number;
  totalInternalProducts: number;
  lowRiskRecords: number;
  mediumRiskRecords: number;
  highRiskRecords: number;
  awaitingReviewRecords: number;
  publishedNewsCount: number;
  expiringOrExpiredSdsCount: number;
}

export function computeDashboardMetrics(params: {
  products: InternalProduct[];
  newsPosts: NewsPost[];
  enquiries: GeneralEnquiry[];
  safetyDocuments: SafetyDocument[];
  equipmentItems: EquipmentItem[];
  customers: CustomerProfile[];
  orders: EquipmentOrder[];
  events: WebsiteEvent[];
}): DashboardMetrics {
  const {
    products,
    newsPosts,
    enquiries,
    safetyDocuments,
    equipmentItems,
    customers,
    orders,
    events,
  } = params;
  const activeProducts = products.filter((p) => p.status !== 'ARCHIVED');

  return {
    totalVisitors: events.filter((e) => e.eventType === 'page_view').length,
    publishedWebsitePages: 7 + newsPosts.filter((n) => n.isPublished).length,
    publishedEquipmentCount: equipmentItems.filter(
      (eq) => eq.publicationStatus === 'PUBLISHED',
    ).length,
    totalEquipmentCount: equipmentItems.length,
    customerAccountsCount: customers.length,
    equipmentOrdersCount: orders.length,
    pendingOrdersCount: orders.filter((o) => o.status === 'PENDING').length,
    pendingEnquiriesCount: enquiries.filter(
      (e) => e.status === 'NEW' || e.status === 'IN_REVIEW',
    ).length,
    totalInternalProducts: products.length,
    lowRiskRecords: activeProducts.filter(
      (p) => p.classification.riskSummary === 'LOW',
    ).length,
    mediumRiskRecords: activeProducts.filter(
      (p) => p.classification.riskSummary === 'MEDIUM',
    ).length,
    highRiskRecords: activeProducts.filter(
      (p) => p.classification.riskSummary === 'HIGH',
    ).length,
    awaitingReviewRecords: products.filter((p) => p.status === 'PENDING_REVIEW')
      .length,
    publishedNewsCount: newsPosts.filter((n) => n.isPublished).length,
    expiringOrExpiredSdsCount: safetyDocuments.filter(
      (d) =>
        d.status === 'EXPIRED' ||
        d.status === 'EXPIRING_SOON' ||
        d.status === 'NEEDS_REVIEW',
    ).length,
  };
}

export interface AnalyticsSummary {
  totalPageViews: number;
  equipmentViews: number;
  registrations: number;
  logins: number;
  enquiriesSubmitted: number;
  equipmentOrdersSubmitted: number;
  popularPages: { path: string; count: number }[];
}

export function computeAnalyticsSummary(events: WebsiteEvent[]): AnalyticsSummary {
  const pageCounts = new Map<string, number>();
  events
    .filter((e) => e.eventType === 'page_view')
    .forEach((e) => {
      pageCounts.set(e.pagePath, (pageCounts.get(e.pagePath) || 0) + 1);
    });

  const popularPages = Array.from(pageCounts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalPageViews: events.filter((e) => e.eventType === 'page_view').length,
    equipmentViews: events.filter((e) => e.eventType === 'equipment_view').length,
    registrations: events.filter((e) => e.eventType === 'customer_register').length,
    logins: events.filter((e) => e.eventType === 'customer_login').length,
    enquiriesSubmitted: events.filter((e) => e.eventType === 'enquiry_submit').length,
    equipmentOrdersSubmitted: events.filter((e) => e.eventType === 'equipment_order')
      .length,
    popularPages,
  };
}
