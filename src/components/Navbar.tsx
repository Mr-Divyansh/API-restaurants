import {MouseEvent, useEffect, useState} from 'react';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {ACTIVE_ANNOUNCEMENT, NAV_LINKS} from '../data/homepageData';
import {AppRouteId} from '../utils/routes';
import {ThemeMode} from '../utils/theme';
import {BrandLogo} from './BrandLogo';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeRoute: AppRouteId;
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  activeRoute,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (
    href: string,
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    setMobileMenuOpen(false);
    onNavigate(href, event);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Section 01: Optional Announcement Bar — hidden automatically when ACTIVE_ANNOUNCEMENT is null */}
      {ACTIVE_ANNOUNCEMENT && (
        <div className="bg-[#0F4C45] text-[#FAF7F0] dark:bg-[#1B2D2A] dark:text-[#F4F3EC] border-b border-[#DDE4DE]/20 px-4 py-2 text-center text-xs font-medium">
          {ACTIVE_ANNOUNCEMENT}
        </div>
      )}

      {/* Section 02: Main Navigation Bar */}
      <div
        className={`transition-colors duration-200 border-b ${
          scrolled
            ? 'bg-[#FFFFFF]/95 dark:bg-[#142220]/95 backdrop-blur-md border-[#DDE4DE] dark:border-[#2A403B] shadow-[0_4px_20px_-8px_rgba(23,35,34,0.08)]'
            : 'bg-[#FAF7F0]/90 dark:bg-[#0D1716]/90 backdrop-blur-sm border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Official logo + Powered by API Devs */}
          <a
            href="/index.html"
            onClick={(e) => handleLinkClick('/index.html', e)}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8893A]"
            aria-label="API Restaurant Home"
          >
            <BrandLogo showTagline size="sm" />
          </a>

          {/* Center: Desktop horizontal navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(item.href, e)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-sm transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isActive
                      ? 'font-semibold text-[#0F4C45] dark:text-[#83CBB8] border-[#E8893A] dark:border-[#FFB45E]'
                      : 'font-medium text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] border-transparent hover:border-[#E8893A] dark:hover:border-[#FFB45E]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Theme switch + Primary CTA + Mobile Hamburger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
              }
              title={
                theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDE4DE] bg-[#FFFFFF] text-[#172322] hover:bg-[#F1F4EF] dark:border-[#2A403B] dark:bg-[#142220] dark:text-[#F4F3EC] dark:hover:bg-[#1B2D2A] transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-[#FFB45E]" aria-hidden="true" />
              )}
            </button>

            <a
              href="/booking.html"
              onClick={(e) => handleLinkClick('/booking.html', e)}
              aria-current={activeRoute === 'booking' ? 'page' : undefined}
              className={`hidden sm:inline-flex items-center justify-center rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs ${
                activeRoute === 'booking'
                  ? 'ring-2 ring-[#0F4C45] dark:ring-[#83CBB8] ring-offset-2 ring-offset-[#FAF7F0] dark:ring-offset-[#0D1716]'
                  : ''
              }`}
            >
              Book a Demo
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#DDE4DE] bg-[#FFFFFF] text-[#172322] hover:bg-[#F1F4EF] dark:border-[#2A403B] dark:bg-[#142220] dark:text-[#F4F3EC] dark:hover:bg-[#1B2D2A] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation-drawer"
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] px-4 py-4 shadow-lg"
          >
            <div className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleLinkClick(item.href, e)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-lg px-3 py-2.5 text-base transition-colors ${
                      isActive
                        ? 'font-semibold bg-[#F1F4EF] text-[#0F4C45] dark:bg-[#1B2D2A] dark:text-[#83CBB8]'
                        : 'font-medium text-[#172322] hover:bg-[#F1F4EF] hover:text-[#0F4C45] dark:text-[#F4F3EC] dark:hover:bg-[#1B2D2A] dark:hover:text-[#83CBB8]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <div className="pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B]">
                <a
                  href="/booking.html"
                  onClick={(e) => handleLinkClick('/booking.html', e)}
                  aria-current={activeRoute === 'booking' ? 'page' : undefined}
                  className="block w-full text-center rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-4 py-3 text-sm font-semibold transition-colors"
                >
                  Book a Demo
                </a>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
