import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

export async function GET() {
  try {
    const pool = await getConnection()
    
    // Obtener provincias únicas desde las zonas
    const result = await pool.request().query(`
      SELECT DISTINCT provincia as nombre, COUNT(*) as cantidadZonas
      FROM [Zona]
      GROUP BY provincia
      ORDER BY provincia
    `)

    return NextResponse.json({
      success: true,
      data: result.recordset,
    })
  } catch (error) {
    console.error("[API Provinces]", error)
    return NextResponse.json(
      { success: false, message: "Error al obtener provincias" },
      { status: 500 }
    )
  }
}
