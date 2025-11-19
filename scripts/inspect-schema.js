/**
 * Script para inspeccionar la estructura actual de la tabla Usuario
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
}

async function inspectSchema() {
  try {
    console.log("📡 Conectando a la base de datos...")
    const pool = new sql.ConnectionPool(config)
    await pool.connect()
    console.log("✅ Conectado\n")

    // Obtener estructura de la tabla Usuario
    console.log("📋 Estructura de la tabla [Usuario]:")
    console.log("=" .repeat(60))

    const result = await pool
      .request()
      .query(`
        SELECT 
            COLUMN_NAME,
            DATA_TYPE,
            IS_NULLABLE,
            COLUMN_DEFAULT
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = 'Usuario'
        ORDER BY ORDINAL_POSITION
      `)

    console.log("\nColumnas encontradas:")
    result.recordset.forEach((col) => {
      const nullable = col.IS_NULLABLE === "YES" ? "✓ Nullable" : "✗ NOT NULL"
      const defaultVal = col.COLUMN_DEFAULT ? ` (Default: ${col.COLUMN_DEFAULT})` : ""
      console.log(
        `  • ${col.COLUMN_NAME.padEnd(25)} ${col.DATA_TYPE.padEnd(15)} ${nullable}${defaultVal}`
      )
    })

    // Contar usuarios existentes
    console.log("\n" + "=".repeat(60))
    const countResult = await pool.request().query("SELECT COUNT(*) as total FROM [Usuario]")
    console.log(`\n📊 Usuarios existentes: ${countResult.recordset[0].total}`)

    // Mostrar usuarios existentes (sin mostrar contraseñas)
    if (countResult.recordset[0].total > 0) {
      console.log("\n👥 Usuarios en la BD:")
      const usersResult = await pool
        .request()
        .query("SELECT idUsuario, email, estadoUsuario, idRol FROM [Usuario]")

      usersResult.recordset.forEach((user) => {
        console.log(`  • ID: ${user.idUsuario} | Email: ${user.email} | Estado: ${user.estadoUsuario} | Rol: ${user.idRol}`)
      })
    }

    await pool.close()
    console.log("\n✅ Inspección completada!")
  } catch (error) {
    console.error("❌ Error:", error.message)
    if (error.info) {
      console.error("   ", error.info.message)
    }
    process.exit(1)
  }
}

inspectSchema()
