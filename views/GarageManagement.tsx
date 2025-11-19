"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Car, Star, Plus, Search, Edit, Trash2, Eye } from "lucide-react"

interface Garage {
  id: number
  direccion: string
  propietario: string
  zona: string
  precio: number
  estado: "DISPONIBLE" | "OCUPADA" | "MANTENIMIENTO" | "INACTIVA"
  calificacion: number
  totalReservas: number
  ingresosMensuales: number
  descripcion: string
  caracteristicas: string[]
  fechaCreacion: string
  ultimaReserva: string
}

export default function GarageManagement() {
  const [garages, setGarages] = useState<Garage[]>([])
  const [filteredGarages, setFilteredGarages] = useState<Garage[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("TODOS")
  const [zoneFilter, setZoneFilter] = useState("TODAS")
  const [selectedGarage, setSelectedGarage] = useState<Garage | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const router = useRouter()

  // Simulación de datos
  useEffect(() => {
    const fetchGarages = async () => {
      // Primero verificar autenticación
      try {
        const authRes = await fetch("/api/auth/me")
        if (authRes.status === 401) {
          router.push("/views/login")
          return
        }
      } catch (error) {
        console.error("Error checking auth:", error)
        router.push("/views/login")
        return
      }

      setTimeout(() => {
        const mockGarages: Garage[] = [
          {
            id: 1,
            direccion: "San Martín 1234",
            propietario: "Juan Pérez",
            zona: "Centro",
            precio: 1500,
            estado: "DISPONIBLE",
            calificacion: 4.8,
            totalReservas: 45,
            ingresosMensuales: 67500,
            descripcion: "Cochera cubierta en edificio con portero 24hs",
            caracteristicas: ["Cubierta", "Portero 24hs", "Cámaras de seguridad"],
            fechaCreacion: "2023-06-15",
            ultimaReserva: "2024-01-10",
          },
          {
            id: 2,
            direccion: "Córdoba 567",
            propietario: "María García",
            zona: "Centro",
            precio: 1200,
            estado: "OCUPADA",
            calificacion: 4.5,
            totalReservas: 32,
            ingresosMensuales: 38400,
            descripcion: "Cochera descubierta en zona comercial",
            caracteristicas: ["Descubierta", "Zona comercial", "Fácil acceso"],
            fechaCreacion: "2023-08-20",
            ultimaReserva: "2024-01-15",
          },
          {
            id: 3,
            direccion: "Pellegrini 890",
            propietario: "Carlos López",
            zona: "Zona Norte",
            precio: 1800,
            estado: "DISPONIBLE",
            calificacion: 4.9,
            totalReservas: 58,
            ingresosMensuales: 104400,
            descripcion: "Cochera premium en edificio moderno",
            caracteristicas: ["Cubierta", "Edificio moderno", "Ascensor", "Lavadero"],
            fechaCreacion: "2023-04-10",
            ultimaReserva: "2024-01-12",
          },
          {
            id: 4,
            direccion: "Mitre 345",
            propietario: "Ana Martínez",
            zona: "Zona Sur",
            precio: 1000,
            estado: "MANTENIMIENTO",
            calificacion: 4.2,
            totalReservas: 28,
            ingresosMensuales: 28000,
            descripcion: "Cochera en reparación por filtraciones",
            caracteristicas: ["Cubierta", "En reparación"],
            fechaCreacion: "2023-09-05",
            ultimaReserva: "2023-12-20",
          },
          {
            id: 5,
            direccion: "Rivadavia 1122",
            propietario: "Diego Torres",
            zona: "Microcentro",
            precio: 2000,
            estado: "DISPONIBLE",
            calificacion: 4.7,
            totalReservas: 41,
            ingresosMensuales: 82000,
            descripcion: "Cochera en pleno microcentro, ideal para oficinas",
            caracteristicas: ["Cubierta", "Microcentro", "Cerca del metro"],
            fechaCreacion: "2023-07-12",
            ultimaReserva: "2024-01-08",
          },
        ]
        setGarages(mockGarages)
        setFilteredGarages(mockGarages)
        setLoading(false)
      }, 1000)
    }

    fetchGarages()
  }, [router])

  // Filtros
  useEffect(() => {
    let filtered = garages

    if (searchTerm) {
      filtered = filtered.filter(
        (garage) =>
          garage.direccion.toLowerCase().includes(searchTerm.toLowerCase()) ||
          garage.propietario.toLowerCase().includes(searchTerm.toLowerCase()) ||
          garage.zona.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "TODOS") {
      filtered = filtered.filter((garage) => garage.estado === statusFilter)
    }

    if (zoneFilter !== "TODAS") {
      filtered = filtered.filter((garage) => garage.zona === zoneFilter)
    }

    setFilteredGarages(filtered)
  }, [searchTerm, statusFilter, zoneFilter, garages])

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "DISPONIBLE":
        return "bg-green-500"
      case "OCUPADA":
        return "bg-yellow-500"
      case "MANTENIMIENTO":
        return "bg-red-500"
      case "INACTIVA":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusText = (estado: string) => {
    switch (estado) {
      case "DISPONIBLE":
        return "Disponible"
      case "OCUPADA":
        return "Ocupada"
      case "MANTENIMIENTO":
        return "Mantenimiento"
      case "INACTIVA":
        return "Inactiva"
      default:
        return estado
    }
  }

  const handleViewGarage = (garage: Garage) => {
    setSelectedGarage(garage)
    setIsViewDialogOpen(true)
  }

  const handleEditGarage = (garage: Garage) => {
    setSelectedGarage(garage)
    setIsEditDialogOpen(true)
  }

  const handleDeleteGarage = (garageId: number) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta cochera?")) {
      setGarages(garages.filter((g) => g.id !== garageId))
    }
  }

  const stats = {
    total: garages.length,
    disponibles: garages.filter((g) => g.estado === "DISPONIBLE").length,
    ocupadas: garages.filter((g) => g.estado === "OCUPADA").length,
    mantenimiento: garages.filter((g) => g.estado === "MANTENIMIENTO").length,
    ingresosTotales: garages.reduce((sum, g) => sum + g.ingresosMensuales, 0),
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando gestión de cocheras...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Cocheras</h1>
          <p className="text-gray-600">Administra todas las cocheras de la plataforma</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Cocheras</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Disponibles</CardTitle>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.disponibles}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ocupadas</CardTitle>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.ocupadas}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mantenimiento</CardTitle>
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.mantenimiento}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.ingresosTotales.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Actions */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle>Filtros y Búsqueda</CardTitle>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Agregar Cochera
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Agregar Nueva Cochera</DialogTitle>
                    <DialogDescription>
                      Completa los datos para registrar una nueva cochera en el sistema.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="direccion">Dirección</Label>
                      <Input id="direccion" placeholder="Ej: San Martín 1234" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="propietario">Propietario</Label>
                      <Input id="propietario" placeholder="Nombre del propietario" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zona">Zona</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar zona" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Centro">Centro</SelectItem>
                          <SelectItem value="Zona Norte">Zona Norte</SelectItem>
                          <SelectItem value="Zona Sur">Zona Sur</SelectItem>
                          <SelectItem value="Microcentro">Microcentro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="precio">Precio Mensual</Label>
                      <Input id="precio" type="number" placeholder="1500" />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="descripcion">Descripción</Label>
                      <Textarea id="descripcion" placeholder="Descripción de la cochera..." />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={() => setIsAddDialogOpen(false)}>Agregar Cochera</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por dirección, propietario o zona..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODOS">Todos los estados</SelectItem>
                  <SelectItem value="DISPONIBLE">Disponible</SelectItem>
                  <SelectItem value="OCUPADA">Ocupada</SelectItem>
                  <SelectItem value="MANTENIMIENTO">Mantenimiento</SelectItem>
                  <SelectItem value="INACTIVA">Inactiva</SelectItem>
                </SelectContent>
              </Select>
              <Select value={zoneFilter} onValueChange={setZoneFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Zona" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODAS">Todas las zonas</SelectItem>
                  <SelectItem value="Centro">Centro</SelectItem>
                  <SelectItem value="Zona Norte">Zona Norte</SelectItem>
                  <SelectItem value="Zona Sur">Zona Sur</SelectItem>
                  <SelectItem value="Microcentro">Microcentro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Garages List */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Cocheras ({filteredGarages.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredGarages.map((garage) => (
                <div key={garage.id} className="p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(garage.estado)}`}></div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{garage.direccion}</h3>
                          <Badge variant="outline">{garage.zona}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Propietario: {garage.propietario} • ${garage.precio}/mes
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span>{garage.calificacion}</span>
                          </div>
                          <span>{garage.totalReservas} reservas</span>
                          <span>${garage.ingresosMensuales.toLocaleString()}/mes</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {getStatusText(garage.estado)}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleViewGarage(garage)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEditGarage(garage)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteGarage(garage.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* View Garage Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalles de la Cochera</DialogTitle>
            </DialogHeader>
            {selectedGarage && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Dirección</Label>
                    <p className="font-medium">{selectedGarage.direccion}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Propietario</Label>
                    <p className="font-medium">{selectedGarage.propietario}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Zona</Label>
                    <p className="font-medium">{selectedGarage.zona}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Precio</Label>
                    <p className="font-medium">${selectedGarage.precio}/mes</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Estado</Label>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(selectedGarage.estado)}`}></div>
                      <span>{getStatusText(selectedGarage.estado)}</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Calificación</Label>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-medium">{selectedGarage.calificacion}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Descripción</Label>
                  <p className="mt-1">{selectedGarage.descripcion}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Características</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedGarage.caracteristicas.map((caracteristica, index) => (
                      <Badge key={index} variant="secondary">
                        {caracteristica}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{selectedGarage.totalReservas}</p>
                    <p className="text-sm text-gray-500">Total Reservas</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      ${selectedGarage.ingresosMensuales.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">Ingresos Mensuales</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">{selectedGarage.calificacion}</p>
                    <p className="text-sm text-gray-500">Calificación</p>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Garage Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Editar Cochera</DialogTitle>
              <DialogDescription>Modifica los datos de la cochera seleccionada.</DialogDescription>
            </DialogHeader>
            {selectedGarage && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-direccion">Dirección</Label>
                  <Input id="edit-direccion" defaultValue={selectedGarage.direccion} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-propietario">Propietario</Label>
                  <Input id="edit-propietario" defaultValue={selectedGarage.propietario} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-zona">Zona</Label>
                  <Select defaultValue={selectedGarage.zona}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Centro">Centro</SelectItem>
                      <SelectItem value="Zona Norte">Zona Norte</SelectItem>
                      <SelectItem value="Zona Sur">Zona Sur</SelectItem>
                      <SelectItem value="Microcentro">Microcentro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-precio">Precio Mensual</Label>
                  <Input id="edit-precio" type="number" defaultValue={selectedGarage.precio} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-estado">Estado</Label>
                  <Select defaultValue={selectedGarage.estado}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DISPONIBLE">Disponible</SelectItem>
                      <SelectItem value="OCUPADA">Ocupada</SelectItem>
                      <SelectItem value="MANTENIMIENTO">Mantenimiento</SelectItem>
                      <SelectItem value="INACTIVA">Inactiva</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="edit-descripcion">Descripción</Label>
                  <Textarea id="edit-descripcion" defaultValue={selectedGarage.descripcion} />
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={() => setIsEditDialogOpen(false)}>Guardar Cambios</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
