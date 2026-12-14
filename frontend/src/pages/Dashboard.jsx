import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserMinus,
  Building2,
  UserPlus,
  Download,
  Briefcase,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { employeeService } from '../services/employeeService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import StatsCard from '../components/StatsCard';
import Avatar from '../components/Avatar';
import { SkeletonStats } from '../components/Loader';

const Dashboard = () => {
  const { isAdmin, employee: currentEmployee } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard insights.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await employeeService.exportCsv();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'employee-directory.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast('Directory CSV exported');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to export CSV'), 'error');
    } finally {
      setExporting(false);
    }
  };

  const summary = stats?.summary || {};
  const distribution = stats?.departmentDistribution || [];
  const recentEmployees = stats?.recentEmployees || [];
  const maxDeptCount = Math.max(1, ...distribution.map((d) => d.count || 0));

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Organization Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {currentEmployee
              ? `Welcome back, ${currentEmployee.firstName}`
              : 'Workforce Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Live headcount distribution, department footprint, and newest team members.
          </p>
        </div>

        <Link
          to="/employees"
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Browse Directory
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <SkeletonStats />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-[#DC2626]">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">Unable to load dashboard</p>
              <p className="text-xs text-[#64748B] mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadStats}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Unified Executive Metric Band */}
          <section
            aria-label="Key workforce metrics"
            className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-5"
          >
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              } gap-6 lg:gap-0 lg:divide-x lg:divide-[#E2E8F0]`}
            >
              <div className="lg:pr-6">
                <StatsCard
                  label="Total Employees"
                  value={summary.totalEmployees}
                  sublabel="Provisioned directory records"
                  icon={Users}
                  accent="blue"
                />
              </div>

              <div className="lg:px-6">
                <StatsCard
                  label="Active Workforce"
                  value={summary.activeEmployees}
                  sublabel="Currently active accounts"
                  icon={UserCheck}
                  accent="green"
                />
              </div>

              {isAdmin && (
                <div className="lg:px-6">
                  <StatsCard
                    label="Inactive Accounts"
                    value={summary.inactiveEmployees}
                    sublabel="Deactivated or offboarded"
                    icon={UserMinus}
                    accent="red"
                  />
                </div>
              )}

              <div className="lg:pl-6">
                <StatsCard
                  label="Departments"
                  value={summary.totalDepartments}
                  sublabel={`${summary.totalDesignations || 0} active designations`}
                  icon={Building2}
                  accent="slate"
                />
              </div>
            </div>
          </section>

          {/* Admin Quick Actions Strip */}
          {isAdmin && (
            <section aria-label="Administrator quick actions">
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-slate-50/70 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mr-2">
                  Quick Actions
                </span>
                <Link
                  to="/employees/add"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add Employee
                </Link>
                <Link
                  to="/departments"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
                >
                  <Building2 className="h-3.5 w-3.5 text-[#64748B]" />
                  Manage Departments
                </Link>
                <Link
                  to="/designations"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
                >
                  <Briefcase className="h-3.5 w-3.5 text-[#64748B]" />
                  Manage Designations
                </Link>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-60 transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-[#64748B]" />
                  {exporting ? 'Exporting...' : 'Export CSV'}
                </button>
              </div>
            </section>
          )}

          {/* Asymmetric Two-Column Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Department Distribution */}
            <section className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Department Distribution
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Click any department to open its filtered directory
                  </p>
                </div>
                {isAdmin && (
                  <Link
                    to="/departments"
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Manage all
                  </Link>
                )}
              </div>

              {distribution.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#64748B]">
                  No departments have been created yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {distribution.map((dept) => {
                    const widthPct = Math.round(
                      ((dept.count || 0) / maxDeptCount) * 100
                    );
                    return (
                      <Link
                        key={dept._id}
                        to={`/employees?department=${dept._id}`}
                        className="block group rounded-lg p-2 -mx-2 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center justify-between text-sm mb-1.5">
                          <span className="font-medium text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                            {dept.name}
                          </span>
                          <span className="text-xs font-semibold text-[#64748B]">
                            {dept.count}{' '}
                            {dept.count === 1 ? 'member' : 'members'}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                            style={{ width: `${dept.count > 0 ? Math.max(widthPct, 4) : 0}%` }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recently Added Employees */}
            <section className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Recently Added Employees
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Latest additions to the organization directory
                  </p>
                </div>
                <Link
                  to="/employees"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  View all
                </Link>
              </div>

              {recentEmployees.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#64748B]">
                  No employees found.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 mt-2">
                  {recentEmployees.map((emp) => (
                    <li key={emp._id}>
                      <Link
                        to={`/employees/${emp._id}`}
                        className="flex items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            src={emp.profilePhoto}
                            firstName={emp.firstName}
                            lastName={emp.lastName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0F172A]">
                              {emp.firstName} {emp.lastName}
                            </p>
                            <p className="truncate text-xs text-[#64748B]">
                              {emp.designationId?.name || 'Team Member'} ·{' '}
                              {emp.departmentId?.name || 'General'}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-[11px] font-mono text-[#64748B]">
                          {emp.employeeId}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
