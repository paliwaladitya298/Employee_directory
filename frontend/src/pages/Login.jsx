import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, AlertCircle, Building2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const Login = () => {
  const { login, isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const target = isAdmin ? '/dashboard' : '/employees';
      navigate(target, { replace: true });
    }
  }, [authLoading, isAuthenticated, isAdmin, navigate]);

  const validate = () => {
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid work email address.';
    }
    if (!password) {
      next.password = 'Please enter your password.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await login({ email: email.trim(), password });
      showToast('Welcome back to 4Knight People');
      const fromPath = location.state?.from?.pathname;
      const roleDefault =
        result.user?.role === 'admin' ? '/dashboard' : '/employees';
      navigate(fromPath || roleDefault, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in. Check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-[44%] flex-col justify-between bg-[#0F172A] p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] font-bold text-base">
            CP
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">4Knight People</p>
            <p className="text-xs text-slate-400">Enterprise Employee Directory</p>
          </div>
        </div>

        <div className="max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-300">
            <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
            Internal Workforce Hub
          </p>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white">
            Connect teams, clarify reporting lines, and keep contact records accurate.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Search colleagues across departments, explore org structure, and manage your professional directory profile in one secure workspace.
          </p>
        </div>

        <p className="text-xs text-slate-500">
          Access is restricted to provisioned organization accounts. Contact your administrator for onboarding credentials.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] font-bold text-sm text-white">
              CP
            </div>
            <span className="text-base font-bold text-[#0F172A]">
              4Knight People
            </span>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-9 shadow-sm">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A]">Sign in</h2>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Enter your work email and password to access the directory.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    placeholder="you@company.com"
                    className={`w-full rounded-lg border bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.email
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-200'
                        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-[#DC2626]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    placeholder="Enter your password"
                    className={`w-full rounded-lg border bg-white pl-10 pr-10 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.password
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-200'
                        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-[#DC2626]">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-60 transition-colors"
              >
                {submitting && (
                  <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                )}
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
