-- ========================================
-- SCHEMA ACTUALIZADO - MiCochera
-- Versión: 2.0 (Noviembre 2025)
-- ========================================
-- Refleja la estructura real implementada
-- Sin tablas separadas de Propietario/Inquilino
-- ========================================

USE AlquiloMiCochera;
GO

-- ========================================
-- TABLA: Persona
-- Almacena datos personales básicos
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Persona')
BEGIN
    CREATE TABLE Persona (
        idPersona INT PRIMARY KEY IDENTITY(1,1),
        nombre NVARCHAR(50) NOT NULL,
        apellido NVARCHAR(50) NOT NULL,
        dni NVARCHAR(20) UNIQUE,
        telefono NVARCHAR(20),
        fechaNacimiento DATE,
        direccion NVARCHAR(200)
    );
    PRINT '✅ Tabla Persona creada';
END
ELSE
    PRINT '⚠️  Tabla Persona ya existe';
GO

-- ========================================
-- TABLA: Rol
-- Define los roles del sistema
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Rol')
BEGIN
    CREATE TABLE Rol (
        idRol INT PRIMARY KEY,
        nombreRol NVARCHAR(50) NOT NULL UNIQUE,
        descripcion NVARCHAR(200)
    );
    PRINT '✅ Tabla Rol creada';
    
    -- Insertar roles
    INSERT INTO Rol (idRol, nombreRol, descripcion) VALUES
        (1, 'Administrador', 'Gestiona incidentes y usuarios'),
        (2, 'Propietario', 'Publica y gestiona cocheras'),
        (3, 'Conductor', 'Reserva cocheras y reporta incidentes');
    PRINT '✅ Roles insertados';
END
ELSE
    PRINT '⚠️  Tabla Rol ya existe';
GO

-- ========================================
-- TABLA: Usuario
-- Usuario único - NO hay tablas separadas
-- Un usuario puede ser propietario E inquilino
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Usuario')
BEGIN
    CREATE TABLE Usuario (
        idUsuario INT PRIMARY KEY IDENTITY(1,1),
        idPersona INT NOT NULL,
        email NVARCHAR(100) NOT NULL UNIQUE,
        contraseñaHash NVARCHAR(255) NOT NULL,
        estadoUsuario NVARCHAR(20) NOT NULL DEFAULT 'Activo',
        idRol INT NOT NULL DEFAULT 3,
        fechaRegistro DATETIME DEFAULT GETDATE(),
        ultimoAcceso DATETIME,
        CONSTRAINT FK_Usuario_Persona FOREIGN KEY (idPersona) REFERENCES Persona(idPersona),
        CONSTRAINT FK_Usuario_Rol FOREIGN KEY (idRol) REFERENCES Rol(idRol),
        CONSTRAINT CK_Usuario_Estado CHECK (estadoUsuario IN ('Activo', 'Inactivo', 'Suspendido'))
    );
    PRINT '✅ Tabla Usuario creada';
END
ELSE
    PRINT '⚠️  Tabla Usuario ya existe';
GO

-- ========================================
-- TABLA: Administrador
-- Tabla separada para administradores
-- Referencia a Persona (no a Usuario)
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Administrador')
BEGIN
    CREATE TABLE Administrador (
        idPersona INT PRIMARY KEY,
        fechaAsignacion DATETIME DEFAULT GETDATE(),
        nivelAcceso NVARCHAR(20) DEFAULT 'Moderador',
        activo BIT DEFAULT 1,
        CONSTRAINT FK_Administrador_Persona FOREIGN KEY (idPersona) REFERENCES Persona(idPersona),
        CONSTRAINT CK_Administrador_Nivel CHECK (nivelAcceso IN ('Moderador', 'Admin', 'SuperAdmin'))
    );
    PRINT '✅ Tabla Administrador creada';
END
ELSE
    PRINT '⚠️  Tabla Administrador ya existe';
GO

-- ========================================
-- TABLA: Zona
-- Zonas geográficas para ubicación
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Zona')
BEGIN
    CREATE TABLE Zona (
        idZona INT PRIMARY KEY IDENTITY(1,1),
        nombre NVARCHAR(100) NOT NULL,
        ciudad NVARCHAR(100) NOT NULL,
        provincia NVARCHAR(100) NOT NULL,
        pais NVARCHAR(50) DEFAULT 'Argentina',
        codigoPostal NVARCHAR(10)
    );
    PRINT '✅ Tabla Zona creada';
