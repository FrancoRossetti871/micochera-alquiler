// API para gestión de usuarios
export interface User {
  id: number
  email: string
  nombre: string
  apellido: string
  dni: string
  telefono: string
  fechaRegistro: string
  estado: "ACTIVO" | "SUSPENDIDO" | "BLOQUEADO"
  verificado: boolean
  calificacionPromedio: number
  totalCalificaciones: number
  totalReservas: number
  ingresosTotales: number
}

export interface UserAction {
  id: number
  fecha: string
  accion: string
  motivo: string
  administrador: string
}

export async function getUsers(filters?: {
  search?: string
  estado?: string
  verificado?: boolean
}): Promise<User[]> {
  // Consulta SQL para obtener usuarios con estadísticas
  const query = `
    SELECT 
      u.id_usuario as id,
      u.email,
      u.nombre,
      u.apellido,
      u.dni,
      u.telefono,
      u.fecha_registro as fechaRegistro,
      u.estado,
      u.verificado,
      u.calificacion_promedio as calificacionPromedio,
      u.total_calificaciones as totalCalificaciones,
      COUNT(DISTINCT r.id_reserva) as totalReservas,
      ISNULL(SUM(p.monto), 0) as ingresosTotales
    FROM Usuarios u
    LEFT JOIN Reservas r ON u.id_usuario = r.id_inquilino
    LEFT JOIN Pagos p ON r.id_reserva = p.id_reserva AND p.estado = 'COMPLETADO'
    WHERE 1=1
    ${filters?.search ? `AND (u.nombre LIKE '%${filters.search}%' OR u.apellido LIKE '%${filters.search}%' OR u.email LIKE '%${filters.search}%' OR u.dni LIKE '%${filters.search}%')` : ""}
    ${filters?.estado && filters.estado !== "TODOS" ? `AND u.estado = '${filters.estado}'` : ""}
    ${filters?.verificado !== undefined ? `AND u.verificado = ${filters.verificado ? 1 : 0}` : ""}
    GROUP BY u.id_usuario, u.email, u.nombre, u.apellido, u.dni, u.telefono, 
             u.fecha_registro, u.estado, u.verificado, u.calificacion_promedio, u.total_calificaciones
    ORDER BY u.fecha_registro DESC
  `

  // Simulación de datos (reemplazar con consulta real)
  return [
    {
      id: 1,
      email: "juan.perez@email.com",
      nombre: "Juan",
      apellido: "Pérez",
      dni: "20123456",
      telefono: "341-2345678",
      fechaRegistro: "2024-01-15",
      estado: "ACTIVO",
      verificado: true,
      calificacionPromedio: 4.8,
      totalCalificaciones: 25,
      totalReservas: 45,
      ingresosTotales: 12500,
    },
    // ... más usuarios
  ]
}

export async function updateUserStatus(
  userId: number,
  newStatus: "ACTIVO" | "SUSPENDIDO" | "BLOQUEADO",
  reason: string,
  adminId: number,
): Promise<boolean> {
  // Actualizar estado del usuario
  const updateQuery = `
    UPDATE Usuarios 
    SET estado = @newStatus 
    WHERE id_usuario = @userId
  `

  // Registrar la acción en tabla de auditoría
  const auditQuery = `
    INSERT INTO Auditoria_Usuarios (id_usuario, accion, motivo, id_administrador, fecha)
    VALUES (@userId, @action, @reason, @adminId, GETDATE())
  `

  // En producción, ejecutar ambas consultas en una transacción
  return true
}

export async function getUserActions(userId: number): Promise<UserAction[]> {
  // Consulta para obtener historial de acciones
  const query = `
    SELECT 
      au.id,
      au.fecha,
      au.accion,
      au.motivo,
      CONCAT(u.nombre, ' ', u.apellido) as administrador
    FROM Auditoria_Usuarios au
    INNER JOIN Usuarios u ON au.id_administrador = u.id_usuario
    WHERE au.id_usuario = @userId
    ORDER BY au.fecha DESC
  `

  // Simulación de datos
  return [
    {
      id: 1,
      fecha: "2024-01-20",
      accion: "SUSPENDER",
      motivo: "Reportes múltiples por comportamiento inadecuado",
      administrador: "Admin Sistema",
    },
  ]
}

export async function getUserStats() {
  // Consultas para estadísticas de usuarios
  const queries = {
    total: "SELECT COUNT(*) as total FROM Usuarios",
    activos: "SELECT COUNT(*) as total FROM Usuarios WHERE estado = 'ACTIVO'",
    verificados: "SELECT COUNT(*) as total FROM Usuarios WHERE verificado = 1",
    suspendidos: "SELECT COUNT(*) as total FROM Usuarios WHERE estado = 'SUSPENDIDO'",
    bloqueados: "SELECT COUNT(*) as total FROM Usuarios WHERE estado = 'BLOQUEADO'",
  }

  return {
    total: 1247,
    activos: 1189,
    verificados: 1156,
    suspendidos: 23,
    bloqueados: 8,
  }
}
