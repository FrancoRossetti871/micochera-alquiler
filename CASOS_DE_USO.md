# 📋 Casos de Uso - MiCochera

## Descripción General

Este documento describe todos los casos de uso del sistema MiCochera, organizados por tipo de usuario (Conductor, Propietario, Administrador).

---

# 🧍‍♂️ CASOS DE USO - CONDUCTOR (Inquilino)

## UC01 – Registrarse en la plataforma
**Actor:** Usuario nuevo  
**Precondición:** No tiene cuenta en el sistema  
**Flujo Principal:**
1. Usuario accede a la pantalla de registro
2. Completa formulario (nombre, apellido, DNI, teléfono, email, contraseña)
3. Sistema valida datos y formato de email
4. Sistema valida que email y DNI no estén registrados
5. Sistema crea cuenta con rol "Conductor" (ID: 3)
6. Sistema envía confirmación y establece sesión automática
7. Usuario es redirigido a la pantalla principal

**Postcondición:** Usuario registrado y autenticado como Conductor

---

## UC02 – Iniciar sesión
**Actor:** Usuario registrado  
**Precondición:** Tiene cuenta activa  
**Flujo Principal:**
1. Usuario ingresa email y contraseña
2. Sistema valida credenciales
3. Sistema verifica estado de la cuenta (Activo)
4. Sistema establece cookie de sesión con datos del usuario
5. Usuario accede a la aplicación según su rol

**Postcondición:** Usuario autenticado y con acceso al sistema

---

## UC03 – Registrar vehículo
**Actor:** Conductor  
**Precondición:** Usuario autenticado como Conductor  
**Flujo Principal:**
1. Conductor accede a "Mis Vehículos"
2. Selecciona "Agregar Vehículo"
3. Completa datos (tipo, marca, modelo, patente, color)
4. Sistema valida formato de patente
5. Sistema guarda vehículo asociado al usuario
6. Sistema muestra confirmación

**Postcondición:** Vehículo registrado y disponible para reservas

---

## UC04 – Buscar cochera disponible
**Actor:** Conductor  
**Precondición:** Usuario autenticado  
**Flujo Principal:**
1. Conductor ingresa criterios (ubicación, fecha, hora, tipo vehículo)
2. Sistema consulta cocheras disponibles según filtros
3. Sistema muestra lista de resultados con precio y distancia
4. Conductor puede ordenar por precio, distancia o calificación
5. Conductor selecciona cochera para ver detalles

**Postcondición:** Lista de cocheras disponibles mostrada

---

## UC05 – Solicitar reserva de cochera
**Actor:** Conductor  
**Precondición:** Cochera disponible para fecha/hora deseada  
**Flujo Principal:**
1. Conductor selecciona cochera y horario
2. Selecciona vehículo registrado
3. Sistema calcula monto total
4. Conductor confirma reserva
5. Sistema crea reserva con estado "PENDIENTE"
6. Sistema notifica al propietario
7. Sistema muestra confirmación y opciones de pago

**Postcondición:** Reserva creada pendiente de aprobación

---

## UC06 – Realizar pago
**Actor:** Conductor  
**Precondición:** Reserva aprobada por propietario  
**Flujo Principal:**
1. Sistema muestra métodos de pago disponibles
2. Conductor selecciona método (Tarjeta / Billetera Virtual)
3. Conductor ingresa datos de pago
4. Sistema procesa pago
5. Sistema actualiza estado de reserva a "CONFIRMADA"
6. Sistema genera comprobante
7. Sistema notifica a ambas partes

**Postcondición:** Pago procesado y reserva confirmada

---

## UC07 – Enviar/recibir mensajes al propietario
**Actor:** Conductor  
**Precondición:** Reserva existente con el propietario  
**Flujo Principal:**
1. Conductor accede a mensajes de la reserva
2. Escribe mensaje
3. Sistema envía mensaje al propietario
4. Sistema notifica al propietario
5. Propietario responde
6. Sistema notifica al conductor

**Postcondición:** Comunicación establecida entre partes

---

