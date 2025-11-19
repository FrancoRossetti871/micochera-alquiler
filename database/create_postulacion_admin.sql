-- ============================================================
-- TABLA: PostulacionAdministrador
-- Sistema de postulación para usuarios que desean ser Administradores
-- ============================================================

-- Crear tabla de postulaciones
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[PostulacionAdministrador]') AND type in (N'U'))
BEGIN
    CREATE TABLE [PostulacionAdministrador] (
        idPostulacion INT PRIMARY KEY IDENTITY(1,1),
        idUsuario INT NOT NULL,
        fechaPostulacion DATETIME DEFAULT GETDATE(),
        cv VARBINARY(MAX) NULL,                    -- Archivo PDF del CV
        nombreArchivo NVARCHAR(255) NULL,          -- Nombre original del archivo
        tamañoArchivo INT NULL,                     -- Tamaño en bytes
        experiencia NVARCHAR(500) NULL,            -- Descripción de experiencia
        motivacion NVARCHAR(1000) NULL,            -- Por qué quiere ser admin
        estado NVARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Aprobada', 'Rechazada')),
        comentarioEvaluador NVARCHAR(500) NULL,    -- Comentarios del supervisor
        fechaEvaluacion DATETIME NULL,             -- Cuándo fue evaluada
        idEvaluador INT NULL,                      -- Quién evaluó (idUsuario del admin)
        
        -- Constraints
        CONSTRAINT FK_PostulacionAdmin_Usuario FOREIGN KEY (idUsuario) REFERENCES [Usuario](idUsuario),
        CONSTRAINT FK_PostulacionAdmin_Evaluador FOREIGN KEY (idEvaluador) REFERENCES [Usuario](idUsuario)
    );
    
    PRINT '✅ Tabla [PostulacionAdministrador] creada exitosamente';
END
ELSE
BEGIN
    PRINT '⚠️  Tabla [PostulacionAdministrador] ya existe';
END
GO

-- Crear índices para mejorar performance
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_PostulacionAdmin_Usuario')
BEGIN
    CREATE INDEX IX_PostulacionAdmin_Usuario ON [PostulacionAdministrador](idUsuario);
    PRINT '✅ Índice IX_PostulacionAdmin_Usuario creado';
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_PostulacionAdmin_Estado')
BEGIN
    CREATE INDEX IX_PostulacionAdmin_Estado ON [PostulacionAdministrador](estado);
    PRINT '✅ Índice IX_PostulacionAdmin_Estado creado';
END
GO

-- Mostrar estructura de la tabla
PRINT '';
PRINT '📋 Estructura de la tabla [PostulacionAdministrador]:';
PRINT '============================================================';
SELECT 
    COLUMN_NAME as 'Columna',
    DATA_TYPE as 'Tipo',
    CHARACTER_MAXIMUM_LENGTH as 'Tamaño',
    IS_NULLABLE as 'Nullable'
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'PostulacionAdministrador'
ORDER BY ORDINAL_POSITION;
GO

PRINT '';
PRINT '✅ Script completado exitosamente';
PRINT '📌 La tabla está lista para recibir postulaciones';
