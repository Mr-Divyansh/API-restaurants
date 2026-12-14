import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const restaurants = pgTable(
  'restaurants',
  {
    id: serial('id').primaryKey(),
    publicId: text('public_id').notNull().unique(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    cuisineType: text('cuisine_type').notNull().default('Multi-Cuisine'),
    address: text('address').notNull().default(''),
    city: text('city').notNull().default(''),
    phone: text('phone').notNull().default(''),
    email: text('email').notNull().default(''),
    currency: text('currency').notNull().default('INR'),
    taxRatePercent: integer('tax_rate_percent').notNull().default(5),
    serviceChargePercent: integer('service_charge_percent').notNull().default(0),
    openingHours: text('opening_hours').notNull().default('11:00 AM - 11:00 PM'),
    soundNotificationsEnabled: boolean('sound_notifications_enabled').notNull().default(true),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('restaurants_public_id_idx').on(table.publicId)],
);

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').unique(),
    username: text('username').unique(),
    email: text('email').notNull(),
    fullName: text('full_name').notNull(),
    passwordHash: text('password_hash'),
    phone: text('phone').notNull().default(''),
    isActive: boolean('is_active').notNull().default(true),
    isTestingAccount: boolean('is_testing_account').notNull().default(false),
    lastLoginAt: timestamp('last_login_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('users_email_idx').on(table.email),
    index('users_username_idx').on(table.username),
  ],
);

export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
});

export const permissions = pgTable(
  'permissions',
  {
    id: serial('id').primaryKey(),
    roleId: integer('role_id')
      .references(() => roles.id, { onDelete: 'cascade' })
      .notNull(),
    resource: text('resource').notNull(),
    action: text('action').notNull(),
  },
  (table) => [
    uniqueIndex('permissions_role_resource_action_idx').on(
      table.roleId,
      table.resource,
      table.action,
    ),
  ],
);

export const restaurantMembers = pgTable(
  'restaurant_members',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    roleId: integer('role_id')
      .references(() => roles.id)
      .notNull(),
    roleCode: text('role_code').notNull(),
    staffCode: text('staff_code').notNull(),
    shift: text('shift').notNull().default('Day'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('restaurant_members_rest_user_idx').on(table.restaurantId, table.userId),
    index('restaurant_members_rest_idx').on(table.restaurantId),
  ],
);

export const tables = pgTable(
  'tables',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    tableNumber: text('table_number').notNull(),
    tableOrder: integer('table_order').notNull(),
    capacity: integer('capacity').notNull().default(4),
    section: text('section').notNull().default('Main Dining'),
    status: text('status').notNull().default('AVAILABLE'),
    guestCount: integer('guest_count').notNull().default(0),
    customerName: text('customer_name'),
    customerPhone: text('customer_phone'),
    assignedWaiterId: integer('assigned_waiter_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    occupiedAt: timestamp('occupied_at'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('tables_rest_number_idx').on(table.restaurantId, table.tableNumber),
    index('tables_rest_status_idx').on(table.restaurantId, table.status),
  ],
);

export const menuCategories = pgTable(
  'menu_categories',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('menu_categories_rest_name_idx').on(table.restaurantId, table.name),
    index('menu_categories_rest_idx').on(table.restaurantId),
  ],
);

export const menuItems = pgTable(
  'menu_items',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    categoryId: integer('category_id')
      .references(() => menuCategories.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    pricePaise: integer('price_paise').notNull(),
    prepTimeMinutes: integer('prep_time_minutes').notNull().default(15),
    isVeg: boolean('is_veg').notNull().default(true),
    isAvailable: boolean('is_available').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('menu_items_rest_idx').on(table.restaurantId),
    index('menu_items_cat_idx').on(table.categoryId),
  ],
);

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    tableId: integer('table_id').references(() => tables.id, { onDelete: 'set null' }),
    orderNumber: text('order_number').notNull(),
    idempotencyKey: text('idempotency_key'),
    customerName: text('customer_name').notNull().default(''),
    customerPhone: text('customer_phone').notNull().default(''),
    subtotalPaise: integer('subtotal_paise').notNull().default(0),
    taxPaise: integer('tax_paise').notNull().default(0),
    discountPaise: integer('discount_paise').notNull().default(0),
    totalPaise: integer('total_paise').notNull().default(0),
    status: text('status').notNull().default('PENDING'),
    priority: text('priority').notNull().default('NORMAL'),
    notes: text('notes').notNull().default(''),
    createdByUserId: integer('created_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    acceptedAt: timestamp('accepted_at'),
    readyAt: timestamp('ready_at'),
    servedAt: timestamp('served_at'),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('orders_rest_number_idx').on(table.restaurantId, table.orderNumber),
    uniqueIndex('orders_rest_idempotency_idx').on(
      table.restaurantId,
      table.idempotencyKey,
    ),
    index('orders_rest_status_idx').on(table.restaurantId, table.status),
    index('orders_rest_table_idx').on(table.restaurantId, table.tableId),
  ],
);

