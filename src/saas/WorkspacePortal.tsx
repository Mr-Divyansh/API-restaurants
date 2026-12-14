import { MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Loader2,
  LogOut,
  Moon,
  ShieldAlert,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import {
  buildSaasPath,
  type SaasDashboardSlug,
} from '../utils/routes';
import { ThemeMode } from '../utils/theme';
import {
  canAccessDashboard,
  roleToDashboardSlug,
  type DashboardSnapshot,
} from '../types/saas';
import {
  ApiError,
  fetchDashboardSnapshot,
  logoutSession,
  markNotificationsReadApi,
  setOnSessionExpiredHandler,
} from './apiClient';
import { useRestaurantRealtime } from './useRestaurantRealtime';
import { LoginView } from './components/LoginView';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { ReceptionistDashboard } from './dashboards/ReceptionistDashboard';
import { KitchenDashboard } from './dashboards/KitchenDashboard';
import { WaiterDashboard } from './dashboards/WaiterDashboard';
import { CleaningDashboard } from './dashboards/CleaningDashboard';

const SNAPSHOT_CACHE_PREFIX = 'api-rest-snapshot';
const SNAPSHOT_CACHE_TTL_MS = 5 * 60 * 1000;

function readCachedSnapshot(restaurantId: string): DashboardSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = JSON.parse(
      window.sessionStorage.getItem(`${SNAPSHOT_CACHE_PREFIX}:${restaurantId}`) || 'null',
    ) as { snapshot?: DashboardSnapshot; savedAt?: number } | null;
    if (
      !cached?.snapshot ||
      !cached.savedAt ||
      Date.now() - cached.savedAt > SNAPSHOT_CACHE_TTL_MS ||
      cached.snapshot.restaurant.publicId !== restaurantId
    ) {
      return null;
    }
    return cached.snapshot;
  } catch {
    return null;
  }
}

function writeCachedSnapshot(restaurantId: string, snapshot: DashboardSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      `${SNAPSHOT_CACHE_PREFIX}:${restaurantId}`,
      JSON.stringify({ snapshot, savedAt: Date.now() }),
    );
  } catch {
    // Session storage can be unavailable in privacy-restricted browsers.
  }
}

function clearCachedSnapshot(restaurantId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(`${SNAPSHOT_CACHE_PREFIX}:${restaurantId}`);
  } catch {
    // Ignore unavailable session storage.
  }
}