## UC08 – Ver historial de reservas
**Actor:** Conductor  
**Precondición:** Usuario autenticado  
**Flujo Principal:**
1. Conductor accede a "Mis Reservas"
2. Sistema muestra reservas (Futuras, Activas, Completadas, Canceladas)
3. Conductor puede filtrar por estado o fecha
4. Conductor selecciona reserva para ver detalles

**Postcondición:** Historial de reservas visualizado

---

## UC09 – Calificar al propietario
**Actor:** Conductor  
**Precondición:** Reserva completada  
**Flujo Principal:**
1. Sistema solicita calificación post-reserva
2. Conductor asigna puntuación (1-5 estrellas)
3. Conductor escribe comentario (opcional)
4. Sistema guarda calificación
5. Sistema actualiza promedio del propietario
6. Sistema notifica al propietario

**Postcondición:** Calificación registrada y promedio actualizado

---

## UC10 – Reportar incidente
**Actor:** Conductor  
**Precondición:** Usuario autenticado  
**Flujo Principal:**
1. Conductor accede a "Reportar Problema"
2. Selecciona tipo de reporte (Cochera, Propietario, Pago, Otro)
3. Describe el problema
4. Adjunta evidencia (fotos, capturas)
5. Sistema crea ticket de soporte
6. Sistema notifica a administrador
7. Sistema muestra número de ticket

**Postcondición:** Reporte creado y asignado a administrador

---

# 🏠 CASOS DE USO - PROPIETARIO

## UC11 – Registrarse como propietario
**Actor:** Usuario nuevo o Conductor existente  
**Precondición:** Cuenta validada (si existe) o datos completos (si es nuevo)  
**Flujo Principal:**
1. Usuario solicita cambio de rol a Propietario
2. Administrador valida identidad y documentación
3. Administrador actualiza rol a "Propietario" (ID: 2)
4. Sistema habilita funcionalidades de propietario
5. Usuario recibe notificación

**Postcondición:** Usuario con rol Propietario activo

---

## UC12 – Publicar cochera
**Actor:** Propietario  
**Precondición:** Usuario autenticado como Propietario  
**Flujo Principal:**
1. Propietario accede a "Mis Cocheras" → "Agregar Cochera"
2. Completa datos (dirección, zona, descripción, precio/hora, tipo vehículo)
3. Sube fotos de la cochera
4. Define horarios de disponibilidad
5. Sistema valida datos y ubicación
6. Sistema crea cochera con estado "DISPONIBLE"
7. Sistema muestra confirmación

**Postcondición:** Cochera publicada y visible para conductores

---

## UC13 – Editar cochera
**Actor:** Propietario  
**Precondición:** Cochera publicada  
**Flujo Principal:**
1. Propietario accede a cochera específica
2. Selecciona "Editar"
3. Modifica campos deseados (precio, descripción, fotos, horarios)
4. Sistema valida cambios
5. Sistema actualiza información
6. Sistema notifica conductores con reservas futuras (si afecta)

**Postcondición:** Cochera actualizada con nueva información

---

## UC14 – Gestionar disponibilidad
**Actor:** Propietario  
**Precondición:** Cochera publicada  
**Flujo Principal:**
1. Propietario accede a calendario de cochera
2. Marca días u horas como no disponibles
3. Sistema verifica que no haya reservas confirmadas en ese periodo
4. Sistema actualiza disponibilidad
5. Sistema oculta horarios bloqueados en búsquedas

**Postcondición:** Disponibilidad actualizada según preferencias

---

## UC15 – Revisar solicitudes de reserva
**Actor:** Propietario  
**Precondición:** Hay reservas pendientes  
**Flujo Principal:**
1. Sistema notifica nueva solicitud de reserva
2. Propietario accede a "Reservas Pendientes"
3. Propietario visualiza detalles (conductor, vehículo, horario, monto)
4. Propietario puede ver perfil y calificación del conductor

**Postcondición:** Solicitudes visualizadas y listas para decisión

---

