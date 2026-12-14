import {MouseEvent} from 'react';
import {BrandLogo} from './BrandLogo';
import {LegalDocType} from './LegalModal';

interface FooterProps {
  onNavigate: (href: string, event?: MouseEvent<HTMLAnchorElement>) => void;
  onOpenLegal: (doc: LegalDocType) => void;
}

export function Footer({onNavigate, onOpenLegal}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Logo & Description */}
          <div className="lg:col-span-5">
            <a
              href="/index.html"
              onClick={(e) => onNavigate('/index.html', e)}
              aria-label="API Restaurant Home"
              className="inline-flex rounded-lg"
            >
              <BrandLogo showTagline />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
              Helping restaurants bring their daily operations together through
              technology.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172322] dark:text-[#F4F3EC]">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                {label: 'Home', href: '/index.html'},
                {label: 'About', href: '/about.html'},
                {label: 'Product', href: '/product.html'},
                {label: 'Features', href: '/features.html'},
                {label: 'Pricing', href: '/pricing.html'},
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => onNavigate(link.href, e)}
                    className="text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172322] dark:text-[#F4F3EC]">
              Resources
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="/pricing.html#faq"
                  onClick={(e) => onNavigate('/pricing.html#faq', e)}
                  className="text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="/contact.html"
                  onClick={(e) => onNavigate('/contact.html', e)}
                  className="text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors"
                >
                  Contact
                </a>
              </li>
              <li>
                <a
                  href="/booking.html"
                  onClick={(e) => onNavigate('/booking.html', e)}
                  className="text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors"
                >
                  Book a Demo
                </a>
              </li>
              <li>
                <a
                  href="/restaurant/K7X9P2A"
                  onClick={(e) => onNavigate('/restaurant/K7X9P2A', e)}
                  className="font-medium text-[#0F4C45] hover:text-[#E8893A] dark:text-[#83CBB8] dark:hover:text-[#FFB45E] transition-colors"
                >
                  Staff Portal
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172322] dark:text-[#F4F3EC]">
              Company
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="font-medium text-[#172322] dark:text-[#F4F3EC]">
                Powered by API Devs
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-[#66736E] hover:text-[#0F4C45] dark:text-[#AFBDB6] dark:hover:text-[#83CBB8] transition-colors cursor-pointer text-left"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#DDE4DE] dark:border-[#2A403B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#66736E] dark:text-[#AFBDB6]">
          <p>&copy; {currentYear} API Restaurant. Powered by API Devs.</p>
          <p>Built for restaurants, cafés and food businesses across India.</p>
        </div>
      </div>
    </footer>
  );
}
