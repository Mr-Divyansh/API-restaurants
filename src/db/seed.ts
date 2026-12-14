import { eq } from 'drizzle-orm';
import { db, withTenantContext } from './index.ts';
import {
  auditLogs,
  menuCategories,
  menuItems,
  permissions,
  restaurantMembers,
  restaurants,
  roles,
  tables,
  users,
} from './schema.ts';
import { hashPassword } from '../utils/security.ts';

const ROLE_DEFINITIONS = [
  {
    code: 'ADMIN',
    name: 'Owner / Admin',
    description: 'Full authorized restaurant management, staff, billing, and configuration access.',
    perms: [
      ['overview', 'manage'],
      ['tables', 'manage'],
      ['orders', 'manage'],
      ['menu', 'manage'],
      ['kitchen', 'manage'],
      ['receptionist', 'manage'],
      ['waiter', 'manage'],
      ['cleaning', 'manage'],
      ['staff', 'manage'],
      ['reservations', 'manage'],
      ['customers', 'manage'],
      ['billing', 'manage'],
      ['reports', 'manage'],
      ['settings', 'manage'],
      ['security', 'manage'],
    ],
  },
  {
    code: 'RECEPTIONIST',
    name: 'Receptionist',
    description: 'Manage floor tables, seating, reservations, orders, and waiter/cleaning requests.',
    perms: [
      ['tables', 'manage'],
      ['reservations', 'manage'],
      ['orders', 'write'],
      ['waiter', 'request'],
      ['cleaning', 'request'],
      ['customers', 'read'],
    ],
  },
  {
    code: 'KITCHEN',
    name: 'Kitchen Staff',
    description: 'Kitchen Display System access for accepting, preparing, and marking orders ready.',
    perms: [
      ['kitchen', 'manage'],
      ['orders', 'prepare'],
    ],
  },
  {
    code: 'WAITER',
    name: 'Waiter',
    description: 'Serve assigned tables, manage customer service requests, and confirm order delivery.',
    perms: [
      ['waiter', 'manage'],
      ['tables', 'read'],
      ['orders', 'serve'],
      ['cleaning', 'request'],
    ],
  },
  {
    code: 'CLEANING',
    name: 'Cleaning Staff',
    description: 'Manage table cleaning requests and confirm table readiness.',
    perms: [
      ['cleaning', 'manage'],
      ['tables', 'clean'],
    ],
  },
] as const;

let seedPromise: Promise<void> | null = null;

