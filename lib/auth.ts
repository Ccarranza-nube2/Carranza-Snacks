"use client"

import { hashPassword, verifyPassword } from "@/lib/crypto"
import { saveSession } from "@/lib/auth-client"
import type { User, Session, AuditLog } from "@/types"

// Storage keys
const USERS_KEY = "users"
const AUDIT_LOGS_KEY = "audit_logs"

// Initialize default admin user
function initializeDefaultAdmin() {
  if (typeof window === "undefined") return

  const users = getUsers()
  const adminIndex = users.findIndex((u) => u.username === "admin")
  const correctHash = hashPassword("admin123")

  if (adminIndex === -1) {
    const defaultAdmin: User = {
      id: crypto.randomUUID(),
      username: "admin",
      passwordHash: correctHash,
      role: "admin",
      name: "Administrador",
      createdAt: new Date().toISOString(),
    }
    users.push(defaultAdmin)
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } else if (typeof users[adminIndex].passwordHash !== "string" || users[adminIndex].passwordHash.includes("object")) {
    // Fix corrupted hash from previous async bug
    users[adminIndex].passwordHash = correctHash
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }
}

export function getUsers(): User[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(USERS_KEY)
  return data ? JSON.parse(data) : []
}

// Save users to localStorage
function saveUsers(users: User[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Get audit logs
function fetchAuditLogs(): AuditLog[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(AUDIT_LOGS_KEY)
  return data ? JSON.parse(data) : []
}

export function getAuditLogs(): AuditLog[] {
  return fetchAuditLogs()
}

// Add audit log
export function addAuditLog(userId: string | undefined, action: string, details: any) {
  if (typeof window === "undefined") return
  const logs = fetchAuditLogs()
  const log: AuditLog = {
    id: crypto.randomUUID(),
    userId,
    action,
    details,
    timestamp: new Date().toISOString(),
  }
  logs.unshift(log)
  // Keep only last 100 logs
  if (logs.length > 100) logs.length = 100
  localStorage.setItem(AUDIT_LOGS_KEY, JSON.stringify(logs))
}

// Initialize on load
if (typeof window !== "undefined") {
  initializeDefaultAdmin()
}

export function login(username: string, password: string): Session {
  const users = getUsers()
  const user = users.find((u) => u.username === username)

  if (!user) {
    throw new Error("Usuario o contrasena incorrectos")
  }

  const isValid = verifyPassword(password, user.passwordHash)

  if (!isValid) {
    throw new Error("Usuario o contrasena incorrectos")
  }

  // Update last login
  user.lastLogin = new Date().toISOString()
  saveUsers(users)

  // Create session
  const session: Session = {
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
    },
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  }

  saveSession(session)

  // Log audit
  addAuditLog(user.id, "login", { username })

  return session
}

export function createUser(username: string, password: string, role: string, name?: string): User {
  const users = getUsers()

  // Check if user exists
  if (users.some((u) => u.username === username)) {
    throw new Error("El usuario ya existe")
  }

  // Create user
  const user: User = {
    id: crypto.randomUUID(),
    username,
    passwordHash: hashPassword(password),
    role,
    name: name || username,
    createdAt: new Date().toISOString(),
  }

  users.push(user)
  saveUsers(users)

  // Log audit
  addAuditLog(user.id, "create_user", { username, role })

  return user
}

export function updateUser(id: string, updates: Partial<User>): void {
  const users = getUsers()
  const userIndex = users.findIndex((u) => u.id === id)

  if (userIndex === -1) {
    throw new Error("Usuario no encontrado")
  }

  const user = users[userIndex]

  if (updates.name) user.name = updates.name
  if (updates.role) user.role = updates.role
  if (updates.passwordHash) {
    user.passwordHash = hashPassword(updates.passwordHash)
  }

  saveUsers(users)

  // Log audit
  addAuditLog(id, "update_user", updates)
}

export function deleteUser(id: string): void {
  const users = getUsers()
  const filteredUsers = users.filter((u) => u.id !== id)

  if (filteredUsers.length === users.length) {
    throw new Error("Usuario no encontrado")
  }

  saveUsers(filteredUsers)

  // Log audit
  addAuditLog(id, "delete_user", { id })
}

export function getAllUsers(): User[] {
  return getUsers()
}

export function resetUserPassword(userId: string, newPassword: string): void {
  const users = getUsers()
  const user = users.find((u) => u.id === userId)

  if (!user) {
    throw new Error("Usuario no encontrado")
  }

  user.passwordHash = hashPassword(newPassword)
  saveUsers(users)

  // Log audit
  addAuditLog(userId, "reset_password", { userId })
}

export function fetchAllAuditLogs(): AuditLog[] {
  return fetchAuditLogs()
}

export function emergencyAdminReset(): void {
  const users = getUsers()
  const admin = users.find((u) => u.username === "admin")

  if (admin) {
    admin.passwordHash = hashPassword("admin123")
    saveUsers(users)

    // Log audit
    addAuditLog(undefined, "emergency_reset_admin", { timestamp: new Date() })
  }
}
