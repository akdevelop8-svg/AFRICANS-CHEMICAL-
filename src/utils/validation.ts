import type {
  EnquiryTopic,
  InternalProductClassification,
} from '../types/domain';

export interface EnquiryFormInput {
  fullName: string;
  organization: string;
  phoneOrContact: string;
  enquiryTopic: EnquiryTopic | '';
  subject: string;
  message: string;
}

export type EnquiryFieldErrorKey = 'required' | 'tooShort' | 'invalidTopic';

export type EnquiryValidationErrors = Partial<
  Record<keyof EnquiryFormInput, EnquiryFieldErrorKey>
>;

export function validateGeneralEnquiry(
  input: EnquiryFormInput,
): EnquiryValidationErrors {
  const errors: EnquiryValidationErrors = {};

  if (!input.fullName.trim()) {
    errors.fullName = 'required';
  } else if (input.fullName.trim().length < 2) {
    errors.fullName = 'tooShort';
  }

  if (!input.phoneOrContact.trim()) {
    errors.phoneOrContact = 'required';
  } else if (input.phoneOrContact.trim().length < 5) {
    errors.phoneOrContact = 'tooShort';
  }

  const allowedTopics: EnquiryTopic[] = [
    'COMPANY_INFO',
    'BUSINESS_PARTNERSHIP',
    'GENERAL_WEBSITE',
  ];
  if (!input.enquiryTopic || !allowedTopics.includes(input.enquiryTopic)) {
    errors.enquiryTopic = 'invalidTopic';
  }

  if (!input.subject.trim()) {
    errors.subject = 'required';
  } else if (input.subject.trim().length < 4) {
    errors.subject = 'tooShort';
  }

  if (!input.message.trim()) {
    errors.message = 'required';
  } else if (input.message.trim().length < 15) {
    errors.message = 'tooShort';
  }

  return errors;
}

export interface CustomerCheckoutInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
}

export function validateCheckoutForm(
  input: CustomerCheckoutInput,
): Partial<Record<keyof CustomerCheckoutInput, 'required' | 'tooShort'>> {
  const errors: Partial<Record<keyof CustomerCheckoutInput, 'required' | 'tooShort'>> = {};
  if (!input.customerName.trim()) {
    errors.customerName = 'required';
  } else if (input.customerName.trim().length < 2) {
    errors.customerName = 'tooShort';
  }
  if (!input.customerPhone.trim()) {
    errors.customerPhone = 'required';
  } else if (input.customerPhone.trim().length < 7) {
    errors.customerPhone = 'tooShort';
  }
  if (!input.deliveryAddress.trim()) {
    errors.deliveryAddress = 'required';
  } else if (input.deliveryAddress.trim().length < 6) {
    errors.deliveryAddress = 'tooShort';
  }
  return errors;
}

export function validateCustomerRegistration(input: {
  fullName: string;
  email: string;
  password: string;
}): Partial<Record<'fullName' | 'email' | 'password', string>> {
  const errors: Partial<Record<'fullName' | 'email' | 'password', string>> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }
  return errors;
}

export const ALLOWED_SDS_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const MAX_SDS_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_EQUIPMENT_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileValidationResult {
  valid: boolean;
  errorKey?: 'unsupportedType' | 'fileTooLarge' | 'emptyFile' | 'invalidName';
  sanitizedFileName?: string;
}

export function validateSdsFile(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  const trimmedName = file.name.trim();
  if (!trimmedName || trimmedName.includes('..') || trimmedName.includes('/')) {
    return { valid: false, errorKey: 'invalidName' };
  }
  if (file.size <= 0) {
    return { valid: false, errorKey: 'emptyFile' };
  }
  if (file.size > MAX_SDS_FILE_BYTES) {
    return { valid: false, errorKey: 'fileTooLarge' };
  }
  if (
    !ALLOWED_SDS_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_SDS_MIME_TYPES)[number],
    )
  ) {
    return { valid: false, errorKey: 'unsupportedType' };
  }

  const sanitizedFileName = trimmedName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return { valid: true, sanitizedFileName };
}

export function validateEquipmentImageFile(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  const trimmedName = file.name.trim();
  if (!trimmedName || trimmedName.includes('..') || trimmedName.includes('/')) {
    return { valid: false, errorKey: 'invalidName' };
  }
  if (file.size <= 0) {
    return { valid: false, errorKey: 'emptyFile' };
  }
  if (file.size > MAX_EQUIPMENT_IMAGE_BYTES) {
    return { valid: false, errorKey: 'fileTooLarge' };
  }
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return { valid: false, errorKey: 'unsupportedType' };
  }
  const sanitizedFileName = trimmedName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return { valid: true, sanitizedFileName };
}

export interface ProductClassificationValidationResult {
  valid: boolean;
  missingFields: string[];
}