END
ELSE
    PRINT '⚠️  Tabla Zona ya existe';
GO

-- ========================================
-- TABLA: Cochera
-- Propiedad publicada por un propietario
-- idPropietario → Usuario.idUsuario
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Cochera')
BEGIN
    CREATE TABLE Cochera (
        idCochera INT PRIMARY KEY IDENTITY(1,1),
        idPropietario INT NOT NULL,
        idZona INT NOT NULL,
        direccion NVARCHAR(255) NOT NULL,
        descripcion NVARCHAR(500),
        precioPorHora DECIMAL(10,2) NOT NULL,
        tipoVehiculo NVARCHAR(50) NOT NULL DEFAULT 'AUTO',
        estado NVARCHAR(20) DEFAULT 'Disponible',
        fechaCreacion DATETIME DEFAULT GETDATE(),
        CONSTRAINT FK_Cochera_Propietario FOREIGN KEY (idPropietario) REFERENCES Usuario(idUsuario),
        CONSTRAINT FK_Cochera_Zona FOREIGN KEY (idZona) REFERENCES Zona(idZona),
        CONSTRAINT CK_Cochera_TipoVehiculo CHECK (tipoVehiculo IN ('AUTO', 'MOTO', 'CAMIONETA', 'TODOS')),
        CONSTRAINT CK_Cochera_Estado CHECK (estado IN ('Disponible', 'Ocupada', 'Mantenimiento', 'Inactiva'))
    );
    PRINT '✅ Tabla Cochera creada';
END
ELSE
    PRINT '⚠️  Tabla Cochera ya existe';
GO

-- ========================================
-- TABLA: Disponibilidad
-- Define horarios de disponibilidad
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Disponibilidad')
BEGIN
    CREATE TABLE Disponibilidad (
        idDisponibilidad INT PRIMARY KEY IDENTITY(1,1),
        idCochera INT NOT NULL,
        diaSemana INT NOT NULL,
        horaInicio TIME NOT NULL,
        horaFin TIME NOT NULL,
        activo BIT DEFAULT 1,
        CONSTRAINT FK_Disponibilidad_Cochera FOREIGN KEY (idCochera) REFERENCES Cochera(idCochera),
        CONSTRAINT CK_Disponibilidad_Dia CHECK (diaSemana BETWEEN 1 AND 7)
    );
    PRINT '✅ Tabla Disponibilidad creada';
END
ELSE
    PRINT '⚠️  Tabla Disponibilidad ya existe';
GO

-- ========================================
-- TABLA: Reserva
-- Reserva de cochera por un inquilino
-- idInquilino → Usuario.idUsuario
-- El mismo usuario puede ser propietario E inquilino
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Reserva')
BEGIN
    CREATE TABLE Reserva (
        idReserva INT PRIMARY KEY IDENTITY(1,1),
        idCochera INT NOT NULL,
        idInquilino INT NOT NULL,
        fechaReserva DATE NOT NULL,
        horaInicio TIME NOT NULL,
        horaFin TIME NOT NULL,
        estado NVARCHAR(20) DEFAULT 'Pendiente',
        montoTotal DECIMAL(10,2) NOT NULL,
        fechaSolicitud DATETIME DEFAULT GETDATE(),
        fechaRespuesta DATETIME,
        observaciones NVARCHAR(500),
        CONSTRAINT FK_Reserva_Cochera FOREIGN KEY (idCochera) REFERENCES Cochera(idCochera),
        CONSTRAINT FK_Reserva_Inquilino FOREIGN KEY (idInquilino) REFERENCES Usuario(idUsuario),
        CONSTRAINT CK_Reserva_Estado CHECK (estado IN ('Pendiente', 'Aprobada', 'Rechazada', 'Confirmada', 'Completada', 'Cancelada'))
    );
    PRINT '✅ Tabla Reserva creada';
END
ELSE
    PRINT '⚠️  Tabla Reserva ya existe';
GO

