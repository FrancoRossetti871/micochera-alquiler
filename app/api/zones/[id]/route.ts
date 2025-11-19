import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

interface Cochera {
  idCochera: number
  nombre: string
  direccion: string
  precioHora: number
  tipoVehiculo: string
  estado: string
  idZona: number
  nombreZona: string
  calificacion: number
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const pool = await getConnection()
    const zoneId = parseInt(params.id)

    if (isNaN(zoneId)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID de zona inválido",
        },
        { status: 400 }
      )
    }

    const result = await pool.request().query(`
      SELECT 
        c.idCochera,
        c.nombre,
        c.direccion,
        c.precioHora,
        c.tipoVehiculo,
        c.estado,
        c.idZona,
        z.nombre as nombreZona,
        ISNULL(c.calificacion, 0) as calificacion
      FROM [Cochera] c
      JOIN [Zona] z ON c.idZona = z.idZona
      WHERE c.idZona = ${zoneId}
      ORDER BY c.nombre
    `)

    const cocheras = result.recordset as Cochera[]

    return NextResponse.json(
      {
        success: true,
        data: cocheras,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[API Garages]", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener cocheras",
      },
      { status: 500 }
    )
  }
}
