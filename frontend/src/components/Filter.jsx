import { RotateCcw } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'firstName:asc', label: 'Name (A–Z)' },
  { value: 'firstName:desc', label: 'Name (Z–A)' },
  { value: 'employeeId:asc', label: 'Employee ID (Asc)' },
  { value: 'employeeId:desc', label: 'Employee ID (Desc)' },
  { value: 'joiningDate:desc', label: 'Newest Joined' },
  { value: 'joiningDate:asc', label: 'Longest Tenure' },
];

const Filter = ({
  departments = [],
  designations = [],
  filters,
  onFilterChange,
  onReset,
  isAdmin = false,
}) => {
  const filteredDesignations = filters.department
    ? designations.filter(
        (d) =>
          String(d.departmentId?._id || d.departmentId) ===
          String(filters.department)
      )
    : designations;

  const hasActiveFilters = Boolean(
    filters.department ||
      filters.designation ||
      (isAdmin && filters.status) ||
      filters.sort !== 'firstName' ||
      filters.order !== 'asc'
  );

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <select
        aria-label="Filter by department"
        value={filters.department}
        onChange={(e) =>
          onFilterChange({
            department: e.target.value,
            designation: '',
          })
        }
        className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 min-w-[165px]"
      >
        <option value="">All Departments</option>
        {departments.map((dept) => (
          <option key={dept._id} value={dept._id}>
            {dept.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by designation"
        value={filters.designation}
        onChange={(e) => onFilterChange({ designation: e.target.value })}
        className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 min-w-[175px]"
      >
        <option value="">All Designations</option>
        {filteredDesignations.map((desig) => (
          <option key={desig._id} value={desig._id}>
            {desig.name}
          </option>
        ))}
      </select>

      {isAdmin && (
        <select
          aria-label="Filter by employment status"
          value={filters.status}
          onChange={(e) => onFilterChange({ status: e.target.value })}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 min-w-[140px]"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      )}

      <select
        aria-label="Sort employees"
        value={`${filters.sort}:${filters.order}`}
        onChange={(e) => {
          const [sort, order] = e.target.value.split(':');
          onFilterChange({ sort, order });
        }}
        className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 min-w-[165px]"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            Sort: {opt.label}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      )}
    </div>
  );
};

export default Filter;
