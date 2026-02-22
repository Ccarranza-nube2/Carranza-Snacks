"use server"

import { neon } from "@neondatabase/serverless"

let _sql: ReturnType<typeof neon> | null = null

export function getSql() {
  if (!_sql) {
    const connectionString =
      process.env.NEON_DATABASE_URL ||
      process.env.NEON_DATABASE_URL ||
      process.env.NEON_POSTGRES_URL ||
      process.env.POSTGRES_URL

    if (!connectionString) {
      console.error(
        "[v0] Available env vars:",
        Object.keys(process.env).filter((k) => k.includes("NEON") || k.includes("DATABASE") || k.includes("POSTGRES")),
      )
      throw new Error(
        "No database connection string found. Tried: DATABASE_URL, NEON_DATABASE_URL, NEON_POSTGRES_URL, POSTGRES_URL",
      )
    }

    console.log("[v0] Connecting to Neon database...")
    _sql = neon(connectionString)
  }
  return _sql
}

// Helper to execute queries safely
export async function query<T = any>(sqlQuery: string, params: any[] = []): Promise<T[]> {
  try {
    const sql = getSql()
    const result = await sql(sqlQuery, params)
    return result as T[]
  } catch (error) {
    console.error("[v0] Database query error:", error)
    throw error
  }
}
