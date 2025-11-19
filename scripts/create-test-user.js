/**
 * Script para crear usuario de prueba
 * Primero crea una Persona, luego crea el Usuario
 */

const bcrypt = require("bcrypt")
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
}

async function createTestUser() {
  try {
    console.log("🔐 Generando hash bcrypt...\n")

    // Generar hash con 10 saltos
    const password = "1234"
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    console.log("✅ Hash generado:")
    console.log(`   Contraseña: ${password}`)
    console.log(`   Hash: ${passwordHash}\n`)

    // Conectar a BD
    console.log("📡 Conectando a la base de datos...")
    const pool = new sql.ConnectionPool(config)
    await pool.connect()
    console.log("✅ Conectado a BD\n")

    // Primero revisar si existen tablas Persona y Usuario
    console.log("🔍 Verificando estructura de BD...\n")

    // Crear Persona si no existe
    console.log("📝 Buscando tabla Persona...")
    try {
      const personaCheckResult = await pool
        .request()
        .query("SELECT COUNT(*) as total FROM information_schema.tables WHERE table_name = 'Persona'")

      const personaExists = personaCheckResult.recordset[0].total > 0

      if (!personaExists) {
        console.log("   ⚠️  Tabla Persona no encontrada. Creando...")
        await pool.request().query(`
          CREATE TABLE Persona (
            idPersona INT PRIMARY KEY IDENTITY(1,1),
            nombre NVARCHAR(100) NOT NULL,
            apellido NVARCHAR(100),
            dni NVARCHAR(20) UNIQUE,
            telefono NVARCHAR(20),
            direccion NVARCHAR(255)
          )
        `)
        console.log("   ✅ Tabla Persona creada\n")
      } else {
        console.log("   ✅ Tabla Persona existe\n")
      }
    } catch (err) {
      console.log("   ℹ️ Tabla Persona ya existe\n")
    }

    // Insertar Persona de prueba
    console.log("� Creando Persona de prueba...")
    const personaResult = await pool
      .request()
      .input("nombre", sql.NVarChar, "Admin")
      .input("apellido", sql.NVarChar, "Test")
      .input("dni", sql.NVarChar, "12345678")
      .input("telefono", sql.NVarChar, "+34666666666")
      .query(`
        DECLARE @idPersona INT
        
        -- Verificar si ya existe una persona con este DNI
        SELECT @idPersona = idPersona FROM Persona WHERE dni = @dni
        
        IF @idPersona IS NULL
        BEGIN
          INSERT INTO Persona (nombre, apellido, dni, telefono)
          VALUES (@nombre, @apellido, @dni, @telefono)
          
          SELECT @idPersona = SCOPE_IDENTITY()
        END
        
        SELECT @idPersona as idPersona
      `)

    const idPersona = personaResult.recordset[0].idPersona
    console.log(`   ✅ Persona creada/encontrada: ID ${idPersona}\n`)

    // Insertar Usuario
    console.log("🔑 Creando Usuario...")
    const usuarioResult = await pool
      .request()
      .input("email", sql.NVarChar, "admin@micochera.com")
      .input("passwordHash", sql.NVarChar, passwordHash)
      .input("estadoUsuario", sql.NVarChar, "Activo")
      .input("idPersona", sql.Int, idPersona)
      .input("idRol", sql.Int, 1)
      .query(`
        -- Verificar si el usuario ya existe
        IF NOT EXISTS (SELECT 1 FROM [Usuario] WHERE email = @email)
        BEGIN
          INSERT INTO [Usuario] (email, contraseñaHash, estadoUsuario, idPersona, idRol)
          VALUES (@email, @passwordHash, @estadoUsuario, @idPersona, @idRol)
          
          SELECT 'CREADO' as resultado
        END
        ELSE
        BEGIN
          SELECT 'YA_EXISTE' as resultado
        END
      `)

    const resultado = usuarioResult.recordset[0].resultado
    if (resultado === "CREADO") {
      console.log("   ✅ Usuario creado exitosamente!\n")
    } else {
      console.log("   ℹ️ El usuario ya existe en la BD\n")
    }

    // Verificar que se insertó correctamente
    console.log("✔️ Verificando usuario en BD...\n")
    const checkResult = await pool
      .request()
      .input("email", sql.NVarChar, "admin@micochera.com")
      .query(`
        SELECT u.idUsuario, u.email, u.estadoUsuario, u.idRol, p.nombre, p.apellido
        FROM [Usuario] u
        JOIN Persona p ON u.idPersona = p.idPersona
        WHERE u.email = @email
      `)

    if (checkResult.recordset.length > 0) {
      const usuario = checkResult.recordset[0]
      console.log("👤 Usuario encontrado:")
      console.log(`   ID Usuario: ${usuario.idUsuario}`)
      console.log(`   Email: ${usuario.email}`)
      console.log(`   Nombre: ${usuario.nombre} ${usuario.apellido}`)
      console.log(`   Estado: ${usuario.estadoUsuario}`)
      console.log(`   Rol: ${usuario.idRol}\n`)
    }

    // Mostrar credenciales
    console.log("=" .repeat(60))
    console.log("🎯 CREDENCIALES DE PRUEBA:")
    console.log("=" .repeat(60))
    console.log(`📧 Email:      admin@micochera.com`)
    console.log(`🔐 Contraseña: 1234`)
    console.log("=" .repeat(60))
    console.log("\n✅ ¡Ahora puedes iniciar sesión en la aplicación!\n")

    await pool.close()
  } catch (error) {
    console.error("\n❌ Error:", error.message)
    if (error.info) {
      console.error("   ", error.info.message)
    }
    process.exit(1)
  }
}

createTestUser()
