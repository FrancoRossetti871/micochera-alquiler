-- CANÓNICO DE BASE DE DATOS - MiCochera
-- Sistema de Alquiler Temporal de Cocheras

-- Tabla de Usuarios (Propietarios e Inquilinos)
CREATE TABLE Usuarios (
    id_usuario INT PRIMARY KEY IDENTITY(1,1),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(500) NOT NULL, -- Encriptado en Base64
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(20) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    fecha_registro DATETIME DEFAULT GETDATE(),
    estado VARCHAR(20) DEFAULT 'ACTIVO', -- ACTIVO, SUSPENDIDO, BLOQUEADO
    verificado BIT DEFAULT 0,
    foto_perfil VARCHAR(500),
    calificacion_promedio DECIMAL(3,2) DEFAULT 0.00,
    total_calificaciones INT DEFAULT 0
);

-- Tabla de Zonas Geográficas
CREATE TABLE Zonas (
    id_zona INT PRIMARY KEY IDENTITY(1,1),
    nombre VARCHAR(100) NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    provincia VARCHAR(100) NOT NULL,
    coordenadas_centro VARCHAR(100), -- lat,lng del centro de la zona
    radio_km DECIMAL(5,2) DEFAULT 5.0
);

-- Tabla de Cocheras
CREATE TABLE Cocheras (
    id_cochera INT PRIMARY KEY IDENTITY(1,1),
    id_propietario INT NOT NULL,
    id_zona INT NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    descripcion TEXT,
    precio_por_hora DECIMAL(10,2) NOT NULL,
    tipo_vehiculo VARCHAR(50) NOT NULL, -- AUTO, MOTO, CAMIONETA, TODOS
    estado VARCHAR(20) DEFAULT 'DISPONIBLE', -- DISPONIBLE, OCUPADA, MANTENIMIENTO, INACTIVA
    fecha_creacion DATETIME DEFAULT GETDATE(),
    fotos TEXT, -- URLs separadas por comas
    condiciones TEXT,
    calificacion_promedio DECIMAL(3,2) DEFAULT 0.00,
    total_reservas INT DEFAULT 0,
    FOREIGN KEY (id_propietario) REFERENCES Usuarios(id_usuario),
    FOREIGN KEY (id_zona) REFERENCES Zonas(id_zona)
);

-- Tabla de Disponibilidad Horaria de Cocheras
CREATE TABLE Disponibilidad (
    id_disponibilidad INT PRIMARY KEY IDENTITY(1,1),
    id_cochera INT NOT NULL,
    dia_semana INT NOT NULL, -- 1=Lunes, 7=Domingo
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    activo BIT DEFAULT 1,
    FOREIGN KEY (id_cochera) REFERENCES Cocheras(id_cochera)
);

-- Tabla de Reservas
CREATE TABLE Reservas (
    id_reserva INT PRIMARY KEY IDENTITY(1,1),
    id_cochera INT NOT NULL,
    id_inquilino INT NOT NULL,
    fecha_reserva DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado VARCHAR(20) DEFAULT 'PENDIENTE', -- PENDIENTE, APROBADA, RECHAZADA, CONFIRMADA, COMPLETADA, CANCELADA
    fecha_solicitud DATETIME DEFAULT GETDATE(),
    fecha_respuesta DATETIME,
    monto_total DECIMAL(10,2) NOT NULL,
    observaciones TEXT,
    FOREIGN KEY (id_cochera) REFERENCES Cocheras(id_cochera),
    FOREIGN KEY (id_inquilino) REFERENCES Usuarios(id_usuario)
);

-- Tabla de Pagos
CREATE TABLE Pagos (
    id_pago INT PRIMARY KEY IDENTITY(1,1),
    id_reserva INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL, -- TARJETA, BILLETERA_VIRTUAL
    estado VARCHAR(20) DEFAULT 'PENDIENTE', -- PENDIENTE, PROCESADO, COMPLETADO, FALLIDO, REEMBOLSADO
    fecha_pago DATETIME DEFAULT GETDATE(),
    referencia_externa VARCHAR(255),
    comision_plataforma DECIMAL(10,2) DEFAULT 0.00,
    FOREIGN KEY (id_reserva) REFERENCES Reservas(id_reserva)
);