export function isDevelopmentTestingMode(): boolean {
  return process.env['NODE_ENV'] !== 'production' || process.env['ENABLE_DEV_TESTING_AUTH'] === 'true';
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  // 1. Ensure roles & permissions exist
  const roleIdByCode = new Map<string, number>();

  for (const def of ROLE_DEFINITIONS) {
    const existing = await db
      .select()
      .from(roles)
      .where(eq(roles.code, def.code))
      .limit(1);

    let roleId: number;
    if (existing.length > 0) {
      roleId = existing[0].id;
    } else {
      const inserted = await db
        .insert(roles)
        .values({
          code: def.code,
          name: def.name,
          description: def.description,
        })
        .returning();
      roleId = inserted[0].id;
    }
    roleIdByCode.set(def.code, roleId);

    for (const [resource, action] of def.perms) {
      await db
        .insert(permissions)
        .values({ roleId, resource, action })
        .onConflictDoNothing();
    }
  }

  // 2. Ensure initial testing restaurant K7X9P2A exists (internal DB id 1 / 001)
  const existingRest = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.publicId, 'K7X9P2A'))
    .limit(1);

  let restaurant = existingRest[0];
  if (!restaurant) {
    const inserted = await db
      .insert(restaurants)
      .values({
        publicId: 'K7X9P2A',
        name: 'Spice & Ember Kitchen',
        slug: 'spice-ember-kitchen',
        cuisineType: 'Modern Indian & Tandoor',
        address: '42 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        phone: '+91 80 4123 7890',
        email: 'ops@spiceember.example',
        currency: 'INR',
        taxRatePercent: 5,
        serviceChargePercent: 0,
        openingHours: '11:00 AM - 11:30 PM',
        soundNotificationsEnabled: true,
        isActive: true,
      })
      .returning();
    restaurant = inserted[0];
  }

  // 3. Optional first-owner bootstrap for production deployments.
  // Credentials are supplied only through server-side Vercel environment variables.
  const bootstrapUsername = process.env['BOOTSTRAP_ADMIN_USERNAME']?.trim();
  const bootstrapPassword = process.env['BOOTSTRAP_ADMIN_PASSWORD'];
  if (
    bootstrapUsername &&
    bootstrapPassword &&
    bootstrapUsername.length >= 3 &&
    bootstrapPassword.length >= 12
  ) {
    const existingBootstrapUser = await db
      .select()
      .from(users)
      .where(eq(users.username, bootstrapUsername))
      .limit(1);

    let bootstrapUser = existingBootstrapUser[0];
    if (!bootstrapUser) {
      const passwordHash = await hashPassword(bootstrapPassword);
      const inserted = await db
        .insert(users)
        .values({
          username: bootstrapUsername,
          email: `${bootstrapUsername}@owner.apirestaurant.local`,
          fullName: 'Restaurant Owner',
          passwordHash,
          isActive: true,
          isTestingAccount: false,
        })
        .onConflictDoNothing()
        .returning();
      bootstrapUser = inserted[0];
    }

    // Never overwrite an existing user's password or promote a testing account.
    if (bootstrapUser && !bootstrapUser.isTestingAccount && bootstrapUser.isActive) {
      const adminRoleId = roleIdByCode.get('ADMIN')!;
      await db
        .insert(restaurantMembers)
        .values({
          restaurantId: restaurant.id,
          userId: bootstrapUser.id,
          roleId: adminRoleId,
          roleCode: 'ADMIN',
          staffCode: 'OWN-BOOTSTRAP',
          shift: 'Full Day',
          isActive: true,
        })
        .onConflictDoNothing();
    }
  }

  // 3. Seed dev-only testing admin account ONLY outside production
  if (isDevelopmentTestingMode()) {
    const adminUsername = process.env['DEV_TEST_ADMIN_USERNAME']?.trim() || 'admin123';
    const adminPassword = process.env['DEV_TEST_ADMIN_PASSWORD']?.trim() || 'admin123';

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.username, adminUsername))
      .limit(1);

    let adminUser = existingUser[0];
    if (!adminUser) {
      const passwordHash = await hashPassword(adminPassword);
      const insertedUser = await db
        .insert(users)
        .values({
          username: adminUsername,
          email: 'admin-testing@apirestaurant.local',
          fullName: 'Restaurant Owner (Testing)',
          passwordHash,
          phone: '+91 98000 00001',
          isActive: true,
          isTestingAccount: true,
        })
        .returning();
      adminUser = insertedUser[0];
    }

    const adminRoleId = roleIdByCode.get('ADMIN')!;
    await db
      .insert(restaurantMembers)
      .values({
        restaurantId: restaurant.id,
        userId: adminUser.id,
        roleId: adminRoleId,
        roleCode: 'ADMIN',
        staffCode: 'OWN-01',
        shift: 'Full Day',
        isActive: true,
      })
      .onConflictDoNothing();
  }

  // 4. Tenant-scoped operational seed (8 tables initially AVAILABLE + starter menu)
  await withTenantContext(restaurant.id, async (tx) => {
    const existingTables = await tx
      .select()
      .from(tables)
      .where(eq(tables.restaurantId, restaurant.id));

    if (existingTables.length === 0) {
      const tableSeeds = Array.from({ length: 8 }, (_, idx) => {
        const num = idx + 1;
        const padded = String(num).padStart(2, '0');
        return {
          restaurantId: restaurant.id,
          tableNumber: `Table ${padded}`,
          tableOrder: num,
          capacity: num <= 4 ? 4 : num <= 6 ? 6 : 2,
          section: num <= 4 ? 'Main Dining' : num <= 6 ? 'Family Lounge' : 'Window Patio',
          status: 'AVAILABLE',
          guestCount: 0,
        };
      });
      await tx.insert(tables).values(tableSeeds);

      await tx.insert(auditLogs).values({
        restaurantId: restaurant.id,
        actorName: 'System Setup',
        actorRole: 'ADMIN',
        action: 'TENANT_INITIALIZED',
        entityType: 'restaurant',
        entityId: restaurant.publicId,
        details: 'Initialized 8 tables (Table 01 – Table 08) in AVAILABLE state.',
      });
    }

    const existingCategories = await tx
      .select()
      .from(menuCategories)
      .where(eq(menuCategories.restaurantId, restaurant.id));

    if (existingCategories.length === 0) {
      const catSeeds = [
        { restaurantId: restaurant.id, name: 'Tandoor & Starters', sortOrder: 1 },
        { restaurantId: restaurant.id, name: 'Signature Mains', sortOrder: 2 },
        { restaurantId: restaurant.id, name: 'Breads & Rice', sortOrder: 3 },
        { restaurantId: restaurant.id, name: 'Beverages & Desserts', sortOrder: 4 },
      ];
      const insertedCats = await tx.insert(menuCategories).values(catSeeds).returning();
      const catByName = new Map(insertedCats.map((c) => [c.name, c.id]));

      await tx.insert(menuItems).values([
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Tandoor & Starters')!,
          name: 'Smoked Paneer Tikka',
          description: 'Char-grilled cottage cheese marinated with Kashmiri chilli and hung curd.',
          pricePaise: 32000,
          prepTimeMinutes: 14,
          isVeg: true,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Tandoor & Starters')!,
          name: 'Charcoal Chicken Malai Kebab',
          description: 'Creamy cardamom-marinated morsels roasted in clay tandoor.',
          pricePaise: 38000,
          prepTimeMinutes: 16,
          isVeg: false,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Signature Mains')!,
          name: '24-Hour Dal Makhani',
          description: 'Slow-simmered black lentils finished with white butter and cream.',
          pricePaise: 34000,
          prepTimeMinutes: 12,
          isVeg: true,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Signature Mains')!,
          name: 'Old Delhi Butter Chicken',
          description: 'Tandoori chicken simmered in velvety tomato-fenugreek gravy.',
          pricePaise: 44000,
          prepTimeMinutes: 18,
          isVeg: false,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Breads & Rice')!,
          name: 'Garlic Butter Naan',
          description: 'Hand-stretched tandoor flatbread brushed with roasted garlic butter.',
          pricePaise: 8500,
          prepTimeMinutes: 7,
          isVeg: true,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Breads & Rice')!,
          name: 'Awadhi Dum Veg Biryani',
          description: 'Fragrant saffron basmati layered with seasonal vegetables and mint raita.',
          pricePaise: 36000,
          prepTimeMinutes: 20,
          isVeg: true,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Beverages & Desserts')!,
          name: 'Kokum & Mint Cooler',
          description: 'Chilled coastal kokum infusion with crushed mint and sparkling water.',
          pricePaise: 14000,
          prepTimeMinutes: 5,
          isVeg: true,
          isAvailable: true,
        },
        {
          restaurantId: restaurant.id,
          categoryId: catByName.get('Beverages & Desserts')!,
          name: 'Warm Gulab Jamun Duo',
          description: 'Cardamom-scented milk dumplings in saffron rose syrup.',
          pricePaise: 16000,
          prepTimeMinutes: 6,
          isVeg: true,
          isAvailable: true,
        },
      ]);
    }
  });
}

