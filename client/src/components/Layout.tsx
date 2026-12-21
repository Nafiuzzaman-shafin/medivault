import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Cross,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      toast.success('Signed out safely.');
      navigate('/');
    } catch {
      toast.error('Could not sign out. Please try again.');
    }
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-teal-50 text-teal-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Shared Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-sm">
              <Cross className="h-5 w-5 stroke-[2.6]" />
            </div>
            <div className="leading-tight">
              <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900">
                Medi<span className="text-teal-700">Vault</span>
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:block">
                Local Pharmacy
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/catalog" className={navLinkClass}>
              Medicines
            </NavLink>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {user ? (
              <div className="hidden items-center gap-2 pl-1 md:flex">
                <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-700 text-[11px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="max-w-[140px] leading-tight">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {user.name}
                    </p>
                    <p className="text-[10px] font-medium capitalize text-slate-500">
                      {user.role === 'admin' ? 'Pharmacist' : 'Customer'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Home
              </NavLink>
              <NavLink
                to="/catalog"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Medicines
              </NavLink>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4">
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-teal-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Shared Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <Cross className="h-4 w-4 stroke-[2.6]" />
              </div>
              <div>
                <p className="font-display text-sm font-extrabold text-slate-900">
                  Medi<span className="text-teal-700">Vault</span>
                </p>
                <p className="text-xs text-slate-500">
                  Smart reservation, prescription verification &amp; safety checks.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-600">
              <Link to="/" className="transition hover:text-teal-700">
                Home
              </Link>
              <Link to="/catalog" className="transition hover:text-teal-700">
                Catalog
              </Link>
              <span className="inline-flex items-center gap-1 text-teal-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure Auth &amp; Catalog
              </span>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5 text-xs leading-relaxed text-slate-400">
            <strong>Disclaimer:</strong> MediVault&apos;s Drug Interaction Warning uses a curated academic dataset for preliminary safety screening and demonstration purposes only. It is not a certified medical device and does not replace advice from a licensed pharmacist or physician.
          </div>
        </div>
      </footer>
    </div>
  );
}
