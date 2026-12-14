export interface NavLinkItem {
  id: 'home' | 'about' | 'product' | 'features' | 'pricing' | 'contact';
  label: string;
  href: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  {id: 'home', label: 'Home', href: '/index.html'},
  {id: 'about', label: 'About', href: '/about.html'},
  {id: 'product', label: 'Product', href: '/product.html'},
  {id: 'features', label: 'Features', href: '/features.html'},
  {id: 'pricing', label: 'Pricing', href: '/pricing.html'},
  {id: 'contact', label: 'Contact', href: '/contact.html'},
];

// Set to a real product update string when an active announcement exists; null hides the strip cleanly.
export const ACTIVE_ANNOUNCEMENT: string | null = null;

export interface BusinessSegmentItem {
  id: string;
  title: string;
  description: string;
  workflowNote: string;
  imageUrl: string;
  imageAlt: string;
}

export const BUSINESS_SEGMENTS: BusinessSegmentItem[] = [
  {
    id: 'independent-restaurants',
    title: 'Independent Restaurants',
    description:
      'Coordinate dine-in table orders, kitchen ticket preparation, and counter billing from one calm workspace.',
    workflowNote: 'Table QR ordering + Staff POS + KOT',
    imageUrl: '/src/assets/images/biz_independent_restaurant_1797227886893.jpg',
    imageAlt: 'Contemporary independent Indian restaurant dining room with teakwood tables and deep teal seating',
  },
  {
    id: 'cafes-bakeries',
    title: 'Cafés and Bakeries',
    description:
      'Present seasonal brews, bakery items, and drink customizations cleanly at tables or pickup counters.',
    workflowNote: 'Fast menu updates + Modifier notes',
    imageUrl: '/src/assets/images/biz_cafe_bakery_1797227887400.jpg',
    imageAlt: 'Sunlit artisanal cafe and bakery counter with espresso machine and fresh baked goods',
  },
  {
    id: 'qsr-outlets',
    title: 'Quick Service Restaurants',
    description:
      'Keep high-turnover counter orders, kitchen queues, and pickup readiness clearly organized during peak hours.',
    workflowNote: 'Counter POS + Kitchen stage queue',
    imageUrl: '/src/assets/images/biz_qsr_outlet_1797227886276.jpg',
    imageAlt: 'Modern quick service restaurant counter with digital order pickup displays and stainless steel kitchen',
  },
  {
    id: 'hotels-dining',
    title: 'Hotels with Restaurant Operations',
    description:
      'Organize all-day dining rooms, table service requests, and multi-shift kitchen workflows with clear visibility.',
    workflowNote: 'Service requests + Table status tracking',
    imageUrl: '/src/assets/images/biz_hotel_dining_1797227887060.jpg',
    imageAlt: 'Upscale boutique hotel restaurant dining lounge with warm marble and wooden dining tables',
  },
  {
    id: 'cloud-kitchens',
    title: 'Cloud Kitchens',
    description:
      'Manage incoming order queues, preparation stages, and ingredient stock movement from a focused kitchen view.',
    workflowNote: 'Kitchen Dashboard + Inventory tracking',
    imageUrl: '/src/assets/images/biz_cloud_kitchen_1797227887237.jpg',
    imageAlt: 'Clean commercial cloud kitchen interior with organized stainless steel pass counter and packaged orders',
  },
  {
    id: 'food-courts',
    title: 'Food Courts and Multi-Outlet Businesses',
    description:
      'Structure menus, counter workflows, and outlet-level operational reporting as your food business expands.',
    workflowNote: 'Multi-workflow setup + Sales overview',
    imageUrl: '/src/assets/images/biz_food_court_1797227888492.jpg',
    imageAlt: 'Contemporary indoor food hall and multi-outlet dining atrium with timber ceiling',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-api-restaurant',
    question: 'What is API Restaurant?',
    answer:
      'API Restaurant is an all-in-one restaurant management SaaS platform developed by API Devs. It is designed to connect digital menus, QR table ordering, kitchen workflows, POS billing, table management, inventory tracking, and sales reporting in one unified system.',
  },
  {
    id: 'which-restaurants',
    question: 'Which types of restaurants can use API Restaurant?',
    answer:
      'It is being built for food businesses across India, including independent and family restaurants, cafés and bakeries, quick service restaurants (QSR), hotel dining rooms, cloud kitchens, food courts, and multi-outlet operators.',
  },
  {
    id: 'how-qr-ordering-works',
    question: 'How does QR code ordering work?',
    answer:
      'Each table is linked to a unique QR code. Guests scan the code with their phone camera to open your digital menu, customize dishes or add preparation notes, and place an order directly—without needing to download a separate app.',
  },
  {
    id: 'kitchen-dashboard',
    question: 'Does API Restaurant include a kitchen dashboard?',
    answer:
      'Yes. The Chef and Kitchen Dashboard provides a dedicated workspace where kitchen teams can view incoming orders, check customization notes, and update preparation stages from new to preparing and ready to serve.',
  },
  {
    id: 'manual-orders',
    question: 'Can restaurant staff take orders manually?',
    answer:
      'Yes. Alongside guest QR ordering, captains, waiters, and cashiers can create and manage orders manually through the staff order-management and POS workflow—ideal for phone orders, counter service, or guests who prefer table-side assistance.',
  },
  {
    id: 'pos-billing',
    question: 'Does it support POS and billing workflows?',
    answer:
      'API Restaurant is designed to support restaurant order processing, Kitchen Order Ticket (KOT) workflows, offers or discount adjustments, and counter billing within the connected system.',
  },
  {
    id: 'inventory-management',
    question: 'Can inventory be managed?',
    answer:
      'Yes. The platform includes inventory management workflows to help teams track stock movement, organize ingredients, and spot items that need restocking attention.',
  },
  {
    id: 'request-demo',
    question: 'How can I request a demonstration?',
    answer:
      'Click any "Book a Demo" button in the navigation bar or visit our Book a Demo page to share your restaurant details and preferred contact method. Our team will connect with you to walk through the platform vision and discuss your setup.',
  },
  {
    id: 'custom-features',
    question: 'Can I request custom restaurant features?',
    answer:
      'Yes. Because different food businesses operate with distinct service styles, you can share your specific operational requirements on the Contact Us or Book a Demo page so the API Devs team can discuss configuration options with you.',
  },
  {
    id: 'contact-team',
    question: 'How can I contact the API Restaurant team?',
    answer:
      'You can reach out directly via the Contact Us page and choose whether you prefer a Call, WhatsApp message, or Email follow-up.',
  },
];
