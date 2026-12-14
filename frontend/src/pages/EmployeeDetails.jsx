import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Briefcase,
  UserCheck,
  Pencil,
  Trash2,
  Power,
  AlertCircle,
} from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import ConfirmModal from '../components/ConfirmModal';
import { PageLoader } from '../components/Loader';

const formatDate = (value) => {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const EmployeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, employee: currentEmployee } = useAuth();
  const { showToast } = useToast();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadEmployee = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await employeeService.getById(id);
      setEmployee(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load employee profile.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployee();
  }, [id]);

  const handleToggleStatus = async () => {
    if (!employee) return;
    const nextStatus = employee.status === 'active' ? 'inactive' : 'active';
    setStatusLoading(true);
    try {
      const updated = await employeeService.toggleStatus(employee._id, nextStatus);
      setEmployee((prev) => ({ ...prev, ...updated }));
      showToast(
        `Account ${nextStatus === 'active' ? 'activated' : 'deactivated'}`
      );
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!employee) return;
    setDeleting(true);
    try {
      await employeeService.remove(employee._id);
      showToast('Employee deleted from directory');
      navigate('/employees', { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete employee'), 'error');
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading employee profile..." />;

  if (error || !employee) {
    return (
      <div className="max-w-2xl mx-auto rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-[#DC2626]" />
        <h2 className="mt-3 text-lg font-semibold text-[#0F172A]">
          Profile unavailable
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          {error || 'This employee record could not be found.'}
        </p>
        <Link
          to="/employees"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
      </div>
    );
  }

  const fullName = `${employee.firstName} ${employee.lastName}`.trim();
  const isActive = employee.status === 'active';
  const isSelf = String(currentEmployee?._id) === String(employee._id);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>

        {isSelf && (
          <Link
            to="/my-profile"
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Edit My Profile
          </Link>
        )}
      </div>

      {/* Profile Header Card */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div className="h-24 bg-[#0F172A] px-6 flex items-end justify-end pb-3">
          <span className="font-mono text-xs text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-md">
            {employee.employeeId}
          </span>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar
                src={employee.profilePhoto}
                firstName={employee.firstName}
                lastName={employee.lastName}
                size="xl"
                className="ring-4 ring-white"
              />
              <div className="pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold text-[#0F172A]">
                    {fullName}
                  </h1>
                  {(isAdmin || !isActive) && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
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
                <p className="mt-0.5 text-sm font-medium text-[#2563EB]">
                  {employee.designationId?.name || 'Team Member'}
                </p>
                <p className="text-xs text-[#64748B]">
                  {employee.departmentId?.name || 'Unassigned Department'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${employee.email}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                Send Email
              </a>
              <a
                href={`tel:${employee.phone}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[#64748B]" />
                Call
              </a>

              {isAdmin && (
                <>
                  <Link
                    to={`/employees/${employee._id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#64748B]" />
                    Edit
                  </Link>

                  {!isSelf && (
                    <>
                      <button
                        type="button"
                        disabled={statusLoading}
                        onClick={handleToggleStatus}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-60"
                      >
                        <Power className="h-3.5 w-3.5 text-[#64748B]" />
                        {isActive ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowDeleteModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/50 px-3.5 py-2 text-xs font-semibold text-[#DC2626] hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Contact & Employment Info */}
        <section className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Employment & Contact Details
          </h2>

          <dl className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-xs text-[#64748B]">Professional Email</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A] break-all">
                  <a
                    href={`mailto:${employee.email}`}
                    className="hover:text-[#2563EB]"
                  >
                    {employee.email}
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-[#64748B]">Phone Number</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  <a
                    href={`tel:${employee.phone}`}
                    className="hover:text-[#2563EB]"
                  >
                    {employee.phone}
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-[#64748B]">Department</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {employee.departmentId?.name || '—'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Briefcase className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-[#64748B]">Designation</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {employee.designationId?.name || '—'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-[#64748B]">Office Location</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {employee.officeLocation || '—'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-[#64748B]">Joining Date</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">
                  {formatDate(employee.joiningDate)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserCheck className="h-4 w-4 text-[#94A3B8] mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-[#64748B]">Reporting Manager</dt>
                <dd className="mt-1">
                  {employee.managerId ? (
                    <Link
                      to={`/employees/${employee.managerId._id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 hover:border-[#2563EB] transition-colors"
                    >
                      <Avatar
                        src={employee.managerId.profilePhoto}
                        firstName={employee.managerId.firstName}
                        lastName={employee.managerId.lastName}
                        size="xs"
                      />
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {employee.managerId.firstName}{' '}
                        {employee.managerId.lastName}
                      </span>
                    </Link>
                  ) : (
                    <span className="text-sm text-[#64748B]">
                      None assigned
                    </span>
                  )}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        {/* Right Column: Bio, Skills & Direct Reports */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
              Professional Biography
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#0F172A] whitespace-pre-line">
              {employee.bio ||
                'No professional biography has been added for this employee yet.'}
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
              Skills & Expertise
            </h2>
            {employee.skills && employee.skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {employee.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F172A]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#64748B]">
                No skills listed yet.
              </p>
            )}
          </section>

          {employee.directReports && employee.directReports.length > 0 && (
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
                Direct Reports ({employee.directReports.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {employee.directReports.map((report) => (
                  <Link
                    key={report._id}
                    to={`/employees/${report._id}`}
                    className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] p-3 hover:border-[#2563EB] transition-colors"
                  >
                    <Avatar
                      src={report.profilePhoto}
                      firstName={report.firstName}
                      lastName={report.lastName}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {report.firstName} {report.lastName}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">
                        {report.designationId?.name || report.employeeId}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => !deleting && setShowDeleteModal(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete employee record"
        message={`Are you sure you want to permanently remove ${fullName} (${employee.employeeId}) from the directory?`}
        confirmLabel="Delete Employee"
      />
    </div>
  );
};

export default EmployeeDetails;
