import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShieldCheck, Cross } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(from || '/catalog', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 md:grid-cols-12">
        {/* Left Clinical Panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-teal-700 via-teal-800 to-cyan-900 p-9 text-white md:col-span-5 md:flex">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <Cross className="h-6 w-6 stroke-[2.5]" />
            </div>
            <h2 className="mt-6 text-2xl font-extrabold leading-tight tracking-tight">
              Safe medicine reservations, right at your fingertips.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-teal-100">
              Sign in to browse verified pharmacy inventory with real-time stock and expiry information.
            </p>
          </div>
          <div className="mt-10 flex items-center gap-2.5 rounded-2xl bg-white/10 p-3.5 text-xs text-teal-50 ring-1 ring-white/15">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-300" />
            Protected with HttpOnly sessions, bcrypt hashing, and CSRF tokens.
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-7 sm:p-10 md:col-span-7">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Sign in to MediVault
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter your email and password to continue.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 pr-11 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </button>
          </form>

          {/* Demo account quick-fill */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Demo Accounts (Quick Fill)
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('student@medivault.local');
                  setPassword('Student123!');
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs transition hover:border-teal-300 hover:bg-teal-50"
              >
                <span className="block font-bold text-slate-800">Customer</span>
                <span className="block truncate text-slate-500">student@medivault.local</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@medivault.local');
                  setPassword('Admin123!');
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs transition hover:border-teal-300 hover:bg-teal-50"
              >
                <span className="block font-bold text-slate-800">Pharmacist (Admin)</span>
                <span className="block truncate text-slate-500">admin@medivault.local</span>
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