/**
 * Helper to create a brand-new tenant restaurant with 8 default AVAILABLE tables
 * and default menu categories so multiple restaurants can operate independently.
 */
export async function provisionNewRestaurantTenant(params: {
  publicId: string;
  name: string;
  cuisineType: string;
  city: string;
  ownerUserId: number;
  ownerName: string;
}) {
  const slug = params.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'restaurant';

  const insertedRest = await db
    .insert(restaurants)
    .values({
      publicId: params.publicId,
      name: params.name,
      slug,
      cuisineType: params.cuisineType || 'Multi-Cuisine',
      city: params.city || 'India',
      currency: 'INR',
      taxRatePercent: 5,
    })
    .returning();

  const restaurant = insertedRest[0];
  const adminRole = await db
    .select()
    .from(roles)
    .where(eq(roles.code, 'ADMIN'))
    .limit(1);

  if (adminRole[0]) {
    await db.insert(restaurantMembers).values({
      restaurantId: restaurant.id,
      userId: params.ownerUserId,
      roleId: adminRole[0].id,
      roleCode: 'ADMIN',
      staffCode: 'OWN-01',
      shift: 'Full Day',
      isActive: true,
    });
  }

  await withTenantContext(restaurant.id, async (tx) => {
    const tableSeeds = Array.from({ length: 8 }, (_, idx) => {
      const num = idx + 1;
      const padded = String(num).padStart(2, '0');
      return {
        restaurantId: restaurant.id,
        tableNumber: `Table ${padded}`,
        tableOrder: num,
        capacity: num <= 4 ? 4 : num <= 6 ? 6 : 2,
        section: num <= 4 ? 'Main Dining' : num <= 6 ? 'Family Lounge' : 'Window Patio',
        status: 'AVAILABLE',
        guestCount: 0,
      };
    });
    await tx.insert(tables).values(tableSeeds);

    const cat = await tx
      .insert(menuCategories)
      .values({ restaurantId: restaurant.id, name: 'House Specials', sortOrder: 1 })
      .returning();

    await tx.insert(menuItems).values({
      restaurantId: restaurant.id,
      categoryId: cat[0].id,
      name: 'Chef Signature Platter',
      description: 'Starter platter prepared fresh to order.',
      pricePaise: 35000,
      prepTimeMinutes: 15,
      isVeg: true,
      isAvailable: true,
    });

    await tx.insert(auditLogs).values({
      restaurantId: restaurant.id,
      userId: params.ownerUserId,
      actorName: params.ownerName,
      actorRole: 'ADMIN',
      action: 'TENANT_CREATED',
      entityType: 'restaurant',
      entityId: restaurant.publicId,
      details: `Provisioned multi-tenant restaurant ${restaurant.name} (${restaurant.publicId})`,
    });
  });

  return restaurant;
}
