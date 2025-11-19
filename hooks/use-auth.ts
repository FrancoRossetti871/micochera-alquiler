import { useEffect, useState } from "react"

export interface User {
  id: string
  email: string
  rol: string
}

/**
 * Hook personalizado para obtener la información del usuario autenticado
 * Llama al endpoint /api/auth/me que devuelve los datos de la sesión actual
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include", // Incluir cookies
        })

        if (response.ok) {
          const data = await response.json()
          if (data.success && data.user) {
            setUser(data.user)
          }
        } else {
          setUser(null)
        }
      } catch (err) {
        console.error("Error al obtener usuario:", err)
        setError(err instanceof Error ? err.message : "Error desconocido")
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUser()
  }, [])

  return { user, isLoading, error }
}