export function WorkspacePortal({
  restaurantId,
  dashboardSlug,
  theme,
  onToggleTheme,
  onNavigate,
}: {
  restaurantId: string;
  dashboardSlug: SaasDashboardSlug | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(() =>
    readCachedSnapshot(restaurantId),
  );
  const [loading, setLoading] = useState(
    () => readCachedSnapshot(restaurantId) === null,
  );
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [localSoundMuted, setLocalSoundMuted] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const loadRequestRef = useRef(0);

  const loadSnapshot = useCallback(
    async (silent = false) => {
      const requestId = ++loadRequestRef.current;
      if (!silent) setLoading(true);
      setAccessError(null);
      try {
        const data = await fetchDashboardSnapshot(restaurantId, !silent);
        if (requestId !== loadRequestRef.current) return;
        writeCachedSnapshot(restaurantId, data);
        setSnapshot(data);
        setSessionExpiredMessage(null);
      } catch (err) {
        if (requestId !== loadRequestRef.current) return;
        if (err instanceof ApiError && err.status === 401) {
          clearCachedSnapshot(restaurantId);
          setSnapshot(null);
        } else if (err instanceof ApiError && err.status === 403) {
          clearCachedSnapshot(restaurantId);
          setSnapshot(null);
          setAccessError(err.message);
        }
      } finally {
        if (!silent && requestId === loadRequestRef.current) setLoading(false);
      }
    },
    [restaurantId],
  );

  useEffect(() => {
    setOnSessionExpiredHandler(() => {
      setSnapshot(null);
      setSessionExpiredMessage('Your session expired. Please sign in again to continue.');
    });
    return () => setOnSessionExpiredHandler(null);
  }, []);

  useEffect(() => {
    const cached = readCachedSnapshot(restaurantId);
    setSnapshot(cached);
    setLoading(!cached);
    loadSnapshot(Boolean(cached));
  }, [loadSnapshot, restaurantId]);

  // Redirect /restaurant/:id to the user's authorized role dashboard once authenticated
  useEffect(() => {
    if (snapshot && !dashboardSlug) {
      const targetSlug = roleToDashboardSlug(snapshot.user.role);
      onNavigate(buildSaasPath(restaurantId, targetSlug));
    }
  }, [snapshot, dashboardSlug, restaurantId, onNavigate]);

  const soundActive =
    Boolean(snapshot?.restaurant.soundNotificationsEnabled) && !localSoundMuted;

  const { connected: realtimeConnected } = useRestaurantRealtime({
    restaurantId: snapshot ? snapshot.restaurant.publicId : null,
    enabled: Boolean(snapshot),
    soundEnabled: soundActive,
    onSyncEvent: () => {
      loadSnapshot(true);
    },
  });

  const handleLogout = async () => {
    try {
      await logoutSession();
    } catch {
      // Ignore logout network error
    }
    setSnapshot(null);
    clearCachedSnapshot(restaurantId);
    setSessionExpiredMessage(null);
    onNavigate(buildSaasPath(restaurantId, null));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#FAF7F0] dark:bg-[#0D1716] text-[#172322] dark:text-[#F4F3EC]">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F4C45] dark:text-[#83CBB8]" />
        <p className="text-sm font-medium text-[#66736E] dark:text-[#AFBDB6]">
          Connecting to restaurant workspace {restaurantId}...
        </p>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <LoginView
        restaurantId={restaurantId}
        theme={theme}
        onToggleTheme={onToggleTheme}
        sessionExpiredMessage={accessError || sessionExpiredMessage}
        onLoginSuccess={(user) => {
          loadRequestRef.current += 1;
          setSessionExpiredMessage(null);
          setAccessError(null);
          const targetSlug =
            dashboardSlug && canAccessDashboard(user.role, dashboardSlug)
              ? dashboardSlug
              : roleToDashboardSlug(user.role);
          onNavigate(buildSaasPath(user.restaurantPublicId, targetSlug));
          loadSnapshot(false);
        }}
        onSwitchRestaurant={(newRestId) => {
          onNavigate(buildSaasPath(newRestId, null));
        }}
        onNavigateMarketing={onNavigate}
      />
    );
  }

  const resolvedSlug = dashboardSlug || roleToDashboardSlug(snapshot.user.role);

  // Role-based access check for direct URL entry
  if (!canAccessDashboard(snapshot.user.role, resolvedSlug)) {
    const allowedSlug = roleToDashboardSlug(snapshot.user.role);
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F0] dark:bg-[#0D1716] p-4">
        <div className="max-w-md w-full rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-7 text-center space-y-4 shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold">Role Access Restricted</h1>
          <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
            Your account role (<span className="font-semibold">{snapshot.user.role}</span>)
            does not have permission to view the{' '}
            <span className="font-semibold uppercase">{resolvedSlug}</span> dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(buildSaasPath(restaurantId, allowedSlug))}
              className="flex-1 rounded-lg bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] py-2.5 text-sm font-semibold cursor-pointer"
            >
              Open My Dashboard
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin route renders full 16-item sidebar shell
  if (resolvedSlug === 'admin') {
    return (
      <AdminDashboard
        snapshot={snapshot}
        theme={theme}
        onToggleTheme={onToggleTheme}
        realtimeConnected={realtimeConnected}
        onRefresh={() => loadSnapshot(true)}
        onLogout={handleLogout}
        onOpenRoleRoute={(slug) => onNavigate(buildSaasPath(restaurantId, slug))}
      />
    );
  }

  // Dedicated Role Shell for Receptionist, Kitchen, Waiter, and Cleaning Staff
  const unreadNotifs = snapshot.notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#172322] dark:bg-[#0D1716] dark:text-[#F4F3EC]">
      <header className="sticky top-0 z-40 border-b border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF]/95 dark:bg-[#142220]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="sm" />
            <div className="hidden sm:flex items-center gap-2 border-l border-[#DDE4DE] dark:border-[#2A403B] pl-3">
              <span className="font-display text-sm font-bold truncate">
                {snapshot.restaurant.name}
              </span>
              <span className="rounded bg-[#0F4C45]/10 text-[#0F4C45] dark:bg-[#83CBB8]/15 dark:text-[#83CBB8] px-2 py-0.5 font-mono text-[11px] font-bold">
                {snapshot.restaurant.publicId}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {snapshot.user.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => onNavigate(buildSaasPath(restaurantId, 'admin'))}
                className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-1.5 text-xs font-semibold hover:bg-[#F1F4EF] dark:hover:bg-[#1B2D2A] cursor-pointer"
              >
                ← Admin Console
              </button>
            )}

            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#DDE4DE] dark:border-[#2A403B] px-2.5 py-1 text-[11px] font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  realtimeConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {realtimeConnected ? 'Auto-sync' : 'Offline'}
            </span>

            <button
              type="button"
              onClick={() => setLocalSoundMuted((m) => !m)}
              title={soundActive ? 'Mute notification chimes' : 'Enable notification chimes'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] cursor-pointer"
            >
              {soundActive ? (
                <Volume2 className="h-4 w-4 text-[#0F4C45] dark:text-[#83CBB8]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#66736E]" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8893A] px-1 text-[10px] font-bold text-[#172322]">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-3.5 shadow-xl z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE4DE] dark:border-[#2A403B]">
                    <span className="font-display text-xs font-bold">Alerts</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await markNotificationsReadApi(restaurantId);
                        loadSnapshot(true);
                      }}
                      className="text-[11px] font-semibold text-[#0F4C45] dark:text-[#83CBB8] cursor-pointer"
                    >
                      Mark read
                    </button>
                  </div>
                  <div className="mt-2 max-h-60 overflow-y-auto space-y-2">
                    {snapshot.notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#66736E]">No alerts.</p>
                    ) : (
                      snapshot.notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          className="rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] p-2 text-xs"
                        >
                          <div className="font-semibold">{n.title}</div>
                          <div className="text-[#66736E] dark:text-[#AFBDB6]">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#FFB45E]" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6">
        {resolvedSlug === 'receptionist' && (
          <ReceptionistDashboard snapshot={snapshot} onRefresh={() => loadSnapshot(true)} />
        )}
        {resolvedSlug === 'kitchen' && (
          <KitchenDashboard snapshot={snapshot} onRefresh={() => loadSnapshot(true)} />
        )}
        {resolvedSlug === 'waiter' && (
          <WaiterDashboard snapshot={snapshot} onRefresh={() => loadSnapshot(true)} />
        )}
        {resolvedSlug === 'cleaning' && (
          <CleaningDashboard snapshot={snapshot} onRefresh={() => loadSnapshot(true)} />
        )}
      </main>
    </div>
  );
}
