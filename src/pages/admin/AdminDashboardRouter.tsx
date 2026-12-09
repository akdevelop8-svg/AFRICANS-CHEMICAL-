import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AdminLayout, type AdminSectionKey } from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import {
  appendAuditLog,
  fetchAdminEquipmentCommerce,
  fetchAdminSiteMessages,
  fetchAdminCustomerProfiles,
  loadStore,
  markAdminFeedbackRead,
  resetAnalyticsEvents,
  saveStore,
  sendAdminSiteMessage,
  updateEquipmentOrderStatus,
  upsertEquipmentItem,
  type AppStateStore,
} from '../../services/dataService';
import type {
  CompanySettings,
  CustomerProfile,
  EquipmentItem,
  EquipmentOrder,
  GeneralEnquiry,
  InternalProduct,
  NewsPost,
  ProductCategory,
  SafetyDocument,
  StaffUser,
  WebsiteContent,
} from '../../types/domain';
import { getRolePermissions } from '../../utils/rbac';
import {
  AdminAnalyticsSection,
  AdminCategoriesSection,
  AdminCustomersSection,
  AdminOrdersSection,
} from './AdminCommerceSections';
import { AdminNewsSection } from './AdminContentSections';
import { AdminEquipmentManagerSection } from './AdminEquipmentManagerSection';
import {
  AdminEnquiriesSection,
  AdminLogsSection,
  AdminSettingsSection,
  AdminUsersSection,
} from './AdminGovernanceSections';
import { AdminMessagesSection } from './AdminMessagesSection';
import { AdminOverviewSection } from './AdminOverviewSection';
import { AdminProductsSection } from './AdminProductsSection';
import { AdminSafetyDocsSection } from './AdminSafetyDocsSection';
import { AdminWebsiteCmsSection } from './AdminWebsiteCmsSection';

