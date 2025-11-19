/**
 * Sistema de gestión de sesiones con tokens firmados
 * Usa Web Crypto API compatible con Edge Runtime de Next.js
 */

// Configuración
const SECRET_KEY = process.env.SESSION_SECRET || "micochera-secret-key-change-in-production-2024"
const TOKEN_EXPIRATION = 60 * 60 * 24 * 7 // 7 días en segundos

export interface SessionPayload {
  idUsuario: string
  email: string
  rol: string
  rolId: number
  rolNombre: string
  isSuperAdmin: boolean
  nombre: string
  apellido: string
  telefono?: string
  exp: number // timestamp de expiración
}

/**
 * Convierte string a Uint8Array
 */
function stringToUint8Array(str: string): Uint8Array {
  return new TextEncoder().encode(str)
}

/**
 * Convierte Uint8Array a base64url
 */
function uint8ArrayToBase64Url(buffer: Uint8Array): string {
  const base64 = btoa(String.fromCharCode(...buffer))
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")
}

/**
 * Convierte base64url a Uint8Array
 */
function base64UrlToUint8Array(base64url: string): Uint8Array {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/")
  const padding = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4))
  const binaryString = atob(base64 + padding)
  return Uint8Array.from(binaryString, (char) => char.charCodeAt(0))
}

/**
 * Firma un token de sesión usando HMAC-SHA256 con Web Crypto API
 * @param payload - Datos del usuario a incluir en el token
 * @param expiresIn - Duración en segundos (default: 7 días). Para sesión temporal, usar un valor grande pero el token expirará con la cookie
 */
export async function signToken(payload: Omit<SessionPayload, "exp">, expiresIn: number = TOKEN_EXPIRATION): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + expiresIn
  
  const fullPayload: SessionPayload = {
    ...payload,
    exp,
  }

  const payloadString = JSON.stringify(fullPayload)
  const payloadBytes = stringToUint8Array(payloadString)
  const payloadBase64 = uint8ArrayToBase64Url(payloadBytes)
  
  // Crear firma HMAC con Web Crypto API
  const keyData = stringToUint8Array(SECRET_KEY)
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    stringToUint8Array(payloadBase64)
  )
  
  const signature = uint8ArrayToBase64Url(new Uint8Array(signatureBuffer))
  
  // Token = payload.signature
  return `${payloadBase64}.${signature}`
}

/**
 * Verifica y decodifica un token de sesión usando Web Crypto API
 * Retorna null si el token es inválido o ha expirado
 */
export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const [payloadBase64, signature] = token.split(".")
    
    if (!payloadBase64 || !signature) {
      return null
    }

    // Verificar firma con Web Crypto API
    const keyData = stringToUint8Array(SECRET_KEY)
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    )
    
    const expectedSignatureBuffer = await crypto.subtle.sign(
      "HMAC",
      cryptoKey,
      stringToUint8Array(payloadBase64)
    )
    
    const expectedSignature = uint8ArrayToBase64Url(new Uint8Array(expectedSignatureBuffer))
    
    if (signature !== expectedSignature) {
      console.warn("[Session] Token signature invalid")
      return null
    }

    // Decodificar payload
    const payloadBytes = base64UrlToUint8Array(payloadBase64)
    const payloadString = new TextDecoder().decode(payloadBytes)
    const payload: SessionPayload = JSON.parse(payloadString)
    
    // Verificar expiración
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp < now) {
      console.warn("[Session] Token expired")
      return null
    }

    return payload
  } catch (error) {
    console.error("[Session] Error verifying token:", error)
    return null
  }
}

/**
 * Configuración estándar de cookies de sesión
 */
export const SESSION_COOKIE_CONFIG = {
  name: "session_micochera",
  maxAge: TOKEN_EXPIRATION,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
}

/**
 * Obtiene el token de sesión desde las cookies
 */
export function getSessionToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null
  
  const cookies = cookieHeader.split(";").map((c) => c.trim())
  const sessionCookie = cookies.find((c) => c.startsWith(`${SESSION_COOKIE_CONFIG.name}=`))
  
  if (!sessionCookie) return null
  
  return sessionCookie.split("=")[1]
}

/**
 * Valida si una sesión corresponde al SuperAdmin
 */
export function isSuperAdmin(session: SessionPayload): boolean {
  return session.email === "admin@micochera.com" && session.rolId === 1
}
