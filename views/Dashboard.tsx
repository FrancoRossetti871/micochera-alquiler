"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  Car,
  Calendar,
  CreditCard,
  AlertTriangle,
  MapPin,
  Star,
  ChevronRight,
  ArrowLeft,
  LogOut,
} from "lucide-react"
import DrilldownExplorer from "@/components/DrilldownExplorer"

// Tipos de datos
interface DashboardStats {
  totalUsuarios: number
  totalCocheras: number
  reservasActivas: number
  ingresosMensuales: number
  usuariosActivos: number
  cocherasDisponibles: number
  reservasPendientes: number
  incidentesAbiertos: number
}

interface DrillDownData {
  level: number
  title: string
  data: any[]
  parentId?: string | number
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [drillDownState, setDrillDownState] = useState<DrillDownData>({
    level: 1,
    title: "Vista General de Reservas",
    data: [],
  })
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Simulación de datos (en producción vendría de la API)
  useEffect(() => {
    const fetchDashboardData = async () => {
      // Si autenticado, continuar con datos del dashboard
      // Simular llamada a API
      setTimeout(() => {
        setStats({
          totalUsuarios: 1247,
          totalCocheras: 389,
          reservasActivas: 156,
          ingresosMensuales: 45780,
          usuariosActivos: 892,
          cocherasDisponibles: 234,
          reservasPendientes: 23,
          incidentesAbiertos: 5,
        })

        // Datos iniciales para drill down (Nivel 1: Resumen por zona)
        setDrillDownState({
          level: 1,
          title: "Reservas por Zona",
          data: [
            { id: 1, nombre: "Centro", totalReservas: 89, ingresos: 18450, estado: "ALTA" },
            { id: 2, nombre: "Zona Norte", totalReservas: 45, ingresos: 12300, estado: "MEDIA" },
            { id: 3, nombre: "Zona Sur", totalReservas: 22, ingresos: 8900, estado: "BAJA" },
            { id: 4, nombre: "Microcentro", totalReservas: 67, ingresos: 15200, estado: "ALTA" },
          ],
        })

        setLoading(false)
      }, 1000)
    }

    fetchDashboardData()
  }, [])

  // Función para manejar drill down
  const handleDrillDown = (item: any) => {
    if (drillDownState.level === 1) {
      // Nivel 2: Cocheras por zona
      setDrillDownState({
        level: 2,
        title: `Cocheras en ${item.nombre}`,
        parentId: item.id,
        data: [
          {
            id: 1,
            direccion: "San Martín 1234",
            propietario: "Juan Pérez",
            reservas: 25,
            ingresos: 4500,
            estado: "DISPONIBLE",
          },
          {
            id: 2,
            direccion: "Córdoba 567",
            propietario: "María García",
            reservas: 18,
            ingresos: 3200,
            estado: "OCUPADA",
          },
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
        ],
      })
    } else if (drillDownState.level === 2) {
      // Nivel 3: Detalle de reservas de la cochera
      setDrillDownState({
        level: 3,
        title: `Reservas de ${item.direccion}`,
        parentId: item.id,
        data: [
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
        ],
      })
    }
  }

  // Función para drill up
  const handleDrillUp = () => {
    if (drillDownState.level === 3) {
      // Volver al nivel 2
      setDrillDownState({
        level: 2,
        title: "Cocheras en Zona",
        data: [
          {
            id: 1,
            direccion: "San Martín 1234",
            propietario: "Juan Pérez",
            reservas: 25,
            ingresos: 4500,
            estado: "DISPONIBLE",
          },
          {
            id: 2,
            direccion: "Córdoba 567",
            propietario: "María García",
            reservas: 18,
            ingresos: 3200,
            estado: "OCUPADA",
          },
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
        ],
      })
    } else if (drillDownState.level === 2) {
      // Volver al nivel 1
      setDrillDownState({
        level: 1,
        title: "Reservas por Zona",
        data: [
          { id: 1, nombre: "Centro", totalReservas: 89, ingresos: 18450, estado: "ALTA" },
          { id: 2, nombre: "Zona Norte", totalReservas: 45, ingresos: 12300, estado: "MEDIA" },
          { id: 3, nombre: "Zona Sur", totalReservas: 22, ingresos: 8900, estado: "BAJA" },
          { id: 4, nombre: "Microcentro", totalReservas: 67, ingresos: 15200, estado: "ALTA" },
        ],
      })
    }
  }

  // Función para obtener color del indicador
  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "ALTA":
      case "DISPONIBLE":
      case "COMPLETADA":
      case "CONFIRMADA":
        return "bg-green-500"
      case "MEDIA":
      case "OCUPADA":
      case "PROCESADO":
        return "bg-yellow-500"
      case "BAJA":
      case "MANTENIMIENTO":
      case "PENDIENTE":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusText = (estado: string) => {
    switch (estado) {
      case "ALTA":
        return "Alta Demanda"
      case "MEDIA":
        return "Demanda Media"
      case "BAJA":
        return "Baja Demanda"
      case "DISPONIBLE":
        return "Disponible"
      case "OCUPADA":
        return "Ocupada"
      case "MANTENIMIENTO":
        return "Mantenimiento"
      case "COMPLETADA":
        return "Completada"
      case "CONFIRMADA":
        return "Confirmada"
      case "PENDIENTE":
        return "Pendiente"
      default:
        return estado
    }
  }

