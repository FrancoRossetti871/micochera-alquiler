const sql = require("mssql")

const config = {
  server: "localhost\\SQLEXPRESS02",
  database: "AlquiloMiCochera",
  user: "appuser",
  password: "App1234!",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
}

async function createAdminRecord() {
  try {
    await sql.connect(config)
    console.log("Conectado a SQL Server")

    // Obtener el id_persona del SuperAdmin
    const userResult = await sql.query(`
      SELECT idPersona 
      FROM Usuario 
      WHERE email = 'admin@micochera.com'
    `)

    if (userResult.recordset.length === 0) {
      console.log("❌ No se encontró el usuario admin@micochera.com")
      process.exit(1)
    }

    const idPersona = userResult.recordset[0].idPersona
    console.log(`✓ ID Persona del SuperAdmin: ${idPersona}`)

    // Insertar en tabla Administrador
    await sql.query(`
      INSERT INTO Administrador (idPersona, fechaContratacion)
      VALUES (${idPersona}, GETDATE())
    `)

    console.log("✓ Registro de Administrador creado exitosamente")
    console.log("\nAhora puedes crear reportes de incidentes!")

    await sql.close()
  } catch (err) {
    console.error("❌ Error:", err.message)
    process.exit(1)
  }
}

createAdminRecord()
