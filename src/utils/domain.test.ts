import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransitionEquipmentStatus,
  canTransitionProductStatus,
  getRolePermissions,
  resolvePostLoginDestination,
} from './rbac';
import {
  countUnreadForPublicThread,
  getMessagesForPublicThread,
  validateCheckoutForm,
  validateCustomerRegistration,
  validateEquipmentForPublication,
  validateEquipmentImageFile,
  validateGeneralEnquiry,
  validateProductClassificationEvidence,
  validateSdsFile,
  validateSiteMessageBody,
  validateStrongPassword,
} from './validation';
import { computeAnalyticsSummary, computeDashboardMetrics } from './dashboardStats';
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

test('RBAC matrix enforces strict 5-role separation and automatic login routing', () => {
  const owner = getRolePermissions('OWNER');
  const admin = getRolePermissions('ADMIN');
  const contentEditor = getRolePermissions('CONTENT_EDITOR');
  const catalogManager = getRolePermissions('CATALOG_MANAGER');
  const viewer = getRolePermissions('VIEWER');

  assert.equal(owner.canManageUsers, true);
  assert.equal(owner.canManageSettings, true);
  assert.equal(admin.canManageUsers, false);
  assert.equal(admin.canManageCustomersAndOrders, true);
  assert.equal(contentEditor.canManageWebsiteContent, true);
  assert.equal(contentEditor.canManageEquipmentCatalog, false);
  assert.equal(catalogManager.canPublishEquipment, true);
  assert.equal(catalogManager.canManageCustomersAndOrders, false);
  assert.equal(viewer.canViewDashboard, true);
  assert.equal(viewer.canPublishEquipment, false);

  assert.equal(resolvePostLoginDestination('STAFF', '/checkout'), '/admin');
  assert.equal(resolvePostLoginDestination('CUSTOMER', '/checkout'), '/checkout');
  assert.equal(resolvePostLoginDestination('CUSTOMER', '/admin'), '/account');
  assert.equal(resolvePostLoginDestination('CUSTOMER', null), '/account');
});

test('Equipment 6-state publishing and chemical record workflow transitions enforce role privileges', () => {
  assert.equal(canTransitionEquipmentStatus('CATALOG_MANAGER', 'APPROVED'), true);
  assert.equal(canTransitionEquipmentStatus('CATALOG_MANAGER', 'PUBLISHED'), true);
  assert.equal(canTransitionEquipmentStatus('CONTENT_EDITOR', 'PUBLISHED'), false);
  assert.equal(canTransitionEquipmentStatus('VIEWER', 'DRAFT'), false);

  assert.equal(
    canTransitionProductStatus('ADMIN', 'PENDING_REVIEW', 'APPROVED_FOR_INTERNAL_RECORDS'),
    true,
  );
  assert.equal(
    canTransitionProductStatus('CATALOG_MANAGER', 'DRAFT', 'PENDING_REVIEW'),
    false,
  );
});

