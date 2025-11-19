-- Actualizar tabla Incidentes para soportar el nuevo sistema de reportes
USE AlquiloMiCochera;
GO

-- Agregar columnas si no existen
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Incidentes') AND name = 'id_cochera')
BEGIN
    ALTER TABLE Incidentes ADD id_cochera INT;
    ALTER TABLE Incidentes ADD CONSTRAINT FK_Incidentes_Cochera FOREIGN KEY (id_cochera) REFERENCES Cocheras(id_cochera);
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Incidentes') AND name = 'fecha_incidente')
BEGIN
    ALTER TABLE Incidentes ADD fecha_incidente DATE;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Incidentes') AND name = 'evidencia_url')
BEGIN
    ALTER TABLE Incidentes ADD evidencia_url VARCHAR(500);
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Incidentes') AND name = 'urgente')
BEGIN
    ALTER TABLE Incidentes ADD urgente BIT DEFAULT 0;
END
GO

-- Actualizar tipos de incidente válidos
-- damage, security, access, cleanliness, payment, owner, other
PRINT 'Tabla Incidentes actualizada correctamente';
GO
