"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Users, Search, Eye, Ban, CheckCircle, AlertTriangle, Star, Calendar, CreditCard } from "lucide-react"

// Tipos de datos
interface User {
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

interface UserAction {
  id: number
  fecha: string
  accion: string
  motivo: string
  administrador: string
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [userActions, setUserActions] = useState<UserAction[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("TODOS")
  const [loading, setLoading] = useState(true)
  const [actionDialog, setActionDialog] = useState(false)
  const [actionType, setActionType] = useState<"SUSPENDER" | "BLOQUEAR" | "ACTIVAR" | null>(null)
  const [actionReason, setActionReason] = useState("")

  // Cargar datos de usuarios
  useEffect(() => {
    const fetchUsers = async () => {
      // Simulación de datos (en producción vendría de la API)
      setTimeout(() => {
        const mockUsers: User[] = [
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
          {
            id: 2,
            email: "maria.garcia@email.com",
            nombre: "María",
            apellido: "García",
            dni: "25987654",
            telefono: "341-3456789",
            fechaRegistro: "2024-02-20",
            estado: "ACTIVO",
            verificado: true,
            calificacionPromedio: 4.6,
            totalCalificaciones: 18,
            totalReservas: 32,
            ingresosTotales: 8900,
          },
          {
            id: 3,
            email: "carlos.lopez@email.com",
            nombre: "Carlos",
            apellido: "López",
            dni: "30456789",
            telefono: "341-4567890",
            fechaRegistro: "2024-01-10",
            estado: "SUSPENDIDO",
            verificado: true,
            calificacionPromedio: 3.2,
            totalCalificaciones: 12,
            totalReservas: 15,
            ingresosTotales: 3200,
          },
          {
            id: 4,
            email: "ana.martinez@email.com",
            nombre: "Ana",
            apellido: "Martínez",
            dni: "28765432",
            telefono: "341-5678901",
            fechaRegistro: "2024-03-05",
            estado: "ACTIVO",
            verificado: false,
            calificacionPromedio: 4.9,
            totalCalificaciones: 22,
            totalReservas: 38,
            ingresosTotales: 9800,
          },
          {
            id: 5,
            email: "pedro.ruiz@email.com",
            nombre: "Pedro",
            apellido: "Ruiz",
            dni: "35123789",
            telefono: "341-6789012",
            fechaRegistro: "2024-02-28",
            estado: "BLOQUEADO",
            verificado: true,
            calificacionPromedio: 2.1,
            totalCalificaciones: 8,
            totalReservas: 5,
            ingresosTotales: 800,
          },
        ]

        setUsers(mockUsers)
        setFilteredUsers(mockUsers)
        setLoading(false)
      }, 1000)
    }

    fetchUsers()
  }, [])

  // Filtrar usuarios
  useEffect(() => {
    const filtered = users.filter((user) => {
      const matchesSearch =
        user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.dni.includes(searchTerm)

      const matchesStatus = statusFilter === "TODOS" || user.estado === statusFilter

      return matchesSearch && matchesStatus
    })

    setFilteredUsers(filtered)
  }, [users, searchTerm, statusFilter])

  // Obtener color del estado
  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "ACTIVO":
        return "bg-green-500"
      case "SUSPENDIDO":
        return "bg-yellow-500"
      case "BLOQUEADO":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusText = (estado: string) => {
    switch (estado) {
      case "ACTIVO":
        return "Activo"
      case "SUSPENDIDO":
        return "Suspendido"
      case "BLOQUEADO":
        return "Bloqueado"
      default:
        return estado
    }
  }

  // Manejar acciones sobre usuarios
  const handleUserAction = async (user: User, action: "SUSPENDER" | "BLOQUEAR" | "ACTIVAR") => {
    setSelectedUser(user)
    setActionType(action)
    setActionDialog(true)
  }

  const executeUserAction = async () => {
    if (!selectedUser || !actionType || !actionReason.trim()) return

    // Simular llamada a API
    const newStatus = actionType === "ACTIVAR" ? "ACTIVO" : actionType === "SUSPENDER" ? "SUSPENDIDO" : "BLOQUEADO"

    setUsers((prev) => prev.map((user) => (user.id === selectedUser.id ? { ...user, estado: newStatus as any } : user)))

    // Registrar la acción
    const newAction: UserAction = {
      id: Date.now(),
      fecha: new Date().toISOString().split("T")[0],
      accion: actionType,
      motivo: actionReason,
      administrador: "Admin Sistema",
    }

    setUserActions((prev) => [newAction, ...prev])

    // Limpiar formulario
    setActionDialog(false)
    setActionReason("")
    setSelectedUser(null)
    setActionType(null)
  }

  // Cargar historial de acciones para un usuario
  const loadUserActions = (userId: number) => {
    // Simulación de historial de acciones
    const mockActions: UserAction[] = [
      {
        id: 1,
        fecha: "2024-01-20",
        accion: "SUSPENDER",
        motivo: "Reportes múltiples por comportamiento inadecuado",
        administrador: "Admin Sistema",
      },
      {
        id: 2,
        fecha: "2024-01-25",
        accion: "ACTIVAR",
        motivo: "Usuario completó proceso de apelación exitosamente",
        administrador: "Admin Sistema",
      },
    ]

    setUserActions(mockActions)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando usuarios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Usuarios</h1>
          <p className="text-gray-600">Administración y control de usuarios de la plataforma</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-xs text-gray-600">
                  {users.filter((u) => u.estado === "ACTIVO").length} activos
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verificados</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter((u) => u.verificado).length}</div>
              <p className="text-xs text-muted-foreground">
                {Math.round((users.filter((u) => u.verificado).length / users.length) * 100)}% del total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Suspendidos</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter((u) => u.estado === "SUSPENDIDO").length}</div>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span className="text-xs text-gray-600">Requieren revisión</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bloqueados</CardTitle>
              <Ban className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter((u) => u.estado === "BLOQUEADO").length}</div>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span className="text-xs text-gray-600">Sin acceso</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filtros y Búsqueda */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtros de Búsqueda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="search">Buscar Usuario</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Nombre, email, DNI..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="w-full md:w-48">
                <Label htmlFor="status">Estado</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filtrar por estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TODOS">Todos</SelectItem>
                    <SelectItem value="ACTIVO">Activos</SelectItem>
                    <SelectItem value="SUSPENDIDO">Suspendidos</SelectItem>
                    <SelectItem value="BLOQUEADO">Bloqueados</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Usuarios */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios Registrados ({filteredUsers.length})</CardTitle>
            <CardDescription>Lista completa de usuarios con opciones de gestión</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(user.estado)}`}></div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">
                            {user.nombre} {user.apellido}
                          </h3>
                          {user.verificado && <CheckCircle className="h-4 w-4 text-green-500" />}
                        </div>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-xs text-gray-500">
                          DNI: {user.dni} • Tel: {user.telefono}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium">{user.calificacionPromedio}</span>
                          <span className="text-xs text-gray-500">({user.totalCalificaciones})</span>
                        </div>
                        <p className="text-xs text-gray-600">{user.totalReservas} reservas</p>
                        <p className="text-xs text-gray-600">${user.ingresosTotales.toLocaleString()}</p>
                      </div>

                      <Badge variant="outline" className="text-xs">
                        {getStatusText(user.estado)}
                      </Badge>

                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => loadUserActions(user.id)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>
                                Detalle de Usuario: {user.nombre} {user.apellido}
                              </DialogTitle>
                              <DialogDescription>Información completa y historial de acciones</DialogDescription>
                            </DialogHeader>
                            <Tabs defaultValue="info" className="w-full">
                              <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="info">Información</TabsTrigger>
                                <TabsTrigger value="history">Historial</TabsTrigger>
                              </TabsList>
                              <TabsContent value="info" className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label>Email</Label>
                                    <p className="text-sm">{user.email}</p>
                                  </div>
                                  <div>
                                    <Label>DNI</Label>
                                    <p className="text-sm">{user.dni}</p>
                                  </div>
                                  <div>
                                    <Label>Teléfono</Label>
                                    <p className="text-sm">{user.telefono}</p>
                                  </div>
                                  <div>
                                    <Label>Fecha de Registro</Label>
                                    <p className="text-sm">{user.fechaRegistro}</p>
                                  </div>
                                  <div>
                                    <Label>Estado</Label>
                                    <div className="flex items-center gap-2">
                                      <div className={`w-2 h-2 rounded-full ${getStatusColor(user.estado)}`}></div>
                                      <span className="text-sm">{getStatusText(user.estado)}</span>
                                    </div>
                                  </div>
                                  <div>
                                    <Label>Verificado</Label>
                                    <p className="text-sm">{user.verificado ? "Sí" : "No"}</p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                                  <div className="text-center">
                                    <div className="flex items-center justify-center gap-1 mb-1">
                                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                      <span className="font-medium">{user.calificacionPromedio}</span>
                                    </div>
                                    <p className="text-xs text-gray-600">{user.totalCalificaciones} calificaciones</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="flex items-center justify-center gap-1 mb-1">
                                      <Calendar className="h-4 w-4 text-blue-500" />
                                      <span className="font-medium">{user.totalReservas}</span>
                                    </div>
                                    <p className="text-xs text-gray-600">reservas totales</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="flex items-center justify-center gap-1 mb-1">
                                      <CreditCard className="h-4 w-4 text-green-500" />
                                      <span className="font-medium">${user.ingresosTotales.toLocaleString()}</span>
                                    </div>
                                    <p className="text-xs text-gray-600">ingresos totales</p>
                                  </div>
                                </div>
                              </TabsContent>
                              <TabsContent value="history" className="space-y-4">
                                {userActions.length > 0 ? (
                                  <div className="space-y-3">
                                    {userActions.map((action) => (
                                      <div key={action.id} className="p-3 border rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                          <Badge variant="outline">{action.accion}</Badge>
                                          <span className="text-xs text-gray-500">{action.fecha}</span>
                                        </div>
                                        <p className="text-sm text-gray-700">{action.motivo}</p>
                                        <p className="text-xs text-gray-500 mt-1">Por: {action.administrador}</p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-center text-gray-500 py-8">No hay acciones registradas</p>
                                )}
                              </TabsContent>
                            </Tabs>
                          </DialogContent>
                        </Dialog>

                        {user.estado === "ACTIVO" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUserAction(user, "SUSPENDER")}
                              className="text-yellow-600 hover:text-yellow-700"
                            >
                              Suspender
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUserAction(user, "BLOQUEAR")}
                              className="text-red-600 hover:text-red-700"
                            >
                              Bloquear
                            </Button>
                          </>
                        )}

                        {user.estado !== "ACTIVO" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUserAction(user, "ACTIVAR")}
                            className="text-green-600 hover:text-green-700"
                          >
                            Activar
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredUsers.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No se encontraron usuarios con los filtros aplicados</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Dialog para Acciones */}
        <Dialog open={actionDialog} onOpenChange={setActionDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {actionType} Usuario: {selectedUser?.nombre} {selectedUser?.apellido}
              </DialogTitle>
              <DialogDescription>
                Esta acción cambiará el estado del usuario. Proporciona un motivo para el registro.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="reason">Motivo de la acción</Label>
                <Textarea
                  id="reason"
                  placeholder="Describe el motivo de esta acción..."
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActionDialog(false)}>
                  Cancelar
                </Button>
                <Button onClick={executeUserAction} disabled={!actionReason.trim()}>
                  Confirmar {actionType}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
