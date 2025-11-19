import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    console.log("[Auth/Logout] Cerrando sesión...")
    const tokenBefore = request.cookies.get("auth_token")?.value
    console.log("[Auth/Logout] Token antes:", tokenBefore ? "presente" : "NO PRESENTE")
    
    // Crear la respuesta
    const response = NextResponse.json(
      {
        success: true,
        message: "Sesión cerrada exitosamente",
      },
      { status: 200 }
    )

    // Eliminar la cookie de sesión
    response.cookies.set({
      name: "auth_token",
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0, // Expira inmediatamente
    })
    
    console.log("[Auth/Logout] Cookie borrada")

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
