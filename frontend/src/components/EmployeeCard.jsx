import { Link } from 'react-router-dom';
import { Mail, Phone, Building2, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import Avatar from './Avatar';

const EmployeeCard = ({
  employee,
  isAdmin = false,
  onDelete,
}) => {
  const fullName = `${employee.firstName} ${employee.lastName}`.trim();
  const departmentName = employee.departmentId?.name || 'Unassigned';
  const designationName = employee.designationId?.name || 'Team Member';
  const isActive = employee.status === 'active';

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <Avatar
              src={employee.profilePhoto}
              firstName={employee.firstName}
              lastName={employee.lastName}
              size="md"
            />
            <div className="min-w-0">
              <Link
                to={`/employees/${employee._id}`}
                className="block truncate text-base font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
              >
                {fullName}
              </Link>
              <p className="truncate text-xs font-medium text-[#2563EB]">
                {designationName}
              </p>
              <p className="mt-0.5 text-[11px] font-mono text-[#64748B]">
                {employee.employeeId}
              </p>
            </div>
          </div>

          {(isAdmin || !isActive) && (
            <span
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                isActive
                  ? 'bg-emerald-50 text-[#16A34A]'
                  : 'bg-red-50 text-[#DC2626]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                }`}
              />
              {isActive ? 'Active' : 'Inactive'}
            </span>
          )}
        </div>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs text-[#64748B]">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <span className="truncate text-[#0F172A] font-medium">
              {departmentName}
            </span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <a
              href={`mailto:${employee.email}`}
              className="truncate hover:text-[#2563EB] transition-colors"
              title={employee.email}
            >
              {employee.email}
            </a>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <a
              href={`tel:${employee.phone}`}
              className="truncate hover:text-[#2563EB] transition-colors"
            >
              {employee.phone}
            </a>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
        <Link
          to={`/employees/${employee._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded px-1 py-0.5"
        >
          View Profile
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        {isAdmin && (
          <div className="flex items-center gap-1">
            <Link
              to={`/employees/${employee._id}/edit`}
              aria-label={`Edit ${fullName}`}
              title="Edit employee"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => onDelete(employee)}
              aria-label={`Delete ${fullName}`}
              title="Delete employee"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default EmployeeCard;
