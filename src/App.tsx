import {MouseEvent, useCallback, useEffect, useState} from 'react';
import {Footer} from './components/Footer';
import {LegalDocType, LegalModal} from './components/LegalModal';
import {Navbar} from './components/Navbar';
import {AboutPage} from './pages/AboutPage';
import {BookingPage} from './pages/BookingPage';
import {ContactPage} from './pages/ContactPage';
import {FeaturesPage} from './pages/FeaturesPage';
import {HomePage} from './pages/HomePage';
import {PricingPage} from './pages/PricingPage';
import {ProductPage} from './pages/ProductPage';
import {WorkspacePortal} from './saas/WorkspacePortal';
import {
  AppRouteId,
  getRouteConfig,
  parseHrefDestination,
  resolveRouteFromPath,
  resolveSaasRoute,
  SaasRouteMatch,
} from './utils/routes';
import {
  applyThemeToDocument,
  getInitialTheme,
  ThemeMode,
} from './utils/theme';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [saasRoute, setSaasRoute] = useState<SaasRouteMatch | null>(() =>
    typeof window !== 'undefined' ? resolveSaasRoute(window.location.pathname) : null,
  );
  const [activeRoute, setActiveRoute] = useState<AppRouteId>(() =>
    resolveRouteFromPath(
      typeof window !== 'undefined' ? window.location.pathname : '/',
    ),
  );
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Sync page title & meta tags whenever activeRoute or saasRoute changes
  useEffect(() => {
    if (saasRoute) {
      const roleTitle = saasRoute.dashboard
        ? `${saasRoute.dashboard.charAt(0).toUpperCase() + saasRoute.dashboard.slice(1)} Dashboard`
        : 'Staff Portal';
      document.title = `${roleTitle} (${saasRoute.restaurantId}) | API Restaurant`;
      return;
    }

    const routeConfig = getRouteConfig(activeRoute);
    document.title = routeConfig.title;

    const metaSelectors: [string, string][] = [
      ['meta[name="description"]', routeConfig.description],
      ['meta[property="og:title"]', routeConfig.title],
      ['meta[property="og:description"]', routeConfig.description],
      ['meta[name="twitter:title"]', routeConfig.title],
      ['meta[name="twitter:description"]', routeConfig.description],
    ];
    for (const [selector, content] of metaSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute('content', content);
      }
    }
  }, [activeRoute, saasRoute]);

  const scrollAfterCommit = useCallback((hash: string) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (hash) {
          const targetEl = document.getElementById(hash.slice(1));
          if (targetEl) {
            targetEl.scrollIntoView({behavior: 'smooth'});
            return;
          }
        }
        window.scrollTo({top: 0, behavior: 'auto'});
      });
    });
  }, []);

  // Support browser back/forward navigation and initial hash scroll
  useEffect(() => {
    if (window.location.hash) {
      scrollAfterCommit(window.location.hash);
    }

    const handlePopState = () => {
      const nextSaas = resolveSaasRoute(window.location.pathname);
      setSaasRoute(nextSaas);
      const nextRoute = resolveRouteFromPath(window.location.pathname);
      setActiveRoute(nextRoute);
      scrollAfterCommit(window.location.hash);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [scrollAfterCommit]);

  const handleNavigate = useCallback(
    (href: string, event?: MouseEvent<HTMLAnchorElement>) => {
      // Allow modifier clicks (Ctrl/Cmd/Shift/middle click) to open natively in new tab
      if (
        event &&
        (event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0)
      ) {
        return;
      }

      event?.preventDefault();
      const {pathname, hash} = parseHrefDestination(href);
      const nextSaas = resolveSaasRoute(pathname);
      const targetRoute = resolveRouteFromPath(pathname);
      const nextUrl = `${pathname}${hash}`;

      if (window.location.pathname + window.location.hash !== nextUrl) {
        window.history.pushState({route: targetRoute, saas: nextSaas}, '', nextUrl);
      }

      setSaasRoute(nextSaas);
      setActiveRoute(targetRoute);
      scrollAfterCommit(hash);
    },
    [scrollAfterCommit],
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  if (saasRoute) {
    return (
      <WorkspacePortal
        restaurantId={saasRoute.restaurantId}
        dashboardSlug={saasRoute.dashboard}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#172322] dark:bg-[#0D1716] dark:text-[#F4F3EC] transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0F4C45] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#FAF7F0]"
      >
        Skip to main content
      </a>

      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
      />

      <main id="main-content" className="flex-1">
        {activeRoute === 'home' && <HomePage onNavigate={handleNavigate} />}
        {activeRoute === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {activeRoute === 'product' && <ProductPage onNavigate={handleNavigate} />}
        {activeRoute === 'features' && <FeaturesPage onNavigate={handleNavigate} />}
        {activeRoute === 'pricing' && <PricingPage onNavigate={handleNavigate} />}
        {activeRoute === 'contact' && <ContactPage />}
        {activeRoute === 'booking' && <BookingPage />}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenLegal={(doc) => setLegalDoc(doc)}
      />

      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
