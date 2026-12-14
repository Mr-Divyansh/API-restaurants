import { FormEvent, MouseEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { ThemeMode } from '../../utils/theme';
import {
  fetchRestaurantMeta,
  loginWithCredentials,
  requestPasswordReset,
  type RestaurantPublicMeta,
} from '../apiClient';
import type { AuthSessionUser, DashboardSnapshot } from '../../types/saas';

interface LoginViewProps {
  restaurantId: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  sessionExpiredMessage?: string | null;
  onLoginSuccess: (user: AuthSessionUser, snapshot?: DashboardSnapshot) => void;
  onSwitchRestaurant: (newRestaurantId: string) => void;
  onNavigateMarketing: (href: string, e?: MouseEvent<HTMLAnchorElement>) => void;
}

const REMEMBER_HINT_KEY = 'api-rest-remember-hint';

export function LoginView({
  restaurantId,
  theme,
  onToggleTheme,
  sessionExpiredMessage,
  onLoginSuccess,
  onSwitchRestaurant,
  onNavigateMarketing,
}: LoginViewProps) {
  const [meta, setMeta] = useState<RestaurantPublicMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [targetRestId, setTargetRestId] = useState(restaurantId);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);

  useEffect(() => {
    setTargetRestId(restaurantId);
    try {
      const saved = localStorage.getItem(REMEMBER_HINT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.restaurantId === restaurantId && typeof parsed.username === 'string') {
          setUsername(parsed.username);
          setRememberMe(true);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [restaurantId]);

  useEffect(() => {
    let cancelled = false;
    setLoadingMeta(true);
    setMetaError(null);
    fetchRestaurantMeta(restaurantId)
      .then((res) => {
        if (!cancelled) setMeta(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setMeta(null);
          setMetaError(err instanceof Error ? err.message : 'Restaurant workspace not found.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMeta(false);
      });
    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedRest = targetRestId.trim().toUpperCase();
    if (normalizedRest !== restaurantId) {
      onSwitchRestaurant(normalizedRest);
    }

    setSubmitting(true);
    try {
      const res = await loginWithCredentials({
        restaurantId: normalizedRest,
        username: username.trim(),
        password,
        rememberMe,
      });

      try {
        if (rememberMe) {
          localStorage.setItem(
            REMEMBER_HINT_KEY,
            JSON.stringify({ restaurantId: normalizedRest, username: username.trim() }),
          );
        } else {
          localStorage.removeItem(REMEMBER_HINT_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      onLoginSuccess(res.user, res.snapshot);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Invalid credentials. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setForgotStatus(null);
    try {
      const res = await requestPasswordReset({
        restaurantId: targetRestId.trim().toUpperCase(),
        identifier: forgotIdentifier.trim(),
      });
      setForgotStatus(res.message);
    } catch (err) {
      setForgotStatus(
        err instanceof Error ? err.message : 'Unable to submit reset request.',
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#172322] dark:bg-[#0D1716] dark:text-[#F4F3EC]">
      {/* Top Bar */}
      <header className="border-b border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF]/80 dark:bg-[#142220]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a
            href="/index.html"
            onClick={(e) => onNavigateMarketing('/index.html', e)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to API Restaurant</span>
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE4DE] bg-[#FFFFFF] text-[#172322] hover:bg-[#F1F4EF] dark:border-[#2A403B] dark:bg-[#1B2D2A] dark:text-[#F4F3EC] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#FFB45E]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md space-y-5">
          <div className="flex flex-col items-center text-center">
            <BrandLogo showTagline size="md" />
            <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Staff &amp; Operations Sign In
            </h1>
            <p className="mt-1.5 text-sm text-[#66736E] dark:text-[#AFBDB6]">
              Isolated multi-tenant workspace portal
            </p>
          </div>

          {/* Restaurant Identification Card */}
          <div className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F4C45]/10 text-[#0F4C45] dark:bg-[#83CBB8]/15 dark:text-[#83CBB8]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
                    Restaurant Workspace
                  </div>
                  {loadingMeta ? (
                    <div className="mt-0.5 text-sm font-medium text-[#66736E]">
                      Verifying workspace...
                    </div>
                  ) : meta ? (
                    <div className="mt-0.5">
                      <div className="font-display text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                        {meta.name}
                      </div>
                      <div className="text-xs text-[#66736E] dark:text-[#AFBDB6]">
                        {meta.cuisineType} · {meta.city}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-0.5 text-sm font-semibold text-rose-600 dark:text-rose-400">
                      {metaError || 'Workspace not found'}
                    </div>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center rounded-md border border-[#0F4C45]/25 bg-[#0F4C45]/10 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#0F4C45] dark:border-[#83CBB8]/30 dark:bg-[#83CBB8]/15 dark:text-[#83CBB8]">
                {restaurantId}
              </span>
            </div>

            {meta?.testingMode && (
              <div className="mt-3 rounded-lg border border-[#E8893A]/35 bg-[#E8893A]/10 px-3 py-2 text-xs text-[#7D3B09] dark:border-[#FFB45E]/30 dark:bg-[#FFB45E]/10 dark:text-[#FFD29E]">
                <span className="font-semibold">Development Testing Mode:</span> Workspace{' '}
                <code className="font-mono font-bold">K7X9P2A</code> is active with 8 tables.
                Use username <code className="font-mono font-bold">admin123</code> and password{' '}
                <code className="font-mono font-bold">admin123</code>.
              </div>
            )}
          </div>

          {sessionExpiredMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{sessionExpiredMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form Card */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 sm:p-7 shadow-[0_12px_32px_-16px_rgba(23,35,34,0.12)] space-y-4"
          >
            <div>
              <label
                htmlFor="login-restaurant-id"
                className="block text-xs font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6] mb-1.5"
              >
                Restaurant ID
              </label>
              <div className="flex gap-2">
                <input
                  id="login-restaurant-id"
                  type="text"
                  value={targetRestId}
                  onChange={(e) => setTargetRestId(e.target.value.toUpperCase())}
                  placeholder="e.g. K7X9P2A"
                  required
                  className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3.5 py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-[#172322] dark:text-[#F4F3EC] focus:border-[#0F4C45] dark:focus:border-[#83CBB8] focus:outline-none"
                />
                {targetRestId.trim().toUpperCase() !== restaurantId && (
                  <button
                    type="button"
                    onClick={() => onSwitchRestaurant(targetRestId.trim().toUpperCase())}
                    className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 text-xs font-semibold hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] cursor-pointer"
                  >
                    Switch
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6] mb-1.5"
              >
                Staff Username
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#66736E] dark:text-[#AFBDB6]"
                  aria-hidden="true"
                />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                  className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] pl-10 pr-3.5 py-2.5 text-sm text-[#172322] dark:text-[#F4F3EC] focus:border-[#0F4C45] dark:focus:border-[#83CBB8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#66736E] dark:text-[#AFBDB6]"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] pl-10 pr-11 py-2.5 text-sm text-[#172322] dark:text-[#F4F3EC] focus:border-[#0F4C45] dark:focus:border-[#83CBB8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#66736E] hover:text-[#172322] dark:text-[#AFBDB6] dark:hover:text-[#F4F3EC] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#66736E] dark:text-[#AFBDB6] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#DDE4DE] text-[#0F4C45] focus:ring-[#E8893A]"
                />
                <span>Remember me on this terminal</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setForgotIdentifier(username);
                  setForgotStatus(null);
                  setShowForgotModal(true);
                }}
                className="text-xs font-semibold text-[#0F4C45] hover:text-[#E8893A] dark:text-[#83CBB8] dark:hover:text-[#FFB45E] cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting || !meta}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F4C45] hover:bg-[#0c3c36] disabled:opacity-60 text-[#FAF7F0] dark:bg-[#83CBB8] dark:hover:bg-[#6eb9a6] dark:text-[#0D1716] px-4 py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Verifying credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In to Workspace</span>
                </>
              )}
            </button>

          </form>

          <p className="text-center text-xs text-[#66736E] dark:text-[#AFBDB6]">
            Protected by server-side RBAC, HTTP-only session cookies &amp; PostgreSQL tenant isolation.
          </p>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 shadow-xl">
            <h2 id="forgot-title" className="font-display text-lg font-bold">
              Staff Credential Recovery
            </h2>
            <p className="mt-1.5 text-sm text-[#66736E] dark:text-[#AFBDB6]">
              Enter your staff username or email. Your restaurant Owner/Admin will receive an
              alert to reset your password in Staff Management.
            </p>
            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={forgotIdentifier}
                onChange={(e) => setForgotIdentifier(e.target.value)}
                placeholder="Username or email"
                className="w-full rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FAF7F0] dark:bg-[#0D1716] px-3.5 py-2.5 text-sm"
              />
              {forgotStatus && (
                <div className="flex items-start gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{forgotStatus}</span>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Notify Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
