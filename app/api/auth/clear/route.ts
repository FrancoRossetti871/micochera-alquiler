import { NextRequest, NextResponse } from "next/server"

/**
 * Endpoint temporal para limpiar cookies antiguas
 * Útil después de cambios en el sistema de autenticación
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  console.log("[Clear Auth] Limpiando cookies antiguas...")

  const response = NextResponse.json(
    {
      success: true,
      message: "Cookies limpiadas correctamente",
    },
    { status: 200 }
  )

  // Eliminar cookie antigua
  response.cookies.set({
    name: "auth_token",
    value: "",
    maxAge: 0,
    path: "/",
  })

  // Eliminar cookie nueva por si acaso
  response.cookies.set({
    name: "session_micochera",
    value: "",
    maxAge: 0,
    path: "/",
  })

  console.log("[Clear Auth] Cookies eliminadas")

  return response
}
