/**
 * Cliente API para autenticación
 * Maneja todas las llamadas a los endpoints de auth
 */

interface LoginCredentials {
  email: string
  password: string
}

interface User {
  id: string
  email: string
  rol: string
}

interface AuthResponse {
  success: boolean
  message: string
  user?: User
}

export async function loginAPI(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
      credentials: "include", // Incluir cookies
    })

    const data: AuthResponse = await response.json()

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Error en la autenticación",
      }
    }

    return data
  } catch (error) {
    console.error("Error en loginAPI:", error)
    return {
      success: false,
      message: "Error de conexión. Intente nuevamente.",
    }
  }
}

export async function logoutAPI(): Promise<AuthResponse> {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    })

    const data: AuthResponse = await response.json()
    return data
  } catch (error) {
    console.error("Error en logoutAPI:", error)
    return {
      success: false,
      message: "Error al cerrar sesión",
    }
  }
}
