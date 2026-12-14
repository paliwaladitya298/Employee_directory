import { useEffect, useState } from 'react';
import { Briefcase, Plus, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import { designationService } from '../services/designationService';
import { departmentService } from '../services/departmentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import { SkeletonTable } from '../components/Loader';

const Designations = () => {
  const { showToast } = useToast();

  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [name, setName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [desigList, deptList] = await Promise.all([
        designationService.getAll(departmentFilter || undefined),
        departmentService.getAll(),
      ]);
      setDesignations(desigList);
      setDepartments(deptList);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load designations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [departmentFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setName('');
    setDepartmentId(departmentFilter || departments[0]?._id || '');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setName(item.name);
    setDepartmentId(item.departmentId?._id || item.departmentId || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Designation title must be at least 2 characters.');
      return;
    }
    if (!departmentId) {
      setFormError('Please select a department.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editingItem) {
        await designationService.update(editingItem._id, {
          name: name.trim(),
          departmentId,
        });
        showToast('Designation updated successfully');
      } else {
        await designationService.create({
          name: name.trim(),
          departmentId,
        });
        showToast('Designation created successfully');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to save designation.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await designationService.remove(deleteTarget._id);
      showToast(`Designation "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Cannot delete designation'), 'error');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Designations</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Define job titles and map them to their respective organizational departments.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={departments.length === 0}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Designation
        </button>
      </div>

      {/* Department Filter */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <label
            htmlFor="desig-dept-filter"
            className="text-xs font-semibold uppercase tracking-wide text-[#64748B]"
          >
            Department
          </label>
          <select
            id="desig-dept-filter"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-medium text-[#64748B]">
          {designations.length}{' '}
          {designations.length === 1 ? 'designation' : 'designations'}
        </span>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-white p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-[#DC2626]">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A]"
          >
            Retry
          </button>
        </div>
      ) : designations.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No designations found"
          description={
            departments.length === 0
              ? 'Create a department first before adding designations.'
              : 'Add job titles for your departments so employees can be assigned accurately.'
          }
          action={
            departments.length > 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Add Designation
              </button>
            )
          }
        />
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E2E8F0] text-left">
              <thead className="bg-[#F8FAFC]">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Designation Title
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Department
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Assigned Employees
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {designations.map((item) => {
                  const hasEmployees = item.employeeCount > 0;
                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-sm font-semibold text-[#0F172A]">
                        {item.name}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-[#64748B]">
                        {item.departmentId?.name || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-[#0F172A]">
                        {item.employeeCount || 0}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.name}`}
                            title="Edit designation"
                            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={hasEmployees}
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.name}`}
                            title={
                              hasEmployees
                                ? 'Cannot delete while employees hold this designation'
                                : 'Delete designation'
                            }
                            className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-35 disabled:pointer-events-none"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {editingItem ? 'Edit Designation' : 'Add Designation'}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-[#DC2626]">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="desig-dept"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Department *
                </label>
                <select
                  id="desig-dept"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="">Select department...</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="desig-name"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Designation Title *
                </label>
                <input
                  id="desig-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingItem
                      ? 'Save Changes'
                      : 'Add Designation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete designation"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"?`
            : ''
        }
        confirmLabel="Delete Designation"
      />
    </div>
  );
};

export default Designations;