-- Tabla de Calificaciones
CREATE TABLE Calificaciones (
    id_calificacion INT PRIMARY KEY IDENTITY(1,1),
    id_reserva INT NOT NULL,
    id_calificador INT NOT NULL, -- Usuario que califica
    id_calificado INT NOT NULL, -- Usuario calificado
    puntuacion INT NOT NULL CHECK (puntuacion >= 1 AND puntuacion <= 5),
    comentario TEXT,
    fecha_calificacion DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (id_reserva) REFERENCES Reservas(id_reserva),
    FOREIGN KEY (id_calificador) REFERENCES Usuarios(id_usuario),
    FOREIGN KEY (id_calificado) REFERENCES Usuarios(id_usuario)
);

-- Tabla de Mensajes
CREATE TABLE Mensajes (
    id_mensaje INT PRIMARY KEY IDENTITY(1,1),
    id_reserva INT NOT NULL,
    id_remitente INT NOT NULL,
    id_destinatario INT NOT NULL,
    mensaje TEXT NOT NULL,
    fecha_envio DATETIME DEFAULT GETDATE(),
    leido BIT DEFAULT 0,
    FOREIGN KEY (id_reserva) REFERENCES Reservas(id_reserva),
    FOREIGN KEY (id_remitente) REFERENCES Usuarios(id_usuario),
    FOREIGN KEY (id_destinatario) REFERENCES Usuarios(id_usuario)
);

-- Tabla de Incidentes
CREATE TABLE Incidentes (
    id_incidente INT PRIMARY KEY IDENTITY(1,1),
    id_reserva INT,
    id_reportante INT NOT NULL,
    id_reportado INT,
    tipo_incidente VARCHAR(50) NOT NULL, -- DANO_PROPIEDAD, COMPORTAMIENTO, PAGO, OTRO
    descripcion TEXT NOT NULL,
    estado VARCHAR(20) DEFAULT 'PENDIENTE', -- PENDIENTE, EN_REVISION, RESUELTO, CERRADO
    fecha_reporte DATETIME DEFAULT GETDATE(),
    fecha_resolucion DATETIME,
    accion_tomada TEXT,
    FOREIGN KEY (id_reserva) REFERENCES Reservas(id_reserva),
    FOREIGN KEY (id_reportante) REFERENCES Usuarios(id_usuario),
    FOREIGN KEY (id_reportado) REFERENCES Usuarios(id_usuario)
);

-- Tabla de Administradores
CREATE TABLE Administradores (
    id_admin INT PRIMARY KEY IDENTITY(1,1),
    id_usuario INT NOT NULL,
    nivel_acceso VARCHAR(20) DEFAULT 'MODERADOR', -- MODERADOR, ADMIN, SUPER_ADMIN
    fecha_asignacion DATETIME DEFAULT GETDATE(),
    activo BIT DEFAULT 1,
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario)
);

-- Índices para optimizar consultas
CREATE INDEX IX_Usuarios_Email ON Usuarios(email);
CREATE INDEX IX_Usuarios_DNI ON Usuarios(dni);
CREATE INDEX IX_Cocheras_Propietario ON Cocheras(id_propietario);
CREATE INDEX IX_Cocheras_Zona ON Cocheras(id_zona);
CREATE INDEX IX_Cocheras_Estado ON Cocheras(estado);
CREATE INDEX IX_Reservas_Cochera ON Reservas(id_cochera);
CREATE INDEX IX_Reservas_Inquilino ON Reservas(id_inquilino);
CREATE INDEX IX_Reservas_Estado ON Reservas(estado);
CREATE INDEX IX_Reservas_Fecha ON Reservas(fecha_reserva);
CREATE INDEX IX_Pagos_Reserva ON Pagos(id_reserva);
CREATE INDEX IX_Pagos_Estado ON Pagos(estado);
