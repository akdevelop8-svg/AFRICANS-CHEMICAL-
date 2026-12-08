import { useState, type FormEvent } from 'react';
import { FileText, Lock, Upload, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { uploadSdsToPrivateBucket } from '../../services/dataService';
import type {
  AppRole,
  InternalProduct,
  SafetyDocument,
  SdsDocumentStatus,
} from '../../types/domain';
import { getRolePermissions } from '../../utils/rbac';
import { validateSdsFile } from '../../utils/validation';

interface AdminSafetyDocsSectionProps {
  role: AppRole;
  actorName: string;
  documents: SafetyDocument[];
  products: InternalProduct[];
  onSaveDocument: (doc: SafetyDocument, isNew: boolean) => void;
}

export function AdminSafetyDocsSection({
  role,
  actorName,
  documents,
  products,
  onSaveDocument,
}: AdminSafetyDocsSectionProps) {
  const { language } = useLanguage();
  const perms = getRolePermissions(role);

  const [statusFilter, setStatusFilter] = useState<'ALL' | SdsDocumentStatus>('ALL');
  const [editingDoc, setEditingDoc] = useState<SafetyDocument | null>(null);
  const [isNewDoc, setIsNewDoc] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const filteredDocs = documents.filter((d) =>
    statusFilter === 'ALL' ? true : d.status === statusFilter,
  );

  const openUploadModal = () => {
    setUploadError(null);
    setSelectedFile(null);
    setIsNewDoc(true);
    setEditingDoc({
      id: `sds-${Date.now()}`,
      documentTitle: '',
      documentCode: `SDS-AC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
      storageBucket: 'safety-documents',
      storagePath: '',
      fileName: '',
      mimeType: 'application/pdf',
      fileSizeBytes: 0,
      issueDate: new Date().toISOString().slice(0, 10),
      reviewDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      status: 'NEEDS_REVIEW',
      classificationSource: '',
      reviewNotes: '',
      uploadedByName: actorName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    setUploadError(null);

    if (
      !editingDoc.documentTitle.trim() ||
      !editingDoc.documentCode.trim() ||
      !editingDoc.classificationSource.trim()
    ) {
      setUploadError(
        language === 'am'
          ? 'የሰነድ ርዕስ፣ ኮድ እና የምደባ ምንጭ ያስፈልጋል።'
          : 'Document title, code, and classification source are required.',
      );
      return;
    }

    let nextDoc = { ...editingDoc, updatedAt: new Date().toISOString() };

    if (isNewDoc) {
      if (!selectedFile) {
        setUploadError(
          language === 'am'
            ? 'እባክዎ የSDS ፋይል (PDF/DOCX/PNG/JPG) ይምረጡ።'
            : 'Please select an SDS file (PDF, DOCX, PNG, or JPG up to 10MB).',
        );
        return;
      }
      const check = validateSdsFile({
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size,
      });
      if (!check.valid || !check.sanitizedFileName) {
        setUploadError(
          `File rejected (${check.errorKey}). Allowed: PDF, DOCX, PNG, JPG up to 10MB.`,
        );
        return;
      }

      setUploading(true);
      try {
        const res = await uploadSdsToPrivateBucket(
          selectedFile,
          check.sanitizedFileName,
        );
        nextDoc = {
          ...nextDoc,
          storagePath: res.storagePath,
          fileName: check.sanitizedFileName,
          mimeType: selectedFile.type,
          fileSizeBytes: selectedFile.size,
        };
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Upload failed');
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    onSaveDocument(nextDoc, isNewDoc);
    setEditingDoc(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
        <p>
          {language === 'am'
            ? 'የግል Supabase Storage (safety-documents bucket)፡ የተፈቀደላቸው ባለሙያዎች ብቻ የውስጥ SDS ሰነዶችን ማየት እና ማስተዳደር ይችላሉ።'
            : 'Private Supabase Storage (`safety-documents` bucket): Confidential Safety Data Sheets are restricted to authenticated staff roles via RLS.'}
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <select
          aria-label="Filter safety documents by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | SdsDocumentStatus)
          }
          className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 sm:w-56 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="ALL">ALL SDS STATUSES</option>
          <option value="CURRENT">CURRENT</option>
          <option value="EXPIRING_SOON">EXPIRING_SOON</option>
          <option value="EXPIRED">EXPIRED</option>
          <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
        </select>

        {perms.canUploadSafetyDocuments && (
          <button
            type="button"
            onClick={openUploadModal}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'am' ? 'አዲስ SDS ስቀል' : 'Upload SDS Document'}
            </span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredDocs.map((doc) => {
          const linkedCount = products.filter(
            (p) => p.classification.sdsDocumentId === doc.id,
          ).length;

          return (
            <article
              key={doc.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                    {doc.documentCode}
                  </span>
                  <span
                    className={`font-mono font-semibold ${
                      doc.status === 'CURRENT'
                        ? 'text-teal-700 dark:text-teal-400'
                        : doc.status === 'EXPIRED'
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>

                <h3 className="font-display mt-2 text-base font-bold text-navy-900 dark:text-white">
                  {doc.documentTitle}
                </h3>

                <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span className="font-mono">{doc.fileName}</span>
                    <span>
                      ({Math.max(1, Math.round(doc.fileSizeBytes / 1024))} KB)
                    </span>
                  </p>
                  <p>
                    Issue: <span className="tabular-nums">{doc.issueDate}</span> · Review:{' '}
                    <span className="tabular-nums">{doc.reviewDate}</span>
                  </p>
                  <p>Source: {doc.classificationSource}</p>
                  <p>
                    Linked internal records:{' '}
                    <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">
                      {linkedCount}
                    </span>
                  </p>
                </div>

                {doc.reviewNotes && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                    {doc.reviewNotes}
                  </p>
                )}
              </div>

              {perms.canUploadSafetyDocuments && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadError(null);
                      setIsNewDoc(false);
                      setEditingDoc(doc);
                    }}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Edit Metadata / Status
                  </button>
                  {doc.status !== 'CURRENT' && (
                    <button
                      type="button"
                      onClick={() =>
                        onSaveDocument(
                          { ...doc, status: 'CURRENT', updatedAt: new Date().toISOString() },
                          false,
                        )
                      }
                      className="rounded-md bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Mark Current
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Upload / Edit SDS Modal */}
      {editingDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                {isNewDoc ? 'Upload Safety Data Sheet (SDS)' : 'Update SDS Metadata'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {uploadError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
                {uploadError}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Document Title *
              </label>
              <input
                type="text"
                value={editingDoc.documentTitle}
                onChange={(e) =>
                  setEditingDoc({ ...editingDoc, documentTitle: e.target.value })
                }
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Document Code *
                </label>
                <input
                  type="text"
                  value={editingDoc.documentCode}
                  onChange={(e) =>
                    setEditingDoc({ ...editingDoc, documentCode: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Document Status
                </label>
                <select
                  value={editingDoc.status}
                  onChange={(e) =>
                    setEditingDoc({
                      ...editingDoc,
                      status: e.target.value as SdsDocumentStatus,
                    })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="CURRENT">CURRENT</option>
                  <option value="EXPIRING_SOON">EXPIRING_SOON</option>
                  <option value="EXPIRED">EXPIRED</option>
                  <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Issue Date *
                </label>
                <input
                  type="date"
                  value={editingDoc.issueDate}
                  onChange={(e) =>
                    setEditingDoc({ ...editingDoc, issueDate: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Review Date *
                </label>
                <input
                  type="date"
                  value={editingDoc.reviewDate}
                  onChange={(e) =>
                    setEditingDoc({ ...editingDoc, reviewDate: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Classification Source *
              </label>
              <input
                type="text"
                value={editingDoc.classificationSource}
                onChange={(e) =>
                  setEditingDoc({
                    ...editingDoc,
                    classificationSource: e.target.value,
                  })
                }
                placeholder="e.g. Manufacturer 16-Section SDS (UN GHS Rev 9)"
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {isNewDoc && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  SDS File (PDF, DOCX, PNG, JPG — Max 10MB) *
                </label>
                <input
                  type="file"
                  accept=".pdf,.docx,.png,.jpg,.jpeg"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Internal Review Notes
              </label>
              <textarea
                rows={3}
                value={editingDoc.reviewNotes}
                onChange={(e) =>
                  setEditingDoc({ ...editingDoc, reviewNotes: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="min-h-[40px] rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="min-h-[40px] rounded-lg bg-navy-900 px-5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-brand-green-600 dark:hover:bg-brand-green-700"
              >
                {uploading ? 'Uploading...' : 'Save Safety Document'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
