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

async function inspectUsuario() {
  try {
    await sql.connect(config)
    console.log("Conectado a SQL Server")

    const result = await sql.query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE,
        CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Usuario'
      ORDER BY ORDINAL_POSITION
    `)

    console.log("\n=== Estructura tabla Usuario ===\n")
    result.recordset.forEach((col, idx) => {
      console.log(`${idx + 1}. ${col.COLUMN_NAME} - ${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? `(${col.CHARACTER_MAXIMUM_LENGTH})` : ''} ${col.IS_NULLABLE === 'NO' ? 'NOT NULL' : 'NULL'}`)
    })

    await sql.close()
  } catch (err) {
    console.error("Error:", err)
    process.exit(1)
  }
}

inspectUsuario()