test('Equipment publication validation blocks missing required fields and duplicate images', () => {
  const incomplete = validateEquipmentForPublication({
    id: 'eq-draft',
    nameEn: '',
    nameAm: '',
    categoryId: '',
    imageUrl: '',
    descriptionEn: 'Short',
    fullDescriptionEn: '',
    priceEtb: 0,
    availability: 'IN_STOCK',
    publicationConfirmed: false,
  });
  assert.equal(incomplete.valid, false);
  assert.ok(incomplete.missingKeys.includes('name'));
  assert.ok(incomplete.missingKeys.includes('image'));
  assert.ok(incomplete.missingKeys.includes('fullDescription'));
  assert.ok(incomplete.missingKeys.includes('confirmation'));

  const duplicateImgCheck = validateEquipmentForPublication(
    {
      id: 'eq-2',
      nameEn: 'Bottle Filler',
      nameAm: 'ጠርሙስ መሙያ',
      categoryId: 'eq-cat-2',
      imageUrl: '/assets/img1.jpg',
      descriptionEn: 'Two-nozzle semi-automatic bottle filler machine.',
      fullDescriptionEn:
        'Full specification details including stainless steel construction and dual pneumatic nozzles.',
      priceEtb: 120000,
      availability: 'IN_STOCK',
      publicationConfirmed: true,
    },
    [{ id: 'eq-1', imageUrl: '/assets/img1.jpg' }],
  );
  assert.equal(duplicateImgCheck.valid, false);
  assert.equal(duplicateImgCheck.duplicateImageItemId, 'eq-1');
  assert.ok(duplicateImgCheck.missingKeys.includes('image'));

  const complete = validateEquipmentForPublication(
    {
      id: 'eq-2',
      nameEn: 'Bottle Filler',
      nameAm: 'ጠርሙስ መሙያ',
      categoryId: 'eq-cat-2',
      imageUrl: '/assets/img2.jpg',
      descriptionEn: 'Two-nozzle semi-automatic bottle filler machine.',
      fullDescriptionEn:
        'Full specification details including stainless steel construction and dual pneumatic nozzles.',
      priceEtb: 120000,
      availability: 'IN_STOCK',
      publicationConfirmed: true,
    },
    [{ id: 'eq-1', imageUrl: '/assets/img1.jpg' }],
  );
  assert.equal(complete.valid, true);
  assert.deepEqual(complete.missingKeys, []);
});

test('Customer registration, strong password, and equipment checkout validation reject invalid input', () => {
  assert.ok(validateStrongPassword('weak'));
  assert.equal(validateStrongPassword('StrongPass123'), null);

  const regErrors = validateCustomerRegistration({
    fullName: 'A',
    email: 'invalid-email',
    password: 'short',
  });
  assert.ok(regErrors.fullName);
  assert.ok(regErrors.email);
  assert.ok(regErrors.password);

  const checkoutErrors = validateCheckoutForm({
    customerName: '',
    customerPhone: '123',
    deliveryAddress: 'Addis',
  });
  assert.equal(checkoutErrors.customerName, 'required');
  assert.equal(checkoutErrors.customerPhone, 'tooShort');
  assert.equal(checkoutErrors.deliveryAddress, 'tooShort');

  assert.deepEqual(
    validateCheckoutForm({
      customerName: 'Meron Kebede',
      customerPhone: '+251 91 122 3344',
      deliveryAddress: 'Bole Sub-City, Woreda 03, Addis Ababa',
    }),
    {},
  );
});

test('General corporate enquiry and SDS/Image upload validations enforce limits and types', () => {
  const emptyErrors = validateGeneralEnquiry({
    fullName: '',
    organization: '',
    phoneOrContact: '',
    enquiryTopic: '',
    subject: '',
    message: '',
  });
  assert.equal(emptyErrors.fullName, 'required');

  assert.equal(
    validateSdsFile({ name: '../bad.pdf', type: 'application/pdf', size: 100 }).errorKey,
    'invalidName',
  );
  assert.equal(
    validateEquipmentImageFile({ name: 'mixer.webp', type: 'image/webp', size: 204800 }).valid,
    true,
  );
  assert.equal(
    validateEquipmentImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }).errorKey,
    'unsupportedType',
  );
});

test('Classification governance requires SDS or formal GHS source evidence', () => {
  const missing = validateProductClassificationEvidence({
    ghsHazardCategories: [],
    ghsPictograms: [],
    signalWord: 'NONE',
    riskSummary: 'MEDIUM',
    riskRationale: '',
    classificationSource: '',
    verificationDate: '',
    sdsDocumentId: null,
  });
  assert.equal(missing.valid, false);
});