  const handleLogout = () => {
    console.log("[v0] User logging out")
    router.push("/views/login")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard MiCochera</h1>
            <p className="text-gray-600">Panel de control y análisis de la plataforma</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2 bg-transparent">
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsuarios.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+12%</span> vs mes anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cocheras Activas</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalCocheras}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+8%</span> vs mes anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reservas Activas</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.reservasActivas}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+15%</span> vs mes anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats?.ingresosMensuales.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+23%</span> vs mes anterior
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="explorador" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="explorador">📊 Explorador</TabsTrigger>
            <TabsTrigger value="reservas">Reservas</TabsTrigger>
            <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
            <TabsTrigger value="cocheras">Cocheras</TabsTrigger>
            <TabsTrigger value="pagos">Pagos</TabsTrigger>
          </TabsList>

          {/* Tab del Explorador Drilldown */}
          <TabsContent value="explorador">
            <Card>
              <CardHeader>
                <CardTitle>Explorador de Datos - Drilldown</CardTitle>
                <CardDescription>
                  Navega de Zonas → Cocheras → Reservas con semaforización de estados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DrilldownExplorer />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab de Reservas con Drill Down/Up */}
          <TabsContent value="reservas">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {drillDownState.level > 1 && (
                      <Button variant="ghost" size="sm" onClick={handleDrillUp}>
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                    )}
                    {drillDownState.title}
                    <Badge variant="outline">Nivel {drillDownState.level}</Badge>
                  </CardTitle>
                  <CardDescription>
                    {drillDownState.level === 1 && "Haz clic en una zona para ver sus cocheras"}
                    {drillDownState.level === 2 && "Haz clic en una cochera para ver sus reservas"}
                    {drillDownState.level === 3 && "Detalle completo de reservas"}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {drillDownState.data.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 border rounded-lg ${drillDownState.level < 3 ? "cursor-pointer hover:bg-gray-50" : ""}`}
                      onClick={() => drillDownState.level < 3 && handleDrillDown(item)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(item.estado)}`}></div>
                          <div>
                            <h3 className="font-medium">
                              {item.nombre || item.direccion || `${item.fecha} - ${item.inquilino}`}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {drillDownState.level === 1 && `${item.totalReservas} reservas`}
                              {drillDownState.level === 2 && `Propietario: ${item.propietario}`}
                              {drillDownState.level === 3 && `Horario: ${item.horario}`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-medium">${(item.ingresos || item.monto)?.toLocaleString()}</p>
                            <Badge variant="outline" className="text-xs">
                              {getStatusText(item.estado)}
                            </Badge>
                          </div>
                          {drillDownState.level < 3 && <ChevronRight className="h-4 w-4 text-gray-400" />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab de Usuarios */}
          <TabsContent value="usuarios">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Usuarios por Estado</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span>Activos</span>
                      </div>
                      <span className="font-medium">{stats?.usuariosActivos}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span>Suspendidos</span>
                      </div>
                      <span className="font-medium">23</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>Bloqueados</span>
                      </div>
                      <span className="font-medium">8</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Usuarios por Calificación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { nombre: "Juan Pérez", calificacion: 4.9, reservas: 45 },
                      { nombre: "María García", calificacion: 4.8, reservas: 38 },
                      { nombre: "Carlos López", calificacion: 4.7, reservas: 52 },
                      { nombre: "Ana Martínez", calificacion: 4.6, reservas: 29 },
                    ].map((usuario, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{usuario.nombre}</p>
                          <p className="text-sm text-gray-600">{usuario.reservas} reservas</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="font-medium">{usuario.calificacion}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab de Cocheras */}
          <TabsContent value="cocheras">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Estado de Cocheras</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span>Disponibles</span>
                      </div>
                      <span className="font-medium">{stats?.cocherasDisponibles}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span>Ocupadas</span>
                      </div>
                      <span className="font-medium">89</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>En Mantenimiento</span>
                      </div>
                      <span className="font-medium">12</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Cocheras por Zona</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { zona: "Centro", cantidad: 156, ocupacion: "78%" },
                      { zona: "Zona Norte", cantidad: 89, ocupacion: "65%" },
                      { zona: "Zona Sur", cantidad: 67, ocupacion: "45%" },
                      { zona: "Microcentro", cantidad: 77, ocupacion: "82%" },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span>{item.zona}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{item.cantidad} cocheras</p>
                          <p className="text-sm text-gray-600">{item.ocupacion} ocupación</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab de Pagos */}
          <TabsContent value="pagos">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Estado de Pagos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span>Completados</span>
                      </div>
                      <span className="font-medium">1,234</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span>Procesando</span>
                      </div>
                      <span className="font-medium">45</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>Pendientes</span>
                      </div>
                      <span className="font-medium">{stats?.reservasPendientes}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Métodos de Pago</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Tarjeta de Crédito</span>
                      <span className="font-medium">68%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Billetera Virtual</span>
                      <span className="font-medium">28%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Transferencia</span>
                      <span className="font-medium">4%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Indicadores de Alerta */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Alertas y Notificaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span className="text-sm">{stats?.incidentesAbiertos} incidentes requieren atención inmediata</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span className="text-sm">{stats?.reservasPendientes} reservas pendientes de aprobación</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm">Sistema funcionando correctamente</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Referencia de Colores */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Referencia de Indicadores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-sm">Verde: Estado óptimo / Alta demanda / Completado</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-sm">Amarillo: Estado intermedio / Demanda media / En proceso</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-sm">Rojo: Requiere atención / Baja demanda / Pendiente</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
