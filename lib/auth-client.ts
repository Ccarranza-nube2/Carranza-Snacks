import type { Session, User } from "@/types"

export function getCurrentSession(): Session | null {
  if (typeof window === "undefined") return null

  const stored = localStorage.getItem("pos_session")
  if (!stored) return null

  const session: Session = JSON.parse(stored)

  if (Date.now() > session.expiresAt) {
    localStorage.removeItem("pos_session")
    return null
  }

  return session
}

export function getCurrentUser(): User | null {
  const session = getCurrentSession()
  return session?.user || null
}

export function saveSession(session: Session): void {
  localStorage.setItem("pos_session", JSON.stringify(session))
}

export function logout(): void {
  localStorage.removeItem("pos_session")
}

export function clearSession(): void {
  localStorage.removeItem("pos_session")
}
