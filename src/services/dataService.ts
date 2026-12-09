import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ActivityLog,
  AppRole,
  CompanySettings,
  CustomerProfile,
  EquipmentCategory,
  EquipmentItem,
  EquipmentOrder,
  EquipmentOrderItem,
  GeneralEnquiry,
  InternalProduct,
  NewsPost,
  ProductCategory,
  SafetyDocument,
  SiteMessage,
  StaffUser,
  WebsiteContent,
  WebsiteEvent,
  WebsiteEventType,
} from '../types/domain';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_COMPANY_SETTINGS,
  INITIAL_CUSTOMER_PROFILES,
  INITIAL_EQUIPMENT_CATEGORIES,
  INITIAL_EQUIPMENT_ITEMS,
  INITIAL_EQUIPMENT_ORDERS,
  INITIAL_GENERAL_ENQUIRIES,
  INITIAL_INTERNAL_PRODUCTS,
  INITIAL_NEWS_POSTS,
  INITIAL_PRODUCT_CATEGORIES,
  INITIAL_SAFETY_DOCUMENTS,
  INITIAL_SITE_MESSAGES,
  INITIAL_STAFF_USERS,
  INITIAL_WEBSITE_CONTENT,
  INITIAL_WEBSITE_EVENTS,
} from './seedData';

const STORAGE_KEY = 'ac_corp_state_v2';

export interface AppStateStore {
  companySettings: CompanySettings;
  websiteContent: WebsiteContent;
  equipmentCategories: EquipmentCategory[];
  equipmentItems: EquipmentItem[];
  newsPosts: NewsPost[];
  customerProfiles: CustomerProfile[];
  equipmentOrders: EquipmentOrder[];
  websiteEvents: WebsiteEvent[];
  // Confidential / Staff-only tables below (never rendered on public pages)
  staffUsers: StaffUser[];
  productCategories: ProductCategory[];
  safetyDocuments: SafetyDocument[];
  internalProducts: InternalProduct[];
  generalEnquiries: GeneralEnquiry[];
  activityLogs: ActivityLog[];
  siteMessages: SiteMessage[];
}

function getDefaultStore(): AppStateStore {
  return {
    companySettings: INITIAL_COMPANY_SETTINGS,
    websiteContent: INITIAL_WEBSITE_CONTENT,
    equipmentCategories: INITIAL_EQUIPMENT_CATEGORIES,
    equipmentItems: INITIAL_EQUIPMENT_ITEMS,
    newsPosts: INITIAL_NEWS_POSTS,
    customerProfiles: INITIAL_CUSTOMER_PROFILES,
    equipmentOrders: INITIAL_EQUIPMENT_ORDERS,
    websiteEvents: INITIAL_WEBSITE_EVENTS,
    staffUsers: INITIAL_STAFF_USERS,
    productCategories: INITIAL_PRODUCT_CATEGORIES,
    safetyDocuments: INITIAL_SAFETY_DOCUMENTS,
    internalProducts: INITIAL_INTERNAL_PRODUCTS,
    generalEnquiries: INITIAL_GENERAL_ENQUIRIES,
    activityLogs: INITIAL_ACTIVITY_LOGS,
    siteMessages: INITIAL_SITE_MESSAGES,
  };
}

export function loadStore(): AppStateStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultStore();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppStateStore>;
    const fallback = getDefaultStore();

    // Non-destructive additive migration so existing saved user data stays intact
    const rawSettings = {
      ...fallback.companySettings,
      ...(parsed.companySettings ?? {}),
    };
    if (!rawSettings.locationEn.includes('Office No. 200')) {
      rawSettings.locationEn = fallback.companySettings.locationEn;
    }
    if (!rawSettings.locationAm.includes('200')) {
      rawSettings.locationAm = fallback.companySettings.locationAm;
    }

    const equipmentItems = (parsed.equipmentItems ?? fallback.equipmentItems).map(
      (item) => {
        const seedMatch = fallback.equipmentItems.find((s) => s.id === item.id);
        return {
          ...item,
          fullDescriptionEn:
            item.fullDescriptionEn ?? seedMatch?.fullDescriptionEn ?? item.descriptionEn ?? '',
          fullDescriptionAm:
            item.fullDescriptionAm ?? seedMatch?.fullDescriptionAm ?? item.descriptionAm ?? '',
          specificationsEn: item.specificationsEn ?? seedMatch?.specificationsEn ?? '',
          specificationsAm: item.specificationsAm ?? seedMatch?.specificationsAm ?? '',
          publicationConfirmed:
            item.publicationConfirmed ??
            (item.publicationStatus === 'PUBLISHED'),
          // Ensure eq-5 draft never keeps legacy duplicate image from earlier seed
          imageUrl:
            item.id === 'eq-5' &&
            item.publicationStatus === 'DRAFT' &&
            item.imageUrl === '/src/assets/images/equip_bottle_filler_1796749590887.jpg'
              ? ''
              : item.imageUrl,
        };
      },
    );

    return {
      companySettings: rawSettings,
      websiteContent: { ...fallback.websiteContent, ...(parsed.websiteContent ?? {}) },
      equipmentCategories:
        parsed.equipmentCategories ?? fallback.equipmentCategories,
      equipmentItems,
      newsPosts: parsed.newsPosts ?? fallback.newsPosts,
      customerProfiles: parsed.customerProfiles ?? fallback.customerProfiles,
      equipmentOrders: parsed.equipmentOrders ?? fallback.equipmentOrders,
      websiteEvents: parsed.websiteEvents ?? fallback.websiteEvents,
      staffUsers: (parsed.staffUsers ?? fallback.staffUsers).map((u) =>
        u.id === 'usr-owner-1' && u.fullName !== 'AFRICANS CHEMICAL'
          ? { ...u, fullName: 'AFRICANS CHEMICAL' }
          : u,
      ),
      productCategories: parsed.productCategories ?? fallback.productCategories,
      safetyDocuments: parsed.safetyDocuments ?? fallback.safetyDocuments,
      internalProducts: parsed.internalProducts ?? fallback.internalProducts,
      generalEnquiries: parsed.generalEnquiries ?? fallback.generalEnquiries,
      activityLogs: parsed.activityLogs ?? fallback.activityLogs,
      siteMessages: parsed.siteMessages ?? fallback.siteMessages,
    };
  } catch {
    return getDefaultStore();
  }
}

