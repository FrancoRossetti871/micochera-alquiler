import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { getConnection } from "@/lib/sql-server"
import sql from "mssql"
import { signToken, SESSION_COOKIE_CONFIG } from "@/lib/session"

// Tipos de respuesta
interface LoginRequest {
  email: string
  password: string
  rememberMe?: boolean
}

interface LoginSuccessResponse {
  success: true
  message: string
  user: {
    id: string
    email: string
    rol: string
    rolId: number
    rolNombre: string
    isSuperAdmin: boolean
    nombre: string
    apellido: string
    telefono?: string
  }
}

interface LoginErrorResponse {
  success: false
  message: string
}

type LoginResponse = LoginSuccessResponse | LoginErrorResponse

// Interfaz para el usuario de la base de datos
interface UsuarioFromDB {
  idUsuario: string
  email: string
  contraseñaHash: string
  estadoUsuario: string
  idRol: string
  rolNombre: string
  nombre: string
  apellido: string
  telefono?: string
}

/**
 * Endpoint POST para autenticación de usuarios
 * Recibe email y contraseña, valida contra la base de datos y devuelve token/datos del usuario
 */
export async function POST(request: NextRequest): Promise<NextResponse<LoginResponse>> {
  try {
    console.log("[API Login] Solicitud recibida")

    // Validar que el content-type sea JSON
    const contentType = request.headers.get("content-type")
    if (!contentType?.includes("application/json")) {
      console.warn("[API Login] Content-Type inválido:", contentType)
      return NextResponse.json(
        {
          success: false,
          message: "El Content-Type debe ser application/json",
        } as LoginErrorResponse,
        { status: 400 }
      )
    }

    // Parsear el body
    let body: LoginRequest
    try {
      body = await request.json()
      console.log("[API Login] Body parseado:", { email: body.email })
    } catch (err) {
      console.error("[API Login] Error al parsear JSON:", err)
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON en el body",
        } as LoginErrorResponse,
        { status: 400 }
      )
    }

    // Validar que email y password estén presentes
    const { email, password, rememberMe = true } = body

    if (!email || typeof email !== "string" || email.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          message: "El email es requerido",
        } as LoginErrorResponse,
        { status: 400 }
      )
    }

    if (!password || typeof password !== "string" || password.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          message: "La contraseña es requerida",
        } as LoginErrorResponse,
        { status: 400 }
      )
    }

    // Conectar a la base de datos
    console.log("[API Login] Conectando a BD...")
    const pool = await getConnection()
    console.log("[API Login] Conexión exitosa")

    // Buscar el usuario por email con información completa
    console.log("[API Login] Buscando usuario con email:", email)
    const result = await pool
      .request()
      .input("email", sql.VarChar, email.trim().toLowerCase())
      .query(`
        SELECT 
          u.idUsuario, 
          u.email, 
          u.contraseñaHash, 
          u.estadoUsuario, 
          u.idRol,
          r.nombre as rolNombre,
          p.nombre,
          p.apellido,
          p.telefono
        FROM [Usuario] u
        INNER JOIN [Rol] r ON u.idRol = r.idRol
        INNER JOIN [Persona] p ON u.idPersona = p.idPersona
        WHERE LOWER(u.email) = @email
      `)

    const usuarios = result.recordset as UsuarioFromDB[]
    console.log("[API Login] Usuarios encontrados:", usuarios.length)

        // Validar que el usuario exista
    if (usuarios.length === 0) {
      console.warn("[API Login] Usuario no encontrado:", email)
      return NextResponse.json(
        {
          success: false,
          message: "Usuario o contraseña incorrectos",
        } as LoginErrorResponse,
        { status: 401 }
      )
    }

    const usuario = usuarios[0]
    console.log("[API Login] Usuario encontrado:", { id: usuario.idUsuario, email: usuario.email, estado: usuario.estadoUsuario })

    // Validar que el usuario esté activo
    if (usuario.estadoUsuario !== "Activo") {
      console.warn("[API Login] Usuario no activo. Estado:", usuario.estadoUsuario)
      return NextResponse.json(
        {
          success: false,
          message: "Usuario o contraseña incorrectos",
        } as LoginErrorResponse,
        { status: 401 }
      )
    }

    // Comparar la contraseña con bcrypt (10 saltos)
    console.log("[API Login] Comparando contraseña...")
    const isPasswordValid = await bcrypt.compare(password, usuario.contraseñaHash)

    if (!isPasswordValid) {
      console.warn("[API Login] Contraseña incorrecta")
      return NextResponse.json(
        {
          success: false,
          message: "Usuario o contraseña incorrectos",
        } as LoginErrorResponse,
        { status: 401 }
      )
    }

    console.log("[API Login] ✅ Login exitoso para usuario:", usuario.email)

    try {
      // Determinar si es SuperAdmin
      const isSuperAdmin = usuario.email === "admin@micochera.com" && Number(usuario.idRol) === 1
      console.log("[API Login] isSuperAdmin:", isSuperAdmin)

      // Si es SuperAdmin, crear registro en Administrador si no existe
      if (isSuperAdmin) {
        console.log("[API Login] Verificando registro de Administrador...")
        
        // Obtener idPersona del usuario
        const personaResult = await pool
          .request()
          .input("idUsuario", sql.Int, usuario.idUsuario)
          .query(`SELECT idPersona FROM Usuario WHERE idUsuario = @idUsuario`)
        
        const idPersona = personaResult.recordset[0]?.idPersona

        if (idPersona) {
          // Verificar si ya existe en Administrador
          const adminCheck = await pool
            .request()
            .input("idPersona", sql.Int, idPersona)
            .query(`SELECT idPersona FROM Administrador WHERE idPersona = @idPersona`)

          if (adminCheck.recordset.length === 0) {
            // Crear registro de administrador (solo idPersona)
            await pool
              .request()
              .input("idPersona", sql.Int, idPersona)
              .query(`INSERT INTO Administrador (idPersona) VALUES (@idPersona)`)
            
            console.log("[API Login] ✅ Registro de Administrador creado para SuperAdmin")
          } else {
            console.log("[API Login] Registro de Administrador ya existe")
          }
        }
      }

    // Crear token de sesión persistente (7 días)
    console.log("[API Login] Creando token de sesión...")
    const sessionToken = await signToken({
      idUsuario: usuario.idUsuario,
      email: usuario.email,
      rol: usuario.idRol,
      rolId: Number(usuario.idRol),
      rolNombre: usuario.rolNombre,
      isSuperAdmin,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      telefono: usuario.telefono,
    })

    // Crear la respuesta exitosa
    const response = NextResponse.json(
      {
        success: true,
        message: "Login exitoso",
        user: {
          id: usuario.idUsuario,
          email: usuario.email,
          rol: usuario.idRol,
          rolId: Number(usuario.idRol),
          rolNombre: usuario.rolNombre,
          isSuperAdmin,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          telefono: usuario.telefono,
        },
      } as LoginSuccessResponse,
      { status: 200 }
    )

    // Establecer cookie de sesión (persistente o temporal según rememberMe)
    console.log("[API Login] rememberMe:", rememberMe)
    console.log("[API Login] SESSION_COOKIE_CONFIG:", SESSION_COOKIE_CONFIG)
    
    if (rememberMe) {
      // Cookie PERSISTENTE (7 días)
      response.cookies.set({
        ...SESSION_COOKIE_CONFIG,
        value: sessionToken,
      })
      console.log("[API Login] Cookie de sesión PERSISTENTE establecida (7 días)")
    } else {
      // Cookie TEMPORAL (solo mientras el navegador esté abierto)
      response.cookies.set({
        name: SESSION_COOKIE_CONFIG.name,
        value: sessionToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        // NO especificar maxAge = cookie de sesión (se borra al cerrar navegador)
      })
      console.log("[API Login] Cookie de sesión TEMPORAL establecida (hasta cerrar navegador)")
    }

    return response
    } catch (tokenError) {
      console.error("[API Login] ERROR al crear token o cookie:", tokenError)
      return NextResponse.json(
        {
          success: false,
          message: "Error al crear sesión",
        } as LoginErrorResponse,
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("[API Login] Error no capturado:", error)

    // Manejo de errores específicos
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Error al procesar la solicitud",
        } as LoginErrorResponse,
        { status: 400 }
      )
    }

    // Error genérico del servidor
    return NextResponse.json(
      {
        success: false,
        message: "Error interno del servidor",
      } as LoginErrorResponse,
      { status: 500 }
    )
  }
}
