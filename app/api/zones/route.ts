import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

interface Zona {
  idZona: number
  nombre: string
  ciudad: string
  provincia: string
  coordenadas: string
  radioKm: number
}

export async function GET(): Promise<NextResponse> {
  try {
    const pool = await getConnection()

    const result = await pool.request().query(`
      SELECT 
        idZona,
        nombre,
        ciudad,
        provincia,
        coordenadas,
        radioKm
      FROM [Zona]
      ORDER BY ciudad, nombre
    `)

    const zonas = result.recordset as Zona[]

    return NextResponse.json(
      {
        success: true,
        data: zonas,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[API Zones]", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener zonas",
      },
      { status: 500 }
    )
  }
}
