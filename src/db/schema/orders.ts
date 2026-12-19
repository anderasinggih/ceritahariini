import {
    bigint,
    index,
    int,
    json,
    mysqlEnum,
    mysqlTable,
    text,
    timestamp,
    varchar,
} from 'drizzle-orm/mysql-core';
import { users } from './auth';
import { packages, promos } from './catalog';
import { invitations } from './invitations';

export const orders = mysqlTable(
    'orders',
    {
        id: int('id').primaryKey().autoincrement(),
        orderCode: varchar('order_code', { length: 40 }).notNull().unique(),
        userId: int('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        invitationId: int('invitation_id')
            .notNull()
            .references(() => invitations.id, { onDelete: 'cascade' }),
        packageId: int('package_id').references(() => packages.id, { onDelete: 'set null' }),
        promoId: int('promo_id').references(() => promos.id, { onDelete: 'set null' }),
        baseAmount: bigint('base_amount', { mode: 'number' }).notNull(),
        discountAmount: bigint('discount_amount', { mode: 'number' }).notNull().default(0),
        uniqueCode: int('unique_code').notNull().default(0),
        totalAmount: bigint('total_amount', { mode: 'number' }).notNull(),
        selectedOptionsJson: json('selected_options_json').$type<string[] | null>(),
        qrisDynamicPayload: text('qris_dynamic_payload').notNull(),
        status: mysqlEnum('status', ['unpaid', 'pending_verification', 'paid', 'rejected', 'expired'])
            .notNull()
            .default('unpaid'),
        expiresAt: timestamp('expires_at').notNull(),
        paidAt: timestamp('paid_at'),
        verifiedBy: int('verified_by').references(() => users.id, { onDelete: 'set null' }),
        rejectionReason: varchar('rejection_reason', { length: 255 }),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
    },
    (t) => [
        index('orders_user_idx').on(t.userId),
        index('orders_status_idx').on(t.status),
    ],
);

export const paymentConfirmations = mysqlTable(
    'payment_confirmations',
    {
        id: int('id').primaryKey().autoincrement(),
        orderId: int('order_id')
            .notNull()
            .references(() => orders.id, { onDelete: 'cascade' }),
        payerName: varchar('payer_name', { length: 120 }).notNull(),
        transferAmount: bigint('transfer_amount', { mode: 'number' }).notNull(),
        proofImagePath: varchar('proof_image_path', { length: 255 }).notNull(),
        note: varchar('note', { length: 255 }),
        submittedAt: timestamp('submitted_at').notNull().defaultNow(),
    },
    (t) => [index('payment_confirmations_order_idx').on(t.orderId)],
);
