import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NotFound = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const homePath = isAuthenticated
    ? isAdmin
      ? '/dashboard'
      : '/employees'
    : '/login';

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-6">
      <div className="max-w-md w-full rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#2563EB]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
          404 Error
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#0F172A]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          to={homePath}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Workspace
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
