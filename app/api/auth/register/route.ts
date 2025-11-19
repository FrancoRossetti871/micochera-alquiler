import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"

interface RegisterRequest {
  email: string
  password: string
  nombre: string
  apellido: string
  dni: string
  telefono?: string
}

interface RegisterResponse {
  success: boolean
  message: string
  user?: {
    id: string
    email: string
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<RegisterResponse>> {
  try {
    console.log("[API Register] Solicitud recibida")

    const body: RegisterRequest = await request.json()
    const { email, password, nombre, apellido, dni, telefono } = body

    // Validaciones básicas
    if (!email || !password || !nombre || !apellido || !dni) {
      return NextResponse.json(
        {
          success: false,
          message: "Todos los campos son requeridos (email, password, nombre, apellido, dni)",
        },
        { status: 400 }
      )
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "El formato del email no es válido",
        },
        { status: 400 }
      )
    }

    // Validar longitud de contraseña
    if (password.length < 4) {
      return NextResponse.json(
        {
          success: false,
          message: "La contraseña debe tener al menos 4 caracteres",
        },
        { status: 400 }
      )
    }

    console.log("[API Register] Conectando a BD...")
    const pool = await getConnection()

    // Verificar si el email ya existe
    const emailCheck = await pool
      .request()
      .input("email", sql.VarChar, email.toLowerCase().trim())
      .query("SELECT idUsuario FROM [Usuario] WHERE LOWER(email) = @email")

    if (emailCheck.recordset.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Este email ya está registrado",
        },
        { status: 400 }
      )
    }

    // Verificar si el DNI ya existe
    const dniCheck = await pool
      .request()
      .input("dni", sql.VarChar, dni.trim())
      .query("SELECT idPersona FROM [Persona] WHERE dni = @dni")

    if (dniCheck.recordset.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Este DNI ya está registrado",
        },
        { status: 400 }
      )
    }

    // Hash de la contraseña
    console.log("[API Register] Generando hash de contraseña...")
    const contraseñaHash = await bcrypt.hash(password, 10)

    // Primero crear el registro en Persona
    console.log("[API Register] Creando registro de Persona...")
    const personaResult = await pool
      .request()
      .input("nombre", sql.VarChar, nombre.trim())
      .input("apellido", sql.VarChar, apellido.trim())
      .input("dni", sql.VarChar, dni.trim())
      .input("telefono", sql.VarChar, telefono?.trim() || null)
      .query(`
        INSERT INTO [Persona] (nombre, apellido, dni, telefono)
        OUTPUT INSERTED.idPersona
        VALUES (@nombre, @apellido, @dni, @telefono)
      `)

    const idPersona = personaResult.recordset[0].idPersona
    console.log("[API Register] Persona creada con ID:", idPersona)

    // Por defecto, todos los nuevos usuarios son "Conductor" (rol 3)
    // Roles: 1=Administrador, 2=Propietario, 3=Conductor
    let idRol = 3

    // Crear el usuario
    console.log("[API Register] Creando usuario...")
    const usuarioResult = await pool
      .request()
      .input("email", sql.VarChar, email.toLowerCase().trim())
      .input("contraseñaHash", sql.VarChar, contraseñaHash)
      .input("estadoUsuario", sql.VarChar, "Activo")
      .input("idPersona", sql.Int, idPersona)
      .input("idRol", sql.Int, idRol)
      .query(`
        INSERT INTO [Usuario] (email, contraseñaHash, estadoUsuario, idPersona, idRol)
        OUTPUT INSERTED.idUsuario
        VALUES (@email, @contraseñaHash, @estadoUsuario, @idPersona, @idRol)
      `)

    const idUsuario = usuarioResult.recordset[0].idUsuario
    console.log("[API Register] ✅ Usuario creado exitosamente con ID:", idUsuario)

    // Crear cookie de sesión automáticamente
    const response = NextResponse.json(
      {
        success: true,
        message: "Registro exitoso",
        user: {
          id: idUsuario,
          email: email.toLowerCase().trim(),
        },
      },
      { status: 201 }
    )

    // Establecer cookie de sesión
    response.cookies.set({
      name: "auth_token",
      value: JSON.stringify({
        id: idUsuario,
        email: email.toLowerCase().trim(),
        rol: idRol.toString(),
      }),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 horas
    })

    return response
  } catch (error: any) {
    console.error("[API Register] Error:", error)
    
    // Manejar errores específicos de SQL
    if (error.number === 2627 || error.number === 2601) {
      return NextResponse.json(
        {
          success: false,
          message: "Email o DNI ya registrado",
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        message: "Error al crear la cuenta. Intente nuevamente.",
      },
      { status: 500 }
    )
  }
}
