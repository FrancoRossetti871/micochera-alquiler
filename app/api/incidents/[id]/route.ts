import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"
import { verifyToken, SESSION_COOKIE_CONFIG } from "@/lib/session"

interface UpdateIncidentRequest {
  estado?: string
  accionTomada?: string
}

/**
 * PATCH - Actualizar estado de un incidente (solo admins)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const incidentId = params.id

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

    // Solo administradores pueden actualizar incidentes
    if (session.rolId !== 1) {
      return NextResponse.json(
        { success: false, message: "No tienes permisos para actualizar incidentes" },
        { status: 403 }
      )
    }

    const body: UpdateIncidentRequest = await request.json()
    const { estado, accionTomada } = body

    const pool = await getConnection()

    // Mapear estado del frontend al backend
    const estadoMap: Record<string, string> = {
      "pending": "PENDIENTE",
      "in-review": "EN_REVISION",
      "resolved": "RESUELTO",
      "closed": "CERRADO"
    }

    const estadoDb = estado ? (estadoMap[estado] || estado) : null

    // Construir query con las columnas reales
    const updates: string[] = []

    if (!estadoDb) {
      return NextResponse.json(
        { success: false, message: "El campo estado es requerido" },
        { status: 400 }
      )
    }

    // Solo actualizamos el estado (columnas fecha_resolucion y accion_tomada no existen)
    const query = "UPDATE Incidente SET estado = @estado WHERE idIncidente = @idIncidente"

    const result = await pool
      .request()
      .input("idIncidente", sql.Int, incidentId)
      .input("estado", sql.NVarChar(50), estadoDb)
      .query(query)

    if (result.rowsAffected[0] === 0) {
      return NextResponse.json(
        { success: false, message: "Incidente no encontrado" },
        { status: 404 }
      )
    }

    console.log("[Incidents] Incidente actualizado:", incidentId, "por admin:", session.email)

    return NextResponse.json(
      {
        success: true,
        message: "Incidente actualizado exitosamente",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[Incidents] Error al actualizar incidente:", error)
    return NextResponse.json(
      { success: false, message: "Error al actualizar incidente" },
      { status: 500 }
    )
  }
}

/**
 * GET - Obtener detalle de un incidente específico
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const incidentId = params.id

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

    const pool = await getConnection()

    const result = await pool
      .request()
      .input("idIncidente", sql.Int, incidentId)
      .query(`
        SELECT 
          i.idIncidente,
          i.tipo,
          i.descripcion,
          i.estado,
          i.idReserva,
          i.idPersonaAdm,
          u.email as reportante_email,
          p.nombre as reportante_nombre,
          p.apellido as reportante_apellido,
          p.telefono as reportante_telefono
        FROM Incidente i
        LEFT JOIN Usuario u ON i.idPersonaAdm = u.idUsuario
        LEFT JOIN Persona p ON u.idPersona = p.idPersona
        WHERE i.idIncidente = @idIncidente
      `)

    if (result.recordset.length === 0) {
      return NextResponse.json(
        { success: false, message: "Incidente no encontrado" },
        { status: 404 }
      )
    }

    const incident = result.recordset[0]

    // Solo el reportante o un admin pueden ver el incidente
    if (session.rolId !== 1 && incident.reportante_email !== session.email) {
      return NextResponse.json(
        { success: false, message: "No tienes permisos para ver este incidente" },
        { status: 403 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        incident,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[Incidents] Error al obtener incidente:", error)
    return NextResponse.json(
      { success: false, message: "Error al obtener incidente" },
      { status: 500 }
    )
  }
}