-- ========================================
-- TABLA: Incidente
-- Reportes de problemas
-- IMPORTANTE: Sin constraint FK_Incidente_Reserva
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Incidente')
BEGIN
    CREATE TABLE Incidente (
        idIncidente INT PRIMARY KEY IDENTITY(1,1),
        idReserva INT NULL,  -- Puede ser NULL (sin constraint FK)
        idPersonaAdm INT NOT NULL,
        tipo NVARCHAR(50) NOT NULL,
        descripcion NVARCHAR(500) NOT NULL,
        estado NVARCHAR(50) NOT NULL DEFAULT 'PENDIENTE',
        fechaReporte DATETIME DEFAULT GETDATE(),
        fechaResolucion DATETIME NULL,
        urgente BIT DEFAULT 0,
        CONSTRAINT FK_Incidente_Administrador FOREIGN KEY (idPersonaAdm) REFERENCES Administrador(idPersona),
        CONSTRAINT CK_Incidente_Tipo CHECK (tipo IN ('access', 'damage', 'security', 'cleanliness', 'payment', 'owner', 'other')),
        CONSTRAINT CK_Incidente_Estado CHECK (estado IN ('PENDIENTE', 'EN_REVISION', 'RESUELTO', 'CERRADO'))
    );
    PRINT '✅ Tabla Incidente creada';
    PRINT '⚠️  NOTA: idReserva es NULL permitido (sin FK constraint)';
END
ELSE
BEGIN
    PRINT '⚠️  Tabla Incidente ya existe';
    
    -- Verificar si existe el constraint FK_Incidente_Reserva
    IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Incidente_Reserva')
    BEGIN
        PRINT '⚠️  ATENCIÓN: Constraint FK_Incidente_Reserva existe';
        PRINT '💡 Para eliminarlo ejecuta:';
        PRINT '   ALTER TABLE Incidente DROP CONSTRAINT FK_Incidente_Reserva;';
    END
    ELSE
        PRINT '✅ Constraint FK_Incidente_Reserva no existe (correcto)';
END
GO

-- ========================================
-- TABLA: Pago
-- Gestión de pagos de reservas
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Pago')
BEGIN
    CREATE TABLE Pago (
        idPago INT PRIMARY KEY IDENTITY(1,1),
        idReserva INT NOT NULL,
        monto DECIMAL(10,2) NOT NULL,
        metodoPago NVARCHAR(50) NOT NULL,
        estado NVARCHAR(20) DEFAULT 'Pendiente',
        fechaPago DATETIME DEFAULT GETDATE(),
        referenciaExterna NVARCHAR(255),
        comisionPlataforma DECIMAL(10,2) DEFAULT 0.00,
        CONSTRAINT FK_Pago_Reserva FOREIGN KEY (idReserva) REFERENCES Reserva(idReserva),
        CONSTRAINT CK_Pago_Metodo CHECK (metodoPago IN ('Tarjeta', 'BilleteraVirtual', 'Transferencia', 'Efectivo')),
        CONSTRAINT CK_Pago_Estado CHECK (estado IN ('Pendiente', 'Procesado', 'Completado', 'Fallido', 'Reembolsado'))
    );
    PRINT '✅ Tabla Pago creada';
END
ELSE
    PRINT '⚠️  Tabla Pago ya existe';
GO

-- ========================================
-- TABLA: Calificacion
-- Sistema de reseñas
-- ========================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Calificacion')
BEGIN
    CREATE TABLE Calificacion (
        idCalificacion INT PRIMARY KEY IDENTITY(1,1),
        idReserva INT NOT NULL,
        idCalificador INT NOT NULL,
        idCalificado INT NOT NULL,
        puntuacion INT NOT NULL,
        comentario NVARCHAR(500),
        fechaCalificacion DATETIME DEFAULT GETDATE(),
        CONSTRAINT FK_Calificacion_Reserva FOREIGN KEY (idReserva) REFERENCES Reserva(idReserva),
        CONSTRAINT FK_Calificacion_Calificador FOREIGN KEY (idCalificador) REFERENCES Usuario(idUsuario),
        CONSTRAINT FK_Calificacion_Calificado FOREIGN KEY (idCalificado) REFERENCES Usuario(idUsuario),
        CONSTRAINT CK_Calificacion_Puntuacion CHECK (puntuacion BETWEEN 1 AND 5)
    );
    PRINT '✅ Tabla Calificacion creada';
END
ELSE
    PRINT '⚠️  Tabla Calificacion ya existe';
GO

-- ========================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ========================================
PRINT '';
PRINT '========================================';
PRINT 'CREANDO ÍNDICES...';
PRINT '========================================';

-- Índices en Usuario
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Usuario_Email')
    CREATE INDEX IX_Usuario_Email ON Usuario(email);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Usuario_IdPersona')
    CREATE INDEX IX_Usuario_IdPersona ON Usuario(idPersona);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Usuario_IdRol')
    CREATE INDEX IX_Usuario_IdRol ON Usuario(idRol);

