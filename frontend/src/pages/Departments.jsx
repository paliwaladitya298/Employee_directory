import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import { departmentService } from '../services/departmentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import { SkeletonCardGrid } from '../components/Loader';

const Departments = () => {
  const { showToast } = useToast();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDepartments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await departmentService.getAll();
      setDepartments(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load departments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const openCreateModal = () => {
    setEditingDept(null);
    setName('');
    setDescription('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setName(dept.name);
    setDescription(dept.description || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Department name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editingDept) {
        await departmentService.update(editingDept._id, {
          name: name.trim(),
          description: description.trim(),
        });
        showToast('Department updated successfully');
      } else {
        await departmentService.create({
          name: name.trim(),
          description: description.trim(),
        });
        showToast('Department created successfully');
      }
      setModalOpen(false);
      loadDepartments();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to save department.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await departmentService.remove(deleteTarget._id);
      showToast(`${deleteTarget.name} department deleted`);
      setDeleteTarget(null);
      loadDepartments();
    } catch (err) {
      showToast(getErrorMessage(err, 'Cannot delete department'), 'error');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Departments</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Organize company functions and maintain accurate department headcounts.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Department
        </button>
      </div>

      {loading ? (
        <SkeletonCardGrid count={6} />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-white p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-[#DC2626]">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadDepartments}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A]"
          >
            Retry
          </button>
        </div>
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No departments yet"
          description="Create your first organizational department to begin assigning employees and designations."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Create Department
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {departments.map((dept) => {
            const hasEmployees = dept.employeeCount > 0;
            return (
              <article
                key={dept._id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold text-[#0F172A]">
                          {dept.name}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          {dept.designationCount || 0}{' '}
                          {dept.designationCount === 1
                            ? 'designation'
                            : 'designations'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(dept)}
                        aria-label={`Edit ${dept.name}`}
                        title="Edit department"
                        className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={hasEmployees}
                        onClick={() => setDeleteTarget(dept)}
                        aria-label={`Delete ${dept.name}`}
                        title={
                          hasEmployees
                            ? 'Reassign or remove employees before deleting'
                            : 'Delete department'
                        }
                        className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-35 disabled:pointer-events-none"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3.5 text-sm leading-relaxed text-[#64748B] line-clamp-3">
                    {dept.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F172A]">
                    <Users className="h-3.5 w-3.5 text-[#64748B]" />
                    <span>
                      {dept.employeeCount}{' '}
                      {dept.employeeCount === 1 ? 'employee' : 'employees'}
                    </span>
                  </div>

                  <Link
                    to={`/employees?department=${dept._id}`}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    View members
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Department Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {editingDept ? 'Edit Department' : 'Create Department'}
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
                  htmlFor="dept-name"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Department Name *
                </label>
                <input
                  id="dept-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Engineering"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="dept-desc"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="dept-desc"
                  rows={3}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief overview of department responsibilities..."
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
                    : editingDept
                      ? 'Save Changes'
                      : 'Create Department'}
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
        title="Delete department"
        message={
          deleteTarget
            ? `Are you sure you want to delete the "${deleteTarget.name}" department?`
            : ''
        }
        confirmLabel="Delete Department"
      />
    </div>
  );
};

export default Departments;
