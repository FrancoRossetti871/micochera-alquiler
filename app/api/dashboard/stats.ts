// API para obtener estadísticas del dashboard
export interface DashboardStats {
  totalUsuarios: number
  totalCocheras: number
  reservasActivas: number
  ingresosMensuales: number
  usuariosActivos: number
  cocherasDisponibles: number
  reservasPendientes: number
  incidentesAbiertos: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  // En producción, estas consultas se harían a SQL Server
  const queries = {
    totalUsuarios: `
      SELECT COUNT(*) as total 
      FROM Usuarios 
      WHERE estado = 'ACTIVO'
    `,
    totalCocheras: `
      SELECT COUNT(*) as total 
      FROM Cocheras 
      WHERE estado IN ('DISPONIBLE', 'OCUPADA')
    `,
    reservasActivas: `
      SELECT COUNT(*) as total 
      FROM Reservas 
      WHERE estado IN ('CONFIRMADA', 'APROBADA') 
      AND fecha_reserva >= GETDATE()
    `,
    ingresosMensuales: `
      SELECT ISNULL(SUM(monto), 0) as total 
      FROM Pagos 
      WHERE estado = 'COMPLETADO' 
      AND MONTH(fecha_pago) = MONTH(GETDATE()) 
      AND YEAR(fecha_pago) = YEAR(GETDATE())
    `,
    usuariosActivos: `
      SELECT COUNT(DISTINCT u.id_usuario) as total
      FROM Usuarios u
      INNER JOIN Reservas r ON u.id_usuario = r.id_inquilino
      WHERE r.fecha_reserva >= DATEADD(month, -1, GETDATE())
      AND u.estado = 'ACTIVO'
    `,
    cocherasDisponibles: `
      SELECT COUNT(*) as total 
      FROM Cocheras 
      WHERE estado = 'DISPONIBLE'
    `,
    reservasPendientes: `
      SELECT COUNT(*) as total 
      FROM Reservas 
      WHERE estado = 'PENDIENTE'
    `,
    incidentesAbiertos: `
      SELECT COUNT(*) as total 
      FROM Incidentes 
      WHERE estado IN ('PENDIENTE', 'EN_REVISION')
    `,
  }

  // Simulación de datos (reemplazar con consultas reales)
  return {
    totalUsuarios: 1247,
    totalCocheras: 389,
    reservasActivas: 156,
    ingresosMensuales: 45780,
    usuariosActivos: 892,
    cocherasDisponibles: 234,
    reservasPendientes: 23,
    incidentesAbiertos: 5,
  }
}

export async function getDrillDownData(level: number, parentId?: string | number) {
  // Consultas para drill down por niveles
  const queries = {
    level1: `
      SELECT 
        z.id_zona as id,
        z.nombre,
        COUNT(r.id_reserva) as totalReservas,
        ISNULL(SUM(p.monto), 0) as ingresos,
        CASE 
          WHEN COUNT(r.id_reserva) > 50 THEN 'ALTA'
          WHEN COUNT(r.id_reserva) > 20 THEN 'MEDIA'
          ELSE 'BAJA'
        END as estado
      FROM Zonas z
      LEFT JOIN Cocheras c ON z.id_zona = c.id_zona
      LEFT JOIN Reservas r ON c.id_cochera = r.id_cochera
      LEFT JOIN Pagos p ON r.id_reserva = p.id_reserva
      WHERE r.fecha_reserva >= DATEADD(month, -1, GETDATE())
      GROUP BY z.id_zona, z.nombre
    `,
    level2: `
      SELECT 
        c.id_cochera as id,
        c.direccion,
        CONCAT(u.nombre, ' ', u.apellido) as propietario,
        COUNT(r.id_reserva) as reservas,
        ISNULL(SUM(p.monto), 0) as ingresos,
        c.estado
      FROM Cocheras c
      INNER JOIN Usuarios u ON c.id_propietario = u.id_usuario
      LEFT JOIN Reservas r ON c.id_cochera = r.id_cochera
      LEFT JOIN Pagos p ON r.id_reserva = p.id_reserva
      WHERE c.id_zona = @parentId
      AND r.fecha_reserva >= DATEADD(month, -1, GETDATE())
      GROUP BY c.id_cochera, c.direccion, u.nombre, u.apellido, c.estado
    `,
    level3: `
      SELECT 
        r.id_reserva as id,
        r.fecha_reserva as fecha,
        CONCAT(u.nombre, ' ', u.apellido) as inquilino,
        CONCAT(FORMAT(r.hora_inicio, 'HH:mm'), '-', FORMAT(r.hora_fin, 'HH:mm')) as horario,
        p.monto,
        r.estado
      FROM Reservas r
      INNER JOIN Usuarios u ON r.id_inquilino = u.id_usuario
      LEFT JOIN Pagos p ON r.id_reserva = p.id_reserva
      WHERE r.id_cochera = @parentId
      ORDER BY r.fecha_reserva DESC
    `,
  }

  // Simulación de datos por nivel
  if (level === 1) {
    return [
      { id: 1, nombre: "Centro", totalReservas: 89, ingresos: 18450, estado: "ALTA" },
      { id: 2, nombre: "Zona Norte", totalReservas: 45, ingresos: 12300, estado: "MEDIA" },
      { id: 3, nombre: "Zona Sur", totalReservas: 22, ingresos: 8900, estado: "BAJA" },
      { id: 4, nombre: "Microcentro", totalReservas: 67, ingresos: 15200, estado: "ALTA" },
    ]
  } else if (level === 2) {
    return [
      {
        id: 1,
        direccion: "San Martín 1234",
        propietario: "Juan Pérez",
        reservas: 25,
        ingresos: 4500,
        estado: "DISPONIBLE",
      },
      { id: 2, direccion: "Córdoba 567", propietario: "María García", reservas: 18, ingresos: 3200, estado: "OCUPADA" },
      {
        id: 3,
        direccion: "Pellegrini 890",
        propietario: "Carlos López",
        reservas: 32,
        ingresos: 6800,
        estado: "DISPONIBLE",
      },
      {
        id: 4,
        direccion: "Mitre 345",
        propietario: "Ana Martínez",
        reservas: 14,
        ingresos: 2900,
        estado: "MANTENIMIENTO",
      },
    ]
  } else {
    return [
      {
        id: 1,
        fecha: "2024-01-15",
        inquilino: "Pedro Ruiz",
        horario: "09:00-17:00",
        monto: 1200,
        estado: "COMPLETADA",
      },
      {
        id: 2,
        fecha: "2024-01-16",
        inquilino: "Laura Silva",
        horario: "10:00-14:00",
        monto: 600,
        estado: "COMPLETADA",
      },
      {
        id: 3,
        fecha: "2024-01-17",
        inquilino: "Diego Torres",
        horario: "08:00-12:00",
        monto: 400,
        estado: "CONFIRMADA",
      },
      {
        id: 4,
        fecha: "2024-01-18",
        inquilino: "Sofia Morales",
        horario: "14:00-18:00",
        monto: 800,
        estado: "PENDIENTE",
      },
    ]
  }
}
