import { NextRequest, NextResponse } from "next/server"

interface User {
  id: string
  email: string
  rol: string
}

interface MeResponse {
  success: boolean
  user?: User
  message?: string
}

/**
 * Endpoint GET para obtener la información del usuario autenticado
 * Lee la cookie auth_token establecida al hacer login
 */
export async function GET(request: NextRequest): Promise<NextResponse<MeResponse>> {
  try {
    // Obtener el token de las cookies
    const token = request.cookies.get("auth_token")?.value

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "No autenticado",
        } as MeResponse,
        { status: 401 }
      )
    }

    try {
      // Parsear el token JSON
      const user = JSON.parse(token) as User

      return NextResponse.json(
        {
          success: true,
          user,
        } as MeResponse,
        { status: 200 }
      )
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Token inválido",
        } as MeResponse,
        { status: 401 }
      )
    }
  } catch (error) {
    console.error("Error en el endpoint /me:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Error interno del servidor",
      } as MeResponse,
      { status: 500 }
    )
  }
}
