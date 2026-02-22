// Encryption utilities for sensitive data
export class CryptoUtils {
  // Check if crypto.subtle is available
  private static isCryptoAvailable(): boolean {
    return typeof window !== "undefined" && window.crypto && window.crypto.subtle !== undefined
  }

  // Fallback simple hash function (for when crypto.subtle is not available)
  private static simpleHash(text: string): string {
    let hash = 0
    const str = text + "SALT_KEY_2024"
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16).padStart(16, "0")
  }

  // Simple hash function for passwords - SYNCHRONOUS
  static hashPassword(password: string): string {
    return this.simpleHash(password)
  }

  // Verify password against hash - SYNCHRONOUS
  static verifyPassword(password: string, hash: string): boolean {
    const passwordHash = this.hashPassword(password)
    return passwordHash === hash
  }

  // Generate secure random token
  static generateToken(): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("")
  }

  // Encrypt sensitive data
  static encrypt(data: string, key: string): string {
    // Simple XOR encryption (for demo - in production use Web Crypto API)
    let result = ""
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length))
    }
    return btoa(result)
  }

  // Decrypt sensitive data
  static decrypt(encryptedData: string, key: string): string {
    const data = atob(encryptedData)
    let result = ""
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length))
    }
    return result
  }
}

export const hashPassword = (password: string) => CryptoUtils.hashPassword(password)
export const verifyPassword = (password: string, hash: string) => CryptoUtils.verifyPassword(password, hash)
export const generateToken = () => CryptoUtils.generateToken()
export const encrypt = (data: string, key: string) => CryptoUtils.encrypt(data, key)
export const decrypt = (encryptedData: string, key: string) => CryptoUtils.decrypt(encryptedData, key)
