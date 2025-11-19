"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, ChevronLeft, MapPin, Building2, Calendar } from "lucide-react"
import { getGarageStatusColor, getReservationStatusColor, getGarageStatusEmoji, getReservationStatusEmoji } from "@/lib/semaphore-colors"

interface Pais {
  nombre: string
  codigo: string
}

interface Provincia {
  nombre: string
  cantidadZonas: number
}

interface Ciudad {
  nombre: string
  cantidadZonas: number
}

interface Zona {
  idZona: number
  nombre: string
  ciudad: string
  provincia: string
  coordenadas: string
  radioKm: number
}

interface Cochera {
  idCochera: number
  nombre: string
  direccion: string
  precioHora: number
  tipoVehiculo: string
  estado: string
  idZona: number
  nombreZona: string
  calificacion: number
}

interface Reserva {
  idReserva: number
  fechaReserva: string
  horaInicio: string
  horaFin: string
  estado: string
  montoTotal: number
  nombreInquilino: string
  emailInquilino: string
}

type DrilldownLevel = "countries" | "provinces" | "cities" | "zones" | "garages" | "reservations"

export default function DrilldownComponent() {
  const [level, setLevel] = useState<DrilldownLevel>("countries")
  const [countries, setCountries] = useState<Pais[]>([])
  const [provinces, setProvinces] = useState<Provincia[]>([])
  const [cities, setCities] = useState<Ciudad[]>([])
  const [zones, setZones] = useState<Zona[]>([])
  const [garages, setGarages] = useState<Cochera[]>([])
  const [reservations, setReservations] = useState<Reserva[]>([])
  
  const [selectedCountry, setSelectedCountry] = useState<Pais | null>(null)
  const [selectedProvince, setSelectedProvince] = useState<Provincia | null>(null)
  const [selectedCity, setSelectedCity] = useState<Ciudad | null>(null)
  const [selectedZone, setSelectedZone] = useState<Zona | null>(null)
  const [selectedGarage, setSelectedGarage] = useState<Cochera | null>(null)
  const [loading, setLoading] = useState(false)

  // NIVEL 1: Cargar países
  const loadCountries = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/countries")
      const data = await response.json()
      if (data.success) {
        setCountries(data.data)
      }
    } catch (error) {
      console.error("Error loading countries:", error)
    }
    setLoading(false)
  }

  // NIVEL 2: Cargar provincias
  const loadProvinces = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/provinces")
      const data = await response.json()
      if (data.success) {
        setProvinces(data.data)
      }
    } catch (error) {
      console.error("Error loading provinces:", error)
    }
    setLoading(false)
  }

  // NIVEL 3: Cargar ciudades de una provincia
  const loadCities = async (provincia: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/provinces/${encodeURIComponent(provincia)}/cities`)
      const data = await response.json()
      if (data.success) {
        setCities(data.data)
      }
    } catch (error) {
      console.error("Error loading cities:", error)
    }
    setLoading(false)
  }

  // NIVEL 4: Cargar zonas de una ciudad
  const loadZones = async (ciudad: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/cities/${encodeURIComponent(ciudad)}/zones`)
      const data = await response.json()
      if (data.success) {
        setZones(data.data)
      }
    } catch (error) {
      console.error("Error loading zones:", error)
    }
    setLoading(false)
  }

  // NIVEL 5: Cargar cocheras de una zona
  const loadGarages = async (zoneId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/zones/${zoneId}`)
      const data = await response.json()
      if (data.success) {
        setGarages(data.data)
      }
    } catch (error) {
      console.error("Error loading garages:", error)
    }
    setLoading(false)
  }

  // NIVEL 6: Cargar reservas de una cochera
  const loadReservations = async (garageId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/garages/${garageId}/reservations`)
      const data = await response.json()
      if (data.success) {
        setReservations(data.data)
      }
    } catch (error) {
      console.error("Error loading reservations:", error)
    }
    setLoading(false)
  }

  // Handlers para navegar hacia abajo (drilldown)
  const handleCountryClick = async (country: Pais) => {
    setSelectedCountry(country)
    await loadProvinces()
    setLevel("provinces")
  }

  const handleProvinceClick = async (province: Provincia) => {
    setSelectedProvince(province)
    await loadCities(province.nombre)
    setLevel("cities")
  }

  const handleCityClick = async (city: Ciudad) => {
    setSelectedCity(city)
    await loadZones(city.nombre)
    setLevel("zones")
  }

  const handleZoneClick = async (zone: Zona) => {
    setSelectedZone(zone)
    await loadGarages(zone.idZona)
    setLevel("garages")
  }

  const handleGarageClick = async (garage: Cochera) => {
    setSelectedGarage(garage)
    await loadReservations(garage.idCochera)
    setLevel("reservations")
  }

  // Handler para navegar hacia arriba (drillup)
  const handleBack = () => {
    if (level === "provinces") {
      setLevel("countries")
      setSelectedCountry(null)
      setProvinces([])
    } else if (level === "cities") {
      setLevel("provinces")
      setSelectedProvince(null)
      setCities([])
    } else if (level === "zones") {
      setLevel("cities")
      setSelectedCity(null)
      setZones([])
    } else if (level === "garages") {
      setLevel("zones")
      setSelectedZone(null)
      setGarages([])
    } else if (level === "reservations") {
      setLevel("garages")
      setSelectedGarage(null)
      setReservations([])
    }
  }

  const handleReset = () => {
    setLevel("countries")
    setSelectedCountry(null)
    setSelectedProvince(null)
    setSelectedCity(null)
    setSelectedZone(null)
    setSelectedGarage(null)
    setCountries([])
    setProvinces([])
    setCities([])
    setZones([])
    setGarages([])
    setReservations([])
  }

  // Cargar países al iniciar
  if (countries.length === 0 && level === "countries") {
    loadCountries()
  }

  return (
    <div className="w-full space-y-6">
      {/* Header con breadcrumb */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">📊 Explorador de Datos (6 Niveles)</h1>
        {level !== "countries" && (
          <Button variant="outline" onClick={handleReset}>
            Reiniciar
          </Button>
        )}
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
        <span className={level === "countries" ? "font-bold text-foreground" : ""}>Países</span>
        {level !== "countries" && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className={level === "provinces" ? "font-bold text-foreground" : ""}>Provincias</span>
          </>
        )}
        {(level === "cities" || level === "zones" || level === "garages" || level === "reservations") && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className={level === "cities" ? "font-bold text-foreground" : ""}>Ciudades</span>
          </>
        )}
        {(level === "zones" || level === "garages" || level === "reservations") && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className={level === "zones" ? "font-bold text-foreground" : ""}>Zonas</span>
          </>
        )}
        {(level === "garages" || level === "reservations") && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className={level === "garages" ? "font-bold text-foreground" : ""}>Cocheras</span>
          </>
        )}
        {level === "reservations" && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className="font-bold text-foreground">Reservas</span>
          </>
        )}
      </div>

      {/* Contenido principal */}
      <div className="grid grid-cols-1 gap-4">
        {/* NIVEL 1: PAÍSES */}
        {level === "countries" && (
          <div>
            <div className="mb-6 p-6 bg-gradient-to-r from-green-50 to-emerald-100 rounded-lg border-2 border-green-300 shadow-sm">
              <h2 className="text-3xl font-bold text-green-900">🌎 Países</h2>
              <p className="text-sm text-green-700 mt-2">Selecciona un país para explorar sus provincias</p>
              <div className="mt-4 pt-4 border-t border-green-200">
                <p className="text-sm text-green-700">
                  <span className="font-bold text-2xl text-green-600">{countries.length}</span> {countries.length === 1 ? 'país' : 'países'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {countries.map((country, idx) => (
                <Card
                  key={idx}
                  className="cursor-pointer border-2 hover:shadow-xl hover:border-green-500 hover:-translate-y-1 transition-all"
                  onClick={() => handleCountryClick(country)}
                >
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-green-900">
                      🏳️ {country.nombre}
                    </CardTitle>
                    <CardDescription className="text-sm">Código: {country.codigo}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-600">Ver provincias →</span>
                      <Badge className="bg-green-100 text-green-700 border border-green-300">
                        Explorar
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* NIVEL 2: PROVINCIAS */}
        {level === "provinces" && (
          <div>
            <div className="mb-6 p-6 bg-gradient-to-r from-teal-50 to-cyan-100 rounded-lg border-2 border-teal-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-teal-900">🗺️ Provincias de {selectedCountry?.nombre}</h2>
                  <p className="text-sm text-teal-700 mt-2">Selecciona una provincia para explorar sus ciudades</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-teal-200">
                <p className="text-sm text-teal-700">
                  <span className="font-bold text-2xl text-teal-600">{provinces.length}</span> provincias disponibles
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {provinces.map((province, idx) => (
                <Card
                  key={idx}
                  className="cursor-pointer border-2 hover:shadow-xl hover:border-teal-500 hover:-translate-y-1 transition-all"
                  onClick={() => handleProvinceClick(province)}
                >
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-teal-900">
                      📍 {province.nombre}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-cyan-50 p-3 rounded-lg mb-3">
                      <p className="text-xs text-muted-foreground font-semibold uppercase">Zonas</p>
                      <p className="font-bold text-cyan-600 mt-1">{province.cantidadZonas}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-600">Ver ciudades →</span>
                      <Badge className="bg-teal-100 text-teal-700 border border-teal-300">
                        Explorar
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button onClick={handleBack} variant="outline" className="mt-6 border-2">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Volver a Países
            </Button>
          </div>
        )}

        {/* NIVEL 3: CIUDADES */}
        {level === "cities" && (
          <div>
            <div className="mb-6 p-6 bg-gradient-to-r from-sky-50 to-blue-100 rounded-lg border-2 border-sky-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-sky-900">🏙️ Ciudades de {selectedProvince?.nombre}</h2>
                  <p className="text-sm text-sky-700 mt-2">Selecciona una ciudad para explorar sus zonas</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-sky-200">
                <p className="text-sm text-sky-700">
                  <span className="font-bold text-2xl text-sky-600">{cities.length}</span> ciudades disponibles
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {cities.map((city, idx) => (
                <Card
                  key={idx}
                  className="cursor-pointer border-2 hover:shadow-xl hover:border-sky-500 hover:-translate-y-1 transition-all"
                  onClick={() => handleCityClick(city)}
                >
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-sky-900">
                      🏢 {city.nombre}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-blue-50 p-3 rounded-lg mb-3">
                      <p className="text-xs text-muted-foreground font-semibold uppercase">Zonas</p>
                      <p className="font-bold text-blue-600 mt-1">{city.cantidadZonas}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-600">Ver zonas →</span>
                      <Badge className="bg-sky-100 text-sky-700 border border-sky-300">
                        Explorar
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button onClick={handleBack} variant="outline" className="mt-6 border-2">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Volver a Provincias
            </Button>
          </div>
        )}

        {/* NIVEL 4: ZONAS */}
        {level === "zones" && (
          <div>
            <div className="mb-6 p-6 bg-gradient-to-r from-indigo-50 to-blue-100 rounded-lg border-2 border-indigo-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-indigo-900">🌍 Zonas de {selectedCity?.nombre}</h2>
                  <p className="text-sm text-indigo-700 mt-2">Selecciona una zona para explorar sus cocheras disponibles</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-indigo-200">
                <p className="text-sm text-indigo-700">
                  <span className="font-bold text-2xl text-indigo-600">{zones.length}</span> zonas disponibles
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {zones.map((zone) => (
                <Card
                  key={zone.idZona}
                  className="cursor-pointer border-2 hover:shadow-xl hover:border-indigo-500 hover:-translate-y-1 transition-all"
                  onClick={() => handleZoneClick(zone)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-xl font-bold text-indigo-900 line-clamp-2">
                        📍 {zone.nombre}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-base font-semibold text-indigo-700">
                      {zone.ciudad}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Provincia */}
                      <div className="bg-purple-50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground font-semibold uppercase">Provincia</p>
                        <p className="font-bold text-purple-600 mt-1">{zone.provincia}</p>
                      </div>

                      {/* Radio */}
                      <div className="bg-cyan-50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground font-semibold uppercase">Cobertura</p>
                        <p className="font-bold text-cyan-600 mt-1">{zone.radioKm} km</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-600">Ver cocheras →</span>
                        <Badge className="bg-indigo-100 text-indigo-700 border border-indigo-300">
                          Explorar
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button onClick={handleBack} variant="outline" className="mt-6 border-2">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Volver a Ciudades
            </Button>
          </div>
        )}

        {/* NIVEL 5: COCHERAS */}
        {level === "garages" && selectedZone && (
          <div>
            <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border-2 border-blue-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-blue-900">🏙️ {selectedZone.nombre}</h2>
                  <p className="text-sm text-blue-700 mt-1">
                    {selectedZone.ciudad}, {selectedZone.provincia} • Radio: {selectedZone.radioKm} km
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-blue-600">{garages.length}</p>
                  <p className="text-sm text-blue-700">Cocheras</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {garages.map((garage) => (
                <Card
                  key={garage.idCochera}
                  className="cursor-pointer hover:shadow-xl transition-all hover:border-orange-500 hover:-translate-y-1 bg-white"
                  onClick={() => handleGarageClick(garage)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Building2 className="w-5 h-5 text-orange-500" />
                          {garage.nombre}
                        </CardTitle>
                        <CardDescription className="mt-1 line-clamp-2">{garage.direccion}</CardDescription>
                      </div>
                      <Badge className={`border-2 ${getGarageStatusColor(garage.estado as any)} text-xs font-semibold whitespace-nowrap`}>
                        {getGarageStatusEmoji(garage.estado as any)} {garage.estado}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-orange-50 p-2 rounded">
                          <p className="text-muted-foreground text-xs">Precio</p>
                          <p className="font-bold text-orange-600">${garage.precioHora}/h</p>
                        </div>
                        <div className="bg-yellow-50 p-2 rounded">
                          <p className="text-muted-foreground text-xs">Calificación</p>
                          <p className="font-bold text-yellow-600">⭐ {garage.calificacion}</p>
                        </div>
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-sm">
                        <p className="text-muted-foreground text-xs">Tipo de vehículo</p>
                        <p className="font-semibold">🚗 {garage.tipoVehiculo}</p>
                      </div>
                      <div className="pt-3 flex items-center justify-between border-t">
                        <span className="text-xs text-muted-foreground">Ver reservas</span>
                        <ChevronRight className="w-4 h-4 text-orange-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button onClick={handleBack} variant="outline" className="mt-8 border-2 hover:bg-blue-50">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Volver a Zonas
            </Button>
          </div>
        )}

        {/* NIVEL 6: RESERVAS */}
        {level === "reservations" && selectedGarage && (
          <div>
            <div className="mb-6 p-6 bg-gradient-to-r from-amber-50 to-orange-100 rounded-lg border-2 border-amber-300 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-amber-900">🏢 {selectedGarage.nombre}</h2>
                  <p className="text-sm text-amber-700 mt-1">{selectedGarage.direccion}</p>
                </div>
                <Badge className={`border-2 ${getGarageStatusColor(selectedGarage.estado as any)}`}>
                  {getGarageStatusEmoji(selectedGarage.estado as any)} {selectedGarage.estado}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-amber-200">
                <div>
                  <p className="text-xs text-amber-700">Precio/hora</p>
                  <p className="font-bold text-amber-600">${selectedGarage.precioHora}</p>
                </div>
                <div>
                  <p className="text-xs text-amber-700">Calificación</p>
                  <p className="font-bold text-amber-600">⭐ {selectedGarage.calificacion}</p>
                </div>
                <div>
                  <p className="text-xs text-amber-700">Tipo vehículo</p>
                  <p className="font-bold text-amber-600">🚗 {selectedGarage.tipoVehiculo}</p>
                </div>
              </div>
            </div>

            {reservations.length === 0 ? (
              <Card className="border-2 border-dashed">
                <CardContent className="pt-12 pb-12 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground font-semibold">No hay reservas para esta cochera</p>
                  <p className="text-sm text-muted-foreground mt-2">Las reservas aparecerán aquí</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {reservations.map((reserva) => (
                  <Card key={reserva.idReserva} className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Fecha */}
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <p className="text-xs text-muted-foreground font-semibold uppercase">📅 Fecha</p>
                          <p className="font-bold text-lg text-blue-600 mt-1">
                            {new Date(reserva.fechaReserva).toLocaleDateString("es-ES")}
                          </p>
                        </div>

                        {/* Horario */}
                        <div className="bg-purple-50 p-4 rounded-lg">
                          <p className="text-xs text-muted-foreground font-semibold uppercase">⏰ Horario</p>
                          <p className="font-bold text-lg text-purple-600 mt-1">
                            {reserva.horaInicio} - {reserva.horaFin}
                          </p>
                        </div>

                        {/* Inquilino */}
                        <div className="bg-green-50 p-4 rounded-lg">
                          <p className="text-xs text-muted-foreground font-semibold uppercase">👤 Inquilino</p>
                          <p className="font-bold text-green-700 mt-1">{reserva.nombreInquilino}</p>
                          <p className="text-xs text-green-600 mt-1 break-all">{reserva.emailInquilino}</p>
                        </div>

                        {/* Estado y Total */}
                        <div className="flex flex-col justify-between">
                          <div className="bg-yellow-50 p-4 rounded-lg flex-1 flex flex-col justify-center">
                            <p className="text-xs text-muted-foreground font-semibold uppercase">Estado</p>
                            <Badge className={`mt-2 border-2 ${getReservationStatusColor(reserva.estado as any)} w-fit`}>
                              {getReservationStatusEmoji(reserva.estado as any)} {reserva.estado}
                            </Badge>
                          </div>
                          <div className="bg-orange-50 p-4 rounded-lg mt-2 text-center">
                            <p className="text-xs text-muted-foreground font-semibold">Total</p>
                            <p className="font-bold text-2xl text-orange-600 mt-1">${reserva.montoTotal}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Button onClick={handleBack} variant="outline" className="mt-8 border-2 hover:bg-amber-50">
              <ChevronLeft className="w-4 h-4 mr-2" />
              Volver a Cocheras
            </Button>
          </div>
        )}
      </div>

      {loading && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      )}
    </div>
  )
}