export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    menuItemId: integer('menu_item_id').references(() => menuItems.id, {
      onDelete: 'set null',
    }),
    itemName: text('item_name').notNull(),
    quantity: integer('quantity').notNull(),
    unitPricePaise: integer('unit_price_paise').notNull(),
    specialInstructions: text('special_instructions').notNull().default(''),
    status: text('status').notNull().default('PENDING'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('order_items_rest_idx').on(table.restaurantId),
    index('order_items_order_idx').on(table.orderId),
  ],
);

export const reservations = pgTable(
  'reservations',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    tableId: integer('table_id').references(() => tables.id, { onDelete: 'set null' }),
    customerName: text('customer_name').notNull(),
    customerPhone: text('customer_phone').notNull(),
    guestCount: integer('guest_count').notNull(),
    reservedFor: timestamp('reserved_for').notNull(),
    status: text('status').notNull().default('CONFIRMED'),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('reservations_rest_status_idx').on(table.restaurantId, table.status),
    index('reservations_rest_table_idx').on(table.restaurantId, table.tableId),
  ],
);

export const serviceRequests = pgTable(
  'service_requests',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    tableId: integer('table_id')
      .references(() => tables.id, { onDelete: 'cascade' })
      .notNull(),
    requestType: text('request_type').notNull(),
    status: text('status').notNull().default('REQUESTED'),
    priority: text('priority').notNull().default('NORMAL'),
    message: text('message').notNull().default(''),
    requestedByRole: text('requested_by_role').notNull().default('RECEPTIONIST'),
    assignedToUserId: integer('assigned_to_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    acceptedAt: timestamp('accepted_at'),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('service_requests_rest_type_status_idx').on(
      table.restaurantId,
      table.requestType,
      table.status,
    ),
  ],
);

export const notifications = pgTable(
  'notifications',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    targetRole: text('target_role').notNull().default('ALL'),
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    tableId: integer('table_id').references(() => tables.id, { onDelete: 'set null' }),
    orderId: integer('order_id').references(() => orders.id, { onDelete: 'set null' }),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('notifications_rest_role_idx').on(table.restaurantId, table.targetRole),
  ],
);

export const payments = pgTable(
  'payments',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id')
      .references(() => restaurants.id, { onDelete: 'cascade' })
      .notNull(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    tableId: integer('table_id').references(() => tables.id, { onDelete: 'set null' }),
    amountPaise: integer('amount_paise').notNull(),
    method: text('method').notNull().default('UPI'),
    status: text('status').notNull().default('COMPLETED'),
    processedByUserId: integer('processed_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    paidAt: timestamp('paid_at').defaultNow().notNull(),
  },
  (table) => [
    index('payments_rest_idx').on(table.restaurantId),
    index('payments_order_idx').on(table.orderId),
  ],
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').references(() => restaurants.id, {
      onDelete: 'cascade',
    }),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    actorName: text('actor_name').notNull(),
    actorRole: text('actor_role').notNull(),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    details: text('details').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_rest_idx').on(table.restaurantId)],
);

export const restaurantsRelations = relations(restaurants, ({ many }) => ({
  members: many(restaurantMembers),
  tables: many(tables),
  menuCategories: many(menuCategories),
  menuItems: many(menuItems),
  orders: many(orders),
  reservations: many(reservations),
  serviceRequests: many(serviceRequests),
  notifications: many(notifications),
  payments: many(payments),
  auditLogs: many(auditLogs),
}));

export const usersRelations = relations(users, ({ many }) => ({
  memberships: many(restaurantMembers),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  permissions: many(permissions),
}));

export const restaurantMembersRelations = relations(restaurantMembers, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [restaurantMembers.restaurantId],
    references: [restaurants.id],
  }),
  user: one(users, {
    fields: [restaurantMembers.userId],
    references: [users.id],
  }),
  role: one(roles, {
    fields: [restaurantMembers.roleId],
    references: [roles.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  restaurant: one(restaurants, {
    fields: [orders.restaurantId],
    references: [restaurants.id],
  }),
  table: one(tables, {
    fields: [orders.tableId],
    references: [tables.id],
  }),
  items: many(orderItems),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  menuItem: one(menuItems, {
    fields: [orderItems.menuItemId],
    references: [menuItems.id],
  }),
}));
