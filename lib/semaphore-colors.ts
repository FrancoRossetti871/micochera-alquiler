/**
 * Utilidades para semaforización (estados con colores)
 */

export type EstadoCochera = "DISPONIBLE" | "OCUPADA" | "MANTENIMIENTO" | "INACTIVA"
export type EstadoReserva = "PENDIENTE" | "CONFIRMADA" | "COMPLETADA" | "CANCELADA"

/**
 * Retorna clase Tailwind para estado de Cochera
 */
export function getGarageStatusColor(estado: EstadoCochera): string {
  switch (estado) {
    case "DISPONIBLE":
      return "bg-green-100 text-green-800 border-green-300" // Verde
    case "OCUPADA":
      return "bg-red-100 text-red-800 border-red-300" // Rojo
    case "MANTENIMIENTO":
      return "bg-yellow-100 text-yellow-800 border-yellow-300" // Amarillo
    case "INACTIVA":
      return "bg-gray-100 text-gray-800 border-gray-300" // Gris
    default:
      return "bg-gray-100 text-gray-800 border-gray-300"
  }
}

/**
 * Retorna clase Tailwind para estado de Reserva
 */
export function getReservationStatusColor(estado: EstadoReserva): string {
  switch (estado) {
    case "CONFIRMADA":
      return "bg-green-100 text-green-800 border-green-300" // Verde
    case "PENDIENTE":
      return "bg-yellow-100 text-yellow-800 border-yellow-300" // Amarillo
    case "COMPLETADA":
      return "bg-blue-100 text-blue-800 border-blue-300" // Azul
    case "CANCELADA":
      return "bg-red-100 text-red-800 border-red-300" // Rojo
    default:
      return "bg-gray-100 text-gray-800 border-gray-300"
  }
}

/**
 * Retorna emoji para estado de Cochera
 */
export function getGarageStatusEmoji(estado: EstadoCochera): string {
  switch (estado) {
    case "DISPONIBLE":
      return "✅"
    case "OCUPADA":
      return "❌"
    case "MANTENIMIENTO":
      return "⚠️"
    case "INACTIVA":
      return "❌"
    default:
      return "❓"
  }
}

/**
 * Retorna emoji para estado de Reserva
 */
export function getReservationStatusEmoji(estado: EstadoReserva): string {
  switch (estado) {
    case "CONFIRMADA":
      return "✅"
    case "PENDIENTE":
      return "⏳"
    case "COMPLETADA":
      return "✔️"
    case "CANCELADA":
      return "❌"
    default:
      return "❓"
  }
}
