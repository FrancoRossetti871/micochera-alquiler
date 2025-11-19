/**
 * Script para inspeccionar la estructura de la tabla Rol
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
  },
}

async function inspectRol() {
  let pool
  try {
    console.log("📡 Conectando...")
    pool = await sql.connect(config)
    console.log("✅ Conectado\n")

    console.log("📋 Estructura de la tabla [Rol]:")
    console.log("============================================================\n")
    
    const columns = await pool.request().query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        CHARACTER_MAXIMUM_LENGTH,
        IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'Rol'
      ORDER BY ORDINAL_POSITION
    `)

    console.log("Columnas:")
    columns.recordset.forEach(col => {
      const length = col.CHARACTER_MAXIMUM_LENGTH ? `(${col.CHARACTER_MAXIMUM_LENGTH})` : ''
      const nullable = col.IS_NULLABLE === 'YES' ? '✓ NULL' : '✗ NOT NULL'
      console.log(`  • ${col.COLUMN_NAME.padEnd(30)} ${col.DATA_TYPE}${length.padEnd(10)} ${nullable}`)
    })

    console.log("\n============================================================\n")

    console.log("📊 Datos actuales en la tabla [Rol]:\n")
    const roles = await pool.request().query("SELECT * FROM [Rol]")
    
    roles.recordset.forEach(rol => {
      console.log(`  🔹 ID: ${rol.idRol}`)
      Object.keys(rol).forEach(key => {
        if (key !== 'idRol') {
          console.log(`     ${key}: ${rol[key]}`)
        }
      })
      console.log()
    })

  } catch (error) {
    console.error("❌ Error:", error.message)
  } finally {
    if (pool) await pool.close()
  }
}

inspectRol()
