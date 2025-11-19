import { NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"

export async function GET() {
  try {
    const pool = await getConnection()
    
    // Obtener países únicos desde las zonas
    const result = await pool.request().query(`
      SELECT DISTINCT 'Argentina' as nombre, 'AR' as codigo
      FROM [Zona]
    `)

    return NextResponse.json({
      success: true,
      data: result.recordset,
    })
  } catch (error) {
    console.error("[API Countries]", error)
    return NextResponse.json(
      { success: false, message: "Error al obtener países" },
      { status: 500 }
    )
  }
}