## UC16 – Aprobar o rechazar reserva
**Actor:** Propietario  
**Precondición:** Reserva en estado "PENDIENTE"  
**Flujo Principal (Aprobar):**
1. Propietario selecciona "Aprobar"
2. Sistema actualiza estado a "APROBADA"
3. Sistema notifica al conductor para proceder al pago
4. Sistema bloquea horario en la cochera

**Flujo Alternativo (Rechazar):**
1. Propietario selecciona "Rechazar"
2. Propietario indica motivo (opcional)
3. Sistema actualiza estado a "RECHAZADA"
4. Sistema notifica al conductor
5. Sistema libera horario

**Postcondición:** Reserva procesada según decisión

---

## UC17 – Enviar/recibir mensajes al conductor
**Actor:** Propietario  
**Precondición:** Reserva existente  
**Flujo Principal:**
1. Propietario accede a chat de la reserva
2. Escribe mensaje al conductor
3. Sistema envía y notifica al conductor
4. Conductor responde
5. Sistema actualiza conversación en tiempo real

**Postcondición:** Comunicación bidireccional establecida

---

## UC18 – Consultar ingresos generados
**Actor:** Propietario  
**Precondición:** Usuario autenticado como Propietario  
**Flujo Principal:**
1. Propietario accede a "Mis Ingresos"
2. Sistema muestra dashboard con:
   - Total de ingresos (mes actual, histórico)
   - Reservas completadas
   - Próximos pagos pendientes
   - Gráficos de ocupación
3. Propietario puede filtrar por cochera, fecha o estado
4. Propietario puede exportar reporte

**Postcondición:** Información financiera visualizada

---

## UC19 – Calificar al conductor
**Actor:** Propietario  
**Precondición:** Reserva completada  
**Flujo Principal:**
1. Sistema solicita calificación post-reserva
2. Propietario asigna puntuación (1-5 estrellas)
3. Propietario escribe comentario (opcional)
4. Sistema guarda calificación
5. Sistema actualiza promedio del conductor

**Postcondición:** Calificación registrada

---

# 🛡️ CASOS DE USO - ADMINISTRADOR

## UC20 – Iniciar sesión como administrador
**Actor:** Administrador  
**Precondición:** Cuenta con rol Administrador (ID: 1)  
**Flujo Principal:**
1. Administrador ingresa credenciales
2. Sistema valida rol = 1 (Administrador)
3. Sistema establece sesión con permisos elevados
4. Sistema redirige a Dashboard Administrativo

**Postcondición:** Administrador autenticado con acceso completo

---

## UC21 – Acceder al Dashboard Estadístico
**Actor:** Administrador  
**Precondición:** Sesión activa como Administrador  
**Flujo Principal:**
1. Administrador accede al Dashboard
2. Sistema muestra métricas clave:
   - Usuarios totales (por rol)
   - Cocheras activas
   - Reservas del día/mes
   - Ingresos del sistema
   - Zonas más utilizadas
3. Sistema muestra gráficos interactivos
4. Administrador puede filtrar por fecha/zona/rol

**Postcondición:** Estadísticas del sistema visualizadas

---

## UC22 – Moderar usuarios
**Actor:** Administrador  
**Precondición:** Sesión activa  
**Flujo Principal:**
1. Administrador accede a "Gestión de Usuarios"
2. Sistema muestra lista de usuarios con filtros
3. Administrador selecciona usuario
4. Administrador puede:
   - Ver historial de actividad
   - Cambiar estado (Activo/Suspendido/Bloqueado)
   - Cambiar rol
   - Ver reportes asociados
5. Sistema ejecuta acción y registra en auditoría
6. Sistema notifica al usuario si corresponde

**Postcondición:** Usuario moderado según decisión

---

## UC23 – Moderar cocheras
**Actor:** Administrador  
**Precondición:** Sesión activa  
**Flujo Principal:**
1. Administrador accede a "Gestión de Cocheras"
2. Sistema muestra cocheras con filtros (estado, reportes)
3. Administrador selecciona cochera
4. Administrador puede:
   - Ver detalles completos
   - Cambiar estado (Disponible/Inactiva/Mantenimiento)
   - Ocultar de búsquedas
   - Eliminar si viola políticas
