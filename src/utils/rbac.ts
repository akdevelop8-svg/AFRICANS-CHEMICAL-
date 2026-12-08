import type {
  AppRole,
  EquipmentPublicationStatus,
  ProductRecordStatus,
} from '../types/domain';

export interface RolePermissions {
  canViewDashboard: boolean;
  canCreateProduct: boolean;
  canEditProductContent: boolean;
  canApproveOrArchiveProduct: boolean;
  canManageCategories: boolean;
  canUploadSafetyDocuments: boolean;
  canManageWebsiteContent: boolean;
  canManageEquipmentCatalog: boolean;
  canPublishEquipment: boolean;
  canManageCustomersAndOrders: boolean;
  canManageNews: boolean;
  canManageEnquiries: boolean;
  canManageUsers: boolean;
  canViewActivityLogs: boolean;
  canViewAnalytics: boolean;
  canManageSettings: boolean;
}

export function getRolePermissions(
  role: AppRole | null | undefined,
): RolePermissions {
  switch (role) {
    case 'OWNER':
      return {
        canViewDashboard: true,
        canCreateProduct: true,
        canEditProductContent: true,
        canApproveOrArchiveProduct: true,
        canManageCategories: true,
        canUploadSafetyDocuments: true,
        canManageWebsiteContent: true,
        canManageEquipmentCatalog: true,
        canPublishEquipment: true,
        canManageCustomersAndOrders: true,
        canManageNews: true,
        canManageEnquiries: true,
        canManageUsers: true,
        canViewActivityLogs: true,
        canViewAnalytics: true,
        canManageSettings: true,
      };
    case 'ADMIN':
      return {
        canViewDashboard: true,
        canCreateProduct: true,
        canEditProductContent: true,
        canApproveOrArchiveProduct: true,
        canManageCategories: true,
        canUploadSafetyDocuments: true,
        canManageWebsiteContent: true,
        canManageEquipmentCatalog: true,
        canPublishEquipment: true,
        canManageCustomersAndOrders: true,
        canManageNews: true,
        canManageEnquiries: true,
        canManageUsers: false,
        canViewActivityLogs: true,
        canViewAnalytics: true,
        canManageSettings: false,
      };
    case 'CONTENT_EDITOR':
      return {
        canViewDashboard: true,
        canCreateProduct: false,
        canEditProductContent: false,
        canApproveOrArchiveProduct: false,
        canManageCategories: false,
        canUploadSafetyDocuments: false,
        canManageWebsiteContent: true,
        canManageEquipmentCatalog: false,
        canPublishEquipment: false,
        canManageCustomersAndOrders: false,
        canManageNews: true,
        canManageEnquiries: false,
        canManageUsers: false,
        canViewActivityLogs: false,
        canViewAnalytics: true,
        canManageSettings: false,
      };
    case 'CATALOG_MANAGER':
      return {
        canViewDashboard: true,
        canCreateProduct: false,
        canEditProductContent: false,
        canApproveOrArchiveProduct: false,
        canManageCategories: true,
        canUploadSafetyDocuments: false,
        canManageWebsiteContent: false,
        canManageEquipmentCatalog: true,
        canPublishEquipment: true,
        canManageCustomersAndOrders: false,
        canManageNews: false,
        canManageEnquiries: false,
        canManageUsers: false,
        canViewActivityLogs: false,
        canViewAnalytics: true,
        canManageSettings: false,
      };
    case 'VIEWER':
      return {
        canViewDashboard: true,
        canCreateProduct: false,
        canEditProductContent: false,
        canApproveOrArchiveProduct: false,
        canManageCategories: false,
        canUploadSafetyDocuments: false,
        canManageWebsiteContent: false,
        canManageEquipmentCatalog: false,
        canPublishEquipment: false,
        canManageCustomersAndOrders: false,
        canManageNews: false,
        canManageEnquiries: false,
        canManageUsers: false,
        canViewActivityLogs: false,
        canViewAnalytics: true,
        canManageSettings: false,
      };
    default:
      return {
        canViewDashboard: false,
        canCreateProduct: false,
        canEditProductContent: false,
        canApproveOrArchiveProduct: false,
        canManageCategories: false,
        canUploadSafetyDocuments: false,
        canManageWebsiteContent: false,
        canManageEquipmentCatalog: false,
        canPublishEquipment: false,
        canManageCustomersAndOrders: false,
        canManageNews: false,
        canManageEnquiries: false,
        canManageUsers: false,
        canViewActivityLogs: false,
        canViewAnalytics: false,
        canManageSettings: false,
      };
  }
}

export function canTransitionProductStatus(
  role: AppRole,
  fromStatus: ProductRecordStatus,
  toStatus: ProductRecordStatus,
): boolean {
  const perms = getRolePermissions(role);
  if (!perms.canEditProductContent) {
    return false;
  }
  if (fromStatus === toStatus) {
    return true;
  }
  if (toStatus === 'APPROVED_FOR_INTERNAL_RECORDS' || toStatus === 'ARCHIVED') {
    return perms.canApproveOrArchiveProduct;
  }
  if (
    fromStatus === 'APPROVED_FOR_INTERNAL_RECORDS' ||
    fromStatus === 'ARCHIVED'
  ) {
    return perms.canApproveOrArchiveProduct;
  }
  return (
    (fromStatus === 'DRAFT' && toStatus === 'PENDING_REVIEW') ||
    (fromStatus === 'PENDING_REVIEW' && toStatus === 'DRAFT')
  );
}

export function canTransitionEquipmentStatus(
  role: AppRole,
  toStatus: EquipmentPublicationStatus,
): boolean {
  const perms = getRolePermissions(role);
  if (!perms.canManageEquipmentCatalog) {
    return false;
  }
  if (
    toStatus === 'APPROVED' ||
    toStatus === 'PUBLISHED' ||
    toStatus === 'UNPUBLISHED' ||
    toStatus === 'ARCHIVED'
  ) {
    return perms.canPublishEquipment;
  }
  return true;
}

export function resolvePostLoginDestination(
  accountKind: 'STAFF' | 'CUSTOMER',
  nextPath?: string | null,
): string {
  if (accountKind === 'STAFF') {
    return '/admin';
  }
  if (
    nextPath &&
    nextPath.startsWith('/') &&
    !nextPath.startsWith('/admin')
  ) {
    return nextPath;
  }
  return '/account';
}
