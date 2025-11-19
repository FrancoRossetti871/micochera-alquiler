import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"

interface Application {
  idPostulacion: number
  idUsuario: number
  nombreUsuario: string
  apellidoUsuario: string
  emailUsuario: string
  fechaPostulacion: string
  experiencia: string
  motivacion: string
  estado: string
  comentarioEvaluador: string | null
  fechaEvaluacion: string | null
  nombreArchivo: string | null
  tamañoArchivo: number | null
  nombreEvaluador: string | null
}

interface ApplicationsResponse {
  success: boolean
  message?: string
  applications?: Application[]
  total?: number
}

export async function GET(request: NextRequest): Promise<NextResponse<ApplicationsResponse>> {
  try {
    console.log("[API Admin Applications] Solicitud recibida")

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
    
    // Verificar rol y si es SuperAdmin
    const pool = await getConnection()
    const userCheck = await pool
      .request()
      .input("idUsuario", sql.Int, idUsuario)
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

    // Solo administradores pueden ver postulaciones
    if (user.idRol !== 1) {
      return NextResponse.json(
        { success: false, message: "No tienes permisos para ver postulaciones" },
        { status: 403 }
      )
    }

    console.log("[API Admin Applications] Usuario autorizado:", user.email, "isSuperAdmin:", isSuperAdmin)

    // Obtener parámetros de query
    const { searchParams } = new URL(request.url)
    const estado = searchParams.get("estado") // Pendiente, Aprobada, Rechazada
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = parseInt(searchParams.get("offset") || "0")

    // Construir query con filtros
    let whereClause = "WHERE 1=1"
    const params: any = {}

    if (estado && ["Pendiente", "Aprobada", "Rechazada"].includes(estado)) {
      whereClause += " AND p.estado = @estado"
      params.estado = estado
    }

    console.log("[API Admin Applications] Consultando postulaciones...")

    const query = `
      SELECT 
        p.idPostulacion,
        p.idUsuario,
        p.fechaPostulacion,
        p.experiencia,
        p.motivacion,
        p.estado,
        p.comentarioEvaluador,
        p.fechaEvaluacion,
        p.nombreArchivo,
        p.tamañoArchivo,
        per.nombre as nombreUsuario,
        per.apellido as apellidoUsuario,
        u.email as emailUsuario,
        perEval.nombre + ' ' + perEval.apellido as nombreEvaluador
      FROM [PostulacionAdministrador] p
      INNER JOIN [Usuario] u ON p.idUsuario = u.idUsuario
      INNER JOIN [Persona] per ON u.idPersona = per.idPersona
      LEFT JOIN [Usuario] uEval ON p.idEvaluador = uEval.idUsuario
      LEFT JOIN [Persona] perEval ON uEval.idPersona = perEval.idPersona
      ${whereClause}
      ORDER BY 
        CASE WHEN p.estado = 'Pendiente' THEN 0 ELSE 1 END,
        p.fechaPostulacion DESC
      OFFSET @offset ROWS
      FETCH NEXT @limit ROWS ONLY
    `

    const request2 = pool.request()
    request2.input("offset", sql.Int, offset)
    request2.input("limit", sql.Int, limit)

    if (params.estado) {
      request2.input("estado", sql.NVarChar, params.estado)
    }

    const result = await request2.query(query)

    // Contar total
    const countQuery = `
      SELECT COUNT(*) as total
      FROM [PostulacionAdministrador] p
      ${whereClause}
    `

    const countRequest = pool.request()
    if (params.estado) {
      countRequest.input("estado", sql.NVarChar, params.estado)
    }

    const countResult = await countRequest.query(countQuery)
    const total = countResult.recordset[0].total

    console.log(`[API Admin Applications] ✅ ${result.recordset.length} postulaciones encontradas (${total} total)`)

    return NextResponse.json(
      {
        success: true,
        applications: result.recordset,
        total,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("[API Admin Applications] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener postulaciones",
      },
      { status: 500 }
    )
  }
}
