import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, Mail, Phone } from 'lucide-react';
import Avatar from './Avatar';

const EmployeeTable = ({
  employees = [],
  isAdmin = false,
  onDelete,
  onToggleStatus,
}) => (
  <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-[#E2E8F0] text-left">
        <thead className="bg-[#F8FAFC]">
          <tr>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Employee
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Role & Department
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Contact
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Location
            </th>
            {isAdmin && (
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Status
              </th>
            )}
            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {employees.map((emp) => {
            const fullName = `${emp.firstName} ${emp.lastName}`.trim();
            const isActive = emp.status === 'active';

            return (
              <tr
                key={emp._id}
                className="hover:bg-slate-50/70 transition-colors"
              >
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={emp.profilePhoto}
                      firstName={emp.firstName}
                      lastName={emp.lastName}
                      size="sm"
                    />
                    <div>
                      <Link
                        to={`/employees/${emp._id}`}
                        className="text-sm font-semibold text-[#0F172A] hover:text-[#2563EB]"
                      >
                        {fullName}
                      </Link>
                      <p className="text-xs font-mono text-[#64748B]">
                        {emp.employeeId}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3.5 whitespace-nowrap">
                  <p className="text-sm font-medium text-[#0F172A]">
                    {emp.designationId?.name || '—'}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {emp.departmentId?.name || '—'}
                  </p>
                </td>

                <td className="px-4 py-3.5 whitespace-nowrap">
                  <div className="space-y-0.5 text-xs">
                    <a
                      href={`mailto:${emp.email}`}
                      className="flex items-center gap-1.5 text-[#0F172A] hover:text-[#2563EB]"
                    >
                      <Mail className="h-3 w-3 text-[#94A3B8]" />
                      {emp.email}
                    </a>
                    <a
                      href={`tel:${emp.phone}`}
                      className="flex items-center gap-1.5 text-[#64748B] hover:text-[#2563EB]"
                    >
                      <Phone className="h-3 w-3 text-[#94A3B8]" />
                      {emp.phone}
                    </a>
                  </div>
                </td>

                <td className="px-4 py-3.5 whitespace-nowrap text-sm text-[#64748B]">
                  {emp.officeLocation || '—'}
                </td>

                {isAdmin && (
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(emp)}
                      title={`Click to ${isActive ? 'deactivate' : 'activate'}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-emerald-50 text-[#16A34A] hover:bg-emerald-100'
                          : 'bg-red-50 text-[#DC2626] hover:bg-red-100'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                        }`}
                      />
                      {isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                )}

                <td className="px-5 py-3.5 whitespace-nowrap text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      to={`/employees/${emp._id}`}
                      aria-label={`View ${fullName}`}
                      title="View Profile"
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#2563EB]"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    {isAdmin && (
                      <>
                        <Link
                          to={`/employees/${emp._id}/edit`}
                          aria-label={`Edit ${fullName}`}
                          title="Edit Employee"
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDelete(emp)}
                          aria-label={`Delete ${fullName}`}
                          title="Delete Employee"
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

export default EmployeeTable;