export function AdminDashboardRouter() {
  const { user, loading } = useAuth();
  const [section, setSection] = useState<AdminSectionKey>('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [store, setStore] = useState<AppStateStore>(() => loadStore());

  useEffect(() => {
    const syncMessages = () => setStore(loadStore());
    window.addEventListener('ac-messages-updated', syncMessages);
    window.addEventListener('storage', syncMessages);
    return () => {
      window.removeEventListener('ac-messages-updated', syncMessages);
      window.removeEventListener('storage', syncMessages);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    let refreshing = false;
    const refreshAdminData = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [commerce, messages, customers] = await Promise.all([
          fetchAdminEquipmentCommerce(),
          fetchAdminSiteMessages(),
          fetchAdminCustomerProfiles(),
        ]);
        if (!active) return;
        setStore((current) => ({
          ...current,
          ...commerce,
          siteMessages: messages,
          customerProfiles: customers,
        }));
      } catch (error) {
        console.error('Unable to refresh Admin dashboard data:', error);
      } finally {
        refreshing = false;
      }
    };
    void refreshAdminData();
    const poll = window.setInterval(() => void refreshAdminData(), 25000);
    return () => {
      active = false;
      window.clearInterval(poll);
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const perms = getRolePermissions(user.role);
  const actor = { email: user.email, role: user.role };

  const commitStore = (
    updater: (prev: AppStateStore) => AppStateStore,
    action?: {
      name: string;
      entityType: string;
      entityId: string;
      details: string;
    },
  ) => {
    setStore((prev) => {
      let next = updater(prev);
      if (action) {
        next = appendAuditLog(
          next,
          actor,
          action.name,
          action.entityType,
          action.entityId,
          action.details,
        );
      }
      saveStore(next);
      return next;
    });
  };

  const handleSaveCms = (cms: WebsiteContent, settings: CompanySettings) => {
    commitStore(
      (prev) => ({
        ...prev,
        websiteContent: cms,
        companySettings: settings,
      }),
      {
        name: 'PUBLISHED_WEBSITE_CMS',
        entityType: 'website_content',
        entityId: '1',
        details: 'Published updated bilingual website CMS copy & company details.',
      },
    );
  };

  const handleSaveEquipment = async (item: EquipmentItem, isNew: boolean) => {
    try {
      await upsertEquipmentItem(item);
      commitStore(
        (prev) => ({
          ...prev,
          equipmentItems: isNew
            ? [item, ...prev.equipmentItems]
            : prev.equipmentItems.map((eq) => (eq.id === item.id ? item : eq)),
        }),
        {
          name: isNew ? 'CREATED_EQUIPMENT_ITEM' : `EQUIPMENT_${item.publicationStatus}`,
          entityType: 'equipment_items',
          entityId: item.sku,
          details: `${item.nameEn} (${item.publicationStatus})`,
        },
      );
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to save equipment item.');
    }
  };

  const handleSaveProduct = (product: InternalProduct, isNew: boolean) => {
    commitStore(
      (prev) => ({
        ...prev,
        internalProducts: isNew
          ? [product, ...prev.internalProducts]
          : prev.internalProducts.map((p) => (p.id === product.id ? product : p)),
      }),
      {
        name: isNew ? 'CREATED_INTERNAL_PRODUCT' : 'UPDATED_INTERNAL_PRODUCT',
        entityType: 'internal_products',
        entityId: product.internalCode,
        details: `${product.productName} (${product.status} · Risk: ${product.classification.riskSummary})`,
      },
    );
  };

  const handleSaveProductCategory = (category: ProductCategory, isNew: boolean) => {
    commitStore(
      (prev) => ({
        ...prev,
        productCategories: isNew
          ? [category, ...prev.productCategories]
          : prev.productCategories.map((c) =>
              c.id === category.id ? category : c,
            ),
      }),
      {
        name: isNew ? 'CREATED_INTERNAL_CATEGORY' : 'UPDATED_INTERNAL_CATEGORY',
        entityType: 'product_categories',
        entityId: category.code,
        details: category.nameEn,
      },
    );
  };

  const handleSaveSafetyDoc = (doc: SafetyDocument, isNew: boolean) => {
    commitStore(
      (prev) => ({
        ...prev,
        safetyDocuments: isNew
          ? [doc, ...prev.safetyDocuments]
          : prev.safetyDocuments.map((d) => (d.id === doc.id ? doc : d)),
      }),
      {
        name: isNew ? 'UPLOADED_SAFETY_DOCUMENT' : 'UPDATED_SAFETY_DOCUMENT',
        entityType: 'safety_documents',
        entityId: doc.documentCode,
        details: `${doc.documentTitle} (${doc.status})`,
      },
    );
  };

  const handleSaveCustomer = (cust: CustomerProfile) => {
    commitStore(
      (prev) => ({
        ...prev,
        customerProfiles: prev.customerProfiles.map((c) =>
          c.id === cust.id ? cust : c,
        ),
      }),
      {
        name: 'UPDATED_CUSTOMER_ACCOUNT',
        entityType: 'customer_profiles',
        entityId: cust.email,
        details: `Set customer ${cust.fullName} status to ${cust.accountStatus}`,
      },
    );
  };

  const handleUpdateOrder = async (order: EquipmentOrder) => {
    try {
      const notice = await updateEquipmentOrderStatus(order.id, order.status);
      commitStore(
        (prev) => ({
          ...prev,
          equipmentOrders: prev.equipmentOrders.map((o) => o.id === order.id ? order : o),
          siteMessages: notice ? [notice, ...prev.siteMessages.filter((message) => message.id !== notice.id)] : prev.siteMessages,
        }),
        {
          name: 'UPDATED_EQUIPMENT_ORDER',
          entityType: 'equipment_orders',
          entityId: order.orderNumber,
          details: `Updated order ${order.orderNumber} status to ${order.status}`,
        },
      );
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to update purchase request.');
    }
  };

  const handleMarkFeedbackRead = async (messageId: string) => {
    try {
      await markAdminFeedbackRead(messageId);
      setStore((prev) => {
        const next = {
          ...prev,
          siteMessages: prev.siteMessages.map((message) => message.id === messageId ? { ...message, isReadByAdmin: true } : message),
        };
        saveStore(next);
        return next;
      });
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to mark feedback as reviewed.');
    }
  };

  const handleSaveNews = (post: NewsPost, isNew: boolean) => {
    commitStore(
      (prev) => ({
        ...prev,
        newsPosts: isNew
          ? [post, ...prev.newsPosts]
          : prev.newsPosts.map((n) => (n.id === post.id ? post : n)),
      }),
      {
        name: isNew ? 'CREATED_NEWS_POST' : 'UPDATED_NEWS_POST',
        entityType: 'news_posts',
        entityId: post.slug,
        details: `${post.titleEn} (${post.isPublished ? 'Published' : 'Draft'})`,
      },
    );
  };

  const handleUpdateEnquiry = (next: GeneralEnquiry) => {
    commitStore(
      (prev) => ({
        ...prev,
        generalEnquiries: prev.generalEnquiries.map((e) =>
          e.id === next.id ? next : e,
        ),
      }),
      {
        name: 'UPDATED_ENQUIRY_STATUS',
        entityType: 'general_enquiries',
        entityId: next.id,
        details: `Set enquiry "${next.subject}" status to ${next.status}`,
      },
    );
  };

  const handleSaveUser = (u: StaffUser, isNew: boolean) => {
    commitStore(
      (prev) => ({
        ...prev,
        staffUsers: isNew
          ? [u, ...prev.staffUsers]
          : prev.staffUsers.map((existing) =>
              existing.id === u.id ? u : existing,
            ),
      }),
      {
        name: isNew ? 'CREATED_STAFF_USER' : 'UPDATED_STAFF_ROLE',
        entityType: 'user_roles',
        entityId: u.email,
        details: `Assigned role ${u.role} (${u.isActive ? 'ACTIVE' : 'DISABLED'})`,
      },
    );
  };

  const handleSaveSettings = (nextSettings: CompanySettings) => {
    commitStore(
      (prev) => ({
        ...prev,
        companySettings: nextSettings,
      }),
      {
        name: 'UPDATED_PORTAL_SETTINGS',
        entityType: 'company_settings',
        entityId: '1',
        details: 'Updated portal language and settings.',
      },
    );
  };

  const handleResetAnalytics = () => {
    const updated = resetAnalyticsEvents();
    setStore(updated);
  };

  const handleAdminSendMessage = async (params: {
    recipientTarget: string;
    senderName: string;
    body: string;
  }) => {
    const created = await sendAdminSiteMessage(params);
    setStore((current) => ({
      ...current,
      siteMessages: [created, ...current.siteMessages.filter((message) => message.id !== created.id)],
    }));
  };

  // Global search filter helper
  const q = globalSearch.trim().toLowerCase();

  return (
    <AdminLayout
      activeSection={section}
      onSelectSection={setSection}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
      notifications={{
        pendingOrders: store.equipmentOrders.filter((o) => o.status === 'PENDING')
          .length,
        newEnquiries: store.generalEnquiries.filter((e) => e.status === 'NEW')
          .length,
        awaitingReviews: store.internalProducts.filter(
          (p) => p.status === 'PENDING_REVIEW',
        ).length,
        sdsNeedingReview: store.safetyDocuments.filter(
          (d) => d.status !== 'CURRENT',
        ).length,
        unreadMessages: store.siteMessages.filter((message) => message.senderKind === 'USER' && !message.isReadByAdmin).length,
      }}
    >
      {section === 'overview' && (
        <AdminOverviewSection
          products={store.internalProducts}
          equipmentItems={store.equipmentItems}
          customerProfiles={store.customerProfiles}
          equipmentOrders={store.equipmentOrders}
          newsPosts={store.newsPosts}
          enquiries={store.generalEnquiries}
          safetyDocuments={store.safetyDocuments}
          websiteEvents={store.websiteEvents}
          activityLogs={store.activityLogs}
        />
      )}

      {section === 'websiteContent' && perms.canManageWebsiteContent && (
        <AdminWebsiteCmsSection
          role={user.role}
          websiteContent={store.websiteContent}
          companySettings={store.companySettings}
          onSaveCms={handleSaveCms}
        />
      )}

      {section === 'equipment' && (
        <AdminEquipmentManagerSection
          role={user.role}
          actorName={user.fullName}
          items={
            q
              ? store.equipmentItems.filter((i) =>
                  `${i.nameEn} ${i.nameAm} ${i.sku}`.toLowerCase().includes(q),
                )
              : store.equipmentItems
          }
          onSaveItem={handleSaveEquipment}
        />
      )}

      {section === 'products' && (
        <AdminProductsSection
          mode="products"
          role={user.role}
          actorName={user.fullName}
          products={
            q
              ? store.internalProducts.filter((p) =>
                  `${p.productName} ${p.internalCode}`.toLowerCase().includes(q),
                )
              : store.internalProducts
          }
          categories={store.productCategories}
          safetyDocuments={store.safetyDocuments}
          onSaveProduct={handleSaveProduct}
          onSaveCategory={handleSaveProductCategory}
        />
      )}

      {section === 'safety' && (
        <AdminSafetyDocsSection
          role={user.role}
          actorName={user.fullName}
          documents={store.safetyDocuments}
          products={store.internalProducts}
          onSaveDocument={handleSaveSafetyDoc}
        />
      )}

      {section === 'categories' && (
        <AdminCategoriesSection
          role={user.role}
          productCategories={store.productCategories}
          onSaveProductCategory={handleSaveProductCategory}
        />
      )}

      {section === 'customers' && (
        <AdminCustomersSection
          role={user.role}
          customers={store.customerProfiles}
          orders={store.equipmentOrders}
          onSaveCustomer={handleSaveCustomer}
        />
      )}

      {section === 'orders' && (
        <AdminOrdersSection
          role={user.role}
          orders={store.equipmentOrders}
          customers={store.customerProfiles}
          onUpdateOrder={handleUpdateOrder}
        />
      )}

      {section === 'news' && (
        <AdminNewsSection
          role={user.role}
          actorName={user.fullName}
          posts={store.newsPosts}
          onSavePost={handleSaveNews}
        />
      )}

      {section === 'enquiries' && (
        <AdminEnquiriesSection
          role={user.role}
          enquiries={store.generalEnquiries}
          onUpdateEnquiry={handleUpdateEnquiry}
        />
      )}

      {section === 'messages' && (
        <AdminMessagesSection
          messages={store.siteMessages}
          customers={store.customerProfiles}
          actorName={user.fullName}
          onSendMessage={handleAdminSendMessage}
          onMarkFeedbackRead={handleMarkFeedbackRead}
        />
      )}

      {section === 'analytics' && perms.canViewAnalytics && (
        <AdminAnalyticsSection
          events={store.websiteEvents}
          equipmentItems={store.equipmentItems}
          onResetEvents={handleResetAnalytics}
        />
      )}

      {section === 'users' && perms.canManageUsers && (
        <AdminUsersSection
          role={user.role}
          users={store.staffUsers}
          onSaveUser={handleSaveUser}
        />
      )}

      {section === 'logs' && perms.canViewActivityLogs && (
        <AdminLogsSection logs={store.activityLogs} />
      )}

      {section === 'settings' && (
        <AdminSettingsSection
          role={user.role}
          settings={store.companySettings}
          onSaveSettings={handleSaveSettings}
        />
      )}
    </AdminLayout>
  );
}
