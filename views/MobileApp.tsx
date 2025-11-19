"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import dynamic from 'next/dynamic'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Search,
  MapPin,
  Star,
  Bell,
  User,
  Home,
  Calendar,
  CreditCard,
  Settings,
  ChevronLeft,
  ChevronRight,
  Clock,
  Car,
  Shield,
  Zap,
  Filter,
  Heart,
  Share2,
  MessageCircle,
  Upload,
  Plus,
  Check,
  Send,
  Camera,
  Map,
  TrendingUp,
  DollarSign,
  HelpCircle,
  FileText,
  Mail,
  Phone,
  LogOut,
  Eye,
  AlertCircle,
  Key,
  Sparkles,
} from "lucide-react"

type UserType = "client" | "owner"
type Screen =
  | "splash"
  | "onboarding"
  | "login"
  | "register"
  | "forgot-password"
  | "apply-admin"
  | "home"
  | "search"
  | "search-filters"
  | "search-map"
  | "favorites"
  | "booking"
  | "booking-calendar"
  | "booking-confirm"
  | "my-bookings"
  | "profile"
  | "edit-profile"
  | "notifications"
  | "notification-settings"
  | "garage-detail"
  | "leave-review"
  | "my-garages"
  | "add-garage"
  | "owner-dashboard"
  | "messages"
  | "chat"
  | "payment-methods"
  | "help-center"
  | "contact-support"
  | "terms"
  | "privacy"
  | "rent-garage"
  | "reserve-garage"
  | "booking-history"
  | "report-incident"
  | "admin-incidents"
  | "admin-applications"
  | "settings"

interface AdminApplication {
  idPostulacion: number
  idUsuario: number
  nombreUsuario: string
  apellidoUsuario: string
  emailUsuario: string
  fechaPostulacion: string
  experiencia: string
  motivacion: string
  estado: string
  comentarioEvaluador: string | null
  fechaEvaluacion: string | null
  nombreArchivo: string | null
  tamañoArchivo: number | null
  nombreEvaluador: string | null
}

interface Incident {
  id: string
  userId: string
  userName: string
  userEmail: string
  type: string
  garageName: string
  date: string
  description: string
  status: "pending" | "in-review" | "resolved" | "closed"
  urgent: boolean
  createdAt: string
  attachments?: string[]
}

interface Garage {
  id: string
  title: string
  location: string
  price: number
  rating: number
  image: string
  features: string[]
  distance: string
  available: boolean
  isFavorite?: boolean
}

interface Message {
  id: string
  senderId: string
  senderName: string
  text: string
  timestamp: string
  isRead: boolean
}

// Cargar MapComponent dinámicamente para evitar errores de SSR
const MapComponent = dynamic(() => import('@/components/MapComponent'), { 
  ssr: false,
  loading: () => <div className="h-screen bg-gray-200 flex items-center justify-center">Cargando mapa...</div>
})

