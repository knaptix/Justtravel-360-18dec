import { date, integer, numeric, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  reference: text('reference').notNull().unique(),
  email: text('email').notNull(),
  travellerName: text('traveller_name').notNull(),
  phone: text('phone'),
  tripSlug: text('trip_slug'),
  departureSlug: text('departure_slug'),
  tripTitle: text('trip_title').notNull(),
  packageName: text('package_name'),
  destination: text('destination').notNull(),
  travelDate: date('travel_date'),
  duration: text('duration'),
  travellers: integer('travellers').notNull().default(1),
  status: text('status').notNull().default('confirmed'),
  pricePerPerson: numeric('price_per_person', { precision: 12, scale: 2 }),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }),
  advanceAmount: numeric('advance_amount', { precision: 12, scale: 2 }).notNull().default('2999'),
  paidAmount: numeric('paid_amount', { precision: 12, scale: 2 }).notNull().default('0'),
  currency: text('currency').notNull().default('INR'),
  paymentStatus: text('payment_status').notNull().default('awaiting_payment'),
  paymentProvider: text('payment_provider'),
  paymentOrderId: text('payment_order_id'),
  bookingSource: text('booking_source').notNull().default('team'),
  balanceDueDate: date('balance_due_date'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  bookingId: uuid('booking_id')
    .notNull()
    .references(() => bookings.id, { onDelete: 'cascade' }),
  provider: text('provider').notNull(),
  providerOrderId: text('provider_order_id'),
  providerPaymentId: text('provider_payment_id'),
  purpose: text('purpose').notNull().default('advance'),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('INR'),
  status: text('status').notNull().default('pending'),
  method: text('method'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type BookingRow = typeof bookings.$inferSelect
export type NewBooking = typeof bookings.$inferInsert
export type PaymentRow = typeof payments.$inferSelect
export type NewPayment = typeof payments.$inferInsert
