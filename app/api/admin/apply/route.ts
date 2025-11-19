import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"
import bcrypt from "bcrypt"

interface ApplyRequest {
  experiencia: string
  motivacion: string
  cv: string // Base64 encoded PDF
  nombreArchivo: string
  tamañoArchivo: number
  email: string
  password: string
}

interface ApplyResponse {
  success: boolean
  message: string
  postulacion?: {
    id: number
    estado: string
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApplyResponse>> {
  try {
    console.log("[API Admin Apply] Solicitud recibida")

    // Verificar autenticación
    const authCookie = request.cookies.get("auth_token")
    if (!authCookie) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(authCookie.value)
    const idUsuario = parseInt(userData.id)

    console.log("[API Admin Apply] Usuario:", idUsuario)

    const body: ApplyRequest = await request.json()
    const { experiencia, motivacion, cv, nombreArchivo, tamañoArchivo, email, password } = body

    // Validaciones
    if (!experiencia || !motivacion) {
      return NextResponse.json(
        { success: false, message: "Experiencia y motivación son requeridas" },
        { status: 400 }
      )
    }

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email y contraseña son requeridos para verificar tu identidad" },
        { status: 400 }
      )
    }

    if (experiencia.length < 50) {
      return NextResponse.json(
        { success: false, message: "La experiencia debe tener al menos 50 caracteres" },
        { status: 400 }
      )
    }

    if (motivacion.length < 30) {
      return NextResponse.json(
        { success: false, message: "La motivación debe tener al menos 30 caracteres" },
        { status: 400 }
      )
    }

    console.log("[API Admin Apply] Conectando a BD...")
    const pool = await getConnection()

    // Verificar credenciales del usuario
    const userCheck = await pool
      .request()
      .input("idUsuario", sql.Int, idUsuario)
      .query("SELECT idRol, email, contraseñaHash FROM [Usuario] WHERE idUsuario = @idUsuario")

    if (userCheck.recordset.length === 0) {
      return NextResponse.json(
        { success: false, message: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    const user = userCheck.recordset[0]

    // Validar que el email coincida
    if (user.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { success: false, message: "El email no coincide con tu cuenta" },
        { status: 403 }
      )
    }

    // Validar la contraseña
    const passwordMatch = await bcrypt.compare(password, user.contraseñaHash)
    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, message: "La contraseña es incorrecta" },
        { status: 403 }
      )
    }

    if (user.idRol === 1) {
      return NextResponse.json(
        { success: false, message: "Ya eres administrador" },
        { status: 400 }
      )
    }

    // Verificar si ya tiene una postulación pendiente
    const existingApplication = await pool
      .request()
      .input("idUsuario", sql.Int, idUsuario)
      .query(`
        SELECT idPostulacion, estado 
        FROM [PostulacionAdministrador] 
        WHERE idUsuario = @idUsuario AND estado = 'Pendiente'
      `)

    if (existingApplication.recordset.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Ya tienes una postulación pendiente. Espera la evaluación.",
        },
        { status: 400 }
      )
    }

    // Convertir CV de Base64 a Buffer
    let cvBuffer = null
    if (cv) {
      try {
        cvBuffer = Buffer.from(cv, "base64")
      } catch (e) {
        return NextResponse.json(
          { success: false, message: "Formato de CV inválido" },
          { status: 400 }
        )
      }
    }

    console.log("[API Admin Apply] Creando postulación...")

    // Crear postulación
    const result = await pool
      .request()
      .input("idUsuario", sql.Int, idUsuario)
      .input("cv", sql.VarBinary, cvBuffer)
      .input("nombreArchivo", sql.NVarChar, nombreArchivo || null)
      .input("tamañoArchivo", sql.Int, tamañoArchivo || null)
      .input("experiencia", sql.NVarChar, experiencia.trim())
      .input("motivacion", sql.NVarChar, motivacion.trim())
      .query(`
        INSERT INTO [PostulacionAdministrador] 
        (idUsuario, cv, nombreArchivo, tamañoArchivo, experiencia, motivacion, estado, fechaPostulacion)
        OUTPUT INSERTED.idPostulacion
        VALUES (@idUsuario, @cv, @nombreArchivo, @tamañoArchivo, @experiencia, @motivacion, 'Pendiente', GETDATE())
      `)

    const idPostulacion = result.recordset[0].idPostulacion
    console.log("[API Admin Apply] ✅ Postulación creada con ID:", idPostulacion)

    return NextResponse.json(
      {
        success: true,
        message: "Postulación enviada exitosamente. Será revisada por un supervisor.",
        postulacion: {
          id: idPostulacion,
          estado: "Pendiente",
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("[API Admin Apply] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al enviar la postulación. Intente nuevamente.",
      },
      { status: 500 }
    )
  }
}
