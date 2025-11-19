/**
 * Script para actualizar los nombres de roles a la nomenclatura profesional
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

async function updateRoles() {
  let pool
  try {
    console.log("📡 Conectando a la base de datos...")
    pool = await sql.connect(config)
    console.log("✅ Conectado\n")

    console.log("🔄 Actualizando nomenclatura de roles...\n")

    // Actualizar rol 1: Admin → Administrador
    await pool.request().query(`
      UPDATE [Rol] 
      SET nombre = 'Administrador',
          descripcion = 'Acceso completo: moderación, estadísticas, gestión de usuarios y reportes',
          estado = 1
      WHERE idRol = 1
    `)
    console.log("  ✅ Rol 1: Administrador actualizado")

    // Actualizar rol 2: Propietario
    await pool.request().query(`
      UPDATE [Rol] 
      SET nombre = 'Propietario',
          descripcion = 'Publica cocheras, gestiona reservas, consulta ingresos y califica conductores',
          estado = 1
      WHERE idRol = 2
    `)
    console.log("  ✅ Rol 2: Propietario actualizado")

    // Actualizar rol 3: Inquilino → Conductor
    await pool.request().query(`
      UPDATE [Rol] 
      SET nombre = 'Conductor',
          descripcion = 'Busca y reserva cocheras, realiza pagos y califica propietarios',
          estado = 1
      WHERE idRol = 3
    `)
    console.log("  ✅ Rol 3: Conductor actualizado\n")

    // Mostrar roles actualizados
    console.log("📊 Roles actualizados en el sistema:")
    console.log("============================================================\n")
    
    const roles = await pool.request().query("SELECT * FROM [Rol] ORDER BY idRol")
    
    roles.recordset.forEach(rol => {
      console.log(`  🔹 ID: ${rol.idRol} - ${rol.nombre}`)
      console.log(`     ${rol.descripcion}`)
      console.log(`     Estado: ${rol.estado === 1 ? '✅ Activo' : '❌ Inactivo'}`)
      console.log()
    })

    console.log("============================================================")
    console.log("\n✅ Actualización completada!")
    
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

updateRoles()
