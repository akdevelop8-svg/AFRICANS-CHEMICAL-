export type Language = 'am' | 'en';

export type AppRole =
  | 'OWNER'
  | 'ADMIN'
  | 'CONTENT_EDITOR'
  | 'CATALOG_MANAGER'
  | 'VIEWER';

export type ProductRecordStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED_FOR_INTERNAL_RECORDS'
  | 'ARCHIVED';

export type EquipmentPublicationStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'UNPUBLISHED'
  | 'ARCHIVED';

export type EquipmentAvailability =
  | 'IN_STOCK'
  | 'MADE_TO_ORDER'
  | 'OUT_OF_STOCK';

export type EquipmentOrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED';

export type RiskSummaryLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type SignalWord = 'DANGER' | 'WARNING' | 'NONE';

export type SdsDocumentStatus =
  | 'CURRENT'
  | 'EXPIRING_SOON'
  | 'EXPIRED'
  | 'NEEDS_REVIEW';

export type EnquiryTopic =
  | 'COMPANY_INFO'
  | 'BUSINESS_PARTNERSHIP'
  | 'GENERAL_WEBSITE';

export type EnquiryStatus = 'NEW' | 'IN_REVIEW' | 'RESPONDED' | 'ARCHIVED';

export type GhsPictogramCode =
  | 'GHS01_EXPLODING_BOMB'
  | 'GHS02_FLAME'
  | 'GHS03_OXIDIZER'
  | 'GHS04_GAS_CYLINDER'
  | 'GHS05_CORROSION'
  | 'GHS06_SKULL'
  | 'GHS07_EXCLAMATION'
  | 'GHS08_HEALTH_HAZARD'
  | 'GHS09_ENVIRONMENT';

export interface StaffUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  department: string;
  role: AppRole;
  isActive: boolean;
  createdAt: string;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  accountStatus: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export interface ProductCategory {
  id: string;
  code: string;
  nameEn: string;
  nameAm: string;
  descriptionEn: string;
  descriptionAm: string;
  isArchived: boolean;
  createdAt: string;
}

export interface EquipmentCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameAm: string;
  descriptionEn: string;
  descriptionAm: string;
  isArchived: boolean;
  createdAt: string;
}

export interface SafetyDocument {
  id: string;
  documentTitle: string;
  documentCode: string;
  storageBucket: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  issueDate: string;
  reviewDate: string;
  status: SdsDocumentStatus;
  classificationSource: string;
  reviewNotes: string;
  uploadedByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface InternalProductClassification {
  ghsHazardCategories: string[];
  ghsPictograms: GhsPictogramCode[];
  signalWord: SignalWord;
  riskSummary: RiskSummaryLevel;
  riskRationale: string;
  classificationSource: string;
  verificationDate: string;
  sdsDocumentId: string | null;
}

export interface InternalProduct {
  id: string;
  productName: string;
  internalCode: string;
  categoryId: string;
  productType: string;
  generalDescription: string;
  supplierInfo: string;
  productImagePath: string | null;
  supportingDocNames: string[];
  classification: InternalProductClassification;
  internalNotes: string;
  status: ProductRecordStatus;
  createdByName: string;
  approvedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentItem {
  id: string;
  sku: string;
  nameEn: string;
  nameAm: string;
  categoryId: string;
  categoryEn: string;
  categoryAm: string;
  descriptionEn: string;
  descriptionAm: string;
  fullDescriptionEn: string;
  fullDescriptionAm: string;
  specificationsEn: string;
  specificationsAm: string;
  imageUrl: string;
  priceEtb: number | null;
  stockQuantity: number | null;
  availability: EquipmentAvailability;
  publicationStatus: EquipmentPublicationStatus;
  isPublished: boolean;
  publicationConfirmed: boolean;
  sortOrder: number;
  createdByName?: string;
  reviewedByName?: string | null;
  approvedByName?: string | null;
  publishedByName?: string | null;
  lastEditedByName?: string | null;
  archivedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  equipmentId: string;
  quantity: number;
}

export interface EquipmentOrderItem {
  equipmentId: string;
  equipmentNameEn: string;
  equipmentNameAm: string;
  equipmentSku: string;
  unitPriceEtb: number;
  quantity: number;
  lineTotalEtb: number;
}

export interface EquipmentOrder {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  orderNotes: string;
  totalEtb: number;
  status: EquipmentOrderStatus;
  items: EquipmentOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface NewsPost {
  id: string;
  slug: string;
  titleEn: string;
  titleAm: string;
  summaryEn: string;
  summaryAm: string;
  bodyEn: string;
  bodyAm: string;
  categoryEn: string;
  categoryAm: string;
  isPublished: boolean;
  publishedAt: string | null;
  authorName: string;
  updatedAt: string;
}

export interface GeneralEnquiry {
  id: string;
  fullName: string;
  organization: string;
  phoneOrContact: string;
  enquiryTopic: EnquiryTopic;
  subject: string;
  message: string;
  preferredLanguage: Language;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorEmail: string;
  actorRole: AppRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

export interface WebsiteContent {
  heroHeadlineEn: string;
  heroHeadlineAm: string;
  heroSubheadlineEn: string;
  heroSubheadlineAm: string;
  heroBodyEn: string;
  heroBodyAm: string;
  aboutCommitmentEn: string;
  aboutCommitmentAm: string;
  footerNoteEn: string;
  footerNoteAm: string;
  updatedAt: string;
}

export type WebsiteEventType =
  | 'page_view'
  | 'equipment_view'
  | 'customer_register'
  | 'customer_login'
  | 'enquiry_submit'
  | 'equipment_order';

export interface WebsiteEvent {
  id: string;
  eventType: WebsiteEventType;
  pagePath: string;
  entityId: string;
  createdAt: string;
}

export interface CompanySettings {
  companyName: string;
  officeNumber: string;
  locationEn: string;
  locationAm: string;
  mapLat: number;
  mapLng: number;
  mapPlusCode: string;
  overviewEn: string;
  overviewAm: string;
  missionEn: string;
  missionAm: string;
  visionEn: string;
  visionAm: string;
  contactEmail: string;
  contactPhone: string;
  officeHoursEn: string;
  officeHoursAm: string;
  defaultLanguage: Language;
  updatedAt: string;
}

export interface SiteMessage {
  id: string;
  threadId: string;
  senderKind: 'USER' | 'ADMIN';
  senderName: string;
  senderContact: string;
  recipientTarget: string;
  body: string;
  isReadByUser: boolean;
  isReadByAdmin: boolean;
  createdAt: string;
}