export function validateProductClassificationEvidence(
  classification: InternalProductClassification,
): ProductClassificationValidationResult {
  const missingFields: string[] = [];

  if (!classification.classificationSource.trim()) {
    missingFields.push('classificationSource');
  }
  if (!classification.verificationDate.trim()) {
    missingFields.push('verificationDate');
  }
  if (!classification.riskRationale.trim()) {
    missingFields.push('riskRationale');
  }
  if (
    !classification.sdsDocumentId &&
    classification.ghsHazardCategories.length === 0
  ) {
    missingFields.push('sdsOrGhsEvidence');
  }

  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

export interface EquipmentChecklistItem {
  key:
    | 'name'
    | 'category'
    | 'image'
    | 'shortDescription'
    | 'fullDescription'
    | 'price'
    | 'availability'
    | 'confirmation';
  label: string;
  passed: boolean;
  reasonIfFailed: string;
}

export interface EquipmentPublishValidationResult {
  valid: boolean;
  checklist: EquipmentChecklistItem[];
  missingKeys: EquipmentChecklistItem['key'][];
  duplicateImageItemId: string | null;
}

export function validateEquipmentForPublication(
  item: {
    id: string;
    nameEn: string;
    nameAm: string;
    categoryId: string;
    categoryEn?: string;
    categoryAm?: string;
    imageUrl: string;
    descriptionEn: string;
    descriptionAm?: string;
    fullDescriptionEn?: string;
    fullDescriptionAm?: string;
    priceEtb: number | null;
    availability: string;
    publicationConfirmed?: boolean;
  },
  allItems: Array<{ id: string; imageUrl: string }> = [],
): EquipmentPublishValidationResult {
  const normalizedImg = item.imageUrl.trim().toLowerCase();
  const duplicate =
    normalizedImg !== ''
      ? allItems.find(
          (other) =>
            other.id !== item.id &&
            other.imageUrl.trim().toLowerCase() === normalizedImg,
        ) || null
      : null;

  const hasName =
    item.nameEn.trim().length >= 2 && item.nameAm.trim().length >= 2;
  const hasCategory =
    (item.categoryEn || '').trim().length >= 2 ||
    (item.categoryAm || '').trim().length >= 2;
  const hasUniqueImage = normalizedImg.length > 0 && duplicate === null;
  const hasShortDesc =
    item.descriptionEn.trim().length >= 10 ||
    (item.descriptionAm || '').trim().length >= 10;
  const hasFullDesc =
    (item.fullDescriptionEn || '').trim().length >= 20 ||
    (item.fullDescriptionAm || '').trim().length >= 20;
  const hasValidPrice =
    item.priceEtb !== null && Number.isFinite(item.priceEtb) && item.priceEtb > 0;
  const hasAvailability = ['IN_STOCK', 'MADE_TO_ORDER', 'OUT_OF_STOCK'].includes(
    item.availability,
  );
  const hasConfirmation = item.publicationConfirmed === true;

  const checklist: EquipmentChecklistItem[] = [
    {
      key: 'name',
      label: 'Product Name (English & Amharic)',
      passed: hasName,
      reasonIfFailed:
        'Both English and Amharic equipment names are required for bilingual public display.',
    },
    {
      key: 'category',
      label: 'Equipment Category',
      passed: hasCategory,
      reasonIfFailed: 'Type a category name in English or Amharic.',
    },
    {
      key: 'image',
      label: 'Unique Product Image',
      passed: hasUniqueImage,
      reasonIfFailed: duplicate
        ? 'Duplicate photo detected — upload or provide a distinct photo not used by another listing.'
        : 'Upload a dedicated product photo (duplicates are blocked before publishing).',
    },
    {
      key: 'shortDescription',
      label: 'Short Card Description',
      passed: hasShortDesc,
      reasonIfFailed: 'Provide a concise card summary in English OR Amharic (at least 10 characters).',
    },
    {
      key: 'fullDescription',
      label: 'Full Equipment Description & Details',
      passed: hasFullDesc,
      reasonIfFailed:
        'Provide a detailed description in English OR Amharic (at least 20 characters).',
    },
    {
      key: 'price',
      label: 'Configured Price (ETB > 0)',
      passed: hasValidPrice,
      reasonIfFailed: 'Enter a valid positive unit price in ETB.',
    },
    {
      key: 'availability',
      label: 'Availability Status',
      passed: hasAvailability,
      reasonIfFailed: 'Select In Stock, Made to Order, or Out of Stock.',
    },
    {
      key: 'confirmation',
      label: 'Administrator Publication Confirmation',
      passed: hasConfirmation,
      reasonIfFailed:
        'Check the confirmation box to certify this non-chemical equipment listing is approved for publishing.',
    },
  ];

  const missingKeys = checklist.filter((c) => !c.passed).map((c) => c.key);

  return {
    valid: missingKeys.length === 0,
    checklist,
    missingKeys,
    duplicateImageItemId: duplicate?.id || null,
  };
}

export function validateStrongPassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

export function validateSiteMessageBody(body: string): string | null {
  const trimmed = body.trim();
  if (!trimmed) {
    return 'Message cannot be empty.';
  }
  if (trimmed.length < 2) {
    return 'Message is too short.';
  }
  if (trimmed.length > 1500) {
    return 'Message must be 1500 characters or fewer.';
  }
  return null;
}

export function getMessagesForPublicThread<
  T extends {
    threadId: string;
    senderKind: 'USER' | 'ADMIN';
    recipientTarget: string;
    createdAt: string;
  },
>(messages: T[], threadId: string): T[] {
  return [...messages]
    .filter(
      (m) =>
        m.threadId === threadId ||
        m.recipientTarget === 'ALL_USERS' ||
        m.recipientTarget === threadId,
    )
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
}

export function countUnreadForPublicThread<
  T extends {
    id: string;
    threadId: string;
    senderKind: 'USER' | 'ADMIN';
    recipientTarget: string;
    isReadByUser: boolean;
  },
>(messages: T[], threadId: string, readBroadcastIds: string[] = []): number {
  return messages.filter((m) => {
    if (m.senderKind !== 'ADMIN') return false;
    if (m.recipientTarget === 'ALL_USERS') {
      return !readBroadcastIds.includes(m.id);
    }
    return (
      (m.threadId === threadId || m.recipientTarget === threadId) &&
      !m.isReadByUser
    );
  }).length;
}
