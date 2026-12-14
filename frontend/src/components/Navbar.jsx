import { Link, useNavigate } from 'react-router-dom';
import { Menu, LogOut, UserCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

const Navbar = ({ onOpenMobileMenu }) => {
  const { user, employee, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const displayName = employee
    ? `${employee.firstName} ${employee.lastName}`.trim()
    : user?.email || 'Account';

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748B]">
          <span className="font-medium text-[#0F172A]">
            {employee?.departmentId?.name || 'Organization Directory'}
          </span>
          {isAdmin && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              <ShieldCheck className="h-3 w-3" />
              Administrator
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/my-profile"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <Avatar
            src={employee?.profilePhoto}
            firstName={employee?.firstName || displayName}
            lastName={employee?.lastName || ''}
            size="sm"
          />
          <div className="hidden md:block text-left leading-tight">
            <p className="text-sm font-semibold text-[#0F172A]">{displayName}</p>
            <p className="text-[11px] text-[#64748B]">
              {employee?.designationId?.name || user?.role}
            </p>
          </div>
        </Link>

        <Link
          to="/my-profile"
          aria-label="My Profile"
          title="My Profile"
          className="md:hidden rounded-lg p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <UserCircle className="h-5 w-5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:text-[#DC2626] hover:border-red-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
