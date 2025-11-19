"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function ClearAuthPage() {
  const router = useRouter()

  useEffect(() => {
    const clearAndRedirect = async () => {
      try {
        // Llamar al logout para borrar la cookie del servidor
        await fetch("/api/auth/logout", { method: "POST" })
        
        // Esperar un segundo y redirigir a login
        setTimeout(() => {
          router.push("/views/login")
        }, 1000)
      } catch (error) {
        console.error("Error clearing auth:", error)
        router.push("/views/login")
      }
    }

    clearAndRedirect()
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Limpiando sesión...</h1>
        <p className="text-muted-foreground">Por favor espera un momento.</p>
      </div>
    </div>
  )
}