test('Dashboard metrics and analytics summary aggregate only real events without fabrication', () => {
  const products: InternalProduct[] = [];
  const newsPosts: NewsPost[] = [];
  const enquiries: GeneralEnquiry[] = [];
  const safetyDocuments: SafetyDocument[] = [];
  const equipmentItems: EquipmentItem[] = [
    {
      id: 'eq-1',
      sku: 'AC-EQ-001',
      nameEn: 'Mixer',
      nameAm: 'ማደባለቂያ',
      categoryId: 'ec-1',
      categoryEn: 'Mixing',
      categoryAm: 'ማደባለቅ',
      descriptionEn: 'Desc',
      descriptionAm: 'መግለጫ',
      fullDescriptionEn: 'Full mixing vessel description for production.',
      fullDescriptionAm: 'ሙሉ መግለጫ',
      specificationsEn: '500L SS304',
      specificationsAm: '500 ሊትር',
      imageUrl: '/img.jpg',
      priceEtb: 45000,
      stockQuantity: null,
      availability: 'IN_STOCK',
      publicationStatus: 'PUBLISHED',
      isPublished: true,
      publicationConfirmed: true,
      sortOrder: 1,
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
  ];
  const customers: CustomerProfile[] = [
    {
      id: 'c1',
      fullName: 'Abebe',
      email: 'abebe@example.com',
      phone: '+251911000000',
      organization: 'Clean PLC',
      accountStatus: 'ACTIVE',
      createdAt: '2026-12-01T00:00:00Z',
    },
  ];
  const orders: EquipmentOrder[] = [
    {
      id: 'o1',
      orderNumber: 'ORD-1001',
      customerId: 'c1',
      customerName: 'Abebe',
      customerEmail: 'abebe@example.com',
      customerPhone: '+251911000000',
      deliveryAddress: 'Addis Ababa',
      orderNotes: '',
      totalEtb: 45000,
      status: 'PENDING',
      items: [],
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
  ];
  const events: WebsiteEvent[] = [
    { id: 'v1', eventType: 'page_view', pagePath: '/', createdAt: '2026-12-08T00:00:00Z', entityId: '' },
    { id: 'v2', eventType: 'equipment_order', pagePath: '/checkout', createdAt: '2026-12-08T00:00:00Z', entityId: 'ORD-1001' },
  ];

  const stats = computeDashboardMetrics({
    products,
    newsPosts,
    enquiries,
    safetyDocuments,
    equipmentItems,
    customers,
    orders,
    events,
  });
  assert.equal(stats.totalVisitors, 1);
  assert.equal(stats.publishedEquipmentCount, 1);
  assert.equal(stats.customerAccountsCount, 1);
  assert.equal(stats.pendingOrdersCount, 1);

  const analytics = computeAnalyticsSummary(events);
  assert.equal(analytics.totalPageViews, 1);
  assert.equal(analytics.equipmentOrdersSubmitted, 1);
});

test('Notification messaging validates input and isolates user threads while including broadcasts', () => {
  assert.ok(validateSiteMessageBody('   '));
  assert.equal(validateSiteMessageBody('Hello admin team'), null);

  const msgs = [
    {
      id: 'm1',
      threadId: 'broadcast',
      senderKind: 'ADMIN' as const,
      recipientTarget: 'ALL_USERS',
      isReadByUser: false,
      createdAt: '2026-12-08T08:00:00Z',
    },
    {
      id: 'm2',
      threadId: 'user-a',
      senderKind: 'USER' as const,
      recipientTarget: 'ADMIN',
      isReadByUser: true,
      createdAt: '2026-12-08T09:00:00Z',
    },
    {
      id: 'm3',
      threadId: 'user-a',
      senderKind: 'ADMIN' as const,
      recipientTarget: 'user-a',
      isReadByUser: false,
      createdAt: '2026-12-08T10:00:00Z',
    },
    {
      id: 'm4',
      threadId: 'user-b',
      senderKind: 'ADMIN' as const,
      recipientTarget: 'user-b',
      isReadByUser: false,
      createdAt: '2026-12-08T11:00:00Z',
    },
  ];

  const userAThread = getMessagesForPublicThread(msgs, 'user-a');
  assert.deepEqual(
    userAThread.map((m) => m.id),
    ['m1', 'm2', 'm3'],
  );
  assert.equal(countUnreadForPublicThread(msgs, 'user-a', []), 2);
  assert.equal(countUnreadForPublicThread(msgs, 'user-a', ['m1']), 1);
});
