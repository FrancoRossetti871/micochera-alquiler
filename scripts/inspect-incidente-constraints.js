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

async function getConstraints() {
  try {
    await sql.connect(config)
    console.log("Conectado a SQL Server")

    const result = await sql.query(`
      SELECT 
        OBJECT_NAME(fk.constraint_object_id) AS constraint_name,
        OBJECT_NAME(fk.parent_object_id) AS table_name,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS column_name,
        OBJECT_NAME(fk.referenced_object_id) AS referenced_table
      FROM sys.foreign_keys AS fk
      INNER JOIN sys.foreign_key_columns AS fkc 
        ON fk.object_id = fkc.constraint_object_id
      WHERE OBJECT_NAME(fk.parent_object_id) = 'Incidente'
    `)

    console.log("\n=== Foreign Keys en tabla Incidente ===\n")
    result.recordset.forEach((fk) => {
      console.log(`Constraint: ${fk.constraint_name}`)
      console.log(`  Tabla: ${fk.table_name}`)
      console.log(`  Columna: ${fk.column_name}`)
      console.log(`  Referencia: ${fk.referenced_table}`)
      console.log()
    })

    await sql.close()
  } catch (err) {
    console.error("Error:", err.message)
    process.exit(1)
  }
}

getConstraints()
