import { date, integer, numeric, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  reference: text('reference').notNull().unique(),
  email: text('email').notNull(),
  travellerName: text('traveller_name').notNull(),
  phone: text('phone'),
  tripSlug: text('trip_slug'),
  tripTitle: text('trip_title').notNull(),
  destination: text('destination').notNull(),
  travelDate: date('travel_date'),
  duration: text('duration'),
  travellers: integer('travellers').notNull().default(1),
  status: text('status').notNull().default('confirmed'),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }),
  paidAmount: numeric('paid_amount', { precision: 12, scale: 2 }).notNull().default('0'),
  balanceDueDate: date('balance_due_date'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export type BookingRow = typeof bookings.$inferSelect
export type NewBooking = typeof bookings.$inferInsert
