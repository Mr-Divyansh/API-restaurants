export type AppRouteId =
  | 'home'
  | 'about'
  | 'product'
  | 'features'
  | 'pricing'
  | 'contact'
  | 'booking';

export interface RouteConfig {
  id: AppRouteId;
  path: string;
  label: string;
  title: string;
  description: string;
}

export const ROUTES: Record<AppRouteId, RouteConfig> = {
  home: {
    id: 'home',
    path: '/index.html',
    label: 'Home',
    title: 'API Restaurant | Restaurant Management Software for Modern Businesses',
    description:
      'Discover API Restaurant, a connected restaurant management platform designed for QR ordering, digital menus, kitchen workflows, table management, POS and business operations.',
  },
  about: {
    id: 'about',
    path: '/about.html',
    label: 'About',
    title: 'About Us | API Restaurant by API Devs',
    description:
      'Learn how API Restaurant helps independent restaurants, cafés, QSRs, hotels, cloud kitchens and food courts unify daily operations.',
  },
  product: {
    id: 'product',
    path: '/product.html',
    label: 'Product',
    title: 'Our Product | API Restaurant Platform Workspaces',
    description:
      'Explore the API Restaurant platform workspaces for guests, kitchen teams, floor managers and restaurant owners.',
  },
  features: {
    id: 'features',
    path: '/features.html',
    label: 'Features',
    title: 'Features | API Restaurant Management Capabilities',
    description:
      'Explore QR code ordering, digital menus, kitchen dashboard, POS billing, table management, inventory and analytics in API Restaurant.',
  },
  pricing: {
    id: 'pricing',
    path: '/pricing.html',
    label: 'Pricing',
    title: 'Pricing & FAQ | API Restaurant',
    description:
      'Explore flexible restaurant setup options tailored to your business and find answers to frequently asked questions about API Restaurant.',
  },
  contact: {
    id: 'contact',
    path: '/contact.html',
    label: 'Contact',
    title: 'Contact Us | API Restaurant by API Devs',
    description:
      'Get in touch with the API Devs team to discuss your restaurant workflows, requirements, and onboarding options.',
  },
  booking: {
    id: 'booking',
    path: '/booking.html',
    label: 'Book a Demo',
    title: 'Book a Demo | API Restaurant',
    description:
      'Schedule a guided walkthrough of API Restaurant tailored to your restaurant, café, QSR, hotel or cloud kitchen workflows.',
  },
};

export function resolveRouteFromPath(pathname: string): AppRouteId {
  const cleaned = pathname.toLowerCase().replace(/\/+$/, '') || '/';

  switch (cleaned) {
    case '/':
    case '/index.html':
      return 'home';
    case '/about':
    case '/about.html':
      return 'about';
    case '/product':
    case '/product.html':
      return 'product';
    case '/features':
    case '/features.html':
      return 'features';
    case '/pricing':
    case '/pricing.html':
      return 'pricing';
    case '/contact':
    case '/contact.html':
      return 'contact';
    case '/booking':
    case '/booking.html':
      return 'booking';
    default:
      return 'home';
  }
}

export function getRouteConfig(routeId: AppRouteId): RouteConfig {
  return ROUTES[routeId];
}

export function parseHrefDestination(href: string): {
  pathname: string;
  hash: string;
} {
  const [pathPart, hashPart] = href.split('#');
  return {
    pathname: pathPart || '/index.html',
    hash: hashPart ? `#${hashPart}` : '',
  };
}

export type SaasDashboardSlug =
  | 'admin'
  | 'receptionist'
  | 'kitchen'
  | 'waiter'
  | 'cleaning';

export interface SaasRouteMatch {
  restaurantId: string;
  dashboard: SaasDashboardSlug | null;
}

export function resolveSaasRoute(pathname: string): SaasRouteMatch | null {
  const cleaned = pathname.replace(/\/+$/, '');
  const match = cleaned.match(
    /^\/restaurant\/([a-zA-Z0-9-]+)(?:\/(admin|receptionist|kitchen|waiter|cleaning))?$/i,
  );
  if (!match) return null;
  return {
    restaurantId: match[1].toUpperCase(),
    dashboard: match[2] ? (match[2].toLowerCase() as SaasDashboardSlug) : null,
  };
}

export function buildSaasPath(
  restaurantId: string,
  dashboard?: SaasDashboardSlug | null,
): string {
  const cleanId = restaurantId.trim().toUpperCase();
  return dashboard ? `/restaurant/${cleanId}/${dashboard}` : `/restaurant/${cleanId}`;
}

