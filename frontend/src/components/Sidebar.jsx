import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Building2,
  Briefcase,
  UserCircle,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Sidebar = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { isAdmin } = useAuth();

  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['admin', 'employee'],
    },
    {
      to: '/employees',
      label: 'Directory',
      icon: Users,
      roles: ['admin', 'employee'],
      end: true,
    },
    {
      to: '/employees/add',
      label: 'Add Employee',
      icon: UserPlus,
      roles: ['admin'],
    },
    {
      to: '/departments',
      label: 'Departments',
      icon: Building2,
      roles: ['admin'],
    },
    {
      to: '/designations',
      label: 'Designations',
      icon: Briefcase,
      roles: ['admin'],
    },
    {
      to: '/my-profile',
      label: 'My Profile',
      icon: UserCircle,
      roles: ['admin', 'employee'],
    },
  ];

  const visibleItems = navItems.filter((item) =>
    isAdmin ? true : item.roles.includes('employee')
  );

  const renderLinks = (isCollapsedView) => (
    <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Primary navigation">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onCloseMobile}
            title={isCollapsedView ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              } ${isCollapsedView ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {!isCollapsedView && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#0F172A] text-white border-r border-slate-800 shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-slate-800 px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] font-bold text-sm text-white">
                CP
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                  4Knight People
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  Directory Suite
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderLinks(collapsed)}

        <div className="border-t border-slate-800 p-3">
          {!collapsed ? (
            <p className="px-2 text-[11px] text-slate-400">
              Internal Organization Directory
            </p>
          ) : (
            <div className="h-2" />
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col bg-[#0F172A] text-white shadow-xl">
            <div className="h-16 flex items-center justify-between border-b border-slate-800 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] font-bold text-sm text-white">
                  CP
                </div>
                <span className="text-sm font-bold text-white">
                  4Knight People
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(false)}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
