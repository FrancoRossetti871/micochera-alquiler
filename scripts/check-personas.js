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

async function checkPersonas() {
  try {
    await sql.connect(config)
    console.log("Conectado a SQL Server")

    // Ver algunas Personas
    const result = await sql.query(`
      SELECT TOP 5 id_persona, nombre, apellido 
      FROM Persona
      ORDER BY id_persona
    `)

    console.log("\n=== Primeras 5 Personas ===\n")
    result.recordset.forEach((p) => {
      console.log(`ID: ${p.id_persona} - ${p.nombre} ${p.apellido}`)
    })

    await sql.close()
  } catch (err) {
    console.error("Error:", err)
    process.exit(1)
  }
}

checkPersonas()