5. Sistema ejecuta acción
6. Sistema notifica al propietario

**Postcondición:** Cochera moderada

---

## UC24 – Gestionar reportes
**Actor:** Administrador  
**Precondición:** Existen reportes pendientes  
**Flujo Principal:**
1. Sistema notifica nuevo reporte
2. Administrador accede a "Reportes"
3. Administrador revisa detalles y evidencias
4. Administrador puede:
   - Contactar a las partes involucradas
   - Solicitar información adicional
   - Tomar acción (suspensión, advertencia, resolución)
   - Cerrar reporte
5. Sistema actualiza estado del reporte
6. Sistema notifica a usuarios involucrados

**Postcondición:** Reporte gestionado y resuelto

---

## UC25 – Ver historial de actividades
**Actor:** Administrador  
**Precondición:** Sesión activa  
**Flujo Principal:**
1. Administrador accede a "Auditoría"
2. Sistema muestra log de actividades:
   - Inicios de sesión
   - Cambios de rol
   - Suspensiones
   - Reportes creados/resueltos
   - Pagos procesados
3. Administrador puede filtrar por usuario, acción, fecha
4. Administrador puede exportar log

**Postcondición:** Historial de auditoría visualizado

---

## UC26 – Enviar mensajes o avisos del sistema
**Actor:** Administrador  
**Precondición:** Sesión activa  
**Flujo Principal:**
1. Administrador accede a "Notificaciones"
2. Selecciona destinatarios (individual, por rol, todos)
3. Redacta mensaje (título, cuerpo, prioridad)
4. Sistema envía notificación
5. Sistema registra en log de comunicaciones

**Postcondición:** Mensaje enviado a usuarios seleccionados

---

# 📊 Matriz de Casos de Uso

| # | Caso de Uso | Conductor | Propietario | Administrador |
|---|-------------|-----------|-------------|---------------|
| UC01 | Registrarse | ✅ | ✅ | ❌ |
| UC02 | Iniciar sesión | ✅ | ✅ | ✅ |
| UC03 | Registrar vehículo | ✅ | ✅ | ❌ |
| UC04 | Buscar cochera | ✅ | ✅ | ❌ |
| UC05 | Solicitar reserva | ✅ | ✅ | ❌ |
| UC06 | Realizar pago | ✅ | ✅ | ❌ |
| UC07 | Mensajes (Conductor) | ✅ | ❌ | ❌ |
| UC08 | Ver historial | ✅ | ✅ | ✅ |
| UC09 | Calificar propietario | ✅ | ❌ | ❌ |
| UC10 | Reportar incidente | ✅ | ✅ | ❌ |
| UC11 | Ser propietario | ❌ | ✅ | ❌ |
| UC12 | Publicar cochera | ❌ | ✅ | ❌ |
| UC13 | Editar cochera | ❌ | ✅ | ❌ |
| UC14 | Gestionar disponibilidad | ❌ | ✅ | ❌ |
| UC15 | Revisar solicitudes | ❌ | ✅ | ❌ |
| UC16 | Aprobar/Rechazar reserva | ❌ | ✅ | ❌ |
| UC17 | Mensajes (Propietario) | ❌ | ✅ | ❌ |
| UC18 | Consultar ingresos | ❌ | ✅ | ✅ |
| UC19 | Calificar conductor | ❌ | ✅ | ❌ |
| UC20 | Acceso admin | ❌ | ❌ | ✅ |
| UC21 | Dashboard estadístico | ❌ | ❌ | ✅ |
| UC22 | Moderar usuarios | ❌ | ❌ | ✅ |
| UC23 | Moderar cocheras | ❌ | ❌ | ✅ |
| UC24 | Gestionar reportes | ❌ | ❌ | ✅ |
| UC25 | Ver auditoría | ❌ | ❌ | ✅ |
| UC26 | Enviar avisos | ❌ | ❌ | ✅ |

---

**Total de Casos de Uso:** 26  
**Conductor:** 10 casos  
**Propietario:** 9 casos  
**Administrador:** 7 casos

**Última actualización:** Noviembre 2025
