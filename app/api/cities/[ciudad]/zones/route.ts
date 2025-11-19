import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

interface Params {
  params: {
    ciudad: string
  }
}

export async function GET(request: Request, { params }: Params) {
  try {
    const pool = await getConnection()
    const ciudad = decodeURIComponent(params.ciudad)
    
    // Obtener zonas de una ciudad específica
    const result = await pool.request()
      .input("ciudad", ciudad)
      .query(`
        SELECT idZona, nombre, ciudad, provincia, coordenadas, radioKm
        FROM [Zona]
        WHERE ciudad = @ciudad
        ORDER BY nombre
      `)

    return NextResponse.json({
      success: true,
      data: result.recordset,
    })
  } catch (error) {
    console.error("[API Zones by City]", error)
    return NextResponse.json(
      { success: false, message: "Error al obtener zonas" },
      { status: 500 }
    )
  }
}
