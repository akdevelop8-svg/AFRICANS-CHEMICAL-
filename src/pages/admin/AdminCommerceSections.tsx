import { useState } from 'react';
import {
  BarChart3,
  Eye,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type {
  AppRole,
  CustomerProfile,
  EquipmentCategory,
  EquipmentItem,
  EquipmentOrder,
  EquipmentOrderStatus,
  ProductCategory,
  WebsiteEvent,
} from '../../types/domain';
import { computeAnalyticsSummary } from '../../utils/dashboardStats';
import { getRolePermissions } from '../../utils/rbac';

/* --- Categories (Public Equipment Categories + Internal Product Categories) --- */
export function AdminCategoriesSection({
  role,
  equipmentCategories,
  productCategories,
  onSaveEquipmentCategory,
  onSaveProductCategory,
}: {
  role: AppRole;
  equipmentCategories: EquipmentCategory[];
  productCategories: ProductCategory[];
  onSaveEquipmentCategory: (cat: EquipmentCategory, isNew: boolean) => void;
  onSaveProductCategory: (cat: ProductCategory, isNew: boolean) => void;
}) {
  const { language } = useLanguage();
  const perms = getRolePermissions(role);
  const [editingEqCat, setEditingEqCat] = useState<EquipmentCategory | null>(null);
  const [isNewEq, setIsNewEq] = useState(false);
  const [editingProdCat, setEditingProdCat] = useState<ProductCategory | null>(null);
  const [isNewProd, setIsNewProd] = useState(false);

  return (
    <div className="space-y-8">
      {/* Public Equipment Categories */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
              Public Equipment Categories
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter tabs displayed on the public Equipment Catalogue page.
            </p>
          </div>
          {perms.canManageCategories && (
            <button
              type="button"
              onClick={() => {
                setIsNewEq(true);
                setEditingEqCat({
                  id: crypto.randomUUID(),
                  slug: '',
                  nameEn: '',
                  nameAm: '',
                  descriptionEn: '',
                  descriptionAm: '',
                  isArchived: false,
                  createdAt: new Date().toISOString(),
                });
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-brand-green-600 px-4 text-xs font-semibold text-white hover:bg-brand-green-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Equipment Category</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {equipmentCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-brand-green-700 dark:text-brand-green-400">
                    {cat.slug}
                  </span>
                  <span className="font-mono text-slate-400 dark:text-slate-500">
                    {cat.isArchived ? 'ARCHIVED' : 'ACTIVE'}
                  </span>
                </div>
                <h3 className="font-display mt-1.5 text-base font-bold text-navy-900 dark:text-white">
                  {language === 'am' ? cat.nameAm : cat.nameEn}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {language === 'am' ? cat.descriptionAm : cat.descriptionEn}
                </p>
              </div>
              {perms.canManageCategories && (
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewEq(false);
                      setEditingEqCat(cat);
                    }}
                    className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveEquipmentCategory(
                        { ...cat, isArchived: !cat.isArchived },
                        false,
                      )
                    }
                    className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {cat.isArchived ? 'Restore' : 'Archive'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Private Internal Chemical Categories */}
      <div className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">
              Private Internal Record Categories
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Taxonomy strictly restricted to private internal chemical records.
            </p>
          </div>
          {perms.canManageCategories && (
            <button
              type="button"
              onClick={() => {
                setIsNewProd(true);
                setEditingProdCat({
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
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-navy-900 px-4 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Internal Category</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {productCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-navy-800 dark:text-sky-400">
                    {cat.code}
                  </span>
                  <span className="font-mono text-slate-400 dark:text-slate-500">
                    {cat.isArchived ? 'ARCHIVED' : 'ACTIVE'}
                  </span>
                </div>
                <h3 className="font-display mt-1.5 text-base font-bold text-navy-900 dark:text-white">
                  {language === 'am' ? cat.nameAm : cat.nameEn}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {language === 'am' ? cat.descriptionAm : cat.descriptionEn}
                </p>
              </div>
              {perms.canManageCategories && (
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewProd(false);
                      setEditingProdCat(cat);
                    }}
                    className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveProductCategory(
                        { ...cat, isArchived: !cat.isArchived },
                        false,
                      )
                    }
                    className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {cat.isArchived ? 'Restore' : 'Archive'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {editingEqCat && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingEqCat.nameEn.trim()) return;
              const slug =
                editingEqCat.slug.trim() ||
                editingEqCat.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-');
              onSaveEquipmentCategory({ ...editingEqCat, slug }, isNewEq);
              setEditingEqCat(null);
            }}
            className="w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                {isNewEq ? 'New Equipment Category' : 'Edit Equipment Category'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingEqCat(null)}
                className="p-1 text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Slug (e.g. packaging-filling)"
              value={editingEqCat.slug}
              onChange={(e) =>
                setEditingEqCat({ ...editingEqCat, slug: e.target.value })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              required
              placeholder="Name (English)"
              value={editingEqCat.nameEn}
              onChange={(e) =>
                setEditingEqCat({ ...editingEqCat, nameEn: e.target.value })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              required
              placeholder="Name (Amharic)"
              value={editingEqCat.nameAm}
              onChange={(e) =>
                setEditingEqCat({ ...editingEqCat, nameAm: e.target.value })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingEqCat(null)}
                className="min-h-[38px] rounded-lg border border-slate-200 px-4 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-brand-green-600 px-4 text-xs font-semibold text-white hover:bg-brand-green-700"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      {editingProdCat && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingProdCat.code.trim() || !editingProdCat.nameEn.trim())
                return;
              onSaveProductCategory(editingProdCat, isNewProd);
              setEditingProdCat(null);
            }}
            className="w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                {isNewProd ? 'New Internal Category' : 'Edit Internal Category'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProdCat(null)}
                className="p-1 text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Code (e.g. SURF)"
              value={editingProdCat.code}
              onChange={(e) =>
                setEditingProdCat({
                  ...editingProdCat,
                  code: e.target.value.toUpperCase(),
                })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              required
              placeholder="Name (English)"
              value={editingProdCat.nameEn}
              onChange={(e) =>
                setEditingProdCat({ ...editingProdCat, nameEn: e.target.value })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              required
              placeholder="Name (Amharic)"
              value={editingProdCat.nameAm}
              onChange={(e) =>
                setEditingProdCat({ ...editingProdCat, nameAm: e.target.value })
              }
              className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProdCat(null)}
                className="min-h-[38px] rounded-lg border border-slate-200 px-4 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-navy-900 px-4 text-xs font-semibold text-white dark:bg-brand-green-600"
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

/* --- Customer Accounts Section --- */
export function AdminCustomersSection({
  role,
  customers,
  orders,
  onSaveCustomer,
}: {
  role: AppRole;
  customers: CustomerProfile[];
  orders: EquipmentOrder[];
  onSaveCustomer: (customer: CustomerProfile) => void;
}) {
  const perms = getRolePermissions(role);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <UserCheck className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
        <span>
          Registered public commerce customer profiles (strictly isolated from staff RBAC).
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Organization / Phone</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {customers.map((cust) => {
              const orderCount = orders.filter(
                (o) => o.customerId === cust.id,
              ).length;
              return (
                <tr key={cust.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900 dark:text-white">
                      {cust.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cust.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                    <p>{cust.organization || 'Individual'}</p>
                    <p className="font-mono text-slate-500 dark:text-slate-400">
                      {cust.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold tabular-nums text-navy-900 dark:text-white">
                    {orderCount}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={!perms.canManageCustomersAndOrders}
                      onClick={() =>
                        onSaveCustomer({
                          ...cust,
                          accountStatus:
                            cust.accountStatus === 'ACTIVE'
                              ? 'SUSPENDED'
                              : 'ACTIVE',
                        })
                      }
                      className={`rounded-md px-3 py-1 font-mono text-xs font-semibold disabled:opacity-60 ${
                        cust.accountStatus === 'ACTIVE'
                          ? 'bg-brand-green-50 text-brand-green-700 dark:bg-brand-green-900/30 dark:text-brand-green-400'
                          : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      }`}
                    >
                      {cust.accountStatus}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* --- Equipment Orders Section --- */
export function AdminOrdersSection({
  role,
  orders,
  onUpdateOrder,
}: {
  role: AppRole;
  orders: EquipmentOrder[];
  onUpdateOrder: (order: EquipmentOrder) => void;
}) {
  const { language, t } = useLanguage();
  const perms = getRolePermissions(role);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <ShoppingBag className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
        <span>
          Orders strictly cover approved non-chemical industrial equipment listings.
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No permitted equipment orders received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-navy-900 dark:text-white">
                      {order.orderNumber}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      {order.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {order.customerName}{order.customerEmail ? ` · ${order.customerEmail}` : ''} ·{' '}
                    <span className="font-mono">{order.customerPhone}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Address: {order.deliveryAddress}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold tabular-nums text-navy-900 dark:text-white">
                    {order.totalEtb.toLocaleString()} ETB
                  </span>
                  <select
                    aria-label={`Order status for ${order.orderNumber}`}
                    disabled={!perms.canManageCustomersAndOrders}
                    value={order.status}
                    onChange={(e) =>
                      onUpdateOrder({
                        ...order,
                        status: e.target.value as EquipmentOrderStatus,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs font-semibold text-navy-900 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>

              <ul className="mt-3 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {order.items.map((line) => (
                  <li
                    key={line.equipmentId}
                    className="flex items-center justify-between"
                  >
                    <span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {line.equipmentSku}
                      </span>{' '}
                      {language === 'am'
                        ? line.equipmentNameAm
                        : line.equipmentNameEn}{' '}
                      × {line.quantity}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-white">
                      {line.lineTotalEtb.toLocaleString()} ETB
                    </span>
                  </li>
                ))}
              </ul>
              {order.orderNotes && (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Note: {order.orderNotes} · Status Label:{' '}
                  {t.commerce.orderStatusLabels[order.status]}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* --- Privacy-Respecting Real Website Analytics Section --- */
export function AdminAnalyticsSection({
  events,
  equipmentItems,
  onResetEvents,
}: {
  events: WebsiteEvent[];
  equipmentItems: EquipmentItem[];
  onResetEvents: () => void;
}) {
  const summary = computeAnalyticsSummary(events);
  const eqViewCounts = new Map<string, number>();
  events
    .filter((e) => e.eventType === 'equipment_view' && e.entityId)
    .forEach((e) => {
      eqViewCounts.set(e.entityId, (eqViewCounts.get(e.entityId) || 0) + 1);
    });
  const topEquipmentIds = Array.from(eqViewCounts.entries())
    .map(([entityId, views]) => ({ entityId, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-navy-100 bg-navy-50 p-4 text-xs text-navy-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-green-700 dark:text-brand-green-400"
            aria-hidden="true"
          />
          <p>
            <strong>Privacy-Respecting Aggregated Analytics:</strong> Only anonymous
            route views, equipment detail clicks, registrations, enquiry submissions,
            and equipment orders are tallied. Zero fabricated traffic or third-party
            advertising trackers.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetEvents}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Event Log</span>
        </button>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <BarChart3
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <h3 className="font-display mt-3 text-base font-bold text-navy-900 dark:text-white">
            No Website Events Recorded Yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            Browse the public website, open equipment details, submit enquiries, or
            place equipment orders to watch live aggregated counts populate here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Page Views', val: summary.totalPageViews },
              { label: 'Equipment Views', val: summary.equipmentViews },
              { label: 'Registrations', val: summary.registrations },
              { label: 'Enquiries Submitted', val: summary.enquiriesSubmitted },
              { label: 'Equipment Orders', val: summary.equipmentOrdersSubmitted },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <p className="mt-2 font-display text-3xl font-bold tabular-nums text-navy-900 dark:text-white">
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-brand-green-700 dark:text-brand-green-400" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                  Top Viewed Routes
                </h3>
              </div>
              <ul className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {summary.popularPages.map((p) => (
                  <li
                    key={p.path}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="font-mono text-navy-900 dark:text-slate-200">
                      {p.path}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-brand-green-700 dark:text-brand-green-400">
                      {p.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">
                Top Viewed Equipment Items
              </h3>
              {topEquipmentIds.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  No individual equipment detail views logged yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                  {topEquipmentIds.map((entry) => {
                    const eq = equipmentItems.find(
                      (i) => i.id === entry.entityId,
                    );
                    return (
                      <li
                        key={entry.entityId}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="font-medium text-navy-900 dark:text-slate-200">
                          {eq ? eq.nameEn : entry.entityId}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-brand-green-700 dark:text-brand-green-400">
                          {entry.views} views
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
