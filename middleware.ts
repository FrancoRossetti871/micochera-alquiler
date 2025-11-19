import { NextRequest, NextResponse } from "next/server"
import { verifyToken, SESSION_COOKIE_CONFIG } from "@/lib/session"

// Rutas públicas que no requieren autenticación
const PUBLIC_ROUTES = ["/", "/app", "/mobile", "/api/health"]

// Rutas protegidas que requieren autenticación
const PROTECTED_ROUTES = [
  "/views/dashboard",
  "/views/garages",
  "/views/users",
  "/api/dashboard",
  "/api/users",
]

// Rutas que SOLO pueden acceder administradores (rol 1)
const ADMIN_ROUTES = [
  "/views/admin",
  "/api/admin/applications",
]

// Rutas que SOLO puede acceder el SuperAdmin
const SUPERADMIN_ROUTES = [
  "/api/admin/applications/approve",
  "/api/admin/applications/reject",
]

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Permitir acceso a rutas públicas
  if (PUBLIC_ROUTES.some((route) => pathname === route)) {
    return NextResponse.next()
  }

  // Permitir todos los endpoints de /api/auth (login, logout, me, etc)
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next()
  }

  // Obtener y verificar sesión una sola vez
  const sessionToken = request.cookies.get(SESSION_COOKIE_CONFIG.name)?.value
  console.log("[Middleware]", pathname, "- Token:", sessionToken ? "presente" : "NO PRESENTE")
  const session = sessionToken ? await verifyToken(sessionToken) : null
  console.log("[Middleware]", pathname, "- Sesión:", session ? `${session.email} (rol ${session.rolId})` : "NO VÁLIDA")

  // Permitir endpoint de aplicar como admin (cualquier usuario autenticado)
  if (pathname === "/api/admin/apply") {
    if (!session) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }
    return NextResponse.next()
  }

  // Verificar rutas de SOLO SUPERADMIN (aprobar/rechazar postulaciones)
  const isSuperAdminRoute = SUPERADMIN_ROUTES.some((route) => pathname.includes(route))
  if (isSuperAdminRoute) {
    if (!session) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }

    // Verificar que sea el SuperAdmin
    if (!session.isSuperAdmin || session.email !== "admin@micochera.com") {
      return NextResponse.json(
        { success: false, message: "Solo el SuperAdmin puede realizar esta acción" },
        { status: 403 }
      )
    }

    return NextResponse.next()
  }

  // Verificar rutas de ADMINISTRADOR (/views/admin/*, /api/admin/*)
  const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route))
  if (isAdminRoute) {
    if (!session) {
      // Redirigir a /app para login
      return NextResponse.redirect(new URL("/app", request.url))
    }

    // Solo rol 1 (Administrador) puede acceder
    if (session.rolId !== 1) {
      return NextResponse.redirect(new URL("/app?error=forbidden", request.url))
    }

    return NextResponse.next()
  }

  // Permitir todos los demás endpoints de /api (countries, provinces, cities, zones, garages, health)
  if (pathname.startsWith("/api/")) {
    return NextResponse.next()
  }

  // Verificar si es una ruta protegida
  const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route))

  if (isProtectedRoute) {
    if (!session) {
      // Si no hay sesión válida, redirigir a /app (que mostrará login)
      return NextResponse.redirect(new URL("/app", request.url))
    }
  }

  // Para todas las demás rutas, permitir acceso
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Matchear todas las rutas excepto:
     * - _next/static (archivos estáticos)
     * - _next/image (optimización de imágenes)
     * - favicon.ico (archivo favicon)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
}
