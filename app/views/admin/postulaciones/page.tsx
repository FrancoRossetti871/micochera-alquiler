"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, CheckCircle, XCircle, Clock, Download, User } from "lucide-react"

interface Application {
  idPostulacion: number
  idUsuario: number
  nombreUsuario: string
  apellidoUsuario: string
  emailUsuario: string
  fechaPostulacion: string
  experiencia: string
  motivacion: string
  estado: "Pendiente" | "Aprobada" | "Rechazada"
  comentarioEvaluador: string | null
  fechaEvaluacion: string | null
  nombreArchivo: string | null
  tamañoArchivo: number | null
  nombreEvaluador: string | null
}

export default function AdminApplications() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [comentario, setComentario] = useState("")
  const [actionLoading, setActionLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"Pendiente" | "Aprobada" | "Rechazada">("Pendiente")

  useEffect(() => {
    loadApplications()
  }, [activeTab])

  const loadApplications = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/applications?estado=${activeTab}`, {
        credentials: "include",
      })
      const data = await res.json()
      if (data.success) {
        setApplications(data.applications)
      }
    } catch (error) {
      console.error("Error loading applications:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!selectedApp) return
    setActionLoading(true)
    try {
      const res = await fetch(`/api/admin/applications/${selectedApp.idPostulacion}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comentario }),
        credentials: "include",
      })
      const data = await res.json()
      if (data.success) {
        setShowApproveDialog(false)
        setComentario("")
        loadApplications()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error("Error approving:", error)
      alert("Error al aprobar la postulación")
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!selectedApp || !comentario.trim()) {
      alert("Debes proporcionar un motivo de rechazo")
      return
    }
    setActionLoading(true)
    try {
      const res = await fetch(`/api/admin/applications/${selectedApp.idPostulacion}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comentario }),
        credentials: "include",
      })
      const data = await res.json()
      if (data.success) {
        setShowRejectDialog(false)
        setComentario("")
        loadApplications()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error("Error rejecting:", error)
      alert("Error al rechazar la postulación")
    } finally {
      setActionLoading(false)
    }
  }

  const handleDownloadCV = async (idPostulacion: number, nombreArchivo: string) => {
    try {
      const res = await fetch(`/api/admin/applications/${idPostulacion}/cv?download=true`, {
        credentials: "include",
      })
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = nombreArchivo || "cv.pdf"
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Error downloading CV:", error)
      alert("Error al descargar el CV")
    }
  }

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case "Pendiente":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200"><Clock className="w-3 h-3 mr-1" />Pendiente</Badge>
      case "Aprobada":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200"><CheckCircle className="w-3 h-3 mr-1" />Aprobada</Badge>
      case "Rechazada":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-200"><XCircle className="w-3 h-3 mr-1" />Rechazada</Badge>
      default:
        return <Badge>{estado}</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Postulaciones de Administrador</h1>
        <p className="text-gray-600">Revisá y gestioná las solicitudes para ser administrador</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="mb-6">
        <TabsList>
          <TabsTrigger value="Pendiente">
            <Clock className="w-4 h-4 mr-2" />
            Pendientes
          </TabsTrigger>
          <TabsTrigger value="Aprobada">
            <CheckCircle className="w-4 h-4 mr-2" />
            Aprobadas
          </TabsTrigger>
          <TabsTrigger value="Rechazada">
            <XCircle className="w-4 h-4 mr-2" />
            Rechazadas
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              <p className="mt-2 text-gray-600">Cargando postulaciones...</p>
            </div>
          ) : applications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">No hay postulaciones {activeTab.toLowerCase()}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {applications.map((app) => (
                <Card key={app.idPostulacion} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">
                            {app.nombreUsuario} {app.apellidoUsuario}
                          </CardTitle>
                          <CardDescription>{app.emailUsuario}</CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(app.estado)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-1">Fecha de postulación:</p>
                        <p className="text-sm text-gray-600">{formatDate(app.fechaPostulacion)}</p>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-1">Experiencia:</p>
                        <p className="text-sm text-gray-600 line-clamp-3">{app.experiencia}</p>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-1">Motivación:</p>
                        <p className="text-sm text-gray-600 line-clamp-2">{app.motivacion}</p>
                      </div>

                      {app.nombreArchivo && (
                        <div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadCV(app.idPostulacion, app.nombreArchivo!)}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Descargar CV ({app.nombreArchivo})
                          </Button>
                        </div>
                      )}

                      {app.estado !== "Pendiente" && app.comentarioEvaluador && (
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-sm font-semibold text-gray-700 mb-1">
                            Evaluación ({app.nombreEvaluador}):
                          </p>
                          <p className="text-sm text-gray-600">{app.comentarioEvaluador}</p>
                          {app.fechaEvaluacion && (
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDate(app.fechaEvaluacion)}
                            </p>
                          )}
                        </div>
                      )}

                      {app.estado === "Pendiente" && (
                        <div className="flex space-x-3 pt-2">
                          <Button
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => {
                              setSelectedApp(app)
                              setShowApproveDialog(true)
                            }}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Aprobar
                          </Button>
                          <Button
                            variant="destructive"
                            className="flex-1"
                            onClick={() => {
                              setSelectedApp(app)
                              setShowRejectDialog(true)
                            }}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Rechazar
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog Aprobar */}
      <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Aprobar Postulación</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de aprobar a {selectedApp?.nombreUsuario} {selectedApp?.apellidoUsuario}? 
              El usuario será promovido a Administrador inmediatamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-4">
            <Label htmlFor="approve-comment">Comentario (opcional)</Label>
            <Textarea
              id="approve-comment"
              placeholder="Agregá un comentario sobre la aprobación..."
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              className="mt-2"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApprove}
              disabled={actionLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {actionLoading ? "Aprobando..." : "Aprobar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog Rechazar */}
      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rechazar Postulación</AlertDialogTitle>
            <AlertDialogDescription>
              Vas a rechazar la postulación de {selectedApp?.nombreUsuario} {selectedApp?.apellidoUsuario}.
              Debes proporcionar un motivo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-4">
            <Label htmlFor="reject-comment">Motivo del rechazo *</Label>
            <Textarea
              id="reject-comment"
              placeholder="Explicá por qué se rechaza esta postulación..."
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              className="mt-2"
              required
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReject}
              disabled={actionLoading || comentario.trim().length < 10}
              className="bg-red-600 hover:bg-red-700"
            >
              {actionLoading ? "Rechazando..." : "Rechazar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
