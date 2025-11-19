import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

interface Params {
  params: {
    provincia: string
  }
}

export async function GET(request: Request, { params }: Params) {
  try {
    const pool = await getConnection()
    const provincia = decodeURIComponent(params.provincia)
    
    // Obtener ciudades de una provincia específica
    const result = await pool.request()
      .input("provincia", provincia)
      .query(`
        SELECT DISTINCT ciudad as nombre, COUNT(*) as cantidadZonas
        FROM [Zona]
        WHERE provincia = @provincia
        GROUP BY ciudad
        ORDER BY ciudad
      `)

    return NextResponse.json({
      success: true,
      data: result.recordset,
    })
  } catch (error) {
    console.error("[API Cities]", error)
    return NextResponse.json(
      { success: false, message: "Error al obtener ciudades" },
      { status: 500 }
    )
  }
}
