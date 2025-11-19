import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"

interface RejectRequest {
  comentario: string
}

interface RejectResponse {
  success: boolean
  message: string
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse<RejectResponse>> {
  try {
    const idPostulacion = parseInt(params.id)
    console.log("[API Admin Reject] Rechazando postulación ID:", idPostulacion)

    // Verificar autenticación
    const authCookie = request.cookies.get("auth_token")
    if (!authCookie) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(authCookie.value)
    const idEvaluador = parseInt(userData.id)
    
    // Verificar que sea SuperAdmin
    const pool = await getConnection()
    const userCheck = await pool
      .request()
      .input("idUsuario", sql.Int, idEvaluador)
      .query(`
        SELECT u.idRol, u.email
        FROM Usuario u
        WHERE u.idUsuario = @idUsuario
      `)
    
    if (userCheck.recordset.length === 0) {
      return NextResponse.json(
        { success: false, message: "Usuario no encontrado" },
        { status: 404 }
      )
    }
    
    const user = userCheck.recordset[0]
    const isSuperAdmin = user.email === 'admin@micochera.com' && user.idRol === 1

    // SOLO EL SUPERADMIN puede rechazar postulaciones
    if (!isSuperAdmin) {
      return NextResponse.json(
        { success: false, message: "Solo el SuperAdmin puede rechazar postulaciones de administrador" },
        { status: 403 }
      )
    }
    
    console.log("[API Admin Reject] SuperAdmin autorizado:", user.email)

    const body: RejectRequest = await request.json()
    const { comentario } = body

    if (!comentario || comentario.trim().length < 10) {
      return NextResponse.json(
        { success: false, message: "Debes proporcionar un motivo de rechazo (mínimo 10 caracteres)" },
        { status: 400 }
      )
    }

    // Verificar que la postulación existe y está pendiente
    const postulacionCheck = await pool
      .request()
      .input("idPostulacion", sql.Int, idPostulacion)
      .query(`
        SELECT idPostulacion, estado 
        FROM [PostulacionAdministrador] 
        WHERE idPostulacion = @idPostulacion
      `)

    if (postulacionCheck.recordset.length === 0) {
      return NextResponse.json(
        { success: false, message: "Postulación no encontrada" },
        { status: 404 }
      )
    }

    const postulacion = postulacionCheck.recordset[0]

    if (postulacion.estado !== "Pendiente") {
      return NextResponse.json(
        { success: false, message: `Esta postulación ya fue ${postulacion.estado.toLowerCase()}` },
        { status: 400 }
      )
    }

    console.log("[API Admin Reject] Actualizando estado...")

    // Actualizar estado de la postulación a Rechazada
    await pool
      .request()
      .input("idPostulacion", sql.Int, idPostulacion)
      .input("comentario", sql.NVarChar, comentario.trim())
      .input("idEvaluador", sql.Int, idEvaluador)
      .query(`
        UPDATE [PostulacionAdministrador]
        SET 
          estado = 'Rechazada',
          comentarioEvaluador = @comentario,
          fechaEvaluacion = GETDATE(),
          idEvaluador = @idEvaluador
        WHERE idPostulacion = @idPostulacion
      `)

    console.log("[API Admin Reject] ✅ Postulación rechazada")

    return NextResponse.json(
      {
        success: true,
        message: "Postulación rechazada. El usuario ha sido notificado.",
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("[API Admin Reject] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al rechazar la postulación",
      },
      { status: 500 }
    )
  }
}
