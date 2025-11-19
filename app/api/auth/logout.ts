import { NextRequest, NextResponse } from "next/server"
import { SESSION_COOKIE_CONFIG } from "@/lib/session"

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    console.log("[Logout] Cerrando sesión...")

    // Crear la respuesta
    const response = NextResponse.json(
      {
        success: true,
        message: "Sesión cerrada exitosamente",
      },
      { status: 200 }
    )

    // Eliminar TODAS las cookies de sesión
    response.cookies.set({
      name: SESSION_COOKIE_CONFIG.name,
      value: "",
      maxAge: 0,
      path: "/",
    })

    // También eliminar la cookie antigua por si acaso
    response.cookies.set({
      name: "auth_token",
      value: "",
      maxAge: 0,
      path: "/",
    })

    console.log("[Logout] Sesión cerrada exitosamente")

    return response
  } catch (error) {
    console.error("Error en el endpoint de logout:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Error interno del servidor",
      },
      { status: 500 }
    )
  }
}
