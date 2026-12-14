import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  UserPlus,
  Download,
  AlertCircle,
  Users,
} from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { departmentService } from '../services/departmentService';
import { designationService } from '../services/designationService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import SearchBar from '../components/SearchBar';
import Filter from '../components/Filter';
import EmployeeCard from '../components/EmployeeCard';
import EmployeeTable from '../components/EmployeeTable';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { SkeletonCardGrid, SkeletonTable } from '../components/Loader';

const Employees = () => {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState('grid');
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get('search') || ''
  );
  const debouncedSearch = useDebounce(searchInput, 350);

  const [filters, setFilters] = useState({
    department: searchParams.get('department') || '',
    designation: searchParams.get('designation') || '',
    status: searchParams.get('status') || '',
    sort: searchParams.get('sort') || 'firstName',
    order: searchParams.get('order') || 'asc',
    page: Number(searchParams.get('page')) || 1,
  });

  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadTaxonomy = async () => {
      try {
        const [deptList, desigList] = await Promise.all([
          departmentService.getAll(),
          designationService.getAll(),
        ]);
        setDepartments(deptList);
        setDesignations(desigList);
      } catch {
        // Handled gracefully if taxonomy fails
      }
    };
    loadTaxonomy();
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = {
        search: debouncedSearch.trim(),
        department: filters.department,
        designation: filters.designation,
        status: isAdmin ? filters.status : '',
        sort: filters.sort,
        order: filters.order,
        page: filters.page,
        limit: 12,
      };
      const result = await employeeService.getAll(query);
      setEmployees(result.employees || []);
      setPagination(result.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load employee directory.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters, isAdmin]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // Sync URL query params cleanly
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (debouncedSearch.trim()) nextParams.set('search', debouncedSearch.trim());
    if (filters.department) nextParams.set('department', filters.department);
    if (filters.designation) nextParams.set('designation', filters.designation);
    if (isAdmin && filters.status) nextParams.set('status', filters.status);
    if (filters.sort !== 'firstName') nextParams.set('sort', filters.sort);
    if (filters.order !== 'asc') nextParams.set('order', filters.order);
    if (filters.page > 1) nextParams.set('page', String(filters.page));
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, filters, isAdmin, setSearchParams]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setFilters((prev) => ({ ...prev, page: 1 }));
  };

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters({
      department: '',
      designation: '',
      status: '',
      sort: 'firstName',
      order: 'asc',
      page: 1,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await employeeService.remove(deleteTarget._id);
      showToast(
        `${deleteTarget.firstName} ${deleteTarget.lastName} removed from directory`
      );
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete employee'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (emp) => {
    const nextStatus = emp.status === 'active' ? 'inactive' : 'active';
    try {
      await employeeService.toggleStatus(emp._id, nextStatus);
      showToast(
        `${emp.firstName} ${emp.lastName} marked as ${nextStatus}`
      );
      fetchEmployees();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update status'), 'error');
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await employeeService.exportCsv({
        search: debouncedSearch.trim(),
        department: filters.department,
        designation: filters.designation,
        status: filters.status,
        sort: filters.sort,
        order: filters.order,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'employee-directory.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast('Exported filtered directory to CSV');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to export CSV'), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Employee Directory
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Search colleagues across teams, check reporting lines, and access professional contact details.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50 disabled:opacity-60 transition-colors"
            >
              <Download className="h-4 w-4 text-[#64748B]" />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <Link
              to="/employees/add"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              Add Employee
            </Link>
          </div>
        )}
      </div>

      {/* Search, Filters & View Toggle Toolbar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <SearchBar
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full lg:max-w-sm"
          />

          <div className="flex items-center justify-between lg:justify-end gap-3">
            {pagination && (
              <span className="text-xs font-medium text-[#64748B]">
                {pagination.total}{' '}
                {pagination.total === 1 ? 'result' : 'results'}
              </span>
            )}

            <div
              className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
              role="group"
              aria-label="View layout toggle"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                title="Grid view"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                title="List view"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
          </div>
        </div>

        <Filter
          departments={departments}
          designations={designations}
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          isAdmin={isAdmin}
        />
      </div>

      {/* Results Area */}
      {loading ? (
        viewMode === 'grid' ? (
          <SkeletonCardGrid count={8} />
        ) : (
          <SkeletonTable rows={8} />
        )
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-[#DC2626]">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">Error loading employees</p>
              <p className="text-xs text-[#64748B] mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchEmployees}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            Try Again
          </button>
        </div>
      ) : employees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching employees"
          description="No team members match your current search or filter settings."
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {employees.map((emp) => (
                <EmployeeCard
                  key={emp._id}
                  employee={emp}
                  isAdmin={isAdmin}
                  onDelete={(target) => setDeleteTarget(target)}
                />
              ))}
            </div>
          ) : (
            <EmployeeTable
              employees={employees}
              isAdmin={isAdmin}
              onDelete={(target) => setDeleteTarget(target)}
              onToggleStatus={handleToggleStatus}
            />
          )}

          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) =>
              setFilters((prev) => ({ ...prev, page: nextPage }))
            }
          />
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete employee record"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove ${deleteTarget.firstName} ${deleteTarget.lastName} (${deleteTarget.employeeId}) and revoke their directory login access?`
            : ''
        }
        confirmLabel="Delete Employee"
      />
    </div>
  );
};

export default Employees;
