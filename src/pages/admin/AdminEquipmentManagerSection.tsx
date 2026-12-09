import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { ResilientImage } from '../../components/ResilientImage';
import { useLanguage } from '../../context/LanguageContext';
import { uploadEquipmentPhoto } from '../../services/dataService';
import type {
  AppRole,
  EquipmentAvailability,
  EquipmentItem,
  EquipmentPublicationStatus,
} from '../../types/domain';
import {
  canTransitionEquipmentStatus,
  getRolePermissions,
} from '../../utils/rbac';
import {
  validateEquipmentForPublication,
  validateEquipmentImageFile,
} from '../../utils/validation';

interface AdminEquipmentManagerSectionProps {
  role: AppRole;
  actorName: string;
  items: EquipmentItem[];
  onSaveItem: (item: EquipmentItem, isNew: boolean) => void;
}

export function AdminEquipmentManagerSection({
  role,
  actorName,
  items,
  onSaveItem,
}: AdminEquipmentManagerSectionProps) {
  const { language, t } = useLanguage();
  const perms = getRolePermissions(role);

  const [tab, setTab] = useState<'ALL' | EquipmentPublicationStatus>('ALL');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<EquipmentItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [previewItem, setPreviewItem] = useState<EquipmentItem | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tab !== 'ALL' && item.publicationStatus !== tab) return false;
      if (!q) return true;
      return `${item.nameEn} ${item.nameAm} ${item.sku} ${item.categoryEn}`
        .toLowerCase()
        .includes(q);
    });
  }, [items, tab, query]);

  const otherActiveItems = useMemo(() => {
    if (!editing) return [];
    return items.filter(
      (i) => i.id !== editing.id && i.publicationStatus !== 'ARCHIVED',
    );
  }, [items, editing]);

  const validation = useMemo(() => {
    if (!editing) return null;
    return validateEquipmentForPublication(editing, otherActiveItems);
  }, [editing, otherActiveItems]);

  const openCreateModal = () => {
    setUploadError(null);
    setIsNew(true);
    setEditing({
      id: crypto.randomUUID(),
      sku: `EQ-AC-${Math.floor(110 + Math.random() * 800)}`,
      nameEn: '',
      nameAm: '',
      categoryId: '',
      categoryEn: '',
      categoryAm: '',
      descriptionEn: '',
      descriptionAm: '',
      fullDescriptionEn: '',
      fullDescriptionAm: '',
      specificationsEn: '',
      specificationsAm: '',
      imageUrl: '',
      priceEtb: null,
      stockQuantity: null,
      availability: 'IN_STOCK',
      publicationStatus: 'DRAFT',
      publicationConfirmed: false,
      isPublished: false,
      sortOrder: items.length + 1,
      createdByName: actorName,
      reviewedByName: null,
      approvedByName: null,
      publishedByName: null,
      archivedByName: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file || !editing) return;
    setUploadError(null);
    const check = validateEquipmentImageFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!check.valid || !check.sanitizedFileName) {
      setUploadError(
        `Rejected image (${check.errorKey}). Allowed: PNG, JPG, WEBP up to 5MB.`,
      );
      return;
    }

    setUploadingImage(true);
    try {
      const res = await uploadEquipmentPhoto(file, check.sanitizedFileName);
      setEditing({ ...editing, imageUrl: res.imageUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const applyActorMetadata = (
    item: EquipmentItem,
    nextStatus: EquipmentPublicationStatus,
  ): EquipmentItem => {
    return {
      ...item,
      publicationStatus: nextStatus,
      isPublished: nextStatus === 'PUBLISHED',
      reviewedByName:
        nextStatus === 'PENDING_REVIEW'
          ? actorName
          : item.reviewedByName,
      approvedByName:
        nextStatus === 'APPROVED'
          ? actorName
          : item.approvedByName,
      publishedByName:
        nextStatus === 'PUBLISHED'
          ? actorName
          : item.publishedByName,
      archivedByName:
        nextStatus === 'ARCHIVED'
          ? actorName
          : item.archivedByName,
      updatedAt: new Date().toISOString(),
    };
  };

  const handleStatusChange = (
    item: EquipmentItem,
    nextStatus: EquipmentPublicationStatus,
  ) => {
    if (!canTransitionEquipmentStatus(role, nextStatus)) {
      return;
    }
    if (nextStatus === 'PUBLISHED') {
      const others = items.filter(
        (i) => i.id !== item.id && i.publicationStatus !== 'ARCHIVED',
      );
      const check = validateEquipmentForPublication(item, others);
      if (!check.valid) {
        setUploadError(null);
        setIsNew(false);
        setEditing({ ...item, publicationStatus: 'PUBLISHED' });
        return;
      }
    }
    onSaveItem(applyActorMetadata(item, nextStatus), false);
  };

  const handleSaveForm = (
    e: FormEvent,
    overrideStatus?: EquipmentPublicationStatus,
  ) => {
    e.preventDefault();
    if (!editing) return;
    setUploadError(null);

    const targetStatus = overrideStatus || editing.publicationStatus;

    if (!editing.nameEn.trim() || !editing.sku.trim()) {
      setUploadError('Equipment SKU and English name are required even for Drafts.');
      return;
    }

    if (targetStatus === 'PUBLISHED') {
      const check = validateEquipmentForPublication(editing, otherActiveItems);
      if (!check.valid) {
        setUploadError(
          `Cannot publish until all checklist items pass: ${check.missingKeys.join(', ')}`,
        );
        return;
      }
    }

    const categoryName = editing.categoryEn.trim() || editing.categoryAm.trim();
    const enriched: EquipmentItem = {
      ...editing,
      categoryId: '',
      categoryEn: categoryName,
      categoryAm: categoryName,
    };
    onSaveItem(applyActorMetadata(enriched, targetStatus), isNew);
    setEditing(null);
    setPreviewItem(null);
  };

  const tabs: Array<{ key: 'ALL' | EquipmentPublicationStatus; label: string }> = [
    { key: 'ALL', label: `All (${items.length})` },
    {
      key: 'PUBLISHED',
      label: `Published (${items.filter((i) => i.publicationStatus === 'PUBLISHED').length})`,
    },
    {
      key: 'APPROVED',
      label: `Approved (${items.filter((i) => i.publicationStatus === 'APPROVED').length})`,
    },
    {
      key: 'DRAFT',
      label: `Drafts (${items.filter((i) => i.publicationStatus === 'DRAFT').length})`,
    },
    {
      key: 'PENDING_REVIEW',
      label: `Pending (${items.filter((i) => i.publicationStatus === 'PENDING_REVIEW').length})`,
    },
    {
      key: 'UNPUBLISHED',
      label: `Unpublished (${items.filter((i) => i.publicationStatus === 'UNPUBLISHED').length})`,
    },
    {
      key: 'ARCHIVED',
      label: `Archived (${items.filter((i) => i.publicationStatus === 'ARCHIVED').length})`,
    },
  ];

  const checklistRows = validation
    ? validation.checklist.map((item) => ({
        label: item.label,
        ok: item.passed,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Workflow Tabs + Actions */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((itemTab) => (
            <button
              key={itemTab.key}
              type="button"
              onClick={() => setTab(itemTab.key)}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                tab === itemTab.key
                  ? 'bg-navy-900 text-white dark:bg-brand-green-600'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {itemTab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU or equipment..."
              className="min-h-[40px] w-56 rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {perms.canManageEquipmentCatalog && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-green-600 px-4 text-xs font-semibold text-white hover:bg-brand-green-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Equipment Listing</span>
            </button>
          )}
        </div>
      </div>

      {/* Equipment List */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-28 w-32 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
              <ResilientImage
                src={item.imageUrl}
                alt={item.nameEn}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-mono font-semibold text-slate-500 dark:text-slate-400">
                    {item.sku} · {item.categoryEn || item.categoryAm}
                  </span>
                  <span
                    className={`shrink-0 font-mono font-bold ${
                      item.publicationStatus === 'PUBLISHED'
                        ? 'text-brand-green-700 dark:text-brand-green-400'
                        : item.publicationStatus === 'APPROVED'
                          ? 'text-sky-700 dark:text-sky-400'
                          : item.publicationStatus === 'ARCHIVED'
                            ? 'text-slate-500'
                            : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {item.publicationStatus}
                  </span>
                </div>
                <h3 className="font-display mt-1 truncate text-sm font-bold text-navy-900 dark:text-white">
                  {language === 'am' ? item.nameAm : item.nameEn}
                </h3>
                <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-navy-900 dark:text-slate-200">
                  {item.priceEtb !== null
                    ? `${item.priceEtb.toLocaleString()} ETB`
                    : 'No price configured'}{' '}
                  <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                    · {t.equipment.availabilityLabels[item.availability]}
                    {item.stockQuantity !== null ? ` · Qty: ${item.stockQuantity}` : ''}
                  </span>
                </p>
                {item.publishedByName && (
                  <p className="mt-1 truncate text-[11px] text-slate-400">
                    Published by: {item.publishedByName}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </button>

                {perms.canManageEquipmentCatalog && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadError(null);
                        setIsNew(false);
                        setEditing(item);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    {item.publicationStatus !== 'APPROVED' &&
                      item.publicationStatus !== 'PUBLISHED' &&
                      canTransitionEquipmentStatus(role, 'APPROVED') && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item, 'APPROVED')}
                          className="inline-flex items-center gap-1 rounded-md border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                      )}

                    {item.publicationStatus !== 'PUBLISHED' &&
                      canTransitionEquipmentStatus(role, 'PUBLISHED') && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item, 'PUBLISHED')}
                          className="inline-flex items-center gap-1 rounded-md bg-brand-green-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-green-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Publish</span>
                        </button>
                      )}

                    {item.publicationStatus === 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item, 'UNPUBLISHED')}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                      >
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unpublish</span>
                      </button>
                    )}

                    {item.publicationStatus !== 'ARCHIVED' && (
                      <button
                        type="button"
                        onClick={() => {
                          const prompt = language === 'am'
                            ? 'ይህን እቃ ከድረ-ገጹ ላይ ማስወገድ ይፈልጋሉ? የቀድሞ ትእዛዞች እንዳይጎዱ መዝገቡ ይጠበቃል።'
                            : 'Remove this listing from the website? Its record will be preserved for existing order history.';
                          if (window.confirm(prompt)) handleStatusChange(item, 'ARCHIVED');
                        }}
                        aria-label={`Remove ${item.nameEn} from website`}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{language === 'am' ? 'ከድረ-ገጹ አስወግድ' : 'Remove from website'}</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal with 8-Point Publication Checklist */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={(e) => handleSaveForm(e)}
            className="max-h-[90vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                {isNew ? 'Create Equipment Listing' : 'Edit Equipment Listing'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
              >
                {uploadError}
              </div>
            )}

            {/* Live 8-Point Publication Completeness Checklist */}
            {validation && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-navy-900 dark:text-white">
                    Publication Readiness Checklist (Required to Publish)
                  </p>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      validation.valid
                        ? 'text-brand-green-700 dark:text-brand-green-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {validation.valid ? 'READY TO PUBLISH' : `${validation.missingKeys.length} MISSING`}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {checklistRows.map((c) => (
                    <div
                      key={c.label}
                      className="flex items-center gap-2 text-xs"
                    >
                      {c.ok ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-brand-green-600 dark:text-brand-green-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={
                          c.ok
                            ? 'text-slate-700 dark:text-slate-200'
                            : 'font-medium text-amber-800 dark:text-amber-300'
                        }
                      >
                        {c.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  SKU *
                </label>
                <input
                  type="text"
                  required
                  value={editing.sku}
                  onChange={(e) =>
                    setEditing({ ...editing, sku: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Category Name * (type freely)
                </label>
                <input
                  type="text"
                  required
                  value={editing.categoryEn || editing.categoryAm}
                  onChange={(e) => setEditing({ ...editing, categoryId: '', categoryEn: e.target.value, categoryAm: e.target.value })}
                  placeholder="Enter a category name in English or Amharic"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={editing.nameEn}
                  onChange={(e) =>
                    setEditing({ ...editing, nameEn: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Name (Amharic)
                </label>
                <input
                  type="text"
                  value={editing.nameAm}
                  onChange={(e) =>
                    setEditing({ ...editing, nameAm: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Price (ETB)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editing.priceEtb ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      priceEtb:
                        e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Available Quantity (blank = not tracked)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={editing.stockQuantity ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      stockQuantity:
                        e.target.value === '' ? null : Math.max(0, Math.floor(Number(e.target.value))),
                    })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Availability
                </label>
                <select
                  value={editing.availability}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      availability: e.target.value as EquipmentAvailability,
                    })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="IN_STOCK">IN_STOCK</option>
                  <option value="MADE_TO_ORDER">MADE_TO_ORDER</option>
                  <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Short Description (English)
                </label>
                <textarea
                  rows={2}
                  value={editing.descriptionEn}
                  onChange={(e) =>
                    setEditing({ ...editing, descriptionEn: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Short Description (Amharic)
                </label>
                <textarea
                  rows={2}
                  value={editing.descriptionAm}
                  onChange={(e) =>
                    setEditing({ ...editing, descriptionAm: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Detailed Description (English)
                </label>
                <textarea
                  rows={2}
                  value={editing.fullDescriptionEn}
                  onChange={(e) =>
                    setEditing({ ...editing, fullDescriptionEn: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Specifications (English)
                </label>
                <textarea
                  rows={2}
                  value={editing.specificationsEn}
                  onChange={(e) =>
                    setEditing({ ...editing, specificationsEn: e.target.value })
                  }
                  placeholder="e.g. 200L 304 Stainless Steel · 2.2 kW"
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Detailed Description (Amharic)
                </label>
                <textarea rows={2} value={editing.fullDescriptionAm} onChange={(e) => setEditing({ ...editing, fullDescriptionAm: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              </div>
            </div>

            {/* Image Preview & Upload */}
            <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50 sm:grid-cols-12">
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 sm:col-span-4">
                <ResilientImage
                  src={editing.imageUrl}
                  alt="Equipment preview"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="space-y-2 sm:col-span-8">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Unique Equipment Image (PNG, JPG, WEBP up to 5MB — No Duplicates)
                </label>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uploadingImage ? 'Uploading...' : 'Select Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handlePhotoUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  placeholder="Or paste unique image URL"
                  value={editing.imageUrl}
                  onChange={(e) =>
                    setEditing({ ...editing, imageUrl: e.target.value })
                  }
                  className="min-h-[36px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Explicit Confirmation Checkbox & Actor Audit Line */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-navy-900 dark:text-white">
                <input
                  type="checkbox"
                  checked={editing.publicationConfirmed}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      publicationConfirmed: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-brand-green-600"
                />
                <span>
                  I confirm this equipment photo, SKU, pricing, and specifications are verified and approved for customer orders.
                </span>
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Created by: {editing.createdByName || actorName}
                {editing.approvedByName ? ` · Approved by: ${editing.approvedByName}` : ''}
                {editing.publishedByName ? ` · Published by: ${editing.publishedByName}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <select
                aria-label="Publication workflow status"
                value={editing.publicationStatus}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    publicationStatus: e.target.value as EquipmentPublicationStatus,
                  })
                }
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                <option value="APPROVED">APPROVED</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="UNPUBLISHED">UNPUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(editing)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-3.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                >
                  Preview Card
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSaveForm(e, 'DRAFT')}
                  className="min-h-[40px] rounded-lg border border-navy-900 px-4 text-xs font-semibold text-navy-900 hover:bg-navy-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Save as Draft
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-navy-900 px-4 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  Save Status
                </button>
                {perms.canPublishEquipment && (
                  <button
                    type="button"
                    disabled={!validation?.valid}
                    onClick={(e) => handleSaveForm(e, 'PUBLISHED')}
                    className="min-h-[40px] rounded-lg bg-brand-green-600 px-4 text-xs font-semibold text-white hover:bg-brand-green-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                  >
                    Publish Now
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Public Card Preview Before Publish Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">
                Public Catalogue Card Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <ResilientImage
                  src={previewItem.imageUrl}
                  alt={previewItem.nameEn}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-4">
                  <p className="text-xs font-semibold text-brand-green-700 dark:text-brand-green-400">
                    {previewItem.categoryEn} · {previewItem.sku}
                  </p>
                  <h4 className="font-display mt-1 text-base font-bold text-navy-900 dark:text-white">
                    {previewItem.nameEn || 'Untitled Draft'}
                  </h4>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {previewItem.descriptionEn || 'No short description yet.'}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="font-mono text-sm font-bold text-navy-900 dark:text-white">
                      {previewItem.priceEtb !== null
                        ? `${previewItem.priceEtb.toLocaleString()} ETB`
                        : '—'}
                    </span>
                    <span className="text-xs font-semibold text-brand-green-700 dark:text-brand-green-400">
                      {t.equipment.availabilityLabels[previewItem.availability]}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
