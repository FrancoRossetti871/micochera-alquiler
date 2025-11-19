import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"
import { verifyToken, SESSION_COOKIE_CONFIG } from "@/lib/session"

interface CreateIncidentRequest {
  tipoIncidente: string
  idCochera?: number
  fechaIncidente?: string
  descripcion: string
  evidenciaUrl?: string
  urgente?: boolean
}

/**
 * POST - Crear nuevo reporte de incidente
 */
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const sessionToken = request.cookies.get(SESSION_COOKIE_CONFIG.name)?.value
    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }

    const session = await verifyToken(sessionToken)
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Sesión inválida" },
        { status: 401 }
      )
    }

    const body: CreateIncidentRequest = await request.json()
    const { tipoIncidente, idCochera, fechaIncidente, descripcion, evidenciaUrl, urgente } = body

    // Validar campos requeridos
    if (!tipoIncidente || !descripcion) {
      return NextResponse.json(
        { success: false, message: "Tipo de incidente y descripción son requeridos" },
        { status: 400 }
      )
    }

    const pool = await getConnection()

    // Buscar cualquier administrador existente en la tabla Administrador
    const adminResult = await pool
      .request()
      .query(`
        SELECT TOP 1 idPersona 
        FROM Administrador
        ORDER BY idPersona
      `)

    if (!adminResult.recordset[0]) {
      return NextResponse.json(
        { success: false, message: "No hay administradores en el sistema. Por favor contacte al administrador del sistema." },
        { status: 500 }
      )
    }

    const idPersonaAdm = adminResult.recordset[0].idPersona

    // Insertar incidente asignado al SuperAdmin (depósito)
    const result = await pool
      .request()
      .input("idReserva", sql.Int, 1) // Por ahora usamos 1 como default
      .input("idPersonaAdm", sql.Int, idPersonaAdm)
      .input("tipo", sql.NVarChar(50), tipoIncidente)
      .input("descripcion", sql.NVarChar(200), descripcion)
      .input("estado", sql.NVarChar(50), "PENDIENTE")
      .query(`
        INSERT INTO Incidente (
          idReserva, 
          idPersonaAdm,
          tipo, 
          descripcion, 
          estado
        )
        OUTPUT INSERTED.idIncidente
        VALUES (
          @idReserva, 
          @idPersonaAdm,
          @tipo, 
          @descripcion, 
          @estado
        )
      `)

    const idIncidente = result.recordset[0].idIncidente

    console.log("[Incidents] Incidente creado:", idIncidente, "por usuario:", session.email)

    return NextResponse.json(
      {
        success: true,
        message: "Reporte enviado exitosamente",
        incidentId: idIncidente,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("[Incidents] Error al crear incidente:", error)
    return NextResponse.json(
      { success: false, message: "Error al crear reporte" },
      { status: 500 }
    )
  }
}

/**
 * GET - Obtener lista de incidentes (solo admins)
 */
export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const sessionToken = request.cookies.get(SESSION_COOKIE_CONFIG.name)?.value
    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }

    const session = await verifyToken(sessionToken)
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Sesión inválida" },
        { status: 401 }
      )
    }

    // Solo administradores pueden ver todos los incidentes
    if (session.rolId !== 1) {
      return NextResponse.json(
        { success: false, message: "No tienes permisos para ver incidentes" },
        { status: 403 }
      )
    }

    const pool = await getConnection()

    // Obtener parámetros de consulta
    const { searchParams } = new URL(request.url)
    const estado = searchParams.get("estado") // all, pending, in-review, resolved, closed

    let query = `
      SELECT 
        i.idIncidente,
        i.tipo,
        i.descripcion,
        i.estado,
        i.idReserva,
        i.idPersonaAdm,
        u.email as reportante_email,
        p.nombre as reportante_nombre,
        p.apellido as reportante_apellido
      FROM Incidente i
      LEFT JOIN Usuario u ON i.idPersonaAdm = u.idUsuario
      LEFT JOIN Persona p ON u.idPersona = p.idPersona
    `

    // Filtrar por estado si se especifica
    if (estado && estado !== "all") {
      const estadoMap: Record<string, string> = {
        "pending": "PENDIENTE",
        "in-review": "EN_REVISION",
        "resolved": "RESUELTO",
        "closed": "CERRADO"
      }
      const estadoDb = estadoMap[estado] || "PENDIENTE"
      query += ` WHERE i.estado = '${estadoDb}'`
    }

    query += ` ORDER BY i.idIncidente DESC`

    const result = await pool.request().query(query)

    console.log("[Incidents] Incidentes obtenidos:", result.recordset.length)

    return NextResponse.json(
      {
        success: true,
        incidents: result.recordset,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[Incidents] Error al obtener incidentes:", error)
    return NextResponse.json(
      { success: false, message: "Error al obtener incidentes" },
      { status: 500 }
    )
  }
}
