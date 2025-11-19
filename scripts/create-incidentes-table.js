const sql = require('mssql');

const config = {
  server: '127.0.0.1',
  port: 1433,
  database: 'AlquiloMiCochera',
  user: 'appuser',
  password: 'App1234!',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
};

async function createIncidentesTable() {
  try {
    console.log('Conectando a la base de datos...');
    const pool = await sql.connect(config);
    
    console.log('Creando tabla Incidentes...');
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Incidentes]') AND type in (N'U'))
      BEGIN
          CREATE TABLE Incidentes (
              id_incidente INT PRIMARY KEY IDENTITY(1,1),
              id_reserva INT,
              id_reportante INT NOT NULL,
              id_reportado INT,
              tipo_incidente VARCHAR(50) NOT NULL,
              descripcion TEXT NOT NULL,
              estado VARCHAR(20) DEFAULT 'PENDIENTE',
              fecha_reporte DATETIME DEFAULT GETDATE(),
              fecha_resolucion DATETIME,
              accion_tomada TEXT,
              FOREIGN KEY (id_reportante) REFERENCES Usuarios(id_usuario)
          );
          PRINT 'Tabla Incidentes creada exitosamente';
      END
      ELSE
      BEGIN
          PRINT 'La tabla Incidentes ya existe';
      END
    `);
    
    console.log('✅ Tabla Incidentes creada exitosamente');
    await pool.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createIncidentesTable();
