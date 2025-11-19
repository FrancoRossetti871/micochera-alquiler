-- Crear tabla Incidentes si no existe
USE AlquiloMiCochera;
GO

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
GO
