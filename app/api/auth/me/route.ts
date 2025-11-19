import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"
import { verifyToken, SESSION_COOKIE_CONFIG } from "@/lib/session"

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
    // Obtener el token de sesión de las cookies
    const sessionToken = request.cookies.get(SESSION_COOKIE_CONFIG.name)?.value
    console.log("[Auth/Me] Token:", sessionToken ? "presente" : "NO PRESENTE")

    if (!sessionToken) {
      console.log("[Auth/Me] Retornando 401 - No autenticado")
      return NextResponse.json(
        {
          success: false,
          message: "No autenticado",
        } as MeResponse,
        { status: 401 }
      )
    }

    // Verificar y decodificar el token
    const session = await verifyToken(sessionToken)

    if (!session) {
      console.log("[Auth/Me] Token inválido o expirado")
      
      // Eliminar cookie inválida
      const response = NextResponse.json(
        {
          success: false,
          message: "Sesión inválida o expirada",
        } as MeResponse,
        { status: 401 }
      )
      
      response.cookies.set({
        name: SESSION_COOKIE_CONFIG.name,
        value: "",
        maxAge: 0,
      })
      
      return response
    }

    console.log("[Auth/Me] Sesión válida:", session.email, "-", session.nombre)

    // Retornar datos de la sesión
    const user: User = {
      id: session.idUsuario,
      email: session.email,
      rol: session.rol,
      rolId: session.rolId,
      rolNombre: session.rolNombre,
      nombre: session.nombre,
      apellido: session.apellido,
      telefono: session.telefono,
      isSuperAdmin: session.isSuperAdmin,
    }

    return NextResponse.json(
      {
        success: true,
        user,
      } as MeResponse,
      { status: 200 }
    )
  } catch (error) {
    console.error("[Auth/Me] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error interno del servidor",
      } as MeResponse,
      { status: 500 }
    )
  }
}
