"use server"

import { getSql } from "./db"
import { hashPassword } from "./crypto"

let isInitialized = false

export async function initializeDatabase() {
  // Only initialize once per server instance
  if (isInitialized) {
    return { success: true }
  }

  try {
    const sql = getSql()

    console.log("[v0] Initializing database...")

    // Create tables if they don't exist
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'vendedor', 'cocina')),
        name TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        last_login TIMESTAMPTZ
      )
    `

    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price NUMERIC NOT NULL,
        image TEXT,
        available_toppings TEXT[] DEFAULT '{}',
        available_fruits TEXT[] DEFAULT '{}',
        available_sauces TEXT[] DEFAULT '{}',
        available_frituras TEXT[] DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `

    await sql`
      CREATE TABLE IF NOT EXISTS ingredients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        stock NUMERIC NOT NULL DEFAULT 0,
        unit TEXT NOT NULL,
        min_stock NUMERIC NOT NULL DEFAULT 0,
        track_stock BOOLEAN DEFAULT true,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `

    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        order_number TEXT NOT NULL,
        items JSONB NOT NULL,
        total NUMERIC NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('pending', 'preparing', 'ready', 'delivered')),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        completed_at TIMESTAMPTZ
      )
    `

    await sql`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        action TEXT NOT NULL,
        details JSONB,
        timestamp TIMESTAMPTZ DEFAULT NOW()
      )
    `

    // Check if admin user exists, if not create it
    const adminExists = await sql`
      SELECT COUNT(*) as count FROM users WHERE username = 'admin'
    `

    if (adminExists[0].count === "0") {
      const passwordHash = await hashPassword("admin123")
      await sql`
        INSERT INTO users (username, password_hash, role, name)
        VALUES ('admin', ${passwordHash}, 'admin', 'Administrador')
      `
      console.log("[v0] Default admin user created")
    }

    isInitialized = true
    console.log("[v0] Database initialized successfully")

    return { success: true }
  } catch (error) {
    console.error("[v0] Database initialization error:", error)
    return { success: false, error: String(error) }
  }
}
