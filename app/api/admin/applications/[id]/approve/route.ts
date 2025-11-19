import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"

interface ApproveRequest {
  comentario?: string
}

interface ApproveResponse {
  success: boolean
  message: string
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse<ApproveResponse>> {
  try {
    const idPostulacion = parseInt(params.id)
    console.log("[API Admin Approve] Aprobando postulación ID:", idPostulacion)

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

    // SOLO EL SUPERADMIN puede aprobar postulaciones
    if (!isSuperAdmin) {
      return NextResponse.json(
        { success: false, message: "Solo el SuperAdmin puede aprobar postulaciones de administrador" },
        { status: 403 }
      )
    }
    
    console.log("[API Admin Approve] SuperAdmin autorizado:", user.email)

    const body: ApproveRequest = await request.json()
    const { comentario } = body

    // Verificar que la postulación existe y está pendiente
    const postulacionCheck = await pool
      .request()
      .input("idPostulacion", sql.Int, idPostulacion)
      .query(`
        SELECT idPostulacion, idUsuario, estado 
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

    console.log("[API Admin Approve] Iniciando transacción...")
    const transaction = pool.transaction()
    await transaction.begin()

    try {
      // 1. Actualizar estado de la postulación
      await transaction
        .request()
        .input("idPostulacion", sql.Int, idPostulacion)
        .input("comentario", sql.NVarChar, comentario || "Postulación aprobada")
        .input("idEvaluador", sql.Int, idEvaluador)
        .query(`
          UPDATE [PostulacionAdministrador]
          SET 
            estado = 'Aprobada',
            comentarioEvaluador = @comentario,
            fechaEvaluacion = GETDATE(),
            idEvaluador = @idEvaluador
          WHERE idPostulacion = @idPostulacion
        `)

      // 2. Actualizar rol del usuario a Administrador (rol 1)
      await transaction
        .request()
        .input("idUsuario", sql.Int, postulacion.idUsuario)
        .query(`
          UPDATE [Usuario]
          SET idRol = 1
          WHERE idUsuario = @idUsuario
        `)

      await transaction.commit()
      console.log("[API Admin Approve] ✅ Postulación aprobada y usuario promovido a Administrador")

      return NextResponse.json(
        {
          success: true,
          message: "Postulación aprobada. El usuario ahora es Administrador.",
        },
        { status: 200 }
      )
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  } catch (error: any) {
    console.error("[API Admin Approve] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al aprobar la postulación",
      },
      { status: 500 }
    )
  }
}
