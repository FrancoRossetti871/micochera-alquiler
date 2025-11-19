# 📋 Sistema de Roles - MiCochera

## ✅ Descripción General

La aplicación MiCochera implementa un sistema de roles con **tres perfiles de usuario principales**, cada uno con permisos y responsabilidades específicas diseñadas para cubrir todos los aspectos de la plataforma de alquiler temporal de cocheras.

---

## 🎭 Tipos de Usuario

### 🧍‍♂️ 1. Conductor (Inquilino) - Rol ID: 3

**Descripción:** Usuario que necesita estacionar y utiliza la plataforma para reservar cocheras disponibles.

#### Funciones Principales
- ✅ Crear cuenta y validar identidad (DNI + verificación)
- ✅ Registrar uno o más vehículos
- ✅ Buscar cocheras disponibles (por ubicación, fecha, tipo de vehículo)
- ✅ Realizar reservas
- ✅ Realizar pagos electrónicos
- ✅ Enviar y recibir mensajes con el propietario
- ✅ Calificar al propietario y a la cochera
- ✅ Administrar datos personales y vehículos
- ✅ Ver historial de reservas
- ✅ Reportar incidentes

#### Características
- Perfil orientado al **consumo del servicio**
- Acceso únicamente a funcionalidades de búsqueda, reserva y gestión personal
- Asignado por defecto al registrarse
- No puede publicar cocheras ni acceder a dashboard administrativo

---

### 🏠 2. Propietario - Rol ID: 2

**Descripción:** Usuario que publica cocheras para alquilar y gestiona las reservas de sus espacios.

#### Funciones Principales
- ✅ Crear cuenta y validar identidad
- ✅ Registrar una o más cocheras (dirección, fotos, horario, precio, tipo de vehículo)
- ✅ Gestionar disponibilidad de cocheras
- ✅ Revisar solicitudes de reserva
- ✅ Aprobar o rechazar reservas
- ✅ Enviar y recibir mensajes con el conductor
- ✅ Visualizar ingresos generados
- ✅ Calificar al conductor
- ✅ Editar información de cocheras
- ✅ Activar/desactivar cocheras

#### Características
- Perfil orientado a la **oferta del servicio**
- Control total sobre sus cocheras y reservas asociadas
- Acceso a métricas de ingresos y ocupación
- Puede ser Conductor al mismo tiempo (si necesita reservar)

---

### 🛡️ 3. Administrador - Rol ID: 1

**Descripción:** Usuario de máximo nivel que supervisa y modera la plataforma sin interactuar como conductor o propietario.

#### Funciones Principales
- ✅ Acceso a panel exclusivo (Dashboard Administrativo)
- ✅ Supervisar usuarios (conductor y propietario)
- ✅ Revisar reportes y denuncias
- ✅ Suspender o bloquear cuentas por incumplimiento
- ✅ Activar/desactivar cocheras
- ✅ Mediar en conflictos entre conductor y propietario
- ✅ Gestionar mensajes de soporte
- ✅ Visualizar estadísticas del sistema (uso, ingresos, zonas, reservas)
- ✅ Mantener integridad del sistema (auditoría de acciones)
- ✅ Gestionar roles de usuarios

#### Características
- **No puede** reservar ni publicar cocheras
- Solo ejecuta funciones de control, soporte y administración
- Rol clave para el Dashboard de Bases de Datos Aplicadas
- Único con acceso a estadísticas globales y herramientas de moderación

---

## 📊 Resumen Comparativo

| Aspecto | Conductor | Propietario | Administrador |
|---------|-----------|-------------|---------------|
| **ID de Rol** | 3 | 2 | 1 |
| **Nivel de Acceso** | Básico | Medio | Completo |
| **Buscar Cocheras** | ✅ | ✅ | ❌ |
| **Reservar** | ✅ | ✅ | ❌ |
| **Publicar Cocheras** | ❌ | ✅ | ❌ |
| **Gestionar Reservas** | Propias | De sus cocheras | Todas |
| **Dashboard** | Personal | Propietario | Administrativo |
| **Moderación** | ❌ | ❌ | ✅ |
| **Estadísticas** | Propias | De sus cocheras | Del sistema |
| **Mensajería** | ✅ | ✅ | ✅ (Soporte) |
| **Reportes** | Crear | Crear | Gestionar todos |

---

## 🔐 Implementación Técnica

### Base de Datos

```sql
-- Tabla Rol
CREATE TABLE [Rol] (
  idRol INT PRIMARY KEY IDENTITY(1,1),
  nombre NVARCHAR(50) NOT NULL,
  descripcion NVARCHAR(200),
  estado INT NOT NULL
)

-- Datos
INSERT INTO [Rol] (nombre, descripcion, estado) VALUES
(1, 'Administrador', 'Acceso completo: moderación, estadísticas, gestión de usuarios y reportes', 1),
(2, 'Propietario', 'Publica cocheras, gestiona reservas, consulta ingresos y califica conductores', 1),
(3, 'Conductor', 'Busca y reserva cocheras, realiza pagos y califica propietarios', 1)
```

### API de Registro

Al crear una cuenta nueva:
- **Por defecto:** Rol = 3 (Conductor)
- El administrador puede cambiar el rol manualmente
- Para ser propietario: Actualizar `idRol = 2` vía dashboard admin

### Autenticación

La cookie de sesión incluye:
```json
{
  "id": "123",
  "email": "usuario@ejemplo.com",
  "rol": "3"  // 1=Admin, 2=Propietario, 3=Conductor
}
```

### Middleware de Protección

```typescript
// Verificar rol en rutas protegidas
if (userRol === "1") {
  // Acceso a dashboard administrativo
}
if (userRol === "2") {
  // Acceso a gestión de cocheras
}
if (userRol === "3") {
  // Acceso a búsqueda y reservas
}
```

---

## 🎯 Flujo de Registro

1. Usuario completa formulario → Se crea con rol **Conductor (3)**
2. Si desea publicar cocheras → Solicita cambio a **Propietario (2)** vía soporte
3. Administrador valida y actualiza rol manualmente
4. Usuario puede usar ambos perfiles (reservar Y publicar)

---

## 📌 Notas Importantes

- Un usuario puede tener **solo un rol a la vez**
- El rol Propietario **puede reservar** (funciona como Conductor también)
- El rol Administrador **no puede reservar ni publicar**
- Cambio de rol requiere intervención del Administrador
- Estado activo/inactivo se controla mediante campo `estado` (1=Activo, 0=Inactivo)

---

## 🔧 Comandos Útiles

```bash
# Ver roles configurados
node scripts/inspect-rol-table.js

# Actualizar nomenclatura de roles
node scripts/update-roles-nomenclature.js

# Ver estructura de base de datos
node scripts/inspect-schema.js
```

---

**Última actualización:** Noviembre 2025
**Versión del sistema:** 1.0
**Base de datos:** AlquiloMiCochera
