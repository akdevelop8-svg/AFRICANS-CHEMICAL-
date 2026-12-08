import { useMemo, useState, type FormEvent } from 'react';
import { Archive, Edit3, Eye, Plus, Search, ShieldAlert, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type {
  AppRole,
  GhsPictogramCode,
  InternalProduct,
  ProductCategory,
  ProductRecordStatus,
  RiskSummaryLevel,
  SafetyDocument,
  SignalWord,
} from '../../types/domain';
import { canTransitionProductStatus, getRolePermissions } from '../../utils/rbac';
import { validateProductClassificationEvidence } from '../../utils/validation';

interface AdminProductsSectionProps {
  mode: 'products' | 'categories';
  role: AppRole;
  actorName: string;
  products: InternalProduct[];
  categories: ProductCategory[];
  safetyDocuments: SafetyDocument[];
  onSaveProduct: (product: InternalProduct, isNew: boolean) => void;
  onSaveCategory: (category: ProductCategory, isNew: boolean) => void;
}

const GHS_OPTIONS: { code: GhsPictogramCode; label: string }[] = [
  { code: 'GHS02_FLAME', label: 'GHS02 Flame' },
  { code: 'GHS03_OXIDIZER', label: 'GHS03 Oxidizer' },
  { code: 'GHS05_CORROSION', label: 'GHS05 Corrosion' },
  { code: 'GHS06_SKULL', label: 'GHS06 Acute Toxicity' },
  { code: 'GHS07_EXCLAMATION', label: 'GHS07 Exclamation' },
  { code: 'GHS08_HEALTH_HAZARD', label: 'GHS08 Health Hazard' },
  { code: 'GHS09_ENVIRONMENT', label: 'GHS09 Environment' },
];

export function AdminProductsSection({
  mode,
  role,
  actorName,
  products,
  categories,
  safetyDocuments,
  onSaveProduct,
  onSaveCategory,
}: AdminProductsSectionProps) {
  const { language } = useLanguage();
  const perms = getRolePermissions(role);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProductRecordStatus>('ALL');
  const [viewingProduct, setViewingProduct] = useState<InternalProduct | null>(null);
  const [editingProduct, setEditingProduct] = useState<InternalProduct | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Category modal state
  const [editingCat, setEditingCat] = useState<ProductCategory | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return `${p.productName} ${p.internalCode} ${p.productType} ${p.supplierInfo}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, query, statusFilter]);

  const openCreateProduct = () => {
    setFormError(null);
    setIsNewProduct(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      productName: '',
      internalCode: `AC-INT-${Math.floor(200 + Math.random() * 799)}`,
      categoryId: categories[0]?.id || 'cat-1',
      productType: '',
      generalDescription: '',
      supplierInfo: '',
      productImagePath: null,
      supportingDocNames: [],
      classification: {
        ghsHazardCategories: [],
        ghsPictograms: [],
        signalWord: 'NONE',
        riskSummary: 'LOW',
        riskRationale: '',
        classificationSource: '',
        verificationDate: new Date().toISOString().slice(0, 10),
        sdsDocumentId: safetyDocuments[0]?.id || null,
      },
      internalNotes: '',
      status: 'DRAFT',
      createdByName: actorName,
      approvedByName: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setFormError(null);

    if (
      !editingProduct.productName.trim() ||
      !editingProduct.internalCode.trim() ||
      !editingProduct.supplierInfo.trim()
    ) {
      setFormError(
        language === 'am'
          ? 'የምርት ስም፣ የውስጥ ኮድ እና የአቅራቢ መረጃ ያስፈልጋል።'
          : 'Product name, internal code, and supplier information are required.',
      );
      return;
    }

    const evidenceCheck = validateProductClassificationEvidence(
      editingProduct.classification,
    );
    if (!evidenceCheck.valid) {
      setFormError(
        language === 'am'
          ? 'የስጋት ደረጃ ማጠቃለያ በSDS ሰነድ፣ በምደባ ምንጭ፣ በማረጋገጫ ቀን እና በማብራሪያ መደገፍ አለበት።'
          : 'Risk summary must be backed by an attached SDS or GHS category, classification source, verification date, and written rationale.',
      );
      return;
    }

    const updated: InternalProduct = {
      ...editingProduct,
      updatedAt: new Date().toISOString(),
      approvedByName:
        editingProduct.status === 'APPROVED_FOR_INTERNAL_RECORDS'
          ? editingProduct.approvedByName || actorName
          : editingProduct.approvedByName,
    };

    onSaveProduct(updated, isNewProduct);
    setEditingProduct(null);
  };

  const handleWorkflowTransition = (
    product: InternalProduct,
    nextStatus: ProductRecordStatus,
  ) => {
    if (!canTransitionProductStatus(role, product.status, nextStatus)) return;
    onSaveProduct(
      {
        ...product,
        status: nextStatus,
        approvedByName:
          nextStatus === 'APPROVED_FOR_INTERNAL_RECORDS'
            ? actorName
            : product.approvedByName,
        updatedAt: new Date().toISOString(),
      },
      false,
    );
  };

  // --- Categories View ---
  if (mode === 'categories') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
              {language === 'am' ? 'የውስጥ ምርት ምድቦች' : 'Internal Product Categories'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'am'
                ? 'ለውስጥ መዝገቦች ብቻ የተመደቡ ምድቦች'
                : 'Taxonomy used strictly inside private internal product records'}
            </p>
          </div>
          {perms.canManageCategories && (
            <button
              type="button"
              onClick={() => {
                setIsNewCat(true);
                setEditingCat({
                  id: `cat-${Date.now()}`,
                  code: '',
                  nameEn: '',
                  nameAm: '',
                  descriptionEn: '',
                  descriptionAm: '',
                  isArchived: false,
                  createdAt: new Date().toISOString(),
                });
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{language === 'am' ? 'አዲስ ምድብ' : 'New Category'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                    {cat.code}
                  </span>
                  <span>{cat.isArchived ? 'ARCHIVED' : 'ACTIVE'}</span>
                </div>
                <h3 className="font-display mt-2 text-base font-bold text-navy-900 dark:text-white">
                  {language === 'am' ? cat.nameAm : cat.nameEn}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {language === 'am' ? cat.descriptionAm : cat.descriptionEn}
                </p>
              </div>

              {perms.canManageCategories && (
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewCat(false);
                      setEditingCat(cat);
                    }}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {language === 'am' ? 'አርትዕ' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveCategory({ ...cat, isArchived: !cat.isArchived }, false)
                    }
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {cat.isArchived
                      ? language === 'am'
                        ? 'መልስ'
                        : 'Restore'
                      : language === 'am'
                        ? 'አስቀምጥ'
                        : 'Archive'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {editingCat && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editingCat.code.trim() || !editingCat.nameEn.trim()) return;
                onSaveCategory(editingCat, isNewCat);
                setEditingCat(null);
              }}
              className="w-full max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                  {isNewCat ? 'Create Product Category' : 'Edit Product Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Category Code (e.g. SURF)"
                value={editingCat.code}
                onChange={(e) =>
                  setEditingCat({ ...editingCat, code: e.target.value.toUpperCase() })
                }
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                required
                placeholder="Name (English)"
                value={editingCat.nameEn}
                onChange={(e) => setEditingCat({ ...editingCat, nameEn: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                required
                placeholder="Name (Amharic)"
                value={editingCat.nameAm}
                onChange={(e) => setEditingCat({ ...editingCat, nameAm: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <textarea
                rows={2}
                placeholder="Description (English)"
                value={editingCat.descriptionEn}
                onChange={(e) =>
                  setEditingCat({ ...editingCat, descriptionEn: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <textarea
                rows={2}
                placeholder="Description (Amharic)"
                value={editingCat.descriptionAm}
                onChange={(e) =>
                  setEditingCat({ ...editingCat, descriptionAm: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-navy-900 px-4 text-xs font-semibold text-white dark:bg-brand-green-600"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // --- Internal Product Records View ---
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <p>
          {language === 'am'
            ? 'ሚስጥራዊ የውስጥ መዝገቦች፡ እነዚህ መዝገቦች ለሕዝብ በፍጹም አይታዩም። የLOW / MEDIUM / HIGH ስጋት ማጠቃለያ በSDS እና በGHS መደበኛ ምደባ ብቻ መረጋገጥ አለበት።'
            : 'Confidential Internal Records: Never exposed to public pages or public APIs. LOW / MEDIUM / HIGH risk summaries are strictly governed by attached SDS and formal GHS classifications.'}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === 'am' ? 'በስም ወይም በኮድ ይፈልጉ...' : 'Search name, code, supplier...'
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by workflow status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | ProductRecordStatus)
            }
            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="DRAFT">DRAFT</option>
            <option value="PENDING_REVIEW">PENDING_REVIEW</option>
            <option value="APPROVED_FOR_INTERNAL_RECORDS">APPROVED</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>

        {perms.canCreateProduct && (
          <button
            type="button"
            onClick={openCreateProduct}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'am' ? 'አዲስ የምርት መዝገብ' : 'New Internal Record'}
            </span>
          </button>
        )}
      </div>

      {/* Product Records Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Product Name</th>
              <th className="px-4 py-3">Signal / GHS</th>
              <th className="px-4 py-3">Risk Summary</th>
              <th className="px-4 py-3">Workflow Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredProducts.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-navy-900 tabular-nums dark:text-white">
                  {product.internalCode}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-navy-900 dark:text-white">
                    {product.productName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {product.productType} · {product.supplierInfo}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-mono font-semibold">
                    {product.classification.signalWord}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {product.classification.ghsHazardCategories[0] || 'Verified'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs font-semibold">
                  <span
                    className={
                      product.classification.riskSummary === 'HIGH'
                        ? 'text-red-700 dark:text-red-400'
                        : product.classification.riskSummary === 'MEDIUM'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-teal-700 dark:text-teal-400'
                    }
                  >
                    {product.classification.riskSummary}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {product.status}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewingProduct(product)}
                      aria-label={`Inspect ${product.productName}`}
                      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    {perms.canEditProductContent && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setIsNewProduct(false);
                          setEditingProduct(product);
                        }}
                        aria-label={`Edit ${product.productName}`}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canTransitionProductStatus(
                      role,
                      product.status,
                      'APPROVED_FOR_INTERNAL_RECORDS',
                    ) &&
                      product.status !== 'APPROVED_FOR_INTERNAL_RECORDS' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleWorkflowTransition(
                              product,
                              'APPROVED_FOR_INTERNAL_RECORDS',
                            )
                          }
                          className="rounded-md bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800"
                        >
                          Approve
                        </button>
                      )}
                    {canTransitionProductStatus(role, product.status, 'ARCHIVED') &&
                      product.status !== 'ARCHIVED' && (
                        <button
                          type="button"
                          onClick={() => handleWorkflowTransition(product, 'ARCHIVED')}
                          aria-label={`Archive ${product.productName}`}
                          className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Inspect Product Modal */}
      {viewingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {viewingProduct.internalCode} · {viewingProduct.status}
                </p>
                <h3 className="font-display mt-1 text-xl font-bold text-navy-900 dark:text-white">
                  {viewingProduct.productName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <p className="text-slate-700 dark:text-slate-300">
                {viewingProduct.generalDescription}
              </p>
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/60">
                <div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Formal GHS Hazard Categories
                  </span>
                  <ul className="mt-1 list-disc pl-4 text-xs text-slate-800 dark:text-slate-200">
                    {viewingProduct.classification.ghsHazardCategories.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    Signal Word:{' '}
                    <strong>{viewingProduct.classification.signalWord}</strong>
                  </p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Admin-Assigned Risk Summary (Simplified)
                  </span>
                  <p className="mt-1 font-mono text-sm font-bold text-navy-900 dark:text-white">
                    {viewingProduct.classification.riskSummary}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {viewingProduct.classification.riskRationale}
                  </p>
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Source: {viewingProduct.classification.classificationSource} · Verified:{' '}
                {viewingProduct.classification.verificationDate} · Created by:{' '}
                {viewingProduct.createdByName}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <form
            onSubmit={handleSaveProduct}
            className="max-h-[90vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                {isNewProduct ? 'Create Internal Product Record' : 'Edit Internal Product Record'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={editingProduct.productName}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, productName: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Internal Product Code *
                </label>
                <input
                  type="text"
                  value={editingProduct.internalCode}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, internalCode: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Category
                </label>
                <select
                  value={editingProduct.categoryId}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Product Type
                </label>
                <input
                  type="text"
                  value={editingProduct.productType}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, productType: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Manufacturer / Supplier Information *
                </label>
                <input
                  type="text"
                  value={editingProduct.supplierInfo}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, supplierInfo: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  General Description
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.generalDescription}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      generalDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Distinct Formal GHS vs Simplified Risk Summary Block */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-bold text-navy-900 dark:text-white">
                Formal GHS Classification & SDS-Backed Risk Summary
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Linked Safety Data Sheet (SDS)
                  </label>
                  <select
                    value={editingProduct.classification.sdsDocumentId || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          sdsDocumentId: e.target.value || null,
                        },
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">-- Select Verified SDS --</option>
                    {safetyDocuments.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.documentCode} — {doc.documentTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Signal Word (per SDS)
                  </label>
                  <select
                    value={editingProduct.classification.signalWord}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          signalWord: e.target.value as SignalWord,
                        },
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="NONE">NONE</option>
                    <option value="WARNING">WARNING</option>
                    <option value="DANGER">DANGER</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Formal GHS Hazard Categories (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.classification.ghsHazardCategories.join(', ')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          ghsHazardCategories: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    placeholder="e.g. Skin Corrosion Category 1A, Serious Eye Damage Category 1"
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    GHS Pictograms
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {GHS_OPTIONS.map((pic) => {
                      const active = editingProduct.classification.ghsPictograms.includes(
                        pic.code,
                      );
                      return (
                        <button
                          key={pic.code}
                          type="button"
                          onClick={() => {
                            const current = editingProduct.classification.ghsPictograms;
                            const next = active
                              ? current.filter((c) => c !== pic.code)
                              : [...current, pic.code];
                            setEditingProduct({
                              ...editingProduct,
                              classification: {
                                ...editingProduct.classification,
                                ghsPictograms: next,
                              },
                            });
                          }}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                            active
                              ? 'bg-amber-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {pic.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Admin Risk Summary (Separate from GHS) *
                  </label>
                  <select
                    value={editingProduct.classification.riskSummary}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          riskSummary: e.target.value as RiskSummaryLevel,
                        },
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Classification Verification Date *
                  </label>
                  <input
                    type="date"
                    value={editingProduct.classification.verificationDate}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          verificationDate: e.target.value,
                        },
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Classification Source *
                  </label>
                  <input
                    type="text"
                    value={editingProduct.classification.classificationSource}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          classificationSource: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Manufacturer 16-Section SDS Rev 3.0"
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    SDS Evidence & Risk Summary Rationale *
                  </label>
                  <textarea
                    rows={2}
                    value={editingProduct.classification.riskRationale}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        classification: {
                          ...editingProduct.classification,
                          riskRationale: e.target.value,
                        },
                      })
                    }
                    placeholder="Document exact SDS Section 2 findings supporting this risk summary..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Workflow Status
                </label>
                <select
                  value={editingProduct.status}
                  onChange={(e) => {
                    const next = e.target.value as ProductRecordStatus;
                    if (
                      canTransitionProductStatus(role, editingProduct.status, next)
                    ) {
                      setEditingProduct({ ...editingProduct, status: next });
                    }
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                  {perms.canApproveOrArchiveProduct && (
                    <>
                      <option value="APPROVED_FOR_INTERNAL_RECORDS">
                        APPROVED_FOR_INTERNAL_RECORDS
                      </option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Internal Administrative Notes
                </label>
                <input
                  type="text"
                  value={editingProduct.internalNotes}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, internalNotes: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="min-h-[40px] rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-navy-900 px-5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
              >
                Save Internal Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