-- Índices en Cochera
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Cochera_IdPropietario')
    CREATE INDEX IX_Cochera_IdPropietario ON Cochera(idPropietario);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Cochera_IdZona')
    CREATE INDEX IX_Cochera_IdZona ON Cochera(idZona);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Cochera_Estado')
    CREATE INDEX IX_Cochera_Estado ON Cochera(estado);

-- Índices en Reserva
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reserva_IdCochera')
    CREATE INDEX IX_Reserva_IdCochera ON Reserva(idCochera);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reserva_IdInquilino')
    CREATE INDEX IX_Reserva_IdInquilino ON Reserva(idInquilino);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reserva_FechaReserva')
    CREATE INDEX IX_Reserva_FechaReserva ON Reserva(fechaReserva);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reserva_Estado')
    CREATE INDEX IX_Reserva_Estado ON Reserva(estado);

-- Índices en Incidente
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Incidente_Estado')
    CREATE INDEX IX_Incidente_Estado ON Incidente(estado);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Incidente_Tipo')
    CREATE INDEX IX_Incidente_Tipo ON Incidente(tipo);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Incidente_IdPersonaAdm')
    CREATE INDEX IX_Incidente_IdPersonaAdm ON Incidente(idPersonaAdm);

PRINT '✅ Índices creados/verificados';
GO

-- ========================================
-- RESUMEN DE DECISIONES DE DISEÑO
-- ========================================
PRINT '';
PRINT '========================================';
PRINT 'RESUMEN DE DISEÑO';
PRINT '========================================';
PRINT '';
PRINT '✅ Usuario Único:';
PRINT '   - NO hay tablas Propietario e Inquilino separadas';
PRINT '   - Un usuario puede ser propietario E inquilino';
PRINT '   - Cochera.idPropietario → Usuario.idUsuario';
PRINT '   - Reserva.idInquilino → Usuario.idUsuario';
PRINT '';
PRINT '✅ Administrador Separado:';
PRINT '   - Tabla Administrador referencia a Persona';
PRINT '   - Permite administradores sin usuario activo';
PRINT '';
PRINT '⚠️  Incidente Sin Constraint FK:';
PRINT '   - idReserva puede ser NULL';
PRINT '   - Permite reportes sin reserva asociada';
PRINT '   - Constraint FK_Incidente_Reserva ELIMINADO';
PRINT '';
PRINT '✅ Relaciones Clave:';
PRINT '   - Usuario → Persona (1:1)';
PRINT '   - Usuario → Rol (N:1)';
PRINT '   - Cochera → Usuario[propietario] (N:1)';
PRINT '   - Reserva → Usuario[inquilino] (N:1)';
PRINT '   - Reserva → Cochera (N:1)';
PRINT '   - Incidente → Administrador (N:1)';
PRINT '';
PRINT '========================================';
PRINT 'SCHEMA ACTUALIZADO COMPLETADO ✅';
PRINT '========================================';
GO

-- ========================================
-- QUERIES DE VERIFICACIÓN
-- ========================================
PRINT '';
PRINT '========================================';
PRINT 'VERIFICACIÓN DE TABLAS';
PRINT '========================================';

SELECT 
    t.name AS 'Tabla',
    SUM(p.rows) AS 'Registros'
FROM sys.tables t
INNER JOIN sys.partitions p ON t.object_id = p.object_id
WHERE t.name IN ('Persona', 'Usuario', 'Rol', 'Administrador', 'Cochera', 'Reserva', 'Incidente', 'Zona')
  AND p.index_id IN (0,1)
GROUP BY t.name
ORDER BY t.name;

PRINT '';
PRINT '========================================';
PRINT 'VERIFICACIÓN DE FOREIGN KEYS';
PRINT '========================================';

SELECT 
    fk.name AS 'Constraint',
    OBJECT_NAME(fk.parent_object_id) AS 'Tabla Origen',
    OBJECT_NAME(fk.referenced_object_id) AS 'Tabla Destino'
FROM sys.foreign_keys fk
WHERE OBJECT_NAME(fk.parent_object_id) IN ('Usuario', 'Cochera', 'Reserva', 'Incidente', 'Administrador')
ORDER BY OBJECT_NAME(fk.parent_object_id);

PRINT '';
PRINT '========================================';
PRINT 'Script completado exitosamente';
PRINT 'Fecha: ' + CONVERT(VARCHAR, GETDATE(), 120);
PRINT '========================================';