export function saveStore(store: AppStateStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota issues in restricted environments
  }
}

/**
 * Public-safe query helper: explicitly returns ONLY public corporate settings,
 * CMS copy, equipment categories, PUBLISHED non-chemical equipment, and published news posts.
 * Never exposes internal_products, safety_documents, customer_profiles, or activity_logs.
 */
export async function fetchPublicCatalog(): Promise<{
  companySettings: CompanySettings;
  websiteContent: WebsiteContent;
  equipmentCategories: EquipmentCategory[];
  equipmentItems: EquipmentItem[];
  newsPosts: NewsPost[];
}> {
  const local = loadStore();

  if (isSupabaseConfigured && supabase) {
    try {
      const [settingsRes, cmsRes, eqCatRes, eqRes, newsRes] = await Promise.all([
        supabase.from('company_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('website_content').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('equipment_categories')
          .select('*')
          .eq('is_archived', false)
          .order('created_at', { ascending: true }),
        supabase
          .from('equipment_items')
          .select('*')
          .eq('publication_status', 'PUBLISHED')
          .order('sort_order', { ascending: true }),
        supabase
          .from('news_posts')
          .select('*')
          .eq('is_published', true)
          .order('published_at', { ascending: false }),
      ]);

      return {
        companySettings: settingsRes.data
          ? {
              companyName: settingsRes.data.company_name,
              officeNumber:
                settingsRes.data.office_number || local.companySettings.officeNumber,
              locationEn: settingsRes.data.location_en,
              locationAm: settingsRes.data.location_am,
              mapLat:
                typeof settingsRes.data.map_lat === 'number'
                  ? settingsRes.data.map_lat
                  : Number(settingsRes.data.map_lat) || local.companySettings.mapLat,
              mapLng:
                typeof settingsRes.data.map_lng === 'number'
                  ? settingsRes.data.map_lng
                  : Number(settingsRes.data.map_lng) || local.companySettings.mapLng,
              mapPlusCode:
                settingsRes.data.map_plus_code || local.companySettings.mapPlusCode,
              overviewEn:
                settingsRes.data.overview_en || local.companySettings.overviewEn,
              overviewAm:
                settingsRes.data.overview_am || local.companySettings.overviewAm,
              missionEn:
                settingsRes.data.mission_en || local.companySettings.missionEn,
              missionAm:
                settingsRes.data.mission_am || local.companySettings.missionAm,
              visionEn:
                settingsRes.data.vision_en || local.companySettings.visionEn,
              visionAm:
                settingsRes.data.vision_am || local.companySettings.visionAm,
              contactEmail: settingsRes.data.contact_email || '',
              contactPhone: settingsRes.data.contact_phone || '',
              officeHoursEn: settingsRes.data.office_hours_en || '',
              officeHoursAm: settingsRes.data.office_hours_am || '',
              defaultLanguage: settingsRes.data.default_language || 'am',
              updatedAt: settingsRes.data.updated_at,
            }
          : local.companySettings,
        websiteContent: cmsRes.data
          ? {
              heroHeadlineEn: cmsRes.data.hero_headline_en,
              heroHeadlineAm: cmsRes.data.hero_headline_am,
              heroSubheadlineEn: cmsRes.data.hero_subheadline_en,
              heroSubheadlineAm: cmsRes.data.hero_subheadline_am,
              heroBodyEn: cmsRes.data.hero_body_en,
              heroBodyAm: cmsRes.data.hero_body_am,
              aboutCommitmentEn: cmsRes.data.about_commitment_en,
              aboutCommitmentAm: cmsRes.data.about_commitment_am,
              footerNoteEn: cmsRes.data.footer_note_en,
              footerNoteAm: cmsRes.data.footer_note_am,
              updatedAt: cmsRes.data.updated_at,
            }
          : local.websiteContent,
        equipmentCategories:
          eqCatRes.data !== null
            ? eqCatRes.data.map((row) => ({
                id: row.id,
                slug: row.slug,
                nameEn: row.name_en,
                nameAm: row.name_am,
                descriptionEn: row.description_en || '',
                descriptionAm: row.description_am || '',
                isArchived: row.is_archived,
                createdAt: row.created_at,
              }))
            : local.equipmentCategories.filter((c) => !c.isArchived),
        equipmentItems:
          eqRes.data !== null
            ? eqRes.data.map((row) => ({
                id: row.id,
                sku: row.sku || '',
                nameEn: row.name_en,
                nameAm: row.name_am,
                categoryId: row.category_id || '',
                categoryEn: row.category_en,
                categoryAm: row.category_am,
                descriptionEn: row.short_description_en || row.description_en,
                descriptionAm: row.short_description_am || row.description_am,
                fullDescriptionEn: row.full_description_en || row.description_en,
                fullDescriptionAm: row.full_description_am || row.description_am,
                specificationsEn: row.specifications_en || '',
                specificationsAm: row.specifications_am || '',
                imageUrl: row.image_url,
                priceEtb: row.price_etb ?? null,
                stockQuantity: row.stock_quantity ?? null,
                availability: row.availability || 'IN_STOCK',
                publicationStatus: row.publication_status || 'PUBLISHED',
                isPublished: row.publication_status === 'PUBLISHED',
                publicationConfirmed: Boolean(row.publication_confirmed),
                sortOrder: row.sort_order,
                createdByName: row.created_by_name,
                reviewedByName: row.reviewed_by_name,
                approvedByName: row.approved_by_name,
                publishedByName: row.published_by_name,
                lastEditedByName: row.last_edited_by_name,
                archivedByName: row.archived_by_name,
                createdAt: row.created_at || row.updated_at,
                updatedAt: row.updated_at,
              }))
            : local.equipmentItems
                .filter((item) => item.publicationStatus === 'PUBLISHED')
                .sort((a, b) => a.sortOrder - b.sortOrder),
        newsPosts:
          newsRes.data !== null
            ? newsRes.data.map((row) => ({
                id: row.id,
                slug: row.slug,
                titleEn: row.title_en,
                titleAm: row.title_am,
                summaryEn: row.summary_en,
                summaryAm: row.summary_am,
                bodyEn: row.body_en,
                bodyAm: row.body_am,
                categoryEn: row.category_en,
                categoryAm: row.category_am,
                isPublished: row.is_published,
                publishedAt: row.published_at,
                authorName: 'AFRICANS CHEMICAL',
                updatedAt: row.updated_at,
              }))
            : local.newsPosts.filter((post) => post.isPublished),
      };
    } catch {
      // Fallback safely to local public records
    }
  }

  return {
    companySettings: local.companySettings,
    websiteContent: local.websiteContent,
    equipmentCategories: local.equipmentCategories.filter((c) => !c.isArchived),
    equipmentItems: local.equipmentItems
      .filter((e) => e.publicationStatus === 'PUBLISHED')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    newsPosts: local.newsPosts
      .filter((n) => n.isPublished)
      .sort(
        (a, b) =>
          new Date(b.publishedAt || b.updatedAt).getTime() -
          new Date(a.publishedAt || a.updatedAt).getTime(),
      ),
  };
}

export async function submitPublicEnquiry(
  enquiry: Omit<
    GeneralEnquiry,
    'id' | 'status' | 'internalNotes' | 'createdAt' | 'updatedAt'
  >,
): Promise<GeneralEnquiry> {
  const now = new Date().toISOString();
  const created: GeneralEnquiry = {
    ...enquiry,
    id: `enq-${Date.now()}`,
    status: 'NEW',
    internalNotes: '',
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured && supabase) {
    await supabase.from('general_enquiries').insert({
      full_name: enquiry.fullName,
      organization: enquiry.organization,
      phone_or_contact: enquiry.phoneOrContact,
      enquiry_topic: enquiry.enquiryTopic,
      subject: enquiry.subject,
      message: enquiry.message,
      preferred_language: enquiry.preferredLanguage,
      status: 'NEW',
    });
  }

  const store = loadStore();
  store.generalEnquiries = [created, ...store.generalEnquiries];
  saveStore(store);
  void trackWebsiteEvent('enquiry_submit', '/contact', created.id);
  return created;
}

export async function placeCustomerEquipmentOrder(params: {
  customer: CustomerProfile;
  phone: string;
  deliveryAddress: string;
  orderNotes: string;
  items: EquipmentOrderItem[];
}): Promise<EquipmentOrder> {
  const store = loadStore();
  // Verify every item in order is still a PUBLISHED non-chemical equipment item
  for (const item of params.items) {
    const eq = store.equipmentItems.find((e) => e.id === item.equipmentId);
    if (!eq || eq.publicationStatus !== 'PUBLISHED' || eq.availability === 'OUT_OF_STOCK') {
      throw new Error(
        `Equipment item ${item.equipmentNameEn} is unavailable for checkout.`,
      );
    }
  }

  const now = new Date().toISOString();
  const totalEtb = params.items.reduce((sum, i) => sum + i.lineTotalEtb, 0);
  const orderNumber = `ORD-AC-${new Date().getFullYear()}-${String(
    1000 + store.equipmentOrders.length + 1,
  )}`;

  const created: EquipmentOrder = {
    id: `ord-${Date.now()}`,
    orderNumber,
    customerId: params.customer.id,
    customerName: params.customer.fullName,
    customerEmail: params.customer.email,
    customerPhone: params.phone.trim(),
    deliveryAddress: params.deliveryAddress.trim(),
    orderNotes: params.orderNotes.trim(),
    totalEtb,
    status: 'PENDING',
    items: params.items,
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured && supabase) {
    const { data: orderRow, error } = await supabase
      .from('equipment_orders')
      .insert({
        order_number: orderNumber,
        customer_id: params.customer.id,
        customer_name: params.customer.fullName,
        customer_email: params.customer.email,
        customer_phone: params.phone.trim(),
        delivery_address: params.deliveryAddress.trim(),
        order_notes: params.orderNotes.trim(),
        total_etb: totalEtb,
        status: 'PENDING',
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (orderRow) {
      created.id = orderRow.id;
      await supabase.from('equipment_order_items').insert(
        params.items.map((item) => ({
          order_id: orderRow.id,
          equipment_id: item.equipmentId,
          equipment_name_en: item.equipmentNameEn,
          equipment_name_am: item.equipmentNameAm,
          equipment_sku: item.equipmentSku,
          unit_price_etb: item.unitPriceEtb,
          quantity: item.quantity,
          line_total_etb: item.lineTotalEtb,
        })),
      );
    }
  }

  store.equipmentOrders = [created, ...store.equipmentOrders];
  saveStore(store);
  void trackWebsiteEvent('equipment_order', '/checkout', created.id);
  return created;
}


export async function submitCustomerEquipmentPurchaseRequest(params: {
  customerId: string;
  fullName: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  orderNotes: string;
  items: EquipmentOrderItem[];
}): Promise<EquipmentOrder> {
  if (!params.customerId) throw new Error('Sign in to your customer account before ordering.');
  if (params.items.length === 0) {
    throw new Error('Your request does not contain any equipment items.');
  }

  const now = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('submit_equipment_purchase_request', {
      p_customer_name: params.fullName,
      p_customer_phone: params.phone,
      p_customer_email: params.email || '',
      p_delivery_address: params.deliveryAddress,
      p_order_notes: params.orderNotes || '',
      p_items: params.items.map((item) => ({
        equipmentId: item.equipmentId,
        quantity: item.quantity,
      })),
    });

    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.order_id || !row?.order_number) {
      throw new Error('The purchase request was not confirmed by the database.');
    }

    const created: EquipmentOrder = {
      id: String(row.order_id),
      orderNumber: String(row.order_number),
      customerId: params.customerId,
      customerName: params.fullName,
      customerEmail: params.email || '',
      customerPhone: params.phone,
      deliveryAddress: params.deliveryAddress,
      orderNotes: params.orderNotes,
      totalEtb: Number(row.total_etb || 0),
      status: 'PENDING',
      items: params.items,
      createdAt: row.created_at || now,
      updatedAt: row.created_at || now,
    };
    void trackWebsiteEvent('equipment_order', '/checkout', created.id);
    return created;
  }

  // Local preview fallback only. Production uses the database RPC above.
  const store = loadStore();
  const customerProfile = store.customerProfiles.find((profile) => profile.id === params.customerId && profile.accountStatus === 'ACTIVE');
  if (!customerProfile) throw new Error('An active customer account is required to place an order.');
  const resolved = params.items.map((requested) => {
    const current = store.equipmentItems.find(
      (entry) => entry.id === requested.equipmentId &&
        entry.publicationStatus === 'PUBLISHED' &&
        entry.availability !== 'OUT_OF_STOCK' &&
        entry.priceEtb !== null,
    );
    if (!current) throw new Error('One of the selected equipment items is no longer available.');
    if (current.stockQuantity !== null && requested.quantity > current.stockQuantity) {
      throw new Error('Requested quantity exceeds current available stock.');
    }
    return {
      ...requested,
      equipmentNameEn: current.nameEn,
      equipmentNameAm: current.nameAm,
      equipmentSku: current.sku,
      unitPriceEtb: current.priceEtb || 0,
      lineTotalEtb: (current.priceEtb || 0) * requested.quantity,
    };
  });
  const totalEtb = resolved.reduce((sum, item) => sum + item.lineTotalEtb, 0);
  const created: EquipmentOrder = {
    id: `ord-${Date.now()}`,
    orderNumber: `ACQ-${new Date().getFullYear()}-${String(Date.now()).slice(-8)}`,
    customerId: customerProfile.id,
    customerName: customerProfile.fullName,
    customerEmail: customerProfile.email || params.email || '',
    customerPhone: params.phone,
    deliveryAddress: params.deliveryAddress,
    orderNotes: params.orderNotes,
    totalEtb,
    status: 'PENDING',
    items: resolved,
    createdAt: now,
    updatedAt: now,
  };
  store.equipmentOrders = [created, ...store.equipmentOrders];
  saveStore(store);
  void trackWebsiteEvent('equipment_order', '/checkout', created.id);
  return created;
}

function mapEquipmentRow(row: Record<string, any>): EquipmentItem {
  return {
    id: String(row.id),
    sku: row.sku || '',
    nameEn: row.name_en || '',
    nameAm: row.name_am || '',
    categoryId: row.category_id || '',
    categoryEn: row.category_en || '',
    categoryAm: row.category_am || '',
    descriptionEn: row.short_description_en || row.description_en || '',
    descriptionAm: row.short_description_am || row.description_am || '',
    fullDescriptionEn: row.full_description_en || row.description_en || '',
    fullDescriptionAm: row.full_description_am || row.description_am || '',
    specificationsEn: row.specifications_en || '',
    specificationsAm: row.specifications_am || '',
    imageUrl: row.image_url || '',
    priceEtb: row.price_etb === null ? null : Number(row.price_etb),
    stockQuantity: row.stock_quantity == null ? null : Number(row.stock_quantity),
    availability: row.availability || 'IN_STOCK',
    publicationStatus: row.publication_status || 'DRAFT',
    isPublished: Boolean(row.is_published),
    publicationConfirmed: Boolean(row.publication_confirmed),
    sortOrder: Number(row.sort_order || 0),
    createdByName: row.created_by_name || '',
    reviewedByName: row.reviewed_by_name || null,
    approvedByName: row.approved_by_name || null,
    publishedByName: row.published_by_name || null,
    lastEditedByName: row.last_edited_by_name || null,
    archivedByName: row.archived_by_name || null,
    createdAt: row.created_at || row.updated_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export async function fetchAdminEquipmentCommerce(): Promise<Pick<AppStateStore, 'equipmentItems' | 'equipmentCategories' | 'equipmentOrders'>> {
  const local = loadStore();
  if (!isSupabaseConfigured || !supabase) {
    return {
      equipmentItems: local.equipmentItems,
      equipmentCategories: local.equipmentCategories,
      equipmentOrders: local.equipmentOrders,
    };
  }

  const [categoriesRes, equipmentRes, ordersRes] = await Promise.all([
    supabase.from('equipment_categories').select('*').order('created_at', { ascending: true }),
    supabase.from('equipment_items').select('*').order('sort_order', { ascending: true }),
    supabase.from('equipment_orders').select('*, equipment_order_items(*)').order('created_at', { ascending: false }),
  ]);
  for (const result of [categoriesRes, equipmentRes, ordersRes]) {
    if (result.error) throw new Error(result.error.message);
  }

  return {
    equipmentCategories: (categoriesRes.data || []).map((row: Record<string, any>) => ({
      id: String(row.id),
      slug: row.slug,
      nameEn: row.name_en,
      nameAm: row.name_am,
      descriptionEn: row.description_en || '',
      descriptionAm: row.description_am || '',
      isArchived: Boolean(row.is_archived),
      createdAt: row.created_at,
    })),
    equipmentItems: (equipmentRes.data || []).map((row: Record<string, any>) => mapEquipmentRow(row)),
    equipmentOrders: (ordersRes.data || []).map((row: Record<string, any>) => ({
      id: String(row.id),
      orderNumber: row.order_number,
      customerId: row.customer_id || null,
      customerName: row.customer_name,
      customerEmail: row.customer_email || '',
      customerPhone: row.customer_phone,
      deliveryAddress: row.delivery_address || '',
      orderNotes: row.order_notes || '',
      totalEtb: Number(row.total_etb || 0),
      status: row.status,
      items: (row.equipment_order_items || []).map((line: Record<string, any>) => ({
        equipmentId: String(line.equipment_id),
        equipmentNameEn: line.equipment_name_en,
        equipmentNameAm: line.equipment_name_am || line.equipment_name_en,
        equipmentSku: line.equipment_sku || '',
        unitPriceEtb: Number(line.unit_price_etb || 0),
        quantity: Number(line.quantity || 0),
        lineTotalEtb: Number(line.line_total_etb || 0),
      })),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  };
}

export async function fetchCustomerEquipmentOrders(customerId: string): Promise<EquipmentOrder[]> {
  if (!customerId) return [];
  if (isSupabaseConfigured && supabase) {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError) throw new Error(authError.message);
    if (authData.user?.id !== customerId) throw new Error('You can only view orders from your own customer account.');
    const { data, error } = await supabase.from('equipment_orders')
      .select('*, equipment_order_items(*)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row: Record<string, any>) => ({
      id: String(row.id),
      orderNumber: row.order_number,
      customerId: row.customer_id || null,
      customerName: row.customer_name,
      customerEmail: row.customer_email || '',
      customerPhone: row.customer_phone || '',
      deliveryAddress: row.delivery_address || '',
      orderNotes: row.order_notes || '',
      totalEtb: Number(row.total_etb || 0),
      status: row.status,
      items: (row.equipment_order_items || []).map((line: Record<string, any>) => ({
        equipmentId: String(line.equipment_id),
        equipmentNameEn: line.equipment_name_en,
        equipmentNameAm: line.equipment_name_am || line.equipment_name_en,
        equipmentSku: line.equipment_sku || '',
        unitPriceEtb: Number(line.unit_price_etb || 0),
        quantity: Number(line.quantity || 0),
        lineTotalEtb: Number(line.line_total_etb || 0),
      })),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }
  return loadStore().equipmentOrders.filter((order) => order.customerId === customerId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function upsertEquipmentItem(item: EquipmentItem): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const validCategoryId = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(item.categoryId)
    ? item.categoryId
    : null;
  const { error } = await supabase.from('equipment_items').upsert({
    id: item.id,
    sku: item.sku,
    name_en: item.nameEn,
    name_am: item.nameAm,
    category_id: validCategoryId,
    category_en: item.categoryEn,
    category_am: item.categoryAm,
    description_en: item.descriptionEn,
    description_am: item.descriptionAm,
    short_description_en: item.descriptionEn,
    short_description_am: item.descriptionAm,
    full_description_en: item.fullDescriptionEn,
    full_description_am: item.fullDescriptionAm,
    specifications_en: item.specificationsEn,
    specifications_am: item.specificationsAm,
    image_url: item.imageUrl,
    price_etb: item.priceEtb,
    stock_quantity: item.stockQuantity,
    availability: item.availability,
    publication_status: item.publicationStatus,
    is_published: item.publicationStatus === 'PUBLISHED',
    publication_confirmed: item.publicationConfirmed,
    sort_order: item.sortOrder,
    created_by_name: item.createdByName || 'AFRICANS CHEMICAL',
    reviewed_by_name: item.reviewedByName,
    approved_by_name: item.approvedByName,
    published_by_name: item.publishedByName,
    last_edited_by_name: item.lastEditedByName,
    archived_by_name: item.archivedByName,
  }, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

export async function upsertEquipmentCategory(category: EquipmentCategory): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('equipment_categories').upsert({
    id: category.id,
    slug: category.slug,
    name_en: category.nameEn,
    name_am: category.nameAm,
    description_en: category.descriptionEn,
    description_am: category.descriptionAm,
    is_archived: category.isArchived,
  }, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

export async function updateEquipmentOrderStatus(id: string, status: EquipmentOrder['status']): Promise<SiteMessage | null> {
  const statusBody = (orderNumber: string) =>
    status === 'COMPLETED'
      ? `Order ${orderNumber}: Completed. Your order has been completed. / ትእዛዝ ${orderNumber}: ተጠናቋል።`
      : status === 'CANCELLED'
        ? `Order ${orderNumber}: We cannot complete this order. / ትእዛዝ ${orderNumber}: ማስፈጸም አልተቻለም።`
        : `Your order ${orderNumber} has been updated to ${status}. / ትእዛዝዎ ${orderNumber} ወደ ${status} ተቀይሯል።`;

  if (isSupabaseConfigured && supabase) {
    const { data: order, error } = await supabase.from('equipment_orders')
      .update({ status }).eq('id', id)
      .select('customer_id, customer_name, order_number').single();
    if (error) throw new Error(error.message);
    if (!order?.customer_id) return null;
    const { data: notice, error: noticeError } = await supabase.from('site_messages').insert({
      thread_id: String(order.customer_id),
      sender_kind: 'ADMIN',
      sender_name: 'AFRICANS CHEMICAL',
      sender_contact: '',
      recipient_target: `USER:${order.customer_id}`,
      body: statusBody(String(order.order_number)),
      is_read_by_user: false,
      is_read_by_admin: true,
    }).select('*').single();
    if (noticeError) throw new Error(noticeError.message);
    const mapped = mapSiteMessageRow(notice);
    notifyMessagesChanged();
    return mapped;
  }

  const store = loadStore();
  const order = store.equipmentOrders.find((entry) => entry.id === id);
  if (!order) throw new Error('Order was not found.');
  store.equipmentOrders = store.equipmentOrders.map((entry) => entry.id === id ? { ...entry, status, updatedAt: new Date().toISOString() } : entry);
  if (!order.customerId) {
    saveStore(store);
    return null;
  }
  const notice: SiteMessage = {
    id: `notice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    threadId: order.customerId,
    senderKind: 'ADMIN',
    senderName: 'AFRICANS CHEMICAL',
    senderContact: '',
    recipientTarget: `USER:${order.customerId}`,
    body: statusBody(order.orderNumber),
    isReadByUser: false,
    isReadByAdmin: true,
    createdAt: new Date().toISOString(),
  };
  store.siteMessages = [notice, ...store.siteMessages];
  saveStore(store);
  notifyMessagesChanged();
  return notice;
}

export async function trackWebsiteEvent(
  eventType: WebsiteEventType,
  pagePath: string,
  entityId = '',
): Promise<void> {
  const entry: WebsiteEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eventType,
    pagePath,
    entityId,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    void supabase.from('website_events').insert({
      event_type: eventType,
      page_path: pagePath,
      entity_id: entityId,
    });
  }

  const store = loadStore();
  // Keep latest 500 local events bounded
  store.websiteEvents = [entry, ...store.websiteEvents].slice(0, 500);
  saveStore(store);
}

export function resetAnalyticsEvents(): AppStateStore {
  const store = loadStore();
  const next = { ...store, websiteEvents: [] };
  saveStore(next);
  return next;
}

export function appendAuditLog(
  store: AppStateStore,
  actor: { email: string; role: AppRole },
  action: string,
  entityType: string,
  entityId: string,
  details: string,
): AppStateStore {
  const logEntry: ActivityLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entityType,
    entityId,
    details,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    void supabase.from('activity_logs').insert({
      actor_email: actor.email,
      actor_role: actor.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details: { message: details },
    });
  }

  return {
    ...store,
    activityLogs: [logEntry, ...store.activityLogs],
  };
}

export async function uploadSdsToPrivateBucket(
  file: File,
  sanitizedFileName: string,
): Promise<{ storagePath: string; remoteUploaded: boolean }> {
  const storagePath = `private/${Date.now()}-${sanitizedFileName}`;
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.storage
      .from('safety-documents')
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });
    if (error) {
      throw new Error(error.message);
    }
    return { storagePath, remoteUploaded: true };
  }
  return { storagePath, remoteUploaded: false };
}

export async function uploadEquipmentPhoto(
  file: File,
  sanitizedFileName: string,
): Promise<{ imageUrl: string; remoteUploaded: boolean }> {
  const storagePath = `equipment/${Date.now()}-${sanitizedFileName}`;
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.storage
      .from('equipment-media')
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });
    if (error) {
      throw new Error(error.message);
    }
    const { data } = supabase.storage
      .from('equipment-media')
      .getPublicUrl(storagePath);
    return { imageUrl: data.publicUrl, remoteUploaded: true };
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image preview.'));
    reader.readAsDataURL(file);
  });
  return { imageUrl: dataUrl, remoteUploaded: false };
}


function mapSiteMessageRow(row: Record<string, any>): SiteMessage {
  return {
    id: String(row.id),
    threadId: String(row.thread_id || ''),
    senderKind: row.sender_kind === 'ADMIN' ? 'ADMIN' : 'USER',
    senderName: row.sender_name || 'AFRICANS CHEMICAL',
    senderContact: row.sender_contact || '',
    recipientTarget: row.recipient_target || 'ALL_USERS',
    body: row.body || '',
    isReadByUser: Boolean(row.is_read_by_user),
    isReadByAdmin: Boolean(row.is_read_by_admin),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function notifyMessagesChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ac-messages-updated'));
  }
}

const READ_NOTICE_KEY_PREFIX = 'ac_read_notice_ids_v2:';

function getLocalReadNoticeIds(userId: string | null): string[] {
  try {
    const raw = localStorage.getItem(READ_NOTICE_KEY_PREFIX + (userId || 'visitor'));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export async function fetchAdminSiteMessages(): Promise<SiteMessage[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row) => mapSiteMessageRow(row));
  }
  return loadStore().siteMessages
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function fetchAdminCustomerProfiles(): Promise<CustomerProfile[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('customer_profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row) => ({
      id: String(row.id),
      fullName: row.full_name || '',
      email: row.email || '',
      phone: row.phone || '',
      organization: row.organization || '',
      accountStatus: row.account_status === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE',
      createdAt: row.created_at || new Date().toISOString(),
    }));
  }
  return loadStore().customerProfiles;
}

export async function fetchPublicNotifications(userId: string | null): Promise<SiteMessage[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('site_messages')
      .select('*')
      .eq('sender_kind', 'ADMIN')
      .order('created_at', { ascending: false });
    query = userId
      ? query.in('recipient_target', ['ALL_USERS', `USER:${userId}`])
      : query.eq('recipient_target', 'ALL_USERS');

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    let readIds = new Set<string>();
    if (userId) {
      const { data: reads, error: readsError } = await supabase
        .from('site_message_reads')
        .select('message_id')
        .eq('user_id', userId);
      if (readsError) throw new Error(readsError.message);
      readIds = new Set((reads || []).map((row) => String(row.message_id)));
    }

    return (data || []).map((row) => ({
      ...mapSiteMessageRow(row),
      isReadByUser: readIds.has(String(row.id)),
    }));
  }

  const store = loadStore();
  const readIds = new Set(getLocalReadNoticeIds(userId));
  return store.siteMessages
    .filter((message) =>
      message.senderKind === 'ADMIN' &&
      (message.recipientTarget === 'ALL_USERS' ||
        (userId && message.recipientTarget === `USER:${userId}`)),
    )
    .map((message) => ({ ...message, isReadByUser: readIds.has(message.id) }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function markPublicNoticeRead(
  messageId: string,
  userId: string | null,
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    if (!userId) return;
    const { error } = await supabase
      .from('site_message_reads')
      .upsert(
        { message_id: messageId, user_id: userId, read_at: new Date().toISOString() },
        { onConflict: 'message_id,user_id', ignoreDuplicates: true },
      );
    if (error) throw new Error(error.message);
    return;
  }

  try {
    const key = READ_NOTICE_KEY_PREFIX + (userId || 'visitor');
    const existing = getLocalReadNoticeIds(userId);
    localStorage.setItem(key, JSON.stringify(Array.from(new Set([...existing, messageId]))));
  } catch {
    // Local read receipts are a best-effort preview fallback.
  }
}

export async function submitCustomerFeedback(params: {
  customerId: string;
  fullName: string;
  email: string;
  phone: string;
  body: string;
}): Promise<SiteMessage> {
  const body = params.body.trim();
  if (!params.customerId || body.length < 3 || body.length > 2000) throw new Error('Feedback must contain between 3 and 2,000 characters.');
  const senderContact = [params.email, params.phone].filter(Boolean).join(' · ');
  if (isSupabaseConfigured && supabase) {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError) throw new Error(authError.message);
    if (authData.user?.id !== params.customerId) throw new Error('Sign in to your customer account before sending feedback.');
    const { data, error } = await supabase.from('site_messages').insert({
      thread_id: params.customerId,
      sender_kind: 'USER',
      sender_name: params.fullName,
      sender_contact: senderContact,
      recipient_target: 'ADMIN',
      body,
      is_read_by_user: true,
      is_read_by_admin: false,
    }).select('*').single();
    if (error) throw new Error(error.message);
    const mapped = mapSiteMessageRow(data);
    notifyMessagesChanged();
    return mapped;
  }
  const store = loadStore();
  const profile = store.customerProfiles.find((entry) => entry.id === params.customerId && entry.accountStatus === 'ACTIVE');
  if (!profile) throw new Error('An active customer account is required to send feedback.');
  const created: SiteMessage = {
    id: `feedback-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    threadId: profile.id,
    senderKind: 'USER',
    senderName: profile.fullName,
    senderContact: [profile.email, profile.phone].filter(Boolean).join(' · '),
    recipientTarget: 'ADMIN',
    body,
    isReadByUser: true,
    isReadByAdmin: false,
    createdAt: new Date().toISOString(),
  };
  store.siteMessages = [created, ...store.siteMessages];
  saveStore(store);
  notifyMessagesChanged();
  return created;
}

export async function markAdminFeedbackRead(messageId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('site_messages').update({ is_read_by_admin: true })
      .eq('id', messageId).eq('sender_kind', 'USER').eq('recipient_target', 'ADMIN');
    if (error) throw new Error(error.message);
    notifyMessagesChanged();
    return;
  }
  const store = loadStore();
  store.siteMessages = store.siteMessages.map((message) => message.id === messageId && message.senderKind === 'USER'
    ? { ...message, isReadByAdmin: true } : message);
  saveStore(store);
  notifyMessagesChanged();
}

export async function sendAdminSiteMessage(params: {
  recipientTarget: string;
  senderName: string;
  body: string;
}): Promise<SiteMessage> {
  const target = params.recipientTarget.trim();
  if (target !== 'ALL_USERS' && !/^USER:[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(target)) {
    throw new Error('Choose all customers or one registered customer.');
  }
  const body = params.body.trim();
  if (body.length < 2 || body.length > 2000) {
    throw new Error('Notification must be between 2 and 2,000 characters.');
  }

  const createdAt = new Date().toISOString();
  if (isSupabaseConfigured && supabase) {
    const recipientId = target === 'ALL_USERS' ? null : target.slice(5);
    const { data, error } = await supabase
      .from('site_messages')
      .insert({
        thread_id: recipientId || 'broadcast',
        sender_kind: 'ADMIN',
        sender_name: params.senderName.trim() || 'AFRICANS CHEMICAL',
        sender_contact: '',
        recipient_target: target,
        body,
        is_read_by_user: false,
        is_read_by_admin: true,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    const mapped = mapSiteMessageRow(data);
    notifyMessagesChanged();
    return mapped;
  }

  const created: SiteMessage = {
    id: `notice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    threadId: target === 'ALL_USERS' ? 'broadcast' : target.slice(5),
    senderKind: 'ADMIN',
    senderName: params.senderName.trim() || 'AFRICANS CHEMICAL',
    senderContact: '',
    recipientTarget: target,
    body,
    isReadByUser: false,
    isReadByAdmin: true,
    createdAt,
  };
  const store = loadStore();
  store.siteMessages = [created, ...store.siteMessages.filter((m) => m.senderKind === 'ADMIN')];
  saveStore(store);
  notifyMessagesChanged();
  return created;
}
