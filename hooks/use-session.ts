/**
 * Hook de React para gestionar la sesión del usuario
 * Proporciona estado global de autenticación y métodos para login/logout
 */

"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  rol: string
  rolId: number
  rolNombre: string
  nombre: string
  apellido: string
  telefono?: string
  isSuperAdmin: boolean
}

interface SessionContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Función para verificar la sesión actual
  const refreshSession = async () => {
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
      })

      if (res.ok) {
        const data = await res.json()
        if (data.success && data.user) {
          setUser(data.user)
        } else {
          setUser(null)
        }
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error("[useSession] Error al verificar sesión:", error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  // Verificar sesión al montar el componente
  useEffect(() => {
    refreshSession()
  }, [])

  // Función de login
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      })

      const data = await res.json()

      if (data.success && data.user) {
        setUser(data.user)
        return { success: true }
      } else {
        return { success: false, message: data.message || "Error al iniciar sesión" }
      }
    } catch (error) {
      console.error("[useSession] Error en login:", error)
      return { success: false, message: "Error de conexión" }
    }
  }

  // Función de logout
  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      })

      setUser(null)
      router.push("/mobile")
    } catch (error) {
      console.error("[useSession] Error en logout:", error)
    }
  }

  const value: SessionContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshSession,
  }

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

/**
 * Hook para acceder a la sesión del usuario
 * Debe usarse dentro de un SessionProvider
 */
export function useSession() {
  const context = useContext(SessionContext)

  if (context === undefined) {
    throw new Error("useSession debe usarse dentro de un SessionProvider")
  }

  return context
}

/**
 * HOC para proteger páginas que requieren autenticación
 */
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, loading } = useSession()
    const router = useRouter()

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        router.push("/mobile")
      }
    }, [isAuthenticated, loading, router])

    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!isAuthenticated) {
      return null
    }

    return <Component {...props} />
  }
}

/**
 * HOC para proteger páginas que requieren rol de administrador
 */
export function withAdminAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AdminAuthenticatedComponent(props: P) {
    const { user, isAuthenticated, loading } = useSession()
    const router = useRouter()

    useEffect(() => {
      if (!loading) {
        if (!isAuthenticated) {
          router.push("/mobile")
        } else if (user && user.rolId !== 1) {
          router.push("/mobile?error=forbidden")
        }
      }
    }, [isAuthenticated, loading, user, router])

    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!isAuthenticated || !user || user.rolId !== 1) {
      return null
    }

    return <Component {...props} />
  }
}

/**
 * HOC para proteger páginas que requieren ser SuperAdmin
 */
export function withSuperAdminAuth<P extends object>(Component: React.ComponentType<P>) {
  return function SuperAdminAuthenticatedComponent(props: P) {
    const { user, isAuthenticated, loading } = useSession()
    const router = useRouter()

    useEffect(() => {
      if (!loading) {
        if (!isAuthenticated) {
          router.push("/mobile")
        } else if (user && !user.isSuperAdmin) {
          router.push("/mobile?error=forbidden")
        }
      }
    }, [isAuthenticated, loading, user, router])

    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!isAuthenticated || !user || !user.isSuperAdmin) {
      return null
    }

    return <Component {...props} />
  }
}
