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

async function getAdminId() {
  try {
    await sql.connect(config)
    console.log("Conectado a SQL Server")

    // Buscar un administrador
    const result = await sql.query(`
      SELECT TOP 1 
        a.idPersona,
        p.nombre,
        p.apellido,
        u.email
      FROM Administrador a
      INNER JOIN Persona p ON a.idPersona = p.id_persona
      LEFT JOIN Usuario u ON u.id_persona = p.id_persona
      WHERE a.activo = 1
    `)

    console.log("\n=== Administrador encontrado ===\n")
    if (result.recordset.length > 0) {
      const admin = result.recordset[0]
      console.log(`ID: ${admin.idPersona}`)
      console.log(`Nombre: ${admin.nombre} ${admin.apellido}`)
      console.log(`Email: ${admin.email || 'N/A'}`)
    } else {
      console.log("No se encontraron administradores activos")
    }

    await sql.close()
  } catch (err) {
    console.error("Error:", err)
    process.exit(1)
  }
}

getAdminId()
