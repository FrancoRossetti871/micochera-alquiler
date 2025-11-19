"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Redirigir directamente a /app (MobileApp maneja autenticación)
    router.push("/app")
  }, [router])

  return null
}
