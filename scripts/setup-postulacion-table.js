/**
 * Script para crear la tabla PostulacionAdministrador
 * Ejecuta el SQL desde Node.js
 */

const sql = require("mssql")
const fs = require("fs")
const path = require("path")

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

async function createPostulacionTable() {
  let pool
  try {
    console.log("📡 Conectando a la base de datos...")
    pool = await sql.connect(config)
    console.log("✅ Conectado\n")

    console.log("📋 Creando tabla [PostulacionAdministrador]...\n")

    // Verificar si la tabla ya existe
    const tableCheck = await pool.request().query(`
      SELECT * FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'PostulacionAdministrador'
    `)

    if (tableCheck.recordset.length > 0) {
      console.log("⚠️  La tabla [PostulacionAdministrador] ya existe")
      console.log("   ¿Deseas continuar? La tabla no se modificará.\n")
    } else {
      // Crear tabla
      await pool.request().query(`
        CREATE TABLE [PostulacionAdministrador] (
          idPostulacion INT PRIMARY KEY IDENTITY(1,1),
          idUsuario INT NOT NULL,
          fechaPostulacion DATETIME DEFAULT GETDATE(),
          cv VARBINARY(MAX) NULL,
          nombreArchivo NVARCHAR(255) NULL,
          tamañoArchivo INT NULL,
          experiencia NVARCHAR(500) NULL,
          motivacion NVARCHAR(1000) NULL,
          estado NVARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Aprobada', 'Rechazada')),
          comentarioEvaluador NVARCHAR(500) NULL,
          fechaEvaluacion DATETIME NULL,
          idEvaluador INT NULL,
          
          CONSTRAINT FK_PostulacionAdmin_Usuario FOREIGN KEY (idUsuario) REFERENCES [Usuario](idUsuario),
          CONSTRAINT FK_PostulacionAdmin_Evaluador FOREIGN KEY (idEvaluador) REFERENCES [Usuario](idUsuario)
        )
      `)
      console.log("✅ Tabla [PostulacionAdministrador] creada exitosamente\n")

      // Crear índices
      await pool.request().query(`
        CREATE INDEX IX_PostulacionAdmin_Usuario ON [PostulacionAdministrador](idUsuario)
      `)
      console.log("✅ Índice IX_PostulacionAdmin_Usuario creado")

      await pool.request().query(`
        CREATE INDEX IX_PostulacionAdmin_Estado ON [PostulacionAdministrador](estado)
      `)
      console.log("✅ Índice IX_PostulacionAdmin_Estado creado\n")
    }

    // Mostrar estructura de la tabla
    console.log("📋 Estructura de la tabla [PostulacionAdministrador]:")
    console.log("============================================================\n")

    const columns = await pool.request().query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        CHARACTER_MAXIMUM_LENGTH,
        IS_NULLABLE,
        COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'PostulacionAdministrador'
      ORDER BY ORDINAL_POSITION
    `)

    columns.recordset.forEach(col => {
      const length = col.CHARACTER_MAXIMUM_LENGTH === -1 
        ? '(MAX)' 
        : col.CHARACTER_MAXIMUM_LENGTH 
        ? `(${col.CHARACTER_MAXIMUM_LENGTH})` 
        : ''
      const nullable = col.IS_NULLABLE === 'YES' ? '✓ NULL' : '✗ NOT NULL'
      const defaultVal = col.COLUMN_DEFAULT ? ` DEFAULT ${col.COLUMN_DEFAULT}` : ''
      
      console.log(`  • ${col.COLUMN_NAME.padEnd(25)} ${(col.DATA_TYPE + length).padEnd(20)} ${nullable}${defaultVal}`)
    })

    console.log("\n============================================================")
    console.log("\n✅ Script completado exitosamente")
    console.log("📌 La tabla está lista para recibir postulaciones")

    // Mostrar datos de ejemplo si existen
    const count = await pool.request().query(`
      SELECT COUNT(*) as total FROM [PostulacionAdministrador]
    `)
    
    console.log(`\n📊 Postulaciones actuales: ${count.recordset[0].total}`)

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

createPostulacionTable()
