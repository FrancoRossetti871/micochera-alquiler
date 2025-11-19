/**
 * Script para crear las tablas necesarias para Drilldown
 * Ejecutar con: node scripts/setup-drilldown-tables.js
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

async function setupTables() {
  try {
    console.log("📡 Conectando a la base de datos...\n")
    const pool = new sql.ConnectionPool(config)
    await pool.connect()
    console.log("✅ Conectado a BD\n")

    // Crear tabla Zona si no existe
    console.log("📝 Creando tabla Zona...")
    try {
      await pool.request().query(`
        CREATE TABLE [Zona] (
          idZona INT PRIMARY KEY IDENTITY(1,1),
          nombre NVARCHAR(100) NOT NULL,
          ciudad NVARCHAR(100) NOT NULL,
          provincia NVARCHAR(100) NOT NULL,
          coordenadas NVARCHAR(100),
          radioKm DECIMAL(5,2) DEFAULT 5.0
        )
      `)
      console.log("   ✅ Tabla Zona creada\n")
    } catch (err) {
      console.log("   ℹ️ Tabla Zona ya existe\n")
    }

    // Crear tabla Cochera si no existe
    console.log("📝 Creando tabla Cochera...")
    try {
      await pool.request().query(`
        CREATE TABLE [Cochera] (
          idCochera INT PRIMARY KEY IDENTITY(1,1),
          nombre NVARCHAR(100) NOT NULL,
          direccion NVARCHAR(255) NOT NULL,
          precioHora DECIMAL(10,2) NOT NULL,
          tipoVehiculo NVARCHAR(50) NOT NULL,
          estado NVARCHAR(50) DEFAULT 'DISPONIBLE',
          idZona INT NOT NULL,
          calificacion DECIMAL(3,2) DEFAULT 0,
          FOREIGN KEY (idZona) REFERENCES [Zona](idZona)
        )
      `)
      console.log("   ✅ Tabla Cochera creada\n")
    } catch (err) {
      console.log("   ℹ️ Tabla Cochera ya existe\n")
    }

    // Crear tabla Reserva si no existe
    console.log("📝 Creando tabla Reserva...")
    try {
      await pool.request().query(`
        CREATE TABLE [Reserva] (
          idReserva INT PRIMARY KEY IDENTITY(1,1),
          idCochera INT NOT NULL,
          idUsuario INT NOT NULL,
          fechaReserva DATE NOT NULL,
          horaInicio TIME NOT NULL,
          horaFin TIME NOT NULL,
          estado NVARCHAR(50) DEFAULT 'PENDIENTE',
          montoTotal DECIMAL(10,2) NOT NULL,
          FOREIGN KEY (idCochera) REFERENCES [Cochera](idCochera),
          FOREIGN KEY (idUsuario) REFERENCES [Usuario](idUsuario)
        )
      `)
      console.log("   ✅ Tabla Reserva creada\n")
    } catch (err) {
      console.log("   ℹ️ Tabla Reserva ya existe\n")
    }

    // Insertar datos de prueba en Zonas
    console.log("📝 Insertando zonas de prueba...")
    try {
      await pool.request().query(`
        INSERT INTO [Zona] (nombre, ciudad, provincia, coordenadas, radioKm)
        VALUES 
          ('Centro', 'Buenos Aires', 'Buenos Aires', '-34.6037,-58.3816', 5.0),
          ('La Plata', 'La Plata', 'Buenos Aires', '-34.9205,-57.9426', 3.0),
          ('Tigre', 'Tigre', 'Buenos Aires', '-34.4297,-58.5781', 4.0)
      `)
      console.log("   ✅ Zonas insertadas\n")
    } catch (err) {
      console.log("   ℹ️ Zonas ya existen\n")
    }

    // Insertar cocheras de prueba
    console.log("📝 Insertando cocheras de prueba...")
    try {
      await pool.request().query(`
        INSERT INTO [Cochera] (nombre, direccion, precioHora, tipoVehiculo, estado, idZona, calificacion)
        VALUES 
          ('Cochera Centro 1', 'Av. 9 de Julio 1000', 25.00, 'AUTO', 'DISPONIBLE', 1, 4.5),
          ('Cochera Centro 2', 'Av. Corrientes 500', 30.00, 'AUTO', 'OCUPADA', 1, 4.8),
          ('Cochera Centro 3', 'Calle Florida 700', 20.00, 'MOTO', 'DISPONIBLE', 1, 4.2),
          ('Cochera La Plata 1', 'Calle 7 No. 500', 15.00, 'AUTO', 'MANTENIMIENTO', 2, 3.9),
          ('Cochera La Plata 2', 'Calle 50 No. 800', 18.00, 'AUTO', 'DISPONIBLE', 2, 4.1),
          ('Cochera Tigre 1', 'Av. General Paz 1200', 22.00, 'CAMIONETA', 'DISPONIBLE', 3, 4.6)
      `)
      console.log("   ✅ Cocheras insertadas\n")
    } catch (err) {
      console.log("   ℹ️ Cocheras ya existen\n")
    }

    // Insertar reservas de prueba
    console.log("📝 Insertando reservas de prueba...")
    try {
      await pool.request().query(`
        INSERT INTO [Reserva] (idCochera, idUsuario, fechaReserva, horaInicio, horaFin, estado, montoTotal)
        VALUES 
          (1, 5, CAST('2025-11-15' AS DATE), '08:00', '12:00', 'CONFIRMADA', 100.00),
          (1, 5, CAST('2025-11-16' AS DATE), '14:00', '18:00', 'PENDIENTE', 100.00),
          (2, 5, CAST('2025-11-17' AS DATE), '09:00', '17:00', 'COMPLETADA', 240.00),
          (3, 5, CAST('2025-11-18' AS DATE), '10:00', '12:00', 'CANCELADA', 40.00),
          (5, 5, CAST('2025-11-20' AS DATE), '16:00', '20:00', 'CONFIRMADA', 72.00)
      `)
      console.log("   ✅ Reservas insertadas\n")
    } catch (err) {
      console.log("   ℹ️ Reservas ya existen\n")
    }

    console.log("=" .repeat(60))
    console.log("✅ Setup completado exitosamente!")
    console.log("=" .repeat(60))
    console.log("\n📊 Ahora puedes probar el Drilldown en el Dashboard\n")

    await pool.close()
  } catch (error) {
    console.error("\n❌ Error:", error.message)
    if (error.info) {
      console.error("   ", error.info.message)
    }
    process.exit(1)
  }
}

setupTables()
