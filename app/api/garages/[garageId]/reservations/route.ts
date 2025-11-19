import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

interface Reserva {
  idReserva: number
  fechaReserva: string
  horaInicio: string
  horaFin: string
  estado: string
  montoTotal: number
  nombreInquilino: string
  emailInquilino: string
}

export async function GET(
  request: Request,
  { params }: { params: { garageId: string } }
): Promise<NextResponse> {
  try {
    const pool = await getConnection()
    const garageId = parseInt(params.garageId)

    if (isNaN(garageId)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID de cochera inválido",
        },
        { status: 400 }
      )
    }

    const result = await pool.request().query(`
      SELECT 
        r.idReserva,
        r.fechaReserva,
        r.horaInicio,
        r.horaFin,
        r.estado,
        r.montoTotal,
        p.nombre + ' ' + p.apellido as nombreInquilino,
        u.email as emailInquilino
      FROM [Reserva] r
      JOIN [Usuario] u ON r.idUsuario = u.idUsuario
      JOIN [Persona] p ON u.idPersona = p.idPersona
      WHERE r.idCochera = ${garageId}
      ORDER BY r.fechaReserva DESC
    `)

    const reservas = result.recordset as Reserva[]

    return NextResponse.json(
      {
        success: true,
        data: reservas,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[API Reservations]", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener reservas",
      },
      { status: 500 }
    )
  }
}
