-- DATOS DE MUESTRA PARA TESTING - MiCochera

-- Insertar Zonas
INSERT INTO Zonas (nombre, ciudad, provincia, coordenadas_centro, radio_km) VALUES
('Centro', 'Rosario', 'Santa Fe', '-32.9442,-60.6505', 3.0),
('Zona Norte', 'Rosario', 'Santa Fe', '-32.9200,-60.6400', 4.0),
('Zona Sur', 'Rosario', 'Santa Fe', '-32.9700,-60.6600', 3.5),
('Microcentro', 'Buenos Aires', 'CABA', '-34.6037,-58.3816', 2.0);

-- Insertar Usuarios (contraseñas en Base64: "1234" = "MTIzNA==")
INSERT INTO Usuarios (email, password_hash, nombre, apellido, dni, telefono, verificado, calificacion_promedio, total_calificaciones) VALUES
('admin@micochera.com', 'MTIzNA==', 'Admin', 'Sistema', '12345678', '341-1234567', 1, 5.00, 0),
('juan.perez@email.com', 'MTIzNA==', 'Juan', 'Pérez', '20123456', '341-2345678', 1, 4.8, 25),
('maria.garcia@email.com', 'MTIzNA==', 'María', 'García', '25987654', '341-3456789', 1, 4.6, 18),
('carlos.lopez@email.com', 'MTIzNA==', 'Carlos', 'López', '30456789', '341-4567890', 1, 4.9, 32),
('ana.martinez@email.com', 'MTIzNA==', 'Ana', 'Martínez', '28765432', '341-5678901', 1, 4.7, 22);

-- Insertar Administradores
INSERT INTO Administradores (id_usuario, nivel_acceso) VALUES
(1, 'SUPER_ADMIN');

-- Insertar Cocheras
INSERT INTO Cocheras (id_propietario, id_zona, direccion, descripcion, precio_por_hora, tipo_vehiculo, estado, calificacion_promedio, total_reservas) VALUES
(2, 1, 'San Martín 1234', 'Cochera cubierta en edificio céntrico', 150.00, 'AUTO', 'DISPONIBLE', 4.8, 45),
(2, 1, 'Córdoba 567', 'Estacionamiento al aire libre', 100.00, 'TODOS', 'DISPONIBLE', 4.5, 28),
(3, 2, 'Pellegrini 890', 'Garage privado con portón automático', 200.00, 'AUTO', 'DISPONIBLE', 4.9, 67),
(4, 1, 'Mitre 345', 'Plaza de estacionamiento techada', 120.00, 'MOTO', 'DISPONIBLE', 4.6, 33),
(4, 3, 'Oroño 1567', 'Cochera en casa particular', 180.00, 'CAMIONETA', 'MANTENIMIENTO', 4.7, 19);

-- Insertar Disponibilidad (Lunes a Viernes, 8:00 a 18:00)
INSERT INTO Disponibilidad (id_cochera, dia_semana, hora_inicio, hora_fin) VALUES
(1, 1, '08:00', '18:00'), (1, 2, '08:00', '18:00'), (1, 3, '08:00', '18:00'), (1, 4, '08:00', '18:00'), (1, 5, '08:00', '18:00'),
(2, 1, '07:00', '20:00'), (2, 2, '07:00', '20:00'), (2, 3, '07:00', '20:00'), (2, 4, '07:00', '20:00'), (2, 5, '07:00', '20:00'),
(3, 1, '09:00', '17:00'), (3, 2, '09:00', '17:00'), (3, 3, '09:00', '17:00'), (3, 4, '09:00', '17:00'), (3, 5, '09:00', '17:00');

-- Insertar Reservas
INSERT INTO Reservas (id_cochera, id_inquilino, fecha_reserva, hora_inicio, hora_fin, estado, fecha_respuesta, monto_total) VALUES
(1, 3, '2024-01-15', '09:00', '17:00', 'COMPLETADA', '2024-01-14 10:30:00', 1200.00),
(1, 4, '2024-01-16', '10:00', '14:00', 'COMPLETADA', '2024-01-15 15:20:00', 600.00),
(2, 5, '2024-01-17', '08:00', '12:00', 'COMPLETADA', '2024-01-16 09:15:00', 400.00),
(3, 2, '2024-01-18', '14:00', '18:00', 'CONFIRMADA', '2024-01-17 11:45:00', 800.00),
(1, 5, '2024-01-19', '09:00', '13:00', 'PENDIENTE', NULL, 600.00);

-- Insertar Pagos
INSERT INTO Pagos (id_reserva, monto, metodo_pago, estado, comision_plataforma) VALUES
(1, 1200.00, 'TARJETA', 'COMPLETADO', 120.00),
(2, 600.00, 'BILLETERA_VIRTUAL', 'COMPLETADO', 60.00),
(3, 400.00, 'TARJETA', 'COMPLETADO', 40.00),
(4, 800.00, 'TARJETA', 'PROCESADO', 80.00),
(5, 600.00, 'BILLETERA_VIRTUAL', 'PENDIENTE', 60.00);

-- Insertar Calificaciones
INSERT INTO Calificaciones (id_reserva, id_calificador, id_calificado, puntuacion, comentario) VALUES
(1, 3, 2, 5, 'Excelente cochera, muy segura y limpia'),
(1, 2, 3, 5, 'Inquilino muy responsable y puntual'),
(2, 4, 2, 4, 'Buena ubicación, fácil acceso'),
(2, 2, 4, 5, 'Sin problemas, recomendado'),
(3, 5, 2, 4, 'Cochera como se describe, todo perfecto');

-- Insertar Mensajes
INSERT INTO Mensajes (id_reserva, id_remitente, id_destinatario, mensaje, leido) VALUES
(4, 2, 3, 'Hola, la cochera está disponible para mañana. ¿Confirmas?', 1),
(4, 3, 2, 'Perfecto, confirmo la reserva. ¿Hay alguna indicación especial?', 1),
(4, 2, 3, 'Solo que el portón se abre con control remoto, te lo doy cuando llegues.', 0),
(5, 5, 2, '¿Podrías confirmar la reserva para el viernes?', 0);

-- Insertar Incidentes
INSERT INTO Incidentes (id_reserva, id_reportante, id_reportado, tipo_incidente, descripcion, estado) VALUES
(2, 2, 4, 'COMPORTAMIENTO', 'El inquilino llegó 30 minutos tarde sin avisar', 'RESUELTO'),
(3, 5, 2, 'OTRO', 'La cochera no coincidía exactamente con las fotos', 'EN_REVISION');
