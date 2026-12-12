import '@tanstack/react-start/server-only'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

// Lazy initialization to ensure env variables are loaded
let _db: ReturnType<typeof drizzle> | null = null

export const getDb = () => {
  if (_db) return _db

  // Server-only secret: read from process.env, never import.meta.env.
  // A VITE_-prefixed variable (or any import.meta.env read) is inlined into the
  // browser bundle at build time, which would publish the database password.
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  const pool = new Pool({
    connectionString,
  })

  _db = drizzle(pool, { schema })
  return _db
}

// Export a getter that initializes on first use
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    const dbInstance = getDb()
    return (dbInstance as any)[prop]
  },
})
