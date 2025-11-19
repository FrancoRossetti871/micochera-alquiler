/**
 * Script para configurar los 3 roles del sistema MiCochera
 * 
 * Roles:
 * 1. Administrador - Control total del sistema
 * 2. Conductor (Inquilino) - Usuario que reserva cocheras
 * 3. Propietario - Usuario que publica cocheras
 */

const sql = require("mssql")

const config = {
  server: "127.0.0.1",
  port: 1433,
  database: "AlquiloMiCochera",
  user: "appuser",
  password: "App1234!",
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
}

async function setupRoles() {
  let pool
  try {
    console.log("📡 Conectando a la base de datos...")
    pool = await sql.connect(config)
    console.log("✅ Conectado\n")

    // Verificar si la tabla Rol existe
    console.log("🔍 Verificando tabla [Rol]...")
    const tableCheck = await pool.request().query(`
      SELECT * FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'Rol'
    `)

    if (tableCheck.recordset.length === 0) {
      console.log("⚠️  Tabla [Rol] no existe. Creándola...")
      
      await pool.request().query(`
        CREATE TABLE [Rol] (
          idRol INT PRIMARY KEY IDENTITY(1,1),
          nombre NVARCHAR(50) NOT NULL UNIQUE,
          descripcion NVARCHAR(255),
          permisos NVARCHAR(MAX), -- JSON con permisos específicos
          activo BIT DEFAULT 1
        )
      `)
      console.log("✅ Tabla [Rol] creada\n")
    } else {
      console.log("✅ Tabla [Rol] ya existe\n")
    }

    // Verificar roles existentes
    console.log("📋 Verificando roles existentes...")
    const rolesExistentes = await pool.request().query("SELECT * FROM [Rol]")
    
    if (rolesExistentes.recordset.length === 0) {
      console.log("⚠️  No hay roles. Insertando roles del sistema...\n")
      
      // Insertar los 3 roles principales
      await pool.request().query(`
        INSERT INTO [Rol] (nombre, descripcion, permisos, activo)
        VALUES 
        (
          'Administrador',
          'Usuario administrador con acceso completo al sistema',
          '{"dashboard": true, "usuarios": true, "cocheras": true, "reportes": true, "estadisticas": true, "moderacion": true}',
          1
        ),
        (
          'Conductor',
          'Usuario conductor/inquilino que reserva cocheras',
          '{"buscar": true, "reservar": true, "pagar": true, "calificar": true, "mensajes": true}',
          1
        ),
        (
          'Propietario',
          'Usuario propietario que publica y gestiona cocheras',
          '{"publicar": true, "gestionar_cocheras": true, "aprobar_reservas": true, "ingresos": true, "calificar": true, "mensajes": true}',
          1
        )
      `)
      console.log("✅ Roles insertados correctamente\n")
    } else {
      console.log(`✅ Ya existen ${rolesExistentes.recordset.length} roles\n`)
    }

    // Mostrar roles actuales
    console.log("📊 Roles configurados en el sistema:")
    console.log("============================================================\n")
    
    const roles = await pool.request().query("SELECT * FROM [Rol] ORDER BY idRol")
    
    roles.recordset.forEach(rol => {
      console.log(`  🔹 ID: ${rol.idRol}`)
      console.log(`     Nombre: ${rol.nombre}`)
      console.log(`     Descripción: ${rol.descripcion}`)
      console.log(`     Activo: ${rol.activo ? '✅ Sí' : '❌ No'}`)
      
      if (rol.permisos) {
        try {
          const permisos = JSON.parse(rol.permisos)
          console.log(`     Permisos:`)
          Object.entries(permisos).forEach(([key, value]) => {
            if (value) {
              console.log(`       • ${key}`)
            }
          })
        } catch (e) {
          console.log(`     Permisos: ${rol.permisos}`)
        }
      }
      console.log()
    })

    console.log("============================================================\n")

    // Verificar usuarios y sus roles
    console.log("👥 Verificando asignación de roles a usuarios...")
    const usuarios = await pool.request().query(`
      SELECT u.idUsuario, u.email, u.estadoUsuario, u.idRol, r.nombre as nombreRol
      FROM [Usuario] u
      LEFT JOIN [Rol] r ON u.idRol = r.idRol
    `)

    if (usuarios.recordset.length > 0) {
      console.log("\n📊 Usuarios registrados:")
      usuarios.recordset.forEach(user => {
        console.log(`  • ${user.email} → Rol: ${user.nombreRol || 'SIN ROL ASIGNADO'} (ID: ${user.idRol})`)
      })
    } else {
      console.log("⚠️  No hay usuarios registrados aún")
    }

    console.log("\n✅ Configuración de roles completada!")
    console.log("\n📌 Roles disponibles:")
    console.log("   1 - Administrador (Control total del sistema)")
    console.log("   2 - Conductor (Reserva cocheras)")
    console.log("   3 - Propietario (Publica cocheras)")
    
  } catch (error) {
    console.error("\n❌ Error:", error.message)
    console.error(error)
  } finally {
    if (pool) {
      await pool.close()
      console.log("\n🔌 Conexión cerrada")
    }
  }
}

// Ejecutar
setupRoles()
