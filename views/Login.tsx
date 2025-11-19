"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { loginAPI } from "@/lib/auth-client"
import { Car, Shield, Users } from "lucide-react"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // Limpiar cookie de autenticación solo si está autenticado (cuando navegas a login)
  useEffect(() => {
    const checkAndLogout = async () => {
      try {
        const authRes = await fetch("/api/auth/me", { credentials: "include" })
        // Solo si está autenticado, hacer logout
        if (authRes.status === 200) {
          await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
        }
      } catch (error) {
        console.log("Error al verificar sesión:", error)
      }
    }
    checkAndLogout()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    // Validación básica
    if (!email || !password) {
      setError("Por favor, complete todos los campos")
      return
    }

    setIsLoading(true)

    try {
      console.log("[Login] Intentando login con:", { email })
      const result = await loginAPI({ email, password })
      console.log("[Login] Resultado:", result)

      if (result.success) {
        setSuccess("¡Inicio de sesión exitoso! Redirigiendo...")
        // Redirigir inmediatamente, sin esperar
        setTimeout(() => {
          router.push("/app")
        }, 800)
      } else {
        setError(result.message || "Error al iniciar sesión")
      }
    } catch (err) {
      setError("Error de conexión. Intente nuevamente.")
      console.error("[Login] Error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Car className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-foreground">MiCochera</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm">
                Iniciar Sesión
              </Button>
              <Button size="sm">Registrarse</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Features */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">Encuentra tu cochera ideal</h1>
              <p className="text-xl text-muted-foreground text-pretty">
                Conectamos propietarios de cocheras con conductores que necesitan estacionar de forma segura y
                confiable.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Verificación de identidad</h3>
                  <p className="text-muted-foreground">
                    Todos los usuarios pasan por un proceso de validación con DNI y reconocimiento facial.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Sistema de reputación</h3>
                  <p className="text-muted-foreground">
                    Califica y sé calificado para construir una comunidad de confianza.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Car className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Pagos seguros</h3>
                  <p className="text-muted-foreground">
                    Transacciones protegidas con retención hasta completar la reserva.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="flex justify-center">
            <Card className="w-full max-w-md">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
                <CardDescription>Ingresa tus credenciales para acceder a tu cuenta</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium text-foreground">
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Ingresa tu email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium text-foreground">
                      Contraseña
                    </label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Ingresa tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full"
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="border-green-200 bg-green-50 text-green-800">
                      <AlertDescription>{success}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
                  </Button>

                  <div className="text-center text-sm text-muted-foreground">
                    ¿No tienes cuenta?{" "}
                    <Button variant="link" className="p-0 h-auto font-medium">
                      Regístrate aquí
                    </Button>
                  </div>
                </form>

                <div className="mt-6 pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground text-center">
                    Para pruebas: usuario "admin", contraseña "1234"
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