export default function MobileApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("splash")
  const [previousScreen, setPreviousScreen] = useState<Screen | null>(null)
  const [userType, setUserType] = useState<UserType>("client")
  const [selectedGarage, setSelectedGarage] = useState<Garage | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>("")

  // Función helper para navegar guardando historial
  const navigateTo = (screen: Screen) => {
    setPreviousScreen(currentScreen)
    setCurrentScreen(screen)
  }

  // Función para volver atrás
  const goBack = () => {
    if (previousScreen) {
      setCurrentScreen(previousScreen)
      setPreviousScreen(null)
    } else {
      setCurrentScreen("profile")
    }
  }
  const [selectedTime, setSelectedTime] = useState<string>("")
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000])
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [showMap, setShowMap] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [health, setHealth] = useState<any>(null)
  const [userName, setUserName] = useState<string>("Usuario")
  const [user, setUser] = useState<{
    id: string;
    email: string;
    nombre: string;
    apellido: string;
    telefono?: string;
    rolId: number;
    rolNombre: string;
    isSuperAdmin: boolean;
  } | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Validar autenticación al montar
    const checkAuth = async () => {
      try {
        console.log("[MobileApp] Verificando autenticación...")
        const authRes = await fetch("/api/auth/me", { credentials: "include" })
        console.log("[MobileApp] Respuesta /api/auth/me:", authRes.status)
        
        if (authRes.status === 401) {
          // No autenticado, mostrar pantalla de login integrada
          console.log("[MobileApp] No autenticado - mostrando login")
          setCurrentScreen("login")
          setUser(null)
          setUserName("Usuario")
          return
        }

        // Si autenticado, cargar datos del usuario
        const userData = await authRes.json()
        console.log("[MobileApp] userData recibido:", userData)
        
        if (userData.success && userData.user) {
          const u = userData.user
          console.log("[MobileApp] Usuario autenticado:", u.email)
          setUserName(u.nombre || "Usuario")
          setUser({
            id: u.id,
            email: u.email,
            nombre: u.nombre || "Usuario",
            apellido: u.apellido || "",
            telefono: u.telefono,
            rolId: u.rolId || 3,
            rolNombre: u.rolNombre || "Conductor",
            isSuperAdmin: u.isSuperAdmin || false
          })
          
          // Si autenticado, ir directo a home
          console.log("[MobileApp] Navegando a home")
          setCurrentScreen("home")
        } else {
          // Si no hay datos de usuario, mostrar login
          console.log("[MobileApp] No hay datos de usuario - mostrando login")
          setCurrentScreen("login")
          setUser(null)
          setUserName("Usuario")
        }

        // Cargar health status
        try {
          const res = await fetch("/api/health")
          const data = await res.json()
          console.log(data)
          setHealth(data)
        } catch (error) {
          console.error("Error fetching health:", error)
        }
      } catch (error) {
        console.error("Error:", error)
        // Si hay error, mostrar login
        setCurrentScreen("login")
        setUser(null)
        setUserName("Usuario")
      }
    }

    checkAuth()
  }, [])

  const mockGarages: Garage[] = [
    {
      id: "1",
      title: "Cochera Segura Centro",
      location: "Av. Corrientes 1234",
      price: 4000,
      rating: 4.8,
      image: "/garage-entrance.jpg",
      features: ["Seguridad 24hs", "Techada", "Cámaras"],
      distance: "0.5 km",
      available: true,
      isFavorite: false,
    },
    {
      id: "2",
      title: "Estacionamiento Premium",
      location: "Palermo Soho",
      price: 5000,
      rating: 4.9,
      image: "/premium-parking.jpg",
      features: ["Valet Parking", "Lavado", "Seguridad"],
      distance: "1.2 km",
      available: true,
      isFavorite: false,
    },
  ]

  const mockIncidents: Incident[] = [
    {
      id: "INC-001",
      userId: "user123",
      userName: "Franco Rossetti",
      userEmail: "franrossetticolon@gmail.com",
      type: "damage",
      garageName: "Cochera Centro - Mitre 450",
      date: "2025-11-15",
      description: "Encontré un rayón en la puerta del conductor al retirar mi vehículo. La cochera no tenía cámaras funcionando en ese sector.",
      status: "pending",
      urgent: true,
      createdAt: "2025-11-15T14:30:00",
      attachments: ["foto1.jpg", "foto2.jpg"]
    },
    {
      id: "INC-002",
      userId: "user456",
      userName: "María González",
      userEmail: "maria.gonzalez@email.com",
      type: "security",
      garageName: "Estacionamiento Pichincha",
      date: "2025-11-14",
      description: "El portón de seguridad permaneció abierto durante 2 horas. Solicito revisión de los protocolos de seguridad.",
      status: "in-review",
      urgent: false,
      createdAt: "2025-11-14T09:15:00"
    },
    {
      id: "INC-003",
      userId: "user789",
      userName: "Carlos Méndez",
      userEmail: "carlos.mendez@email.com",
      type: "access",
      garageName: "Garage Seguro - Av. Pellegrini",
      date: "2025-11-13",
      description: "No pude acceder a la cochera durante 30 minutos porque el sistema de control remoto no funcionaba.",
      status: "resolved",
      urgent: false,
      createdAt: "2025-11-13T18:45:00"
    },
    {
      id: "INC-004",
      userId: "user234",
      userName: "Laura Fernández",
      userEmail: "laura.f@email.com",
      type: "cleanliness",
      garageName: "Cochera Centro - Mitre 450",
      date: "2025-11-12",
      description: "La cochera presenta acumulación de basura y mal olor. Solicito limpieza urgente.",
      status: "pending",
      urgent: true,
      createdAt: "2025-11-12T11:20:00"
    },
    {
      id: "INC-005",
      userId: "user567",
      userName: "Roberto Silva",
      userEmail: "roberto.silva@email.com",
      type: "payment",
      garageName: "Estacionamiento Premium",
      date: "2025-11-11",
      description: "Me cobraron el doble por error. El sistema registró dos pagos cuando solo hice uno.",
      status: "resolved",
      urgent: false,
      createdAt: "2025-11-11T16:00:00"
    }
  ]

  
  const toggleFavorite = (garageId: string) => {
    setFavorites((prev) => (prev.includes(garageId) ? prev.filter((id) => id !== garageId) : [...prev, garageId]))
  }

  const SplashScreen = () => {
    useEffect(() => {
      // Solo redirigir a onboarding si no hay sesión activa
      const timer = setTimeout(() => {
        if (!user) {
          setCurrentScreen("onboarding")
        }
      }, 2000)
      
      return () => clearTimeout(timer)
    }, [])

    return (
      <div className="mobile-container">
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-primary to-orange-600">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 animate-pulse">
            <Car className="w-16 h-16 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">ParkeAR</h1>
          <p className="text-white/80">Encontrá tu cochera ideal</p>
        </div>
      </div>
    )
  }

  const OnboardingScreen = () => {
    const onboardingSteps = [
      {
        title: "Encontrá cocheras cerca",
        description: "Buscá y reservá cocheras en tu zona de forma rápida y segura",
        icon: <MapPin className="w-16 h-16 text-primary" />,
      },
      {
        title: "Reservá en segundos",
        description: "Seleccioná fecha, hora y pagá de forma segura desde la app",
        icon: <Calendar className="w-16 h-16 text-primary" />,
      },
      {
        title: "Alquilá tu cochera",
        description: "Generá ingresos extra alquilando tu cochera cuando no la uses",
        icon: <DollarSign className="w-16 h-16 text-primary" />,
      },
    ]

    const currentStep = onboardingSteps[onboardingStep]

    return (
      <div className="mobile-container">
        <div className="flex flex-col min-h-screen p-6 bg-white">
          <div className="flex justify-end mb-8">
            <Button variant="ghost" onClick={() => setCurrentScreen("login")}>
              Saltar
            </Button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="mb-8">{currentStep.icon}</div>
            <h2 className="text-2xl font-bold text-center mb-4">{currentStep.title}</h2>
            <p className="text-gray-600 text-center px-4">{currentStep.description}</p>
          </div>

          <div className="flex justify-center space-x-2 mb-8">
            {onboardingSteps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all ${
                  index === onboardingStep ? "w-8 bg-primary" : "w-2 bg-gray-300"
                }`}
              />
            ))}
          </div>

          <Button
            className="w-full h-12"
            onClick={() => {
              if (onboardingStep < onboardingSteps.length - 1) {
                setOnboardingStep(onboardingStep + 1)
              } else {
                setCurrentScreen("login")
              }
            }}
          >
            {onboardingStep < onboardingSteps.length - 1 ? "Siguiente" : "Comenzar"}
          </Button>
        </div>
      </div>
    )
  }

  const ForgotPasswordScreen = () => (
    <div className="mobile-container">
      <div className="flex flex-col min-h-screen p-6 bg-white">
        <Button variant="ghost" size="sm" className="self-start mb-4" onClick={() => setCurrentScreen("login")}>
          <ChevronLeft className="w-5 h-5 mr-1" />
          Volver
        </Button>

        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <Mail className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Recuperar contraseña</h1>
          <p className="text-gray-600 text-center">
            Ingresá tu email y te enviaremos un enlace para restablecer tu contraseña
          </p>
        </div>

        <div className="w-full space-y-4 mb-6">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" placeholder="ejemplo@gmail.com" type="email" className="h-12 text-base mt-1" />
          </div>
        </div>

        <Button className="w-full h-12 text-base font-medium" onClick={() => setCurrentScreen("login")}>
          Enviar enlace
        </Button>
      </div>
    </div>
  )

  const OwnerDashboardScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("profile")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Dashboard Propietario</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-primary to-orange-600 text-white">
            <CardContent className="p-4">
              <DollarSign className="w-8 h-8 mb-2" />
              <p className="text-2xl font-bold">$24,000</p>
              <p className="text-sm text-white/80">Ingresos este mes</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <Calendar className="w-8 h-8 mb-2" />
              <p className="text-2xl font-bold">18</p>
              <p className="text-sm text-white/80">Reservas activas</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <TrendingUp className="w-8 h-8 mb-2" />
              <p className="text-2xl font-bold">85%</p>
              <p className="text-sm text-white/80">Ocupación</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <Star className="w-8 h-8 mb-2" />
              <p className="text-2xl font-bold">4.9</p>
              <p className="text-sm text-white/80">Calificación</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4">Ingresos mensuales</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Enero</span>
                <span className="font-medium">$22,000</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Febrero</span>
                <span className="font-medium">$24,000</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Marzo</span>
                <span className="font-medium text-primary">$24,000</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4">Reservas recientes</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback>MA</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">María Álvarez</p>
                  <p className="text-xs text-gray-600">Cochera Centro - Hoy 14:00</p>
                </div>
                <Badge className="bg-green-500">$4,000</Badge>
              </div>
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback>CL</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">Carlos López</p>
                  <p className="text-xs text-gray-600">Cochera Palermo - Mañana 09:00</p>
                </div>
                <Badge className="bg-blue-500">$5,000</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const HelpCenterScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("profile")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Centro de ayuda</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input placeholder="Buscar ayuda..." className="pl-10 h-12" />
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold">Preguntas frecuentes</h3>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-sm">¿Cómo reservo una cochera?</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Buscá la cochera, seleccioná fecha y hora, y confirmá el pago
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-sm">¿Puedo cancelar una reserva?</p>
                  <p className="text-xs text-gray-600 mt-1">Sí, hasta 24 horas antes sin cargo</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-sm">¿Cómo publico mi cochera?</p>
                  <p className="text-xs text-gray-600 mt-1">Andá a Perfil → Mis Cocheras → Agregar</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-sm">¿Cuándo recibo el pago?</p>
                  <p className="text-xs text-gray-600 mt-1">24 horas después de completada la reserva</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3 pt-4">
          <h3 className="font-semibold">Contacto</h3>

          <Button
            variant="outline"
            className="w-full justify-start h-12 bg-transparent"
            onClick={() => setCurrentScreen("contact-support")}
          >
            <MessageCircle className="w-5 h-5 mr-3" />
            Chat con soporte
          </Button>

          <Button variant="outline" className="w-full justify-start h-12 bg-transparent">
            <Mail className="w-5 h-5 mr-3" />
            soporte@parkear.com
          </Button>

          <Button variant="outline" className="w-full justify-start h-12 bg-transparent">
            <Phone className="w-5 h-5 mr-3" />
            0800-PARKEAR
          </Button>
        </div>
      </div>
    </div>
  )

  const ContactSupportScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Contactar soporte</h1>
      </div>

      <div className="flex-1 px-4 py-6 space-y-6">
        <div>
          <Label htmlFor="subject">Asunto</Label>
          <Input id="subject" placeholder="¿En qué podemos ayudarte?" className="mt-1" />
        </div>

        <div>
          <Label htmlFor="message">Mensaje</Label>
          <Textarea id="message" placeholder="Describe tu consulta o problema..." className="mt-1 min-h-32" />
        </div>

        <div>
          <Label>Adjuntar imagen (opcional)</Label>
          <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Toca para subir una imagen</p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white border-t p-4">
        <Button className="w-full h-12" onClick={goBack}>
          Enviar mensaje
        </Button>
      </div>
    </div>
  )

  const TermsScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Términos y condiciones</h1>
      </div>

      <div className="flex-1 px-4 py-6 space-y-4 text-sm text-gray-700">
        <div>
          <h3 className="font-semibold text-base mb-2">1. Aceptación de términos</h3>
          <p>
            Al utilizar ParkeAR, aceptás estos términos y condiciones. Si no estás de acuerdo, no uses la aplicación.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">2. Uso del servicio</h3>
          <p>
            ParkeAR es una plataforma que conecta propietarios de cocheras con usuarios que buscan estacionamiento. No
            somos responsables de la calidad del servicio prestado.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">3. Reservas y pagos</h3>
          <p>
            Las reservas son vinculantes. Los pagos se procesan de forma segura. Las cancelaciones deben realizarse con
            24 horas de anticipación.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">4. Responsabilidades</h3>
          <p>
            Los usuarios son responsables de la información que proporcionan. Los propietarios son responsables de la
            seguridad de sus cocheras.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">5. Modificaciones</h3>
          <p>Nos reservamos el derecho de modificar estos términos en cualquier momento.</p>
        </div>
      </div>
    </div>
  )

  const PrivacyScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Política de privacidad</h1>
      </div>

      <div className="flex-1 px-4 py-6 space-y-4 text-sm text-gray-700">
        <div>
          <h3 className="font-semibold text-base mb-2">1. Información que recopilamos</h3>
          <p>
            Recopilamos información personal como nombre, email, teléfono y datos de pago para brindarte el servicio.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">2. Uso de la información</h3>
          <p>
            Usamos tu información para procesar reservas, mejorar el servicio y comunicarnos contigo sobre tu cuenta.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">3. Compartir información</h3>
          <p>
            No vendemos tu información personal. Solo la compartimos con propietarios/usuarios para completar reservas.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">4. Seguridad</h3>
          <p>Implementamos medidas de seguridad para proteger tu información personal.</p>
        </div>

        <div>
          <h3 className="font-semibold text-base mb-2">5. Tus derechos</h3>
          <p>Podés acceder, modificar o eliminar tu información personal en cualquier momento desde tu perfil.</p>
        </div>
      </div>
    </div>
  )

  const RegisterScreen = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [nombre, setNombre] = useState("")
    const [apellido, setApellido] = useState("")
    const [dni, setDni] = useState("")
    const [telefono, setTelefono] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleRegister = async () => {
      setError("")
      
      // Validaciones
      if (!email || !password || !nombre || !apellido || !dni) {
        setError("Por favor completa todos los campos obligatorios")
        return
      }

      if (password.length < 4) {
        setError("La contraseña debe tener al menos 4 caracteres")
        return
      }

      setLoading(true)
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, nombre, apellido, dni, telefono }),
          credentials: "include",
        })
        
        const data = await res.json()
        
        if (data.success) {
          // Registro exitoso, la API ya estableció la cookie de sesión
          setCurrentScreen("home")
        } else {
          setError(data.message || "Error al registrarse")
        }
      } catch (err) {
        setError("Error de conexión")
      } finally {
        setLoading(false)
      }
    }

    return (
      <div className="mobile-container">
        <div className="flex flex-col min-h-screen p-6 bg-white">
          <Button variant="ghost" size="sm" className="self-start mb-4" onClick={() => setCurrentScreen("login")}>
            <ChevronLeft className="w-5 h-5 mr-1" />
            Volver
          </Button>

          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mb-4">
              <Car className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Crear cuenta</h1>
            <p className="text-gray-600 text-center">Registrate para comenzar a usar ParkeAR</p>
          </div>

          <div className="w-full space-y-4 mb-6">
            <div>
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                placeholder="Juan"
                type="text"
                className="h-12 text-base mt-1"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="apellido">Apellido *</Label>
              <Input
                id="apellido"
                placeholder="Pérez"
                type="text"
                className="h-12 text-base mt-1"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="dni">DNI *</Label>
              <Input
                id="dni"
                placeholder="12345678"
                type="text"
                className="h-12 text-base mt-1"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="telefono">Teléfono (opcional)</Label>
              <Input
                id="telefono"
                placeholder="11-1234-5678"
                type="tel"
                className="h-12 text-base mt-1"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="register-email">Email *</Label>
              <Input
                id="register-email"
                placeholder="ejemplo@gmail.com"
                type="email"
                className="h-12 text-base mt-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="register-password">Contraseña *</Label>
              <Input
                id="register-password"
                placeholder="Mínimo 4 caracteres"
                type="password"
                className="h-12 text-base mt-1"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
                {error}
              </div>
            )}
          </div>

          <Button
            className="w-full h-12 text-base font-medium mb-4"
            onClick={handleRegister}
            disabled={loading}
          >
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </Button>

          <div className="text-sm text-center">
            <span className="text-gray-600">
              ¿Ya tienes cuenta?{" "}
              <span className="text-primary font-medium cursor-pointer" onClick={() => setCurrentScreen("login")}>
                Inicia sesión aquí
              </span>
            </span>
          </div>

          <p className="text-xs text-gray-500 text-center mt-6 px-4">
            Al registrarte, aceptas nuestros Términos de servicio y Política de privacidad
          </p>

          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800 text-center mb-2">
              ¿Querés ser parte del equipo de administración?
            </p>
            <Button
              variant="outline"
              className="w-full border-blue-300 text-blue-700 hover:bg-blue-100"
              onClick={() => setCurrentScreen("apply-admin")}
            >
              🛡️ Postularme como Administrador
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const ApplyAdminScreen = () => {
    const [experiencia, setExperiencia] = useState("")
    const [motivacion, setMotivacion] = useState("")
    const [cvFile, setCvFile] = useState<File | null>(null)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        if (file.type !== "application/pdf") {
          setError("Solo se permiten archivos PDF")
          return
        }
        if (file.size > 5 * 1024 * 1024) { // 5MB
          setError("El archivo no debe superar 5MB")
          return
        }
        setCvFile(file)
        setError("")
      }
    }

    const fileToBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => {
          const result = reader.result as string
          // Remover el prefijo "data:application/pdf;base64,"
          const base64 = result.split(",")[1]
          resolve(base64)
        }
        reader.onerror = (error) => reject(error)
      })
    }

    const handleSubmit = async () => {
      setError("")

      // Validaciones
      if (!experiencia || experiencia.length < 50) {
        setError("La experiencia debe tener al menos 50 caracteres")
        return
      }

      if (!motivacion || motivacion.length < 30) {
        setError("La motivación debe tener al menos 30 caracteres")
        return
      }

      if (!cvFile) {
        setError("Debes adjuntar tu CV en formato PDF")
        return
      }

      if (!email || !password) {
        setError("Debes confirmar tu email y contraseña")
        return
      }

      if (password.length < 4) {
        setError("La contraseña debe tener al menos 4 caracteres")
        return
      }

      setLoading(true)

      try {
        // Convertir archivo a Base64
        const cvBase64 = await fileToBase64(cvFile)

        const res = await fetch("/api/admin/apply", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            experiencia: experiencia.trim(),
            motivacion: motivacion.trim(),
            cv: cvBase64,
            nombreArchivo: cvFile.name,
            tamañoArchivo: cvFile.size,
            email: email.trim(),
            password: password,
          }),
          credentials: "include",
        })

        const data = await res.json()

        if (data.success) {
          setSuccess(true)
        } else {
          setError(data.message || "Error al enviar la postulación")
        }
      } catch (err) {
        setError("Error de conexión. Intenta nuevamente.")
      } finally {
        setLoading(false)
      }
    }

    if (success) {
      return (
        <div className="mobile-container">
          <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-white">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-4">¡Postulación Enviada!</h1>
            
            <p className="text-gray-600 text-center mb-6 px-4">
              Tu postulación ha sido recibida exitosamente. Un supervisor la revisará pronto y te notificaremos la decisión.
            </p>

            <div className="w-full space-y-3">
              <Button
                className="w-full h-12"
                onClick={() => setCurrentScreen("home")}
              >
                Ir al Inicio
              </Button>
              
              <Button
                variant="outline"
                className="w-full h-12"
                onClick={() => setCurrentScreen("profile")}
              >
                Ver Perfil
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="mobile-container">
        <div className="flex flex-col min-h-screen p-6 bg-white">
          <Button
            variant="ghost"
            size="sm"
            className="self-start mb-4"
            onClick={() => setCurrentScreen("register")}
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Volver
          </Button>

          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Postular como Administrador</h1>
            <p className="text-gray-600 text-center text-sm">
              Completá el formulario para ser considerado como parte del equipo de administración
            </p>
          </div>

          <div className="w-full space-y-4 mb-6 flex-1 overflow-y-auto">
            <div>
              <Label htmlFor="experiencia">Experiencia * (mínimo 50 caracteres)</Label>
              <Textarea
                id="experiencia"
                placeholder="Describí tu experiencia en administración, moderación o gestión de plataformas..."
                className="mt-1 min-h-32"
                value={experiencia}
                onChange={(e) => setExperiencia(e.target.value)}
                disabled={loading}
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">
                {experiencia.length}/500 caracteres
              </p>
            </div>

            <div>
              <Label htmlFor="motivacion">Motivación * (mínimo 30 caracteres)</Label>
              <Textarea
                id="motivacion"
                placeholder="¿Por qué querés ser administrador de MiCochera?"
                className="mt-1 min-h-24"
                value={motivacion}
                onChange={(e) => setMotivacion(e.target.value)}
                disabled={loading}
                maxLength={1000}
              />
              <p className="text-xs text-gray-500 mt-1">
                {motivacion.length}/1000 caracteres
              </p>
            </div>

            <div>
              <Label htmlFor="cv">CV (PDF) *</Label>
              <div className="mt-1">
                <input
                  id="cv"
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    cursor-pointer"
                />
                {cvFile && (
                  <p className="text-xs text-green-600 mt-2">
                    ✓ {cvFile.name} ({(cvFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Máximo 5MB, solo PDF
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
              <h3 className="font-semibold text-yellow-900 mb-3 text-sm">🔐 Verificación de Identidad</h3>
              <p className="text-xs text-yellow-800 mb-3">
                Para confirmar tu identidad, ingresá el email y contraseña de tu cuenta:
              </p>
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="verify-email" className="text-xs">Email de tu cuenta *</Label>
                  <Input
                    id="verify-email"
                    type="email"
                    placeholder="tu-email@ejemplo.com"
                    className="h-10 text-sm mt-1"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                
                <div>
                  <Label htmlFor="verify-password" className="text-xs">Contraseña *</Label>
                  <Input
                    id="verify-password"
                    type="password"
                    placeholder="Tu contraseña"
                    className="h-10 text-sm mt-1"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2 text-sm">📋 Requisitos:</h3>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Experiencia demostrable en administración o moderación</li>
                <li>• Disponibilidad para revisar reportes y consultas</li>
                <li>• Compromiso con la calidad del servicio</li>
                <li>• Conocimientos básicos de gestión de usuarios</li>
              </ul>
            </div>
          </div>

          <Button
            className="w-full h-12 text-base font-medium"
            onClick={handleSubmit}
            disabled={loading || !experiencia || !motivacion || !cvFile || !email || !password}
          >
            {loading ? "Enviando postulación..." : "Enviar Postulación"}
          </Button>
        </div>
      </div>
    )
  }

  const AdminApplicationsScreen = () => {
    const [applications, setApplications] = useState<AdminApplication[]>([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState<"all" | "Pendiente" | "Aprobada" | "Rechazada">("Pendiente")
    const [selectedApp, setSelectedApp] = useState<AdminApplication | null>(null)
    const [showDetail, setShowDetail] = useState(false)
    const [actionLoading, setActionLoading] = useState(false)
    const [actionError, setActionError] = useState("")
    const [actionSuccess, setActionSuccess] = useState("")
    const [rejectComment, setRejectComment] = useState("")
    const [approveComment, setApproveComment] = useState("")

    useEffect(() => {
      fetchApplications()
    }, [filterStatus])

    const fetchApplications = async () => {
      setLoading(true)
      try {
        const url = filterStatus === "all" 
          ? "/api/admin/applications"
          : `/api/admin/applications?estado=${filterStatus}`
        
        const res = await fetch(url, { credentials: "include" })
        const data = await res.json()

        if (data.success) {
          setApplications(data.applications || [])
        }
      } catch (err) {
        console.error("Error fetching applications:", err)
      } finally {
        setLoading(false)
      }
    }

    const handleApprove = async (id: number) => {
      if (!approveComment.trim() && !confirm("¿Aprobar sin comentario?")) return

      setActionLoading(true)
      setActionError("")
      setActionSuccess("")

      try {
        const res = await fetch(`/api/admin/applications/${id}/approve`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ comentario: approveComment.trim() || "Postulación aprobada" }),
          credentials: "include",
        })

        const data = await res.json()

        if (data.success) {
          setActionSuccess("¡Postulación aprobada! El usuario ahora es Administrador.")
          setTimeout(() => {
            setShowDetail(false)
            setSelectedApp(null)
            fetchApplications()
          }, 2000)
        } else {
          setActionError(data.message || "Error al aprobar")
        }
      } catch (err) {
        setActionError("Error de conexión")
      } finally {
        setActionLoading(false)
      }
    }

    const handleReject = async (id: number) => {
      if (!rejectComment.trim()) {
        setActionError("Debes proporcionar un motivo de rechazo")
        return
      }

      if (rejectComment.trim().length < 10) {
        setActionError("El motivo debe tener al menos 10 caracteres")
        return
      }

      setActionLoading(true)
      setActionError("")
      setActionSuccess("")

      try {
        const res = await fetch(`/api/admin/applications/${id}/reject`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ comentario: rejectComment.trim() }),
          credentials: "include",
        })

        const data = await res.json()

        if (data.success) {
          setActionSuccess("Postulación rechazada correctamente.")
          setTimeout(() => {
            setShowDetail(false)
            setSelectedApp(null)
            fetchApplications()
          }, 2000)
        } else {
          setActionError(data.message || "Error al rechazar")
        }
      } catch (err) {
        setActionError("Error de conexión")
      } finally {
        setActionLoading(false)
      }
    }

    const getStatusBadge = (status: string) => {
      switch (status) {
        case "Pendiente":
          return <Badge className="bg-yellow-500">Pendiente</Badge>
        case "Aprobada":
          return <Badge className="bg-green-500">Aprobada</Badge>
        case "Rechazada":
          return <Badge className="bg-red-500">Rechazada</Badge>
        default:
          return <Badge variant="secondary">{status}</Badge>
      }
    }

    // Vista detalle de postulación
    if (showDetail && selectedApp) {
      return (
        <div className="mobile-container">
          <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={() => {
              setShowDetail(false)
              setSelectedApp(null)
              setActionError("")
              setActionSuccess("")
              setRejectComment("")
              setApproveComment("")
            }}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">Postulación #{selectedApp.idPostulacion}</h1>
              <p className="text-xs text-gray-600">{selectedApp.nombreUsuario} {selectedApp.apellidoUsuario}</p>
            </div>
          </div>

          <div className="flex-1 overflow-auto px-4 py-4 space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-sm">Información del Usuario</h3>
                  </div>
                  {getStatusBadge(selectedApp.estado)}
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Nombre:</span>
                    <p className="font-medium">{selectedApp.nombreUsuario} {selectedApp.apellidoUsuario}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium">{selectedApp.emailUsuario}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Fecha de postulación:</span>
                    <p className="font-medium">{new Date(selectedApp.fechaPostulacion).toLocaleDateString('es-AR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</p>
                  </div>
                  {selectedApp.nombreArchivo && (
                    <div>
                      <span className="text-gray-600">CV adjunto:</span>
                      <div className="mt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`/api/admin/applications/${selectedApp.idPostulacion}/cv`, '_blank')}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          {selectedApp.nombreArchivo} ({(selectedApp.tamañoArchivo! / 1024).toFixed(2)} KB)
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm mb-2">Experiencia</h3>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedApp.experiencia}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm mb-2">Motivación</h3>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedApp.motivacion}</p>
              </CardContent>
            </Card>

            {selectedApp.comentarioEvaluador && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm mb-2">Evaluación</h3>
                  <p className="text-sm text-gray-700">{selectedApp.comentarioEvaluador}</p>
                  {selectedApp.nombreEvaluador && (
                    <p className="text-xs text-gray-600 mt-2">Por: {selectedApp.nombreEvaluador}</p>
                  )}
                  {selectedApp.fechaEvaluacion && (
                    <p className="text-xs text-gray-600">
                      {new Date(selectedApp.fechaEvaluacion).toLocaleDateString('es-AR')}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {actionSuccess && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-sm">
                {actionSuccess}
              </div>
            )}

            {actionError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
                {actionError}
              </div>
            )}

            {selectedApp.estado === "Pendiente" && (
              <>
                <Card className="border-green-200">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-3 text-green-700">✅ Aprobar Postulación</h3>
                    <p className="text-xs text-gray-600 mb-3">
                      El usuario se convertirá en Administrador y tendrá acceso al panel de administración.
                    </p>
                    <Label htmlFor="approve-comment" className="text-xs">Comentario (opcional)</Label>
                    <Textarea
                      id="approve-comment"
                      placeholder="Mensaje para el usuario..."
                      className="mt-1 text-sm"
                      rows={2}
                      value={approveComment}
                      onChange={(e) => setApproveComment(e.target.value)}
                      disabled={actionLoading}
                    />
                    <Button
                      className="w-full mt-3 bg-green-600 hover:bg-green-700"
                      onClick={() => handleApprove(selectedApp.idPostulacion)}
                      disabled={actionLoading}
                    >
                      {actionLoading ? "Procesando..." : "Aprobar y Convertir en Administrador"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-red-200">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-3 text-red-700">❌ Rechazar Postulación</h3>
                    <Label htmlFor="reject-comment" className="text-xs">Motivo del rechazo * (mínimo 10 caracteres)</Label>
                    <Textarea
                      id="reject-comment"
                      placeholder="Explica por qué se rechaza la postulación..."
                      className="mt-1 text-sm"
                      rows={3}
                      value={rejectComment}
                      onChange={(e) => setRejectComment(e.target.value)}
                      disabled={actionLoading}
                    />
                    <Button
                      variant="outline"
                      className="w-full mt-3 border-red-600 text-red-600 hover:bg-red-50"
                      onClick={() => handleReject(selectedApp.idPostulacion)}
                      disabled={actionLoading || rejectComment.length < 10}
                    >
                      {actionLoading ? "Procesando..." : "Rechazar Postulación"}
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      )
    }

    // Vista lista de postulaciones
    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("profile")}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-lg font-semibold">Postulaciones de Administrador</h1>
                <p className="text-xs text-gray-600">Panel SuperAdmin</p>
              </div>
            </div>
          </div>

          <div className="flex space-x-2 overflow-x-auto">
            <Button
              variant={filterStatus === "Pendiente" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("Pendiente")}
            >
              Pendientes
            </Button>
            <Button
              variant={filterStatus === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("all")}
            >
              Todas
            </Button>
            <Button
              variant={filterStatus === "Aprobada" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("Aprobada")}
            >
              Aprobadas
            </Button>
            <Button
              variant={filterStatus === "Rechazada" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("Rechazada")}
            >
              Rechazadas
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-4 py-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Cargando postulaciones...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No hay postulaciones en esta categoría</p>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <Card
                  key={app.idPostulacion}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => {
                    setSelectedApp(app)
                    setShowDetail(true)
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold text-sm">#{app.idPostulacion}</span>
                          {getStatusBadge(app.estado)}
                        </div>
                        <p className="text-sm font-medium">{app.nombreUsuario} {app.apellidoUsuario}</p>
                        <p className="text-xs text-gray-600">{app.emailUsuario}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>

                    <div className="text-xs text-gray-600 mt-2">
                      <p>Postulado: {new Date(app.fechaPostulacion).toLocaleDateString('es-AR')}</p>
                      {app.nombreArchivo && (
                        <p className="flex items-center mt-1">
                          <FileText className="w-3 h-3 mr-1" />
                          {app.nombreArchivo}
                        </p>
                      )}
                    </div>

                    <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                      {app.motivacion}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const LoginScreen = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [rememberMe, setRememberMe] = useState(true)

    const handleLogin = async () => {
      setError("")
      if (!email || !password) {
        setError("Por favor completa todos los campos")
        return
      }

      setLoading(true)
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            email, 
            password,
            rememberMe 
          }),
          credentials: "include",
        })
        const data = await res.json()
        if (data.success) {
          // Actualizar estado del usuario
          if (data.user) {
            setUserName(data.user.nombre || "Usuario")
            setUser({
              id: data.user.id,
              email: data.user.email,
              nombre: data.user.nombre || "Usuario",
              apellido: data.user.apellido || "",
              telefono: data.user.telefono,
              rolId: data.user.rolId || 3,
              rolNombre: data.user.rolNombre || "Conductor",
              isSuperAdmin: data.user.isSuperAdmin || false
            })
          }
          setCurrentScreen("home")
        } else {
          setError(data.message || "Error al iniciar sesión")
        }
      } catch (err) {
        setError("Error de conexión")
      } finally {
        setLoading(false)
      }
    }

    return (
    <div className="mobile-container">
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-orange-50 to-white">
        <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mb-8">
          <Car className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">ParkeAR</h1>
        <p className="text-gray-600 text-center mb-8">Iniciar sesión</p>

        <div className="w-full space-y-4 mb-6">
          <Input
            placeholder="ejemplo@gmail.com"
            type="email"
            className="h-12 text-base"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <Input
            placeholder="Contraseña"
            type="password"
            className="h-12 text-base"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">
              {error}
            </div>
          )}
          
          {/* Checkbox Recordar Sesión */}
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="remember-me" 
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              disabled={loading}
            />
            <Label 
              htmlFor="remember-me" 
              className="text-sm text-gray-700 cursor-pointer select-none"
            >
              Recordar mi sesión (7 días)
            </Label>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              ¿No estás registrado?{" "}
              <span className="text-primary font-medium cursor-pointer" onClick={() => setCurrentScreen("register")}>
                Regístrate aquí
              </span>
            </span>
          </div>
          <div className="text-sm text-right">
            <span
              className="text-primary font-medium cursor-pointer"
              onClick={() => setCurrentScreen("forgot-password")}
            >
              ¿Olvidaste tu contraseña?
            </span>
          </div>
        </div>

        <Button
          className="w-full h-12 text-base font-medium mb-6"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Iniciando sesión..." : "Continuar"}
        </Button>

        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 h-px bg-gray-300"></div>
          <span className="text-gray-500 text-sm">o</span>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>

        <div className="w-full space-y-3">
          <Button variant="outline" className="w-full h-12 text-base bg-transparent">
            <span className="mr-2">G</span> Continuar con Google
          </Button>
          <Button variant="outline" className="w-full h-12 text-base bg-transparent">
            <span className="mr-2">🍎</span> Continuar con Apple
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-8 px-4">
          Al continuar, aceptas nuestros Términos de servicio y Política de privacidad
        </p>
      </div>
    </div>
    )
  }

  const HomeScreen = () => (
    <div className="mobile-container">
      {/* Header */}
      <div className="bg-white px-4 py-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src="/diverse-user-avatars.png" />
              <AvatarFallback>JP</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">Hola {userName}</p>
              <p className="text-xs text-gray-500">¿Dónde quieres aparcar?</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("notifications")}>
            <Bell className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Banner */}
      <div className="relative h-32 bg-gradient-to-r from-gray-400 to-gray-500 mx-4 mt-4 rounded-xl overflow-hidden">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Banner%402x-SXAWXHw07MEgLRCNSVhxQ8Bcp0RXx4.png"
          alt="Reserva en curso"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20 flex items-center">
          <div className="px-4">
            <h2 className="text-white text-xl font-bold">Reserva en curso</h2>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 mt-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Buscar cocheras..."
            className="pl-10 h-12 text-base"
            onClick={() => setCurrentScreen("search")}
          />
        </div>
      </div>

      {/* Services */}
      <div className="px-4 mt-6">
        <h3 className="text-lg font-semibold mb-4">Servicios</h3>
        <div className="grid grid-cols-4 gap-4">
          <button 
            onClick={() => setCurrentScreen("rent-garage")} 
            className="flex flex-col items-center"
          >
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-2">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <span className="text-xs text-center">Alquilar Cochera</span>
          </button>
          <button 
            onClick={() => setCurrentScreen("reserve-garage")} 
            className="flex flex-col items-center"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-2">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-xs text-center">Reservar Cochera</span>
          </button>
          <button 
            onClick={() => setCurrentScreen("booking-history")} 
            className="flex flex-col items-center"
          >
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-2">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-xs text-center">Historial Reservas</span>
          </button>
          <button 
            onClick={() => setCurrentScreen("report-incident")} 
            className="flex flex-col items-center"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-2">
              <Zap className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-xs text-center">Reportar Incidentes</span>
          </button>
        </div>
      </div>

      {/* Zonas Destacadas */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Zonas Destacadas</h3>
          <Button variant="ghost" size="sm">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex space-x-3 overflow-x-auto">
          <div className="flex-shrink-0 w-32 h-24 bg-blue-500 rounded-lg relative overflow-hidden">
            <img src="/puerto-madero.jpg" alt="Puerto Madero" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30 flex items-end">
              <p className="text-white text-sm font-medium p-2">PUERTO MADERO</p>
            </div>
          </div>
          <div className="flex-shrink-0 w-32 h-24 bg-red-500 rounded-lg relative overflow-hidden">
            <img src="/barrio-norte.jpg" alt="Barrio Norte" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30 flex items-end">
              <p className="text-white text-sm font-medium p-2">BARRIO NORTE</p>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const SearchFiltersScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("search")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Filtros</h1>
        </div>
        <Button variant="ghost" size="sm" className="text-primary">
          Limpiar
        </Button>
      </div>

      <div className="flex-1 px-4 py-4 space-y-6">
        <div>
          <Label className="text-base font-semibold mb-3 block">Rango de precio</Label>
          <div className="flex items-center space-x-4">
            <Input
              type="number"
              placeholder="Mínimo"
              value={priceRange[0]}
              onChange={(e) => setPriceRange([Number.parseInt(e.target.value), priceRange[1]] as [number, number])}
              className="flex-1"
            />
            <span className="text-gray-500">-</span>
            <Input
              type="number"
              placeholder="Máximo"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], Number.parseInt(e.target.value)] as [number, number])}
              className="flex-1"
            />
          </div>
        </div>

        <div>
          <Label className="text-base font-semibold mb-3 block">Características</Label>
          <div className="space-y-3">
            {["Seguridad 24hs", "Techada", "Cámaras", "Carga eléctrica", "Valet Parking", "Lavado"].map((feature) => (
              <div key={feature} className="flex items-center space-x-2">
                <Checkbox
                  id={feature}
                  checked={selectedFeatures.includes(feature)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedFeatures([...selectedFeatures, feature])
                    } else {
                      setSelectedFeatures(selectedFeatures.filter((f) => f !== feature))
                    }
                  }}
                />
                <label htmlFor={feature} className="text-sm">
                  {feature}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-base font-semibold mb-3 block">Distancia máxima</Label>
          <div className="space-y-2">
            {["500m", "1km", "2km", "5km", "10km"].map((distance) => (
              <Button key={distance} variant="outline" className="w-full justify-start bg-transparent">
                {distance}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-base font-semibold mb-3 block">Disponibilidad</Label>
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start bg-transparent">
              Disponible ahora
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              Disponible hoy
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              Disponible esta semana
            </Button>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white border-t p-4">
        <Button className="w-full h-12" onClick={() => setCurrentScreen("search")}>
          Aplicar filtros
        </Button>
      </div>
    </div>
  )

  const SearchMapScreen = () => {
    const [selectedGarageOnMap, setSelectedGarageOnMap] = useState<Garage | null>(null)
    
    // Centro del mapa: Rosario, Argentina
    const mapCenter: [number, number] = [-32.9442, -60.6505]
    
    // Coordenadas de ejemplo para las cocheras
    const mapMarkers = [
      {
        id: mockGarages[0].id,
        position: [-32.9442, -60.6505] as [number, number],
        title: mockGarages[0].title,
        price: mockGarages[0].price,
        onClick: () => setSelectedGarageOnMap(mockGarages[0])
      },
      {
        id: mockGarages[1].id,
        position: [-32.9500, -60.6600] as [number, number],
        title: mockGarages[1].title,
        price: mockGarages[1].price,
        onClick: () => setSelectedGarageOnMap(mockGarages[1])
      },
    ]

    return (
      <div className="mobile-container">
        <div className="absolute top-4 left-4 right-4 z-[1000] flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-10 h-10 bg-white shadow-md"
            onClick={() => setCurrentScreen("search")}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
            <Input placeholder="Buscar ubicación..." className="pl-9 h-10 text-sm bg-white shadow-md" />
          </div>
          <Button variant="ghost" size="sm" className="w-10 h-10 bg-white shadow-md">
            <Filter className="w-5 h-5" />
          </Button>
        </div>

        <MapComponent center={mapCenter} zoom={14} markers={mapMarkers} />

        {selectedGarageOnMap && (
          <div className="absolute bottom-4 left-4 right-4 z-[1000]">
            <Card className="shadow-lg">
              <CardContent className="p-3">
                <div className="flex space-x-3">
                  <img src={selectedGarageOnMap.image || "/placeholder.svg"} alt="Cochera" className="w-20 h-20 object-cover rounded-lg" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{selectedGarageOnMap.title}</h3>
                    <p className="text-xs text-gray-600 flex items-center mt-1">
                      <MapPin className="w-3 h-3 mr-1" />
                      {selectedGarageOnMap.location}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-bold text-primary">${selectedGarageOnMap.price.toLocaleString()}</span>
                      <Button size="sm" className="h-7 text-xs" onClick={() => setCurrentScreen("garage-detail")}>
                        Ver detalles
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    )
  }

  const FavoritesScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("search")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Favoritos</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <Heart className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-500 text-center">No tienes favoritos aún</p>
            <p className="text-sm text-gray-400 text-center mt-2">Guarda cocheras para encontrarlas fácilmente</p>
          </div>
        ) : (
          mockGarages
            .filter((garage) => favorites.includes(garage.id))
            .map((garage) => (
              <Card key={garage.id} className="cursor-pointer" onClick={() => setCurrentScreen("garage-detail")}>
                <CardContent className="p-0">
                  <div className="relative">
                    <img
                      src={garage.image || "/placeholder.svg"}
                      alt={garage.title}
                      className="w-full h-32 object-cover rounded-t-lg"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 w-8 h-8 bg-white/80 hover:bg-white"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleFavorite(garage.id)
                      }}
                    >
                      <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                    </Button>
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm">{garage.title}</h3>
                    <p className="text-xs text-gray-600 flex items-center mt-1">
                      <MapPin className="w-3 h-3 mr-1" />
                      {garage.location}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-bold text-primary">${garage.price.toLocaleString()}</span>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs">{garage.rating}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        )}
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const EditProfileScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Editar perfil</h1>
      </div>

      <div className="flex-1 px-4 py-6 space-y-6">
        <div className="flex flex-col items-center">
          <div className="relative">
            <Avatar className="w-24 h-24">
              <AvatarImage src="/user-profile-illustration.png" />
              <AvatarFallback className="bg-primary text-white text-2xl">JP</AvatarFallback>
            </Avatar>
            <Button
              size="sm"
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full p-0"
              onClick={() => console.log("[v0] Upload photo")}
            >
              <Camera className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-sm text-gray-600 mt-2">Cambiar foto</p>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre completo</Label>
            <Input id="name" defaultValue="Juan Pérez" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" defaultValue="juan@email.com" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="phone">Teléfono</Label>
            <Input id="phone" type="tel" defaultValue="+54 9 11 1234-5678" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="bio">Biografía</Label>
            <Textarea id="bio" placeholder="Cuéntanos sobre ti..." className="mt-1 min-h-24" />
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white border-t p-4">
        <Button className="w-full h-12" onClick={goBack}>
          Guardar cambios
        </Button>
      </div>
    </div>
  )

  const LeaveReviewScreen = () => {
    const [rating, setRating] = useState(0)

    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("my-bookings")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Dejar reseña</h1>
        </div>

        <div className="flex-1 px-4 py-6 space-y-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex space-x-3">
                <img src="/garage-entrance.jpg" alt="Cochera" className="w-16 h-16 object-cover rounded-lg" />
                <div>
                  <h3 className="font-semibold">Cochera Segura Centro</h3>
                  <p className="text-sm text-gray-600">Av. Corrientes 1234</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div>
            <Label className="text-base font-semibold mb-3 block">Calificación</Label>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)} className="focus:outline-none">
                  <Star
                    className={`w-10 h-10 ${
                      star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="review">Tu reseña</Label>
            <Textarea id="review" placeholder="Comparte tu experiencia con esta cochera..." className="mt-1 min-h-32" />
          </div>

          <div>
            <Label className="text-base font-semibold mb-3 block">Aspectos destacados</Label>
            <div className="grid grid-cols-2 gap-2">
              {["Limpieza", "Seguridad", "Ubicación", "Precio", "Atención", "Accesibilidad"].map((aspect) => (
                <Button key={aspect} variant="outline" className="justify-start bg-transparent">
                  <Check className="w-4 h-4 mr-2" />
                  {aspect}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t p-4">
          <Button className="w-full h-12" disabled={rating === 0} onClick={() => setCurrentScreen("my-bookings")}>
            Publicar reseña
          </Button>
        </div>
      </div>
    )
  }

  const MessagesScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b">
        <h1 className="text-lg font-semibold">Mensajes</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-3">
        <Card className="cursor-pointer hover:bg-gray-50" onClick={() => setCurrentScreen("chat")}>
          <CardContent className="p-4">
            <div className="flex space-x-3">
              <Avatar className="w-12 h-12">
                <AvatarFallback>MA</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-sm">María Álvarez</h3>
                  <span className="text-xs text-gray-500">10:30 AM</span>
                </div>
                <p className="text-sm text-gray-600">¿La cochera está disponible para hoy?</p>
                <Badge className="mt-2 bg-primary text-xs">2 nuevos</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:bg-gray-50">
          <CardContent className="p-4">
            <div className="flex space-x-3">
              <Avatar className="w-12 h-12">
                <AvatarFallback>CL</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-sm">Carlos López</h3>
                  <span className="text-xs text-gray-500">Ayer</span>
                </div>
                <p className="text-sm text-gray-600">Gracias por la reserva!</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const ChatScreen = () => {
    const [messageText, setMessageText] = useState("")

    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("messages")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Avatar className="w-10 h-10">
            <AvatarFallback>MA</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-base font-semibold">María Álvarez</h1>
            <p className="text-xs text-gray-500">En línea</p>
          </div>
        </div>

        <div className="flex-1 px-4 py-4 space-y-4 bg-gray-50">
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[75%]">
              <p className="text-sm">¿La cochera está disponible para hoy?</p>
              <span className="text-xs text-gray-500 mt-1 block">10:30 AM</span>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="bg-primary text-white p-3 rounded-lg rounded-tr-none shadow-sm max-w-[75%]">
              <p className="text-sm">Sí, está disponible. ¿A qué hora la necesitas?</p>
              <span className="text-xs text-white/80 mt-1 block">10:32 AM</span>
            </div>
          </div>

          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[75%]">
              <p className="text-sm">A partir de las 14:00 horas</p>
              <span className="text-xs text-gray-500 mt-1 block">10:33 AM</span>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t p-4">
          <div className="flex space-x-2">
            <Input
              placeholder="Escribe un mensaje..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1"
            />
            <Button size="sm" className="px-4">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const NotificationSettingsScreen = () => {
    const [pushNotifications, setPushNotifications] = useState({
      reservas: true,
      mensajes: true,
      pagos: true,
      promociones: false,
      incidentes: true,
      reseñas: true,
    })

    const [emailNotifications, setEmailNotifications] = useState({
      resumenSemanal: true,
      newsletter: false,
      confirmaciones: true,
    })

    const togglePush = (key: string) => {
      setPushNotifications(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))
    }

    const toggleEmail = (key: string) => {
      setEmailNotifications(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))
    }

    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={goBack}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Configuración de notificaciones</h1>
        </div>

        <div className="flex-1 overflow-auto px-4 py-4 space-y-6">
          {/* Notificaciones Push */}
          <div>
            <h3 className="font-semibold mb-4">Notificaciones push</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Reservas</p>
                  <p className="text-xs text-gray-600">Confirmaciones y recordatorios</p>
                </div>
                <Checkbox 
                  checked={pushNotifications.reservas}
                  onCheckedChange={() => togglePush('reservas')}
                />
              </div>
              
              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Mensajes</p>
                  <p className="text-xs text-gray-600">Nuevos mensajes de usuarios</p>
                </div>
                <Checkbox 
                  checked={pushNotifications.mensajes}
                  onCheckedChange={() => togglePush('mensajes')}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Pagos</p>
                  <p className="text-xs text-gray-600">Confirmaciones de pago</p>
                </div>
                <Checkbox 
                  checked={pushNotifications.pagos}
                  onCheckedChange={() => togglePush('pagos')}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Promociones</p>
                  <p className="text-xs text-gray-600">Ofertas y descuentos</p>
                </div>
                <Checkbox 
                  checked={pushNotifications.promociones}
                  onCheckedChange={() => togglePush('promociones')}
                />
              </div>

              {user?.rol === 1 && (
                <div className="flex items-center justify-between py-2">
                  <div className="flex-1">
                    <p className="font-medium text-sm">Incidentes</p>
                    <p className="text-xs text-gray-600">Nuevos reportes de incidentes</p>
                  </div>
                  <Checkbox 
                    checked={pushNotifications.incidentes}
                    onCheckedChange={() => togglePush('incidentes')}
                  />
                </div>
              )}

              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Reseñas</p>
                  <p className="text-xs text-gray-600">Nuevas reseñas y calificaciones</p>
                </div>
                <Checkbox 
                  checked={pushNotifications.reseñas}
                  onCheckedChange={() => togglePush('reseñas')}
                />
              </div>
            </div>
          </div>

          {/* Notificaciones por Email */}
          <div className="pt-4 border-t">
            <h3 className="font-semibold mb-4">Email</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Resumen semanal</p>
                  <p className="text-xs text-gray-600">Actividad de la semana</p>
                </div>
                <Checkbox 
                  checked={emailNotifications.resumenSemanal}
                  onCheckedChange={() => toggleEmail('resumenSemanal')}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Newsletter</p>
                  <p className="text-xs text-gray-600">Noticias y actualizaciones</p>
                </div>
                <Checkbox 
                  checked={emailNotifications.newsletter}
                  onCheckedChange={() => toggleEmail('newsletter')}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex-1">
                  <p className="font-medium text-sm">Confirmaciones</p>
                  <p className="text-xs text-gray-600">Emails de confirmación de acciones</p>
                </div>
                <Checkbox 
                  checked={emailNotifications.confirmaciones}
                  onCheckedChange={() => toggleEmail('confirmaciones')}
                />
              </div>
            </div>
          </div>

          {/* Botón de guardar */}
          <div className="pt-6 pb-4">
            <Button 
              className="w-full" 
              onClick={() => {
                alert('Configuración guardada exitosamente')
                goBack()
              }}
            >
              Guardar cambios
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const PaymentMethodsScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("profile")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Métodos de pago</h1>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Agregar
        </Button>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        <Card className="border-2 border-primary">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-400 rounded flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium text-sm">Visa</p>
                  <p className="text-xs text-gray-600">•••• 4242</p>
                </div>
              </div>
              <Badge className="bg-primary">Principal</Badge>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>Vence 12/25</span>
              <Button variant="ghost" size="sm" className="h-6 text-xs">
                Editar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-8 bg-gradient-to-r from-orange-600 to-orange-400 rounded flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium text-sm">Mastercard</p>
                  <p className="text-xs text-gray-600">•••• 8888</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>Vence 08/26</span>
              <div className="flex space-x-2">
                <Button variant="ghost" size="sm" className="h-6 text-xs">
                  Editar
                </Button>
                <Button variant="ghost" size="sm" className="h-6 text-xs text-red-600">
                  Eliminar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const RentGarageScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Alquilar Cochera</h1>
      </div>

      <div className="flex-1 px-4 py-4">
        <Card className="mb-4 bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-primary mt-1" />
              <div>
                <h3 className="font-semibold mb-1">Alquila tu cochera</h3>
                <p className="text-sm text-gray-600">
                  Publica tu cochera y genera ingresos extra. Completa el formulario y empieza a recibir solicitudes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div>
            <Label htmlFor="garage-title">Título de la cochera</Label>
            <Input id="garage-title" placeholder="Ej: Cochera céntrica techada" />
          </div>

          <div>
            <Label htmlFor="garage-address">Dirección</Label>
            <Input id="garage-address" placeholder="Calle, número, ciudad" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="garage-price">Precio por día ($)</Label>
              <Input id="garage-price" type="number" placeholder="500" />
            </div>
            <div>
              <Label htmlFor="garage-size">Tamaño</Label>
              <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2">
                <option>Auto chico</option>
                <option>Auto mediano</option>
                <option>Auto grande</option>
                <option>SUV/Camioneta</option>
              </select>
            </div>
          </div>

          <div>
            <Label htmlFor="garage-description">Descripción</Label>
            <Textarea 
              id="garage-description" 
              placeholder="Describe las características de tu cochera..."
              rows={4}
            />
          </div>

          <div>
            <Label className="mb-2 block">Características</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox id="covered" />
                <label htmlFor="covered" className="text-sm">Techada</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="security" />
                <label htmlFor="security" className="text-sm">Seguridad 24/7</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="camera" />
                <label htmlFor="camera" className="text-sm">Cámaras</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="lighting" />
                <label htmlFor="lighting" className="text-sm">Iluminación</label>
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Fotos de la cochera</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">Sube fotos de tu cochera</p>
              <Button size="sm" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Seleccionar fotos
              </Button>
            </div>
          </div>

          <Button className="w-full" size="lg">
            Publicar Cochera
          </Button>
        </div>
      </div>
    </div>
  )

  const ReserveGarageScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Reservar Cochera</h1>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="px-4 py-4">
          <Card className="mb-4 bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Reserva con seguridad</h3>
                  <p className="text-sm text-gray-600">
                    Encuentra la cochera perfecta para tu vehículo. Reserva ahora y asegura tu espacio.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4 mb-4">
            <div>
              <Label>¿Dónde necesitas estacionar?</Label>
              <div className="relative mt-2">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input className="pl-10" placeholder="Ingresa ubicación o zona" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Fecha de entrada</Label>
                <Input type="date" className="mt-2" />
              </div>
              <div>
                <Label>Fecha de salida</Label>
                <Input type="date" className="mt-2" />
              </div>
            </div>

            <div>
              <Label>Tipo de vehículo</Label>
              <select className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 mt-2">
                <option>Auto chico</option>
                <option>Auto mediano</option>
                <option>Auto grande</option>
                <option>SUV/Camioneta</option>
                <option>Moto</option>
              </select>
            </div>
          </div>

          <Button className="w-full" size="lg">
            <Search className="w-4 h-4 mr-2" />
            Buscar cocheras disponibles
          </Button>
        </div>

        <div className="px-4 pb-4">
          <h3 className="font-semibold mb-3">Cocheras destacadas</h3>
          <div className="space-y-3">
            {mockGarages.slice(0, 3).map((garage) => (
              <Card key={garage.id} className="cursor-pointer" onClick={() => {
                setSelectedGarage(garage)
                setCurrentScreen("garage-detail")
              }}>
                <CardContent className="p-3">
                  <div className="flex space-x-3">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Car className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">{garage.title}</h4>
                      <p className="text-xs text-gray-600 mb-2">{garage.location}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{garage.rating}</span>
                        </div>
                        <span className="font-semibold text-primary">${garage.price}/día</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const BookingHistoryScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Historial de Reservas</h1>
      </div>

      <div className="flex-1 overflow-auto px-4 py-4">
        <div className="flex space-x-2 mb-4">
          <Button variant="default" size="sm">Activas</Button>
          <Button variant="outline" size="sm">Pasadas</Button>
          <Button variant="outline" size="sm">Canceladas</Button>
        </div>

        <div className="space-y-3">
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold">Cochera Centro - Mitre 450</h4>
                  <p className="text-sm text-gray-600">Rosario, Santa Fe</p>
                </div>
                <Badge className="bg-green-500">Activa</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Entrada:</span>
                  <span className="font-medium">15 Nov 2025 - 08:00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Salida:</span>
                  <span className="font-medium">15 Nov 2025 - 18:00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-semibold text-primary">$500</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t flex space-x-2">
                <Button size="sm" variant="outline" className="flex-1">
                  Ver detalles
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  Contactar
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold">Estacionamiento Pichincha</h4>
                  <p className="text-sm text-gray-600">Rosario, Santa Fe</p>
                </div>
                <Badge className="bg-blue-500">Programada</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Entrada:</span>
                  <span className="font-medium">20 Nov 2025 - 09:00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Salida:</span>
                  <span className="font-medium">20 Nov 2025 - 19:00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-semibold text-primary">$600</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t flex space-x-2">
                <Button size="sm" variant="outline" className="flex-1">
                  Ver detalles
                </Button>
                <Button size="sm" variant="outline" className="flex-1 text-red-600">
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-gray-400">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold">Garage Seguro - Av. Pellegrini</h4>
                  <p className="text-sm text-gray-600">Rosario, Santa Fe</p>
                </div>
                <Badge variant="secondary">Completada</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Fecha:</span>
                  <span className="font-medium">10 Nov 2025</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total pagado:</span>
                  <span className="font-semibold">$450</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t">
                <Button size="sm" variant="outline" className="w-full">
                  <Star className="w-4 h-4 mr-1" />
                  Dejar reseña
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )

  const ReportIncidentScreen = () => {
    const [incidentType, setIncidentType] = useState("")
    const [garageId, setGarageId] = useState("")
    const [incidentDate, setIncidentDate] = useState("")
    const [description, setDescription] = useState("")
    const [isUrgent, setIsUrgent] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async () => {
      if (!incidentType || !description) {
        alert("Por favor completa el tipo de incidente y la descripción")
        return
      }

      setIsSubmitting(true)

      try {
        const response = await fetch("/api/incidents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            tipoIncidente: incidentType,
            idCochera: garageId ? parseInt(garageId) : null,
            fechaIncidente: incidentDate || null,
            descripcion: description,
            urgente: isUrgent,
          }),
        })

        const data = await response.json()

        if (data.success) {
          alert("✅ Reporte enviado exitosamente. Revisaremos tu caso en las próximas 24-48 horas.")
          setCurrentScreen("home")
        } else {
          alert("❌ Error: " + data.message)
        }
      } catch (error) {
        console.error("Error al enviar reporte:", error)
        alert("❌ Error al enviar el reporte. Por favor intenta de nuevo.")
      } finally {
        setIsSubmitting(false)
      }
    }

    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Reportar Incidente</h1>
        </div>

        <div className="flex-1 overflow-auto px-4 py-4">
          <Card className="mb-4 bg-purple-50 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Zap className="w-5 h-5 text-purple-600 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Ayúdanos a mejorar</h3>
                  <p className="text-sm text-gray-600">
                    Reporta cualquier problema o incidente que hayas experimentado. Tu reporte nos ayuda a mantener la seguridad y calidad del servicio.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div>
              <Label>Tipo de incidente</Label>
              <select 
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 mt-2"
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value)}
              >
                <option value="">Selecciona un tipo</option>
                <option value="damage">Daño al vehículo</option>
                <option value="security">Problema de seguridad</option>
                <option value="access">Problema de acceso</option>
                <option value="cleanliness">Falta de limpieza</option>
                <option value="payment">Problema con el pago</option>
                <option value="owner">Problema con el propietario</option>
                <option value="other">Otro</option>
              </select>
            </div>

            <div>
              <Label>¿En qué cochera ocurrió? (opcional)</Label>
              <select 
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 mt-2"
                value={garageId}
                onChange={(e) => setGarageId(e.target.value)}
              >
                <option value="">Selecciona una cochera</option>
                <option value="1">Cochera Centro - Mitre 450</option>
                <option value="2">Estacionamiento Pichincha</option>
                <option value="3">Garage Seguro - Av. Pellegrini</option>
              </select>
            </div>

            <div>
              <Label>Fecha del incidente</Label>
              <Input 
                type="date" 
                className="mt-2"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="incident-description">Descripción del incidente</Label>
              <Textarea 
                id="incident-description"
                placeholder="Describe lo que sucedió con el mayor detalle posible..."
                rows={6}
                className="mt-2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <Label className="mb-2 block">Evidencia (opcional)</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Camera className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Sube fotos o videos del incidente</p>
                <Button size="sm" variant="outline">
                  <Upload className="w-4 h-4 mr-2" />
                  Adjuntar archivos
                </Button>
              </div>
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox 
                id="urgent"
                checked={isUrgent}
                onCheckedChange={(checked) => setIsUrgent(checked as boolean)}
              />
              <label htmlFor="urgent" className="text-sm">
                Este incidente requiere atención urgente
              </label>
            </div>

            <Button 
              className="w-full" 
              size="lg"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? "Enviando..." : "Enviar reporte"}
            </Button>

            <p className="text-xs text-gray-500 text-center">
              Revisaremos tu reporte en las próximas 24-48 horas. Para emergencias, contacta al soporte inmediatamente.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const AdminIncidentsScreen = () => {
    // Sistema de navegación por niveles (drilldown)
    const [drillLevel, setDrillLevel] = useState<1 | 2 | 3>(1) // 1: Dashboard, 2: Lista, 3: Detalle
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
    const [selectedIncident, setSelectedIncident] = useState<any | null>(null)
    const [incidents, setIncidents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      loadIncidents()
    }, [])

    const loadIncidents = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/incidents?estado=all`, {
          credentials: "include",
        })
        const data = await response.json()
        
        if (data.success) {
          // Mapear datos del backend al formato del frontend
          const mappedIncidents = data.incidents.map((inc: any) => ({
            id: `INC-${inc.idIncidente.toString().padStart(4, '0')}`,
            id_incidente: inc.idIncidente,
            type: inc.tipo,
            description: inc.descripcion,
            status: mapStatusFromDb(inc.estado),
            date: new Date().toISOString(), // No tenemos fecha_reporte en DB
            incidentDate: null,
            urgent: false,
            user: {
              name: inc.reportante_nombre && inc.reportante_apellido 
                ? `${inc.reportante_nombre} ${inc.reportante_apellido}`
                : inc.reportante_email,
              email: inc.reportante_email,
            },
            garage: "No especificada",
            resolution: null,
          }))
          setIncidents(mappedIncidents)
        }
      } catch (error) {
        console.error("Error al cargar incidentes:", error)
      } finally {
        setLoading(false)
      }
    }

    const mapStatusFromDb = (status: string) => {
      const statusMap: Record<string, string> = {
        "PENDIENTE": "pending",
        "EN_REVISION": "in-review",
        "RESUELTO": "resolved",
        "CERRADO": "closed"
      }
      return statusMap[status] || "pending"
    }

    // Navegación drilldown
    const navigateToCategory = (category: string) => {
      setSelectedCategory(category)
      setDrillLevel(2)
    }

    const navigateToDetail = (incident: any) => {
      setSelectedIncident(incident)
      setDrillLevel(3)
    }

    const goBack = () => {
      if (drillLevel === 3) {
        setSelectedIncident(null)
        setDrillLevel(2)
      } else if (drillLevel === 2) {
        setSelectedCategory(null)
        setDrillLevel(1)
      }
    }

    // Filtrar incidentes según categoría seleccionada
    const getFilteredIncidents = () => {
      if (!selectedCategory) return incidents
      
      if (selectedCategory === "pending") return incidents.filter(i => i.status === "pending")
      if (selectedCategory === "in-review") return incidents.filter(i => i.status === "in-review")
      if (selectedCategory === "resolved") return incidents.filter(i => i.status === "resolved")
      if (selectedCategory === "closed") return incidents.filter(i => i.status === "closed")
      
      // Filtros por tipo
      if (["damage", "security", "access", "cleanliness", "payment", "owner", "other"].includes(selectedCategory)) {
        return incidents.filter(i => i.type === selectedCategory)
      }
      
      return incidents
    }

    const filteredIncidents = getFilteredIncidents()

    const updateIncidentStatus = async (incidentId: number, newStatus: string, action?: string) => {
      try {
        const response = await fetch(`/api/incidents/${incidentId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            estado: newStatus,
            accionTomada: action,
          }),
        })

        const data = await response.json()

        if (data.success) {
          alert("✅ Incidente actualizado correctamente")
          loadIncidents()
          setSelectedIncident(null)
        } else {
          alert("❌ Error: " + data.message)
        }
      } catch (error) {
        console.error("Error al actualizar incidente:", error)
        alert("❌ Error al actualizar el incidente")
      }
    }

    const getStatusBadge = (status: string) => {
      switch (status) {
        case "pending":
          return <Badge className="bg-yellow-500">Pendiente</Badge>
        case "in-review":
          return <Badge className="bg-blue-500">En Revisión</Badge>
        case "resolved":
          return <Badge className="bg-green-500">Resuelto</Badge>
        case "closed":
          return <Badge variant="secondary">Cerrado</Badge>
        default:
          return <Badge variant="secondary">{status}</Badge>
      }
    }

    const getIncidentTypeLabel = (type: string) => {
      const types: Record<string, string> = {
        "damage": "Daño al vehículo",
        "security": "Seguridad",
        "access": "Acceso",
        "cleanliness": "Limpieza",
        "payment": "Pago",
        "owner": "Propietario",
        "other": "Otro"
      }
      return types[type] || type
    }

    // ============ NIVEL 3: DETALLE DE INCIDENTE ============
    if (drillLevel === 3 && selectedIncident) {
      return (
        <div className="mobile-container">
          <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={goBack}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{selectedIncident.id}</h1>
              <p className="text-xs text-gray-600">Detalle del incidente</p>
            </div>
          </div>

          <div className="flex-1 overflow-auto px-4 py-4">
            <div className="space-y-4">
              <Card className={selectedIncident.urgent ? "border-red-500 border-2" : ""}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      {getStatusBadge(selectedIncident.status)}
                    </div>
                    {selectedIncident.urgent && (
                      <Badge className="bg-red-500">
                        <Zap className="w-3 h-3 mr-1" />
                        Urgente
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-gray-600">Usuario:</span>
                      <p className="font-medium">{selectedIncident.user.name}</p>
                      <p className="text-gray-600 text-xs">{selectedIncident.user.email}</p>
                    </div>

                    <div>
                      <span className="text-gray-600">Tipo de incidente:</span>
                      <p className="font-medium">{getIncidentTypeLabel(selectedIncident.type)}</p>
                    </div>

                    <div>
                      <span className="text-gray-600">Cochera:</span>
                      <p className="font-medium">{selectedIncident.garage}</p>
                    </div>

                    {selectedIncident.incidentDate && (
                      <div>
                        <span className="text-gray-600">Fecha del incidente:</span>
                        <p className="font-medium">{new Date(selectedIncident.incidentDate).toLocaleDateString('es-AR')}</p>
                      </div>
                    )}

                    <div>
                      <span className="text-gray-600">Reportado el:</span>
                      <p className="font-medium">{new Date(selectedIncident.date).toLocaleString('es-AR')}</p>
                    </div>

                    <div>
                      <span className="text-gray-600">Descripción:</span>
                      <p className="mt-1">{selectedIncident.description}</p>
                    </div>

                    {selectedIncident.attachments && selectedIncident.attachments.length > 0 && (
                      <div>
                        <span className="text-gray-600">Evidencia adjunta:</span>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {selectedIncident.attachments.map((file, idx) => (
                            <div key={idx} className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center">
                              <Camera className="w-8 h-8 text-gray-400" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Acciones administrativas</h3>
                  
                  <div className="space-y-2">
                    {selectedIncident.status === "pending" && (
                      <>
                        <Button 
                          className="w-full" 
                          variant="default"
                          onClick={() => updateIncidentStatus(selectedIncident.id_incidente, "in-review", "Incidente en proceso de revisión")}
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Marcar en revisión
                        </Button>
                        <Button className="w-full" variant="outline">
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Contactar usuario
                        </Button>
                      </>
                    )}
                    
                    {selectedIncident.status === "in-review" && (
                      <>
                        <Button 
                          className="w-full bg-green-600 hover:bg-green-700"
                          onClick={() => updateIncidentStatus(selectedIncident.id_incidente, "resolved", "Incidente resuelto satisfactoriamente")}
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Marcar como resuelto
                        </Button>
                        <Button className="w-full" variant="outline">
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Contactar usuario
                        </Button>
                      </>
                    )}

                    {selectedIncident.status === "resolved" && (
                      <Button 
                        className="w-full" 
                        variant="outline"
                        onClick={() => updateIncidentStatus(selectedIncident.id_incidente, "closed", "Incidente cerrado")}
                      >
                        Cerrar incidente
                      </Button>
                    )}

                    <Button className="w-full text-red-600" variant="outline">
                      Escalar a soporte
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Agregar nota interna</h3>
                  <Textarea placeholder="Escribe una nota sobre este incidente..." rows={3} />
                  <Button className="w-full mt-2" size="sm">
                    <Send className="w-4 h-4 mr-2" />
                    Guardar nota
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )
    }

    // ============ NIVEL 2: LISTA DE INCIDENTES DE LA CATEGORÍA ============
    if (drillLevel === 2) {
      const categoryNames: Record<string, string> = {
        "pending": "Incidentes Pendientes",
        "in-review": "En Revisión",
        "resolved": "Resueltos",
        "closed": "Cerrados",
        "damage": "Daños al Vehículo",
        "security": "Seguridad",
        "access": "Problemas de Acceso",
        "cleanliness": "Limpieza",
        "payment": "Pagos",
        "owner": "Propietario",
        "other": "Otros"
      }

      return (
        <div className="mobile-container">
          <div className="bg-white px-4 py-3 border-b">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" onClick={goBack}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-lg font-semibold">{categoryNames[selectedCategory || ""] || "Incidentes"}</h1>
                <p className="text-xs text-gray-600">{filteredIncidents.length} incidente(s)</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto px-4 py-4">
            {loading ? (
              <div className="text-center py-8 text-gray-500">
                <p>Cargando incidentes...</p>
              </div>
            ) : filteredIncidents.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Zap className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>No hay incidentes en esta categoría</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredIncidents.map((incident) => (
                  <Card 
                    key={incident.id} 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToDetail(incident)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-semibold text-sm">{incident.id}</span>
                            {incident.urgent && (
                              <Badge className="bg-red-500 text-xs">
                                <Zap className="w-3 h-3 mr-1" />
                                Urgente
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-600">{incident.user.name}</p>
                        </div>
                        {getStatusBadge(incident.status)}
                      </div>

                      <div className="space-y-1 text-sm">
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{incident.garage}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            {getIncidentTypeLabel(incident.type)} - {new Date(incident.date).toLocaleDateString('es-AR')}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                        {incident.description}
                      </p>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t">
                        <span className="text-xs text-gray-500">
                          {new Date(incident.date).toLocaleDateString('es-AR')}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    }

    // ============ NIVEL 1: DASHBOARD PRINCIPAL CON CATEGORÍAS ============
    const pendingCount = incidents.filter(i => i.status === "pending").length
    const inReviewCount = incidents.filter(i => i.status === "in-review").length
    const resolvedCount = incidents.filter(i => i.status === "resolved").length
    
    const damageCount = incidents.filter(i => i.type === "damage").length
    const securityCount = incidents.filter(i => i.type === "security").length
    const accessCount = incidents.filter(i => i.type === "access").length
    const cleanlinessCount = incidents.filter(i => i.type === "cleanliness").length

    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b">
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">Gestión de Incidentes</h1>
              <p className="text-xs text-gray-600">Panel administrativo</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-4 py-4">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              <p>Cargando dashboard...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Métricas generales */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Resumen General</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-3xl font-bold text-blue-600">{incidents.length}</div>
                      <div className="text-xs text-gray-600 mt-1">Total Incidentes</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-3xl font-bold text-yellow-600">{pendingCount}</div>
                      <div className="text-xs text-gray-600 mt-1">Pendientes</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Incidentes por Estado */}
              <div>
                <h2 className="text-sm font-semibold mb-3 px-1">Por Estado</h2>
                <div className="space-y-2">
                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("pending")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                          <Clock className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <div className="font-semibold">Pendientes</div>
                          <div className="text-xs text-gray-600">{pendingCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("in-review")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Eye className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-semibold">En Revisión</div>
                          <div className="text-xs text-gray-600">{inReviewCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("resolved")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <Check className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-semibold">Resueltos</div>
                          <div className="text-xs text-gray-600">{resolvedCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Incidentes por Tipo */}
              <div>
                <h2 className="text-sm font-semibold mb-3 px-1">Por Tipo</h2>
                <div className="space-y-2">
                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("damage")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <div className="font-semibold">Daños al Vehículo</div>
                          <div className="text-xs text-gray-600">{damageCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("security")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <Shield className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <div className="font-semibold">Seguridad</div>
                          <div className="text-xs text-gray-600">{securityCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("access")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Key className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="font-semibold">Problemas de Acceso</div>
                          <div className="text-xs text-gray-600">{accessCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>

                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigateToCategory("cleanliness")}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-teal-600" />
                        </div>
                        <div>
                          <div className="font-semibold">Limpieza</div>
                          <div className="text-xs text-gray-600">{cleanlinessCount} incidente(s)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  const SearchScreen = () => (
    <div className="mobile-container">
      {/* Header */}
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input placeholder="Buscar ubicación..." className="pl-9 h-10 text-sm" />
        </div>
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("search-filters")}>
          <Filter className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("search-map")}>
          <Map className="w-5 h-5" />
        </Button>
      </div>

      {/* Filters */}
      <div className="px-4 py-3 bg-gray-50 border-b">
        <div className="flex space-x-2 overflow-x-auto">
          <Badge
            variant="default"
            className="whitespace-nowrap cursor-pointer"
            onClick={() => setCurrentScreen("favorites")}
          >
            Favoritos
          </Badge>
          <Badge variant="outline" className="whitespace-nowrap">
            Populares
          </Badge>
          <Badge variant="outline" className="whitespace-nowrap">
            Reservas
          </Badge>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 px-4 py-4 space-y-4">
        {mockGarages.map((garage) => (
          <Card
            key={garage.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setSelectedGarage(garage)
              setCurrentScreen("garage-detail")
            }}
          >
            <CardContent className="p-0">
              <div className="relative">
                <img
                  src={garage.image || "/placeholder.svg"}
                  alt={garage.title}
                  className="w-full h-32 object-cover rounded-t-lg"
                />
                <div className="absolute top-2 right-2 flex space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-8 h-8 bg-white/80 hover:bg-white"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(garage.id)
                    }}
                  >
                    <Heart className={`w-4 h-4 ${favorites.includes(garage.id) ? "fill-red-500 text-red-500" : ""}`} />
                  </Button>
                  <Button variant="ghost" size="sm" className="w-8 h-8 bg-white/80 hover:bg-white">
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
                <Badge className="absolute bottom-2 left-2 bg-primary">${garage.price.toLocaleString()}</Badge>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{garage.title}</h3>
                    <p className="text-xs text-gray-600 flex items-center mt-1">
                      <MapPin className="w-3 h-3 mr-1" />
                      {garage.location}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-medium">{garage.rating}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex space-x-1">
                    {garage.features.slice(0, 2).map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs px-2 py-0">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  <span className="text-xs text-gray-500">{garage.distance}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const BookingCalendarScreen = () => {
    const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
    const times = ["08:00", "09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"]

    return (
      <div className="mobile-container">
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("garage-detail")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Seleccionar fecha y hora</h1>
        </div>

        <div className="flex-1 px-4 py-4 space-y-6">
          <div>
            <h3 className="font-semibold mb-3">Fecha</h3>
            <div className="grid grid-cols-7 gap-2">
              {[15, 16, 17, 18, 19, 20, 21].map((day, index) => (
                <button
                  key={day}
                  onClick={() => setSelectedDate(`2025-01-${day}`)}
                  className={`flex flex-col items-center p-2 rounded-lg border ${
                    selectedDate === `2025-01-${day}`
                      ? "bg-primary text-white border-primary"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <span className="text-xs mb-1">{days[index]}</span>
                  <span className="text-sm font-medium">{day}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Hora de inicio</h3>
            <div className="grid grid-cols-3 gap-2">
              {times.map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`p-3 rounded-lg border text-sm font-medium ${
                    selectedTime === time ? "bg-primary text-white border-primary" : "bg-white border-gray-200"
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Resumen</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Cochera:</span>
                <span className="font-medium">{selectedGarage?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fecha:</span>
                <span className="font-medium">{selectedDate || "No seleccionada"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Hora:</span>
                <span className="font-medium">{selectedTime || "No seleccionada"}</span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="text-gray-600">Total:</span>
                <span className="font-bold text-primary">${selectedGarage?.price.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t p-4">
          <Button
            className="w-full h-12"
            disabled={!selectedDate || !selectedTime}
            onClick={() => setCurrentScreen("booking-confirm")}
          >
            Continuar
          </Button>
        </div>
      </div>
    )
  }

  const BookingConfirmScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("booking-calendar")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Confirmar reserva</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex space-x-3">
              <img
                src={selectedGarage?.image || "/placeholder.svg"}
                alt={selectedGarage?.title}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-semibold">{selectedGarage?.title}</h3>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <MapPin className="w-3 h-3 mr-1" />
                  {selectedGarage?.location}
                </p>
                <div className="flex items-center space-x-1 mt-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm">{selectedGarage?.rating}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h3 className="font-semibold">Detalles de la reserva</h3>
          <div className="bg-gray-50 p-4 rounded-lg space-y-3">
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm text-gray-600">Fecha</p>
                <p className="font-medium">{selectedDate}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm text-gray-600">Hora de inicio</p>
                <p className="font-medium">{selectedTime}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold">Método de pago</h3>
          <Card className="border-2 border-primary">
            <CardContent className="p-4 flex items-center space-x-3">
              <CreditCard className="w-6 h-6 text-primary" />
              <div className="flex-1">
                <p className="font-medium">Tarjeta de crédito</p>
                <p className="text-sm text-gray-600">•••• 4242</p>
              </div>
              <Check className="w-5 h-5 text-primary" />
            </CardContent>
          </Card>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span>${selectedGarage?.price.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Tarifa de servicio</span>
            <span>$450</span>
          </div>
          <div className="flex justify-between pt-2 border-t font-bold">
            <span>Total</span>
            <span className="text-primary">${((selectedGarage?.price || 0) + 450).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white border-t p-4">
        <Button className="w-full h-12" onClick={() => setCurrentScreen("my-bookings")}>
          Confirmar y pagar
        </Button>
      </div>
    </div>
  )

  const MyBookingsScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Mis Reservas</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <Badge className="bg-green-500">Activa</Badge>
              <span className="text-sm text-gray-600">Hoy, 14:00</span>
            </div>
            <h3 className="font-semibold mb-1">Cochera Segura Centro</h3>
            <p className="text-sm text-gray-600 flex items-center mb-3">
              <MapPin className="w-3 h-3 mr-1" />
              Av. Corrientes 1234
            </p>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                Ver detalles
              </Button>
              <Button variant="outline" size="sm" className="flex-1 text-red-600 border-red-600 bg-transparent">
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <Badge className="bg-blue-500">Próxima</Badge>
              <span className="text-sm text-gray-600">Mañana, 09:00</span>
            </div>
            <h3 className="font-semibold mb-1">Estacionamiento Premium</h3>
            <p className="text-sm text-gray-600 flex items-center mb-3">
              <MapPin className="w-3 h-3 mr-1" />
              Palermo Soho
            </p>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                Ver detalles
              </Button>
              <Button variant="outline" size="sm" className="flex-1 text-red-600 border-red-600 bg-transparent">
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-gray-400">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <Badge variant="secondary">Completada</Badge>
              <span className="text-sm text-gray-600">15 Ene, 10:00</span>
            </div>
            <h3 className="font-semibold mb-1">Garage Puerto Madero</h3>
            <p className="text-sm text-gray-600 flex items-center mb-3">
              <MapPin className="w-3 h-3 mr-1" />
              Puerto Madero
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full bg-transparent"
              onClick={() => setCurrentScreen("leave-review")}
            >
              Dejar reseña
            </Button>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const AddGarageScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("my-garages")}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold">Publicar cochera</h1>
      </div>

      <div className="flex-1 px-4 py-4 space-y-6 pb-20">
        <div>
          <Label htmlFor="title">Título</Label>
          <Input id="title" placeholder="Ej: Cochera segura en el centro" className="mt-1" />
        </div>

        <div>
          <Label htmlFor="location">Ubicación</Label>
          <Input id="location" placeholder="Dirección completa" className="mt-1" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Precio mensual</Label>
            <Input id="price" type="number" placeholder="4000" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="size">Tamaño</Label>
            <Input id="size" placeholder="Mediano" className="mt-1" />
          </div>
        </div>

        <div>
          <Label>Características</Label>
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div className="flex items-center space-x-2">
              <Checkbox id="security" />
              <label htmlFor="security" className="text-sm">
                Seguridad 24hs
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="covered" />
              <label htmlFor="covered" className="text-sm">
                Techada
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="cameras" />
              <label htmlFor="cameras" className="text-sm">
                Cámaras
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="electric" />
              <label htmlFor="electric" className="text-sm">
                Carga eléctrica
              </label>
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor="description">Descripción</Label>
          <Textarea id="description" placeholder="Describe tu cochera..." className="mt-1 min-h-24" />
        </div>

        <div>
          <Label>Fotos</Label>
          <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Toca para subir fotos</p>
            <p className="text-xs text-gray-500 mt-1">Máximo 5 fotos</p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white border-t p-4">
        <Button className="w-full h-12" onClick={() => setCurrentScreen("my-garages")}>
          Publicar cochera
        </Button>
      </div>
    </div>
  )

  const MyGaragesScreen = () => (
    <div className="mobile-container">
      <div className="bg-white px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("profile")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Mis Cocheras</h1>
        </div>
        <Button size="sm" onClick={() => setCurrentScreen("add-garage")}>
          <Plus className="w-4 h-4 mr-1" />
          Agregar
        </Button>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        <Card>
          <CardContent className="p-0">
            <div className="relative">
              <img src="/garage-entrance.jpg" alt="Cochera" className="w-full h-32 object-cover rounded-t-lg" />
              <Badge className="absolute top-2 right-2 bg-green-500">Activa</Badge>
            </div>
            <div className="p-4">
              <h3 className="font-semibold mb-1">Cochera Segura Centro</h3>
              <p className="text-sm text-gray-600 flex items-center mb-2">
                <MapPin className="w-3 h-3 mr-1" />
                Av. Corrientes 1234
              </p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-lg font-bold text-primary">$4,000/mes</span>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">4.8</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                  Editar
                </Button>
                <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                  Ver reservas
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="relative">
              <img src="/premium-parking.jpg" alt="Cochera" className="w-full h-32 object-cover rounded-t-lg" />
              <Badge className="absolute top-2 right-2 bg-yellow-500">Pausada</Badge>
            </div>
            <div className="p-4">
              <h3 className="font-semibold mb-1">Estacionamiento Premium</h3>
              <p className="text-sm text-gray-600 flex items-center mb-2">
                <MapPin className="w-3 h-3 mr-1" />
                Palermo Soho
              </p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-lg font-bold text-primary">$5,000/mes</span>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">4.9</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                  Editar
                </Button>
                <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                  Activar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
  )

  const GarageDetailScreen = () => (
    <div className="mobile-container">
      {/* Header */}
      <div className="relative">
        <img
          src={selectedGarage?.image || "/placeholder.svg"}
          alt={selectedGarage?.title}
          className="w-full h-64 object-cover"
        />
        <div className="absolute top-4 left-4 right-4 flex justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="w-10 h-10 bg-white/80 hover:bg-white"
            onClick={() => setCurrentScreen("search")}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex space-x-2">
            <Button variant="ghost" size="sm" className="w-10 h-10 bg-white/80 hover:bg-white">
              <Heart className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" className="w-10 h-10 bg-white/80 hover:bg-white">
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4 space-y-4">
        <div>
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h1 className="text-xl font-bold">{selectedGarage?.title}</h1>
              <p className="text-gray-600 flex items-center mt-1">
                <MapPin className="w-4 h-4 mr-1" />
                {selectedGarage?.location}
              </p>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{selectedGarage?.rating}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 mb-4">
            <Badge className="bg-primary text-white">${selectedGarage?.price.toLocaleString()}/mes</Badge>
            <Badge variant="outline">{selectedGarage?.distance}</Badge>
          </div>
        </div>

        {/* Features */}
        <div>
          <h3 className="font-semibold mb-3">Características</h3>
          <div className="grid grid-cols-2 gap-2">
            {selectedGarage?.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Map placeholder */}
        <div>
          <h3 className="font-semibold mb-3">Ubicación</h3>
          <div className="h-32 bg-gray-200 rounded-lg flex items-center justify-center">
            <MapPin className="w-8 h-8 text-gray-400" />
          </div>
        </div>

        {/* Reviews */}
        <div>
          <h3 className="font-semibold mb-3">Reseñas</h3>
          <div className="space-y-3">
            <div className="flex space-x-3">
              <Avatar className="w-8 h-8">
                <AvatarFallback>MA</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium">María A.</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600">Excelente ubicación y muy segura. La recomiendo.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="sticky bottom-0 bg-white border-t p-4">
        <div className="flex space-x-3">
          <Button variant="outline" className="flex-1 bg-transparent">
            <MessageCircle className="w-4 h-4 mr-2" />
            Contactar
          </Button>
          <Button className="flex-1" onClick={() => setCurrentScreen("booking-calendar")}>
            Reservar ahora
          </Button>
        </div>
      </div>
    </div>
  )

  const NotificationsScreen = () => {
    const [notifications, setNotifications] = useState<any[]>([])
    const [pendingIncidents, setPendingIncidents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showIncidentsList, setShowIncidentsList] = useState(false)

    useEffect(() => {
      loadNotifications()
    }, [])

    const loadNotifications = async () => {
      try {
        setLoading(true)
        
        // Si es admin, cargar incidentes pendientes
        if (user?.rol === 1 || user?.isSuperAdmin) {
          const response = await fetch('/api/incidents?estado=pending', {
            credentials: 'include',
          })
          const data = await response.json()
          
          if (data.success && data.incidents && data.incidents.length > 0) {
            setPendingIncidents(data.incidents)
            
            // Crear una sola notificación agrupada
            const groupedNotification = {
              type: 'incidents-group',
              icon: 'alert',
              iconBg: 'bg-red-500',
              title: `Tienes ${data.incidents.length} incidente${data.incidents.length > 1 ? 's' : ''} pendiente${data.incidents.length > 1 ? 's' : ''}`,
              description: 'Requieren tu atención',
              time: 'Pendiente de revisión',
              bgColor: 'bg-red-50',
              borderColor: 'border-red-500',
              count: data.incidents.length,
            }
            setNotifications([groupedNotification])
          } else {
            setNotifications([])
          }
        } else {
          // Notificaciones estáticas para usuarios normales
          setNotifications([
            {
              type: 'booking',
              icon: 'calendar',
              iconBg: 'bg-primary',
              title: 'Reserva confirmada',
              description: 'Tu reserva para mañana a las 9:00 AM ha sido confirmada',
              time: 'Hace 2 minutos',
              bgColor: 'bg-orange-50',
              borderColor: 'border-primary',
            }
          ])
        }
      } catch (error) {
        console.error('Error al cargar notificaciones:', error)
      } finally {
        setLoading(false)
      }
    }

    const handleNotificationClick = (notification: any) => {
      if (notification.type === 'incidents-group') {
        setShowIncidentsList(true)
      }
    }

    const handleIncidentClick = (incident: any) => {
      setCurrentScreen('admin-incidents')
    }

    const getIncidentTypeLabel = (type: string) => {
      const types: Record<string, string> = {
        "damage": "Daño al vehículo",
        "security": "Seguridad",
        "access": "Acceso",
        "cleanliness": "Limpieza",
        "payment": "Pago",
        "owner": "Propietario",
        "other": "Otro"
      }
      return types[type] || type
    }

    // Vista de lista de incidentes
    if (showIncidentsList) {
      return (
        <div className="mobile-container">
          {/* Header */}
          <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={() => setShowIncidentsList(false)}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">Incidentes Pendientes</h1>
              <p className="text-xs text-gray-600">{pendingIncidents.length} incidente{pendingIncidents.length > 1 ? 's' : ''}</p>
            </div>
          </div>

          {/* Incidents List */}
          <div className="flex-1 overflow-auto px-4 py-4 space-y-3">
            {pendingIncidents.map((incident) => (
              <div
                key={incident.idIncidente}
                className="flex space-x-3 p-4 bg-white rounded-lg border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleIncidentClick(incident)}
              >
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-sm">INC-{incident.idIncidente.toString().padStart(4, '0')}</p>
                    <Badge className="bg-yellow-500">Pendiente</Badge>
                  </div>
                  <p className="text-sm text-gray-600">{getIncidentTypeLabel(incident.tipo)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Reportado por: {incident.reportante_nombre && incident.reportante_apellido 
                      ? `${incident.reportante_nombre} ${incident.reportante_apellido}`
                      : incident.reportante_email}
                  </p>
                  <p className="text-xs text-gray-700 mt-2 line-clamp-2">{incident.descripcion}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 self-center" />
              </div>
            ))}
          </div>

          <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
        </div>
      )
    }

    // Vista principal de notificaciones
    return (
      <div className="mobile-container">
        {/* Header */}
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("home")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Notificaciones</h1>
        </div>

        {/* Notifications List */}
        <div className="flex-1 px-4 py-4 space-y-3">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              <p>Cargando notificaciones...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No tienes notificaciones</p>
            </div>
          ) : (
            notifications.map((notification, index) => (
              <div
                key={index}
                className={`flex space-x-3 p-3 ${notification.bgColor} rounded-lg border-l-4 ${notification.borderColor} cursor-pointer hover:shadow-md transition-shadow`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className={`w-10 h-10 ${notification.iconBg} rounded-full flex items-center justify-center flex-shrink-0`}>
                  {notification.icon === 'alert' && <AlertCircle className="w-5 h-5 text-white" />}
                  {notification.icon === 'calendar' && <Calendar className="w-5 h-5 text-white" />}
                  {notification.icon === 'star' && <Star className="w-5 h-5 text-white" />}
                  {notification.icon === 'credit' && <CreditCard className="w-5 h-5 text-white" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{notification.title}</p>
                  <p className="text-xs text-gray-600 mt-1">{notification.description}</p>
                  <p className={`text-xs mt-1 ${notification.type === 'incidents-group' ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                    {notification.time}
                  </p>
                </div>
                {notification.type === 'incidents-group' && (
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-red-600">{notification.count}</Badge>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
      </div>
    )
  }

  const ProfileScreen = () => {
    const initials = user ? `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase() : "U"
    const fullName = user ? `${user.nombre} ${user.apellido}` : "Usuario"
    
    return (
      <div className="mobile-container">
        {/* Header */}
        <div className="bg-white px-4 py-6 border-b">
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src="/user-profile-illustration.png" />
              <AvatarFallback className="bg-primary text-white text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{fullName}</h1>
              <p className="text-gray-600">{user?.email || ""}</p>
              {user?.telefono && (
                <p className="text-sm text-gray-500 mt-1">{user.telefono}</p>
              )}
              {user?.rolNombre && (
                <Badge className="mt-2" variant={user.isSuperAdmin ? "default" : "secondary"}>
                  {user.isSuperAdmin ? "SuperAdmin" : user.rolNombre}
                </Badge>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentScreen("edit-profile")}>
              Editar
            </Button>
          </div>
        </div>

      {/* Stats */}
      <div className="px-4 py-4 bg-gray-50">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary">24</p>
            <p className="text-xs text-gray-600">Reservas</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">3</p>
            <p className="text-xs text-gray-600">Cocheras</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">4.9</p>
            <p className="text-xs text-gray-600">Calificación</p>
          </div>
        </div>
      </div>

      {/* Menu Options */}
      <div className="flex-1 px-4 py-4 space-y-2">
        <Button variant="ghost" className="w-full justify-start h-12" onClick={() => setCurrentScreen("my-bookings")}>
          <Calendar className="w-5 h-5 mr-3" />
          Mis Reservas
        </Button>
        <Button variant="ghost" className="w-full justify-start h-12" onClick={() => setCurrentScreen("my-garages")}>
          <Home className="w-5 h-5 mr-3" />
          Mis Cocheras
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start h-12"
          onClick={() => setCurrentScreen("owner-dashboard")}
        >
          <TrendingUp className="w-5 h-5 mr-3" />
          Dashboard Propietario
        </Button>
        
        {/* Botones solo para administradores */}
        {user?.rolId === 1 && (
          <>
            <Button
              variant="ghost"
              className="w-full justify-start h-12 bg-purple-50 text-purple-700 hover:bg-purple-100"
              onClick={() => setCurrentScreen("admin-incidents")}
            >
              <Zap className="w-5 h-5 mr-3" />
              <div className="flex items-center justify-between flex-1">
                <span>Gestión de Incidentes</span>
                <Badge className="bg-purple-600">Admin</Badge>
              </div>
            </Button>

            {/* Botón solo para SuperAdmin */}
            {user?.isSuperAdmin && (
              <Button
                variant="ghost"
                className="w-full justify-start h-12 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                onClick={() => setCurrentScreen("admin-applications")}
              >
                <Shield className="w-5 h-5 mr-3" />
                <div className="flex items-center justify-between flex-1">
                  <span>Postulaciones Admin</span>
                  <Badge className="bg-indigo-600">SuperAdmin</Badge>
                </div>
              </Button>
            )}
          </>
        )}

        <Button
          variant="ghost"
          className="w-full justify-start h-12"
          onClick={() => setCurrentScreen("payment-methods")}
        >
          <CreditCard className="w-5 h-5 mr-3" />
          Métodos de pago
        </Button>
        <Button variant="ghost" className="w-full justify-start h-12" onClick={() => setCurrentScreen("favorites")}>
          <Heart className="w-5 h-5 mr-3" />
          Favoritos
        </Button>
        <Button variant="ghost" className="w-full justify-start h-12" onClick={() => setCurrentScreen("messages")}>
          <MessageCircle className="w-5 h-5 mr-3" />
          Mensajes
        </Button>
        <Button variant="ghost" className="w-full justify-start h-12" onClick={() => setCurrentScreen("help-center")}>
          <HelpCircle className="w-5 h-5 mr-3" />
          Centro de ayuda
        </Button>

        {/* Botón de Configuración */}
        <div className="pt-4 border-t">
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12"
            onClick={() => setCurrentScreen("settings")}
          >
            <Settings className="w-5 h-5 mr-3" />
            Configuración
          </Button>
        </div>
      </div>

      <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
    </div>
    )
  }

  const SettingsScreen = () => {
    return (
      <div className="mobile-container">
        {/* Header */}
        <div className="bg-white px-4 py-3 border-b flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen("profile")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Configuración</h1>
        </div>

        {/* Settings Options */}
        <div className="flex-1 px-4 py-4 space-y-2">
          {/* Sección: Mi Cuenta */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-500 mb-2 px-3">MI CUENTA</h3>
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12"
              onClick={() => navigateTo("edit-profile")}
            >
              <User className="w-5 h-5 mr-3" />
              Editar perfil
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12"
              onClick={() => navigateTo("notification-settings")}
            >
              <Bell className="w-5 h-5 mr-3" />
              Notificaciones
            </Button>
          </div>

          {/* Sección: Legal */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-500 mb-2 px-3">LEGAL</h3>
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12"
              onClick={() => navigateTo("terms")}
            >
              <FileText className="w-5 h-5 mr-3" />
              Términos y condiciones
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12"
              onClick={() => navigateTo("privacy")}
            >
              <Shield className="w-5 h-5 mr-3" />
              Política de privacidad
            </Button>
          </div>

          {/* Sección: Soporte */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-500 mb-2 px-3">SOPORTE</h3>
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12"
              onClick={() => navigateTo("contact-support")}
            >
              <Mail className="w-5 h-5 mr-3" />
              Contactar soporte
            </Button>
          </div>

          {/* Sección: Sesión */}
          <div className="pt-4 border-t">
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12 text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={async () => {
                try {
                  await fetch("/api/auth/logout", {
                    method: "POST",
                    credentials: "include",
                  })
                  setUser(null)
                  setUserName("Usuario")
                  setCurrentScreen("login")
                } catch (error) {
                  console.error("Error al cerrar sesión:", error)
                }
              }}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Cerrar Sesión
            </Button>
          </div>

          {/* Información de versión */}
          <div className="text-center pt-6 pb-4 text-xs text-gray-400">
            <p>MiCochera v1.0.0</p>
            <p className="mt-1">© 2025 Todos los derechos reservados</p>
          </div>
        </div>

        <BottomNavigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} userType={userType} />
      </div>
    )
  }

  const BottomNavigation = ({
    currentScreen,
    setCurrentScreen,
    userType,
  }: {
    currentScreen: Screen
    setCurrentScreen: (screen: Screen) => void
    userType: UserType
  }) => (
    <div className="sticky bottom-0 bg-white border-t px-4 py-2">
      <div className="flex justify-around">
        <Button
          variant={currentScreen === "home" ? "default" : "ghost"}
          size="sm"
          className="flex-col h-12 px-2"
          onClick={() => setCurrentScreen("home")}
        >
          <Home className="w-5 h-5 mb-1" />
          <span className="text-xs">Inicio</span>
        </Button>
        <Button
          variant={currentScreen === "search" ? "default" : "ghost"}
          size="sm"
          className="flex-col h-12 px-2"
          onClick={() => setCurrentScreen("search")}
        >
          <Search className="w-5 h-5 mb-1" />
          <span className="text-xs">Buscar</span>
        </Button>
        <Button
          variant={currentScreen === "booking" ? "default" : "ghost"}
          size="sm"
          className="flex-col h-12 px-2"
          onClick={() => setCurrentScreen("booking")}
        >
          <Calendar className="w-5 h-5 mb-1" />
          <span className="text-xs">Reservas</span>
        </Button>
        <Button
          variant={currentScreen === "notifications" ? "default" : "ghost"}
          size="sm"
          className="flex-col h-12 px-2"
          onClick={() => setCurrentScreen("notifications")}
        >
          <Bell className="w-5 h-5 mb-1" />
          <span className="text-xs">Avisos</span>
        </Button>
        <Button
          variant={currentScreen === "profile" ? "default" : "ghost"}
          size="sm"
          className="flex-col h-12 px-2"
          onClick={() => setCurrentScreen("profile")}
        >
          <User className="w-5 h-5 mb-1" />
          <span className="text-xs">Perfil</span>
        </Button>
      </div>
    </div>
  )

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash":
        return <SplashScreen />
      case "onboarding":
        return <OnboardingScreen />
      case "login":
        return <LoginScreen />
      case "register":
        return <RegisterScreen />
      case "apply-admin":
        return <ApplyAdminScreen />
      case "admin-applications":
        return <AdminApplicationsScreen />
      case "forgot-password":
        return <ForgotPasswordScreen />
      case "home":
        return <HomeScreen />
      case "search":
        return <SearchScreen />
      case "search-filters":
        return <SearchFiltersScreen />
      case "search-map":
        return <SearchMapScreen />
      case "favorites":
        return <FavoritesScreen />
      case "garage-detail":
        return <GarageDetailScreen />
      case "booking-calendar":
        return <BookingCalendarScreen />
      case "booking-confirm":
        return <BookingConfirmScreen />
      case "my-bookings":
        return <MyBookingsScreen />
      case "leave-review":
        return <LeaveReviewScreen />
      case "my-garages":
        return <MyGaragesScreen />
      case "add-garage":
        return <AddGarageScreen />
      case "owner-dashboard":
        return <OwnerDashboardScreen />
      case "messages":
        return <MessagesScreen />
      case "chat":
        return <ChatScreen />
      case "notifications":
        return <NotificationsScreen />
      case "notification-settings":
        return <NotificationSettingsScreen />
      case "profile":
        return <ProfileScreen />
      case "edit-profile":
        return <EditProfileScreen />
      case "payment-methods":
        return <PaymentMethodsScreen />
      case "rent-garage":
        return <RentGarageScreen />
      case "reserve-garage":
        return <ReserveGarageScreen />
      case "booking-history":
        return <BookingHistoryScreen />
      case "report-incident":
        return <ReportIncidentScreen />
      case "admin-incidents":
        return <AdminIncidentsScreen />
      case "help-center":
        return <HelpCenterScreen />
      case "contact-support":
        return <ContactSupportScreen />
      case "terms":
        return <TermsScreen />
      case "privacy":
        return <PrivacyScreen />
      case "settings":
        return <SettingsScreen />
      default:
        return <HomeScreen />
    }
  }

  return renderScreen()
}
