import { NextRequest, NextResponse } from "next/server"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"

interface CVResponse {
  success: boolean
  message?: string
  cv?: string // Base64
  nombreArchivo?: string
  tamañoArchivo?: number
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse<CVResponse | Buffer>> {
  try {
    const idPostulacion = parseInt(params.id)
    console.log("[API Admin CV] Descargando CV de postulación ID:", idPostulacion)

    // Verificar autenticación
    const authCookie = request.cookies.get("auth_token")
    if (!authCookie) {
      return NextResponse.json(
        { success: false, message: "No autenticado" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(authCookie.value)
    const userRol = parseInt(userData.rol)

    // Solo administradores pueden ver CVs
    if (userRol !== 1) {
      return NextResponse.json(
        { success: false, message: "No tienes permisos para ver CVs" },
        { status: 403 }
      )
    }

    console.log("[API Admin CV] Conectando a BD...")
    const pool = await getConnection()

    // Obtener CV
    const result = await pool
      .request()
      .input("idPostulacion", sql.Int, idPostulacion)
      .query(`
        SELECT cv, nombreArchivo, tamañoArchivo
        FROM [PostulacionAdministrador]
        WHERE idPostulacion = @idPostulacion
      `)

    if (result.recordset.length === 0) {
      return NextResponse.json(
        { success: false, message: "Postulación no encontrada" },
        { status: 404 }
      )
    }

    const postulacion = result.recordset[0]

    if (!postulacion.cv) {
      return NextResponse.json(
        { success: false, message: "Esta postulación no tiene CV adjunto" },
        { status: 404 }
      )
    }

    console.log("[API Admin CV] ✅ CV encontrado:", postulacion.nombreArchivo)

    // Verificar si se solicita descarga directa
    const { searchParams } = new URL(request.url)
    const download = searchParams.get("download") === "true"

    if (download) {
      // Retornar archivo para descarga
      return new NextResponse(postulacion.cv, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${postulacion.nombreArchivo || "cv.pdf"}"`,
          "Content-Length": postulacion.tamañoArchivo?.toString() || "",
        },
      })
    } else {
      // Retornar como Base64 para preview
      const cvBase64 = postulacion.cv.toString("base64")
      return NextResponse.json(
        {
          success: true,
          cv: cvBase64,
          nombreArchivo: postulacion.nombreArchivo,
          tamañoArchivo: postulacion.tamañoArchivo,
        },
        { status: 200 }
      )
    }
  } catch (error: any) {
    console.error("[API Admin CV] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener el CV",
      },
      { status: 500 }
    )
  }
}
