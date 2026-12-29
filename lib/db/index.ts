import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

const globalForDb = globalThis as unknown as { bookingPool?: Pool }

// Reuse one pool across dev hot reloads so we never leak connections.
export const pool = globalForDb.bookingPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })

if (process.env.NODE_ENV !== 'production') globalForDb.bookingPool = pool

export const db = drizzle(pool)
