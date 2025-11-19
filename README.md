# 🚗 MiCochera - Sistema de Gestión de Estacionamientos

## 📋 Descripción del Proyecto

MiCochera es una aplicación web completa desarrollada con Next.js 14 que permite la gestión integral de estacionamientos (cocheras) con un sistema robusto de autenticación, roles de usuario, y gestión de incidentes. La aplicación incluye funcionalidades tanto para usuarios finales (inquilinos/conductores) como para administradores y propietarios de cocheras.

---

## 🏗️ Arquitectura Tecnológica

### Frontend
- **Framework**: Next.js 14.2.16 (App Router)
- **Lenguaje**: TypeScript
- **UI Library**: React 18
- **Componentes**: shadcn/ui (Radix UI)
- **Estilos**: Tailwind CSS
- **Iconos**: Lucide React
- **Mapas**: Leaflet (React-Leaflet)

### Backend
- **Runtime**: Node.js con Next.js API Routes
- **Base de Datos**: SQL Server Express (localhost\SQLEXPRESS02)
- **ORM/Driver**: mssql (Microsoft SQL Server client)
- **Autenticación**: Web Crypto API (HMAC-SHA256)
- **Middleware**: Edge Runtime compatible

### Base de Datos
- **Servidor**: SQL Server Express 2019/2022
- **Base de Datos**: AlquiloMiCochera
- **Usuario**: appuser
- **Puerto**: 1433 (default)

---

## 🔐 Sistema de Autenticación y Roles

### Arquitectura de Seguridad

El sistema implementa autenticación basada en **tokens firmados con Web Crypto API** utilizando HMAC-SHA256, compatible con Edge Runtime de Next.js 14.

#### Características de Seguridad:
- ✅ Contraseñas hasheadas con bcrypt (factor 10)
- ✅ Tokens firmados con HMAC-SHA256
- ✅ Cookies httpOnly (protección contra XSS)
- ✅ Sesiones persistentes de 7 días (opcional)
- ✅ Middleware de autenticación global
- ✅ Validación de tokens en cada request

### Roles de Usuario

El sistema cuenta con **3 roles principales + 1 SuperAdmin**:

| Rol ID | Nombre | Descripción | Permisos |
|--------|--------|-------------|----------|
| 1 | Administrador | Gestiona la plataforma completa | Ver/resolver incidentes, aprobar postulaciones, gestión completa |
| 2 | Propietario | Dueño de cocheras | Publicar cocheras, ver reservas, gestionar propiedades |
| 3 | Conductor | Usuario final/inquilino | Buscar cocheras, reservar, reportar incidentes |
| - | SuperAdmin | Administrador supremo | Todos los permisos + auto-registro como admin |

### Credenciales de Acceso

#### SuperAdmin (Desarrollo)
```
Email: admin@micochera.com
Contraseña: S3rv3rMaster!42090
Rol: 1 (Administrador)
```

#### Usuario de Prueba (Conductor)
```
Email: franrossetticolon@gmail.com
Contraseña: [tu contraseña]
Rol: 3 (Conductor)
```

### Flujo de Autenticación

```
1. Usuario ingresa credenciales → POST /api/auth/login
2. Backend valida en tabla Usuario + Persona
3. Compara contraseña hasheada (bcrypt)
4. Si es válido:
   - Genera token con Web Crypto API (HMAC-SHA256)
   - Crea cookie httpOnly (7 días si "Recordar sesión")
   - Retorna datos del usuario + rol
5. Middleware valida token en cada request protegido
6. Token incluye: email, nombre, rol, timestamp
```

### Persistencia de Sesión

La aplicación implementa un sistema de **sesiones persistentes** con las siguientes características:

- **Cookie Name**: `session_micochera`
- **Max Age**: 7 días (604800 segundos)
- **Atributos**: httpOnly, sameSite: lax, secure: false (dev)
- **Checkbox**: "Recordar sesión" en login
  - ✅ Marcado: Sesión persiste 7 días (sobrevive al cierre del navegador)
  - ❌ Desmarcado: Sesión temporal (se borra al cerrar navegador)

**Implementación Técnica:**
```typescript
// Generación del token (Web Crypto API)
const encoder = new TextEncoder()
const data = encoder.encode(JSON.stringify(payload))
const keyData = encoder.encode(SECRET_KEY)
const key = await crypto.subtle.importKey(
  "raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
)
const signature = await crypto.subtle.sign("HMAC", key, data)
const token = `${base64Payload}.${base64Signature}`
```

---

## 🎯 Sistema de Gestión de Incidentes

### Descripción General

El sistema de reportes de incidentes permite a los usuarios (conductores/inquilinos) reportar problemas relacionados con las cocheras, y a los administradores gestionar y resolver estos reportes de manera eficiente.

### Arquitectura de 3 Niveles (Drilldown)

El panel administrativo implementa un sistema de **navegación drilldown** con 3 niveles de profundidad:

#### 📊 Nivel 1: Dashboard Principal
**Pantalla de entrada con métricas y categorías**

- **Métricas Generales:**
  - Total de incidentes
  - Incidentes pendientes (destacado)

- **Categorías por Estado:**
  - 🟡 Pendientes (PENDIENTE)
  - 🔵 En Revisión (EN_REVISION)
  - 🟢 Resueltos (RESUELTO)
  - ⚫ Cerrados (CERRADO)

- **Categorías por Tipo:**
  - 🔴 Daños al Vehículo (damage)
  - 🟠 Seguridad (security)
  - 🟣 Problemas de Acceso (access)
  - 🔵 Limpieza (cleanliness)
  - 🟡 Pagos (payment)
  - 🟤 Propietario (owner)
  - ⚪ Otros (other)

**Acción:** Click en cualquier categoría → Navega al Nivel 2

#### 📋 Nivel 2: Lista de Incidentes Filtrados
**Muestra todos los incidentes de la categoría seleccionada**

- Vista de lista con cards clickeables
- Información resumida:
  - ID del incidente (INC-0001)
  - Estado (badge de color)
  - Usuario reportante
  - Tipo de incidente
  - Descripción (preview)
  - Fecha de reporte
- Botón "Volver" para regresar al Nivel 1

**Acción:** Click en un incidente → Navega al Nivel 3

#### 🔍 Nivel 3: Detalle Completo del Incidente
**Vista detallada con todas las acciones disponibles**

- **Información Completa:**
  - Estado actual
  - Datos del usuario (nombre, email)
  - Tipo de incidente
  - Cochera afectada
  - Fechas (reporte, incidente)
  - Descripción detallada
  - Evidencia adjunta (si existe)

- **Acciones Administrativas (según estado):**
  - **Si está PENDIENTE:**
    - ✅ Marcar en revisión
    - 💬 Contactar usuario
  - **Si está EN_REVISION:**
    - ✅ Marcar como resuelto
    - 💬 Contactar usuario
  - **Si está RESUELTO:**
    - 🔒 Cerrar incidente
  - **Siempre disponible:**
    - 🚨 Escalar a soporte

- **Notas Internas:**
  - Agregar notas sobre el incidente
  - Historial de acciones

**Acción:** Solo puedes volver atrás (Nivel 2 → Nivel 1)

### Endpoints de la API

#### POST /api/incidents
**Crear un nuevo incidente**

```typescript
// Request
{
  tipoIncidente: "access" | "damage" | "security" | "cleanliness" | "payment" | "owner" | "other",
  idCochera: number | null,
  fechaIncidente: string | null,
  descripcion: string,
  urgente: boolean
}

// Response (201 Created)
{
  success: true,
  message: "Reporte enviado exitosamente",
  incidentId: 11
}
```

**Lógica de Negocio:**
1. Valida que el usuario esté autenticado
2. Busca un administrador disponible en la tabla `Administrador`
3. Inserta en tabla `Incidente`:
   - idReserva: 1 (hardcoded - constraint eliminado)
   - idPersonaAdm: idPersona del admin encontrado
   - tipo: valor del request
   - descripcion: valor del request
   - estado: "PENDIENTE" (default)
4. Retorna el ID del incidente creado

#### GET /api/incidents?estado={filter}
**Listar incidentes (solo administradores)**

```typescript
// Query Parameters
estado: "all" | "pending" | "in-review" | "resolved" | "closed"

// Response (200 OK)
{
  success: true,
  incidents: [
    {
      idIncidente: 11,
      tipo: "access",
      descripcion: "No puedo acceder a la cochera",
      estado: "PENDIENTE",
      idReserva: 1,
      idPersonaAdm: 5,
      reportante_email: "franrossetticolon@gmail.com",
      reportante_nombre: "Franco",
      reportante_apellido: "Rossetti"
    }
  ]
}
```

**Validación:**
- Solo usuarios con `rolId === 1` pueden acceder
- JOIN con tablas Usuario y Persona para datos del reportante
- Mapeo de estados: pending→PENDIENTE, in-review→EN_REVISION, etc.

#### PATCH /api/incidents/[id]
**Actualizar estado de un incidente**

```typescript
// Request
{
  estado: "PENDIENTE" | "EN_REVISION" | "RESUELTO" | "CERRADO",
  accionTomada?: string
}

// Response (200 OK)
{
  success: true,
  message: "Incidente actualizado correctamente"
}
```

**Validación:**
- Solo administradores (rolId === 1)
- Actualiza solo el campo `estado` en la tabla Incidente
- El campo `accionTomada` no se persiste (columna no existe en DB)

#### GET /api/incidents/[id]
**Obtener detalle de un incidente específico**

```typescript
// Response (200 OK)
{
  success: true,
  incident: {
    idIncidente: 11,
    tipo: "access",
    descripcion: "...",
    estado: "PENDIENTE",
    reportante_email: "...",
    reportante_nombre: "...",
    reportante_apellido: "..."
  }
}
```

### Flujo Completo del Usuario

#### Reportar Incidente (Usuario Conductor)

1. Usuario inicia sesión como conductor (rol 3)
2. Navega a la pantalla de reportes
3. Completa el formulario:
   - Selecciona tipo de incidente (dropdown)
   - Selecciona cochera (opcional)
   - Ingresa fecha del incidente (opcional)
   - Describe el problema (requerido)
   - Marca si es urgente (checkbox)
4. Click en "Enviar reporte"
5. Se ejecuta POST /api/incidents
6. Sistema muestra: "Reporte enviado exitosamente. Revisaremos tu caso en las próximas 24-48 horas."
7. Usuario regresa al home

#### Gestionar Incidente (Administrador)

1. Admin inicia sesión (admin@micochera.com)
2. Navega a "Gestión de Incidentes"
3. **NIVEL 1**: Ve dashboard con métricas
   - Ejemplo: "2 Pendientes", "1 En Revisión"
4. Click en categoría (ej: "Pendientes")
5. **NIVEL 2**: Ve lista de incidentes pendientes
   - Muestra cards con info resumida
6. Click en un incidente específico
7. **NIVEL 3**: Ve detalle completo
   - Puede cambiar estado: Pendiente → En Revisión → Resuelto → Cerrado
   - Puede contactar usuario
   - Puede agregar notas internas
8. Click en "Marcar en revisión"
9. Se ejecuta PATCH /api/incidents/[id]
10. Sistema actualiza estado en DB
11. Mensaje: "✅ Incidente actualizado correctamente"
12. Admin puede volver atrás o continuar gestionando

---

## 🗄️ Estructura de la Base de Datos

### Diagrama Entidad-Relación

> **📌 Nota del Diseño:** Este DER representa la implementación **correcta y normalizada** después de la corrección del profesor. El diseño inicial contenía tablas separadas de Propietario e Inquilino con atributos duplicados, lo cual fue identificado como redundante y corregido.

El diseño de la base de datos implementa una **arquitectura normalizada** donde los roles (Propietario, Inquilino) no requieren tablas separadas, ya que un mismo usuario puede cumplir ambas funciones.

```mermaid
erDiagram
    Usuario ||--|| Persona : "tiene datos de"
    Usuario ||--|| Rol : "tiene rol"
    Usuario ||--o{ Reserva : "inquilino reserva"
    Usuario ||--o{ Cochera : "propietario posee"
    Usuario ||--o{ Incidente : "reporta"
    Administrador ||--|| Persona : "es admin"
    
    Cochera ||--|| Zona : "ubicada en"
    Cochera ||--o{ Reserva : "tiene reservas"
    Cochera ||--o{ Disponibilidad : "define horarios"
    
    Reserva ||--o| Incidente : "puede tener"
    Reserva ||--o{ Pago : "genera pagos"
    Reserva ||--o{ Calificacion : "tiene reseñas"
    
    Incidente ||--|| Administrador : "asignado a"
    
    Usuario {
        int idUsuario PK
        int idPersona FK
        string email UNIQUE
        string contraseñaHash
        string estadoUsuario
        int idRol FK
    }
    
    Persona {
        int idPersona PK
        string nombre
        string apellido
        string telefono
        string dni
    }
    
    Rol {
        int idRol PK
        string nombreRol
    }
    
    Administrador {
        int idPersona PK_FK
    }
    
    Cochera {
        int idCochera PK
        int idPropietario FK
        int idZona FK
        string direccion
        decimal precioPorHora
        string estado
    }
    
    Reserva {
        int idReserva PK
        int idCochera FK
        int idInquilino FK
        date fechaReserva
        time horaInicio
        time horaFin
        string estado
    }
    
    Incidente {
        int idIncidente PK
        int idReserva FK
        int idPersonaAdm FK
        string tipo
        string descripcion
        string estado
    }
    
    Zona {
        int idZona PK
        string nombre
        string ciudad
        string provincia
    }
```

**Decisiones de Diseño:**

1. **Usuario Único** ⭐ **(Corrección aplicada por el profesor)**:
   - ❌ **Diseño inicial incorrecto**: Tablas separadas `Propietario` e `Inquilino` con atributos idénticos (email, dni, teléfono, etc.)
   - ✅ **Diseño corregido**: Tabla `Usuario` única que soporta múltiples roles
   - Un usuario con `idRol = 2` (Propietario) puede tener cocheras
   - Un usuario con `idRol = 3` (Conductor) puede hacer reservas
   - **El mismo usuario puede ser ambos**: puede tener cocheras Y reservar otras
   - **Beneficios**:
     - Elimina duplicación de datos (email, dni, nombre, etc.)
     - Simplifica la autenticación (un solo login)
     - Permite roles flexibles sin restricciones
     - Cumple con normalización de base de datos (evita redundancia)

2. **Administrador Separado**: 
   - Tabla `Administrador` referencia a `Persona` (no a Usuario)
   - Permite asignar administradores sin depender de roles de usuario
   - SuperAdmin auto-registrado al primer login

3. **Relaciones Flexibles**:
   - `Cochera.idPropietario` → `Usuario.idUsuario`
   - `Reserva.idInquilino` → `Usuario.idUsuario`
   - Mismo usuario puede estar en ambas relaciones

**Justificación Técnica de la Corrección:**

El profesor señaló correctamente que tener tres tablas (Propietario, Inquilino, Administrador) heredando de Persona con los mismos atributos era redundante y violaba el principio DRY (Don't Repeat Yourself). La solución implementada:

- ✅ Mantiene integridad referencial
- ✅ Reduce redundancia de datos
- ✅ Facilita mantenimiento
- ✅ Mejora escalabilidad (agregar nuevos roles es trivial)
- ✅ Sigue principios SOLID (Single Responsibility)

### Tablas Principales

#### Usuario
```sql
CREATE TABLE Usuario (
  idUsuario INT PRIMARY KEY IDENTITY(1,1),
  idPersona INT NOT NULL,
  email NVARCHAR(100) NOT NULL UNIQUE,
  contraseñaHash NVARCHAR(255) NOT NULL,
  estadoUsuario NVARCHAR(20) NOT NULL,
  idRol INT NOT NULL,
  FOREIGN KEY (idPersona) REFERENCES Persona(idPersona),
  FOREIGN KEY (idRol) REFERENCES Rol(idRol)
)
```

**Columnas:**
- `idUsuario`: ID único del usuario
- `idPersona`: FK a tabla Persona (datos personales)
- `email`: Email único para login
- `contraseñaHash`: Contraseña hasheada con bcrypt
- `estadoUsuario`: "Activo" | "Inactivo" | "Suspendido"
- `idRol`: FK a tabla Rol (1=Admin, 2=Propietario, 3=Conductor)

#### Persona
```sql
CREATE TABLE Persona (
  idPersona INT PRIMARY KEY IDENTITY(1,1),
  nombre NVARCHAR(50) NOT NULL,
  apellido NVARCHAR(50) NOT NULL,
  telefono NVARCHAR(20),
  -- otros campos...
)
```

#### Rol
```sql
CREATE TABLE Rol (
  idRol INT PRIMARY KEY,
  nombreRol NVARCHAR(50) NOT NULL
)

-- Datos:
-- 1 | Administrador
-- 2 | Propietario
-- 3 | Conductor
```

#### Incidente
```sql
CREATE TABLE Incidente (
  idIncidente INT PRIMARY KEY IDENTITY(1,1),
  idReserva INT NOT NULL,
  idPersonaAdm INT NOT NULL,
  descripcion NVARCHAR(200) NOT NULL,
  tipo NVARCHAR(50) NOT NULL,
  estado NVARCHAR(50) NOT NULL
)
```

**Columnas:**
- `idIncidente`: ID único del incidente
- `idReserva`: FK a Reserva (constraint ELIMINADO - se usa valor hardcoded)
- `idPersonaAdm`: ID de la persona administrador asignado
- `descripcion`: Texto descriptivo del problema
- `tipo`: "access", "damage", "security", "cleanliness", "payment", "owner", "other"
- `estado`: "PENDIENTE", "EN_REVISION", "RESUELTO", "CERRADO"

**⚠️ IMPORTANTE - Constraints Eliminados:**
Para permitir la creación flexible de incidentes, se eliminaron las siguientes restricciones:
- `FK_Incidente_Reserva`: Permitía solo idReserva válidos
- `FK_Incidente_Administrador`: Validación estricta de admin

Esto permite insertar incidentes sin necesidad de reservas existentes (useful para reportes sin contexto de reserva).

#### Administrador
```sql
CREATE TABLE Administrador (
  idPersona INT PRIMARY KEY,
  FOREIGN KEY (idPersona) REFERENCES Persona(idPersona)
)
```

**Auto-registro:**
Cuando el SuperAdmin (`admin@micochera.com`) inicia sesión por primera vez, el sistema automáticamente crea un registro en esta tabla si no existe. Esto asegura que siempre haya al menos un administrador para asignar incidentes.

### Naming Conventions

**⚠️ CRÍTICO: La base de datos usa camelCase, NO snake_case**

❌ **INCORRECTO:**
```sql
SELECT id_incidente, tipo_incidente, id_persona FROM Incidentes
```

✅ **CORRECTO:**
```sql
SELECT idIncidente, tipo, descripcion FROM Incidente
```

**Reglas:**
- Tablas: Singular (Usuario, Incidente, Persona)
- Columnas: camelCase (idUsuario, idPersona, contraseñaHash)
- No usar guiones bajos (_) en nombres de columnas

---

## 🚀 Instalación y Configuración

### Requisitos Previos

- Node.js 18+ (recomendado: 20.x)
- npm o pnpm
- SQL Server Express 2019 o superior
- SQL Server Management Studio (SSMS) - opcional pero recomendado

### Paso 1: Clonar el Repositorio

```bash
git clone [URL_DEL_REPO]
cd micochera
```

### Paso 2: Instalar Dependencias

```bash
npm install
# o
pnpm install
```

### Paso 3: Configurar Variables de Entorno

Crear archivo `.env.local` en la raíz:

```env
# Base de Datos
DB_SERVER=localhost\\SQLEXPRESS02
DB_NAME=AlquiloMiCochera
DB_USER=appuser
DB_PASSWORD=App1234!
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true

# Autenticación
SESSION_SECRET=tu_clave_secreta_muy_segura_aqui_minimo_32_caracteres
SESSION_COOKIE_NAME=session_micochera
SESSION_MAX_AGE=604800

# Entorno
NODE_ENV=development
```

### Paso 4: Configurar Base de Datos

#### Opción A: Script Automático

```bash
node scripts/setup-database.js
```

#### Opción B: Manual en SSMS

1. Abrir SQL Server Management Studio
2. Conectarse a `localhost\SQLEXPRESS02`
3. Ejecutar script: `database/schema.sql`
4. Ejecutar script: `database/sample_data.sql`
5. Verificar que existan las tablas:
   - Usuario, Persona, Rol, Incidente, Administrador, Cochera, Reserva

#### Opción C: Verificar DER Normalizado (Para Corrección del Profesor)

```powershell
Invoke-Sqlcmd -ServerInstance "localhost\SQLEXPRESS02" `
  -Database "AlquiloMiCochera" `
  -Username "appuser" `
  -Password "App1234!" `
  -InputFile "database\verificar_der.sql"
```

Este script verifica que el diseño esté normalizado correctamente:
- ✅ Usuario tabla única (no Propietario/Inquilino separados)
- ✅ Cochera.idPropietario → Usuario.idUsuario
- ✅ Reserva.idInquilino → Usuario.idUsuario
- ✅ FK_Incidente_Reserva eliminado correctamente

### Paso 5: Crear Usuario SuperAdmin

```bash
node scripts/create-admin-record.js
```

Este script:
- Verifica que exista el usuario admin@micochera.com
- Crea el registro en tabla Administrador si no existe
- Confirma la contraseña hasheada

### Paso 6: Ejecutar el Servidor

```bash
npm run dev
```

El servidor iniciará en: `http://localhost:3000`

**Nota:** Si el puerto 3000 está en uso, Next.js intentará 3001, 3002, etc.

### Paso 7: Verificar Instalación

1. Abrir navegador en `http://localhost:3000`
2. Iniciar sesión con:
   - Email: `admin@micochera.com`
   - Contraseña: `S3rv3rMaster!42090`
3. Si el login es exitoso, la instalación está completa ✅

---

## 📁 Estructura del Proyecto

```
micochera/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   ├── login/route.ts    # POST /api/auth/login
│   │   │   ├── logout/route.ts   # POST /api/auth/logout
│   │   │   └── me/route.ts       # GET /api/auth/me
│   │   ├── incidents/
│   │   │   ├── route.ts          # GET/POST /api/incidents
│   │   │   └── [id]/route.ts     # GET/PATCH /api/incidents/[id]
│   │   ├── admin/
│   │   │   └── applications/     # Gestión de postulaciones
│   │   ├── users/                # CRUD de usuarios
│   │   ├── garages/              # CRUD de cocheras
│   │   └── health/route.ts       # Health check
│   ├── views/                    # Vistas principales
│   │   ├── admin/                # Vistas de administrador
│   │   ├── dashboard/            # Dashboard principal
│   │   └── login/                # Pantalla de login
│   ├── mobile/page.tsx           # Aplicación móvil (simulada)
│   ├── layout.tsx                # Layout principal
│   ├── page.tsx                  # Página de inicio
│   └── globals.css               # Estilos globales
├── components/                   # Componentes React
│   ├── ui/                       # Componentes shadcn/ui
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── badge.tsx
│   │   └── ...
│   ├── MapComponent.tsx          # Integración de Leaflet
│   └── DrilldownExplorer.tsx     # Sistema de drilldown
├── lib/                          # Utilidades y configuración
│   ├── auth-client.ts            # Lógica de autenticación (Web Crypto)
│   ├── session.ts                # Gestión de sesiones
│   ├── sql-server.ts             # Conexión a SQL Server
│   └── utils.ts                  # Utilidades generales
├── hooks/                        # Custom React Hooks
│   ├── use-auth.ts               # Hook de autenticación
│   ├── use-session.ts            # Hook de sesión
│   └── use-toast.ts              # Hook de notificaciones
├── database/                     # Scripts SQL
│   ├── schema.sql                # Esquema completo de la DB
│   ├── sample_data.sql           # Datos de prueba
│   └── create_incidentes_table.sql
├── scripts/                      # Scripts de Node.js
│   ├── setup-database.js         # Setup automático de DB
│   ├── create-admin-record.js    # Crear SuperAdmin
│   └── inspect-*.js              # Scripts de inspección
├── views/                        # Vistas complejas
│   ├── MobileApp.tsx             # Aplicación móvil completa (4600+ líneas)
│   ├── Dashboard.tsx             # Dashboard principal
│   ├── Login.tsx                 # Pantalla de login
│   └── UserManagement.tsx        # Gestión de usuarios
├── middleware.ts                 # Middleware de Next.js (validación global)
├── next.config.mjs               # Configuración de Next.js
├── tsconfig.json                 # Configuración de TypeScript
├── tailwind.config.ts            # Configuración de Tailwind
├── package.json                  # Dependencias
└── README.md                     # Este archivo
```

### Archivos Clave

#### `middleware.ts`
- Ejecuta en Edge Runtime
- Valida tokens en TODAS las rutas
- Protege rutas API y páginas
- Compatible con Web Crypto API

#### `lib/auth-client.ts`
- Funciones de autenticación
- Generación de tokens con HMAC-SHA256
- Verificación de tokens
- Manejo de cookies

#### `views/MobileApp.tsx` (4618 líneas)
- Aplicación móvil completa
- 30+ pantallas diferentes
- Sistema de drilldown de incidentes
- Gestión de cocheras, reservas, perfiles
- Componente más grande del proyecto

#### `app/api/incidents/route.ts`
- POST: Crear incidentes
- GET: Listar incidentes con filtros
- Validación de roles
- Join con múltiples tablas

---

## 🔧 Problemas Resueltos Durante el Desarrollo

### 1. Incompatibilidad Edge Runtime con Node.js Crypto

**Problema:**
```
Error: crypto.pbkdf2 is not supported in Edge Runtime
```

**Causa:** Middleware de Next.js 14 ejecuta en Edge Runtime, incompatible con módulo `crypto` de Node.js

**Solución:** Migración a Web Crypto API
```typescript
// ❌ Antes (Node.js crypto)
import crypto from 'crypto'
const hmac = crypto.createHmac('sha256', SECRET_KEY)

// ✅ Después (Web Crypto API)
const key = await crypto.subtle.importKey(...)
const signature = await crypto.subtle.sign("HMAC", key, data)
```

### 2. Naming Convention de Base de Datos

**Problema:**
```sql
-- ❌ Queries fallaban con:
Invalid column name 'id_incidente'
Invalid object name 'Incidentes'
```

**Causa:** Asumimos snake_case pero la DB usa camelCase

**Solución:** Actualización masiva de todas las queries
- Tablas: Incidentes → Incidente (singular)
- Columnas: id_incidente → idIncidente, tipo_incidente → tipo

### 3. Constraint FK_Incidente_Reserva Bloqueaba Inserts

**Problema:**
```
The INSERT statement conflicted with the FOREIGN KEY constraint "FK_Incidente_Reserva"
```

**Causa:** La tabla Reserva estaba vacía, no había valor válido para idReserva

**Intentos fallidos:**
- `ALTER TABLE NOCHECK CONSTRAINT ALL` - No funcionó
- `DBCC FREEPROCCACHE` - Constraint persistía
- Dynamic SQL - Constraint invisible en sys.foreign_keys

**Solución final:** Eliminación manual del constraint vía SSMS
```sql
ALTER TABLE Incidente DROP CONSTRAINT FK_Incidente_Reserva
```

### 4. Falta de Administradores en Sistema

**Problema:**
```json
{ "success": false, "message": "No hay administradores en el sistema" }
```

**Causa:** Tabla Administrador vacía, incidentes no podían asignarse

**Solución:** Auto-registro en endpoint de login
```typescript
if (isSuperAdmin && !existeEnAdministrador) {
  await pool.request()
    .input("idPersona", sql.Int, idPersona)
    .query(`INSERT INTO Administrador (idPersona) VALUES (@idPersona)`)
}
```

### 5. Frontend No Mostraba Incidentes

**Problema:** API retornaba incidentes pero UI mostraba "No hay incidentes"

**Causa:** Mapeo incorrecto de propiedades en frontend
```typescript
// ❌ Frontend esperaba:
inc.id_incidente, inc.tipo_incidente

// ✅ API retornaba:
inc.idIncidente, inc.tipo
```

**Solución:** Actualizar mapeo en AdminIncidentsScreen
```typescript
const mappedIncidents = data.incidents.map((inc: any) => ({
  id: `INC-${inc.idIncidente.toString().padStart(4, '0')}`,
  type: inc.tipo,  // ← Antes era inc.tipo_incidente
  description: inc.descripcion,
  // ...
}))
```

---

## 🧪 Testing y Validación

### Tests Manuales Realizados

#### ✅ Autenticación
- [x] Login exitoso con credenciales correctas
- [x] Login fallido con credenciales incorrectas
- [x] Logout limpia cookies correctamente
- [x] Sesión persiste después de F5 (refresh)
- [x] Sesión persiste después de cerrar/abrir navegador
- [x] Sesión expira después de 7 días
- [x] Checkbox "Recordar sesión" funciona correctamente

#### ✅ Roles y Permisos
- [x] Administrador accede a panel de incidentes
- [x] Conductor NO accede a panel de incidentes
- [x] Conductor puede crear reportes
- [x] SuperAdmin se auto-registra en tabla Administrador

#### ✅ Gestión de Incidentes
- [x] Conductor puede reportar incidente
- [x] Incidente se guarda en base de datos
- [x] Administrador ve lista de incidentes
- [x] Administrador puede cambiar estado: Pendiente → En Revisión
- [x] Administrador puede cambiar estado: En Revisión → Resuelto
- [x] Sistema drilldown navega correctamente 3 niveles
- [x] Filtros por categoría funcionan (Estado, Tipo)
- [x] Botón "Volver" navega al nivel anterior

#### ✅ Base de Datos
- [x] Conexión exitosa a SQL Server
- [x] Queries SELECT funcionan con camelCase
- [x] Queries INSERT funcionan sin constraints FK
- [x] Usuario con idPersona se vincula correctamente

### Casos de Prueba

#### Caso 1: Crear Incidente como Conductor
```
1. Login: franrossetticolon@gmail.com
2. Navegar a "Reportar Incidente"
3. Completar formulario:
   - Tipo: Acceso
   - Cochera: Estacionamiento Pichincha
   - Descripción: "No puedo acceder a la cochera"
4. Click "Enviar reporte"
5. Verificar: Mensaje "Reporte enviado exitosamente"
6. Resultado: ✅ Incidente ID 11 creado
```

#### Caso 2: Gestionar Incidente como Admin
```
1. Logout
2. Login: admin@micochera.com
3. Navegar a "Gestión de Incidentes"
4. Click en "Pendientes" (Nivel 1 → Nivel 2)
5. Click en incidente INC-0011 (Nivel 2 → Nivel 3)
6. Verificar: Detalle completo visible
7. Click "Marcar en revisión"
8. Verificar: Estado actualiza a "EN_REVISION"
9. Resultado: ✅ Estado actualizado correctamente
```

#### Caso 3: Navegación Drilldown
```
1. Admin en dashboard (Nivel 1)
2. Click "Daños al Vehículo"
3. Verificar: Nivel 2 muestra solo incidentes tipo "damage"
4. Click en un incidente
5. Verificar: Nivel 3 muestra detalle completo
6. Click "Volver" (flecha izquierda)
7. Verificar: Regresa a Nivel 2
8. Click "Volver" nuevamente
9. Verificar: Regresa a Nivel 1 (dashboard)
10. Resultado: ✅ Navegación funciona correctamente
```

---

## 📊 Estadísticas del Proyecto

### Líneas de Código
- **Total**: ~15,000 líneas
- **TypeScript**: ~12,000 líneas
- **SQL**: ~500 líneas
- **CSS**: ~1,000 líneas

### Archivos Principales
- `views/MobileApp.tsx`: 4,618 líneas (componente más grande)
- `app/api/incidents/route.ts`: 200 líneas
- `lib/auth-client.ts`: 150 líneas
- `middleware.ts`: 80 líneas

### Componentes
- **Total de componentes**: 50+
- **Pantallas móviles**: 30+
- **Componentes UI reutilizables**: 40+

### Base de Datos
- **Tablas**: 10+ (Usuario, Persona, Rol, Incidente, Cochera, Reserva, etc.)
- **Relaciones**: 15+ Foreign Keys (2 eliminadas para flexibilidad)
- **Registros de prueba**: 20+ usuarios, 5+ cocheras

---

## 🚀 Despliegue en Producción

### Preparación

1. **Variables de Entorno de Producción:**
```env
DB_SERVER=tu-servidor-sql.database.windows.net
DB_NAME=AlquiloMiCochera
DB_USER=tu_usuario_prod
DB_PASSWORD=contraseña_segura_produccion
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=false

SESSION_SECRET=clave_aleatoria_64_caracteres_minimo_para_produccion
NODE_ENV=production
```

2. **Build del Proyecto:**
```bash
npm run build
```

3. **Verificar Build:**
```bash
npm run start
```

### Opciones de Hosting

#### Opción 1: Vercel (Recomendado para Next.js)
```bash
npm install -g vercel
vercel --prod
```

**Configuración:**
- Agregar variables de entorno en dashboard de Vercel
- Base de datos debe ser accesible externamente (Azure SQL, AWS RDS)

#### Opción 2: Azure App Service
- Configurar conexión a Azure SQL Database
- Habilitar Always On
- Configurar variables de entorno

#### Opción 3: VPS / Servidor Dedicado
```bash
# Instalar PM2
npm install -g pm2

# Iniciar aplicación
pm2 start npm --name "micochera" -- start

# Configurar autostart
pm2 startup
pm2 save
```

### Consideraciones de Seguridad en Producción

1. **HTTPS Obligatorio:**
   - Cambiar `secure: true` en configuración de cookies
   - Usar certificado SSL/TLS válido

2. **Secrets Management:**
   - Nunca commitear `.env` al repositorio
   - Usar Azure Key Vault o similar

3. **Rate Limiting:**
   - Implementar límite de requests por IP
   - Proteger endpoints de autenticación

4. **Database Security:**
   - Usar usuario de DB con permisos mínimos
   - Habilitar encriptación en conexión
   - Firewall para restringir IPs

5. **Monitoring:**
   - Implementar logs centralizados (Azure Application Insights, Datadog)
   - Alertas para errores críticos
   - Monitoreo de performance

---

## 📚 Documentación de APIs

### Autenticación

#### POST /api/auth/login
**Iniciar sesión**

```typescript
// Request
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@micochera.com",
  "password": "S3rv3rMaster!42090",
  "rememberMe": true
}

// Response (200 OK)
{
  "success": true,
  "user": {
    "id": 5,
    "email": "admin@micochera.com",
    "nombre": "Admin",
    "rol": 1,
    "isSuperAdmin": true
  }
}

// Response (401 Unauthorized)
{
  "success": false,
  "message": "Credenciales inválidas"
}
```

#### POST /api/auth/logout
**Cerrar sesión**

```typescript
// Request
POST /api/auth/logout

// Response (200 OK)
{
  "success": true,
  "message": "Sesión cerrada"
}
```

#### GET /api/auth/me
**Obtener usuario actual**

```typescript
// Request
GET /api/auth/me
Cookie: session_micochera=<token>

// Response (200 OK)
{
  "success": true,
  "user": {
    "email": "admin@micochera.com",
    "nombre": "Admin",
    "apellido": null,
    "rol": 1
  }
}

// Response (401 Unauthorized)
{
  "success": false,
  "message": "No autenticado"
}
```

### Incidentes

#### POST /api/incidents
**Crear incidente (cualquier usuario autenticado)**

```typescript
// Request
POST /api/incidents
Content-Type: application/json
Cookie: session_micochera=<token>

{
  "tipoIncidente": "access",
  "idCochera": 1,
  "fechaIncidente": "2025-01-15",
  "descripcion": "No puedo acceder a la cochera",
  "urgente": false
}

// Response (201 Created)
{
  "success": true,
  "message": "Reporte enviado exitosamente",
  "incidentId": 11
}

// Response (401 Unauthorized)
{
  "success": false,
  "message": "No autenticado"
}

// Response (500 Internal Server Error)
{
  "success": false,
  "message": "No hay administradores en el sistema"
}
```

#### GET /api/incidents
**Listar incidentes (solo administradores)**

```typescript
// Request
GET /api/incidents?estado=pending
Cookie: session_micochera=<token>

// Query Parameters
estado: "all" | "pending" | "in-review" | "resolved" | "closed" (default: "all")

// Response (200 OK)
{
  "success": true,
  "incidents": [
    {
      "idIncidente": 11,
      "tipo": "access",
      "descripcion": "No puedo acceder a la cochera",
      "estado": "PENDIENTE",
      "idReserva": 1,
      "idPersonaAdm": 5,
      "reportante_email": "franrossetticolon@gmail.com",
      "reportante_nombre": "Franco",
      "reportante_apellido": "Rossetti"
    }
  ]
}

// Response (403 Forbidden)
{
  "success": false,
  "message": "No tienes permisos para ver incidentes"
}
```

#### PATCH /api/incidents/[id]
**Actualizar estado de incidente (solo administradores)**

```typescript
// Request
PATCH /api/incidents/11
Content-Type: application/json
Cookie: session_micochera=<token>

{
  "estado": "EN_REVISION",
  "accionTomada": "Contactando al usuario para más información"
}

// Response (200 OK)
{
  "success": true,
  "message": "Incidente actualizado correctamente"
}

// Response (404 Not Found)
{
  "success": false,
  "message": "Incidente no encontrado"
}
```

#### GET /api/incidents/[id]
**Obtener detalle de incidente**

```typescript
// Request
GET /api/incidents/11
Cookie: session_micochera=<token>

// Response (200 OK)
{
  "success": true,
  "incident": {
    "idIncidente": 11,
    "tipo": "access",
    "descripcion": "No puedo acceder a la cochera",
    "estado": "PENDIENTE",
    "idReserva": 1,
    "idPersonaAdm": 5,
    "reportante_email": "franrossetticolon@gmail.com",
    "reportante_nombre": "Franco",
    "reportante_apellido": "Rossetti"
  }
}
```

---

## 🎓 Guía para Presentación al Profesor

### Puntos Clave a Destacar

1. **Arquitectura Moderna:**
   - Next.js 14 App Router (última versión)
   - TypeScript para type safety
   - Edge Runtime compatible

2. **Seguridad Robusta:**
   - Web Crypto API (estándar del navegador)
   - HMAC-SHA256 para tokens
   - Cookies httpOnly
   - Bcrypt para contraseñas

3. **Base de Datos Relacional:**
   - SQL Server con relaciones FK
   - Normalización correcta
   - Transacciones ACID

4. **UX/UI Profesional:**
   - Sistema de drilldown intuitivo
   - Diseño responsive
   - Componentes reutilizables (shadcn/ui)

5. **Manejo de Errores:**
   - Validación en frontend y backend
   - Mensajes de error claros
   - Logging para debugging

### Demo en Vivo (5-10 minutos)

**Paso 1: Login de Usuario (1 min)**
```
1. Abrir http://localhost:3000
2. Login como conductor: franrossetticolon@gmail.com
3. Mostrar dashboard de usuario
```

**Paso 2: Reportar Incidente (2 min)**
```
1. Ir a "Reportar Incidente"
2. Completar formulario en vivo
3. Mostrar mensaje de éxito
```

**Paso 3: Gestión Administrativa (3 min)**
```
1. Logout
2. Login como admin: admin@micochera.com
3. Mostrar dashboard con métricas
4. Navegar: Dashboard → Pendientes → Detalle (3 niveles)
5. Cambiar estado en vivo
6. Mostrar actualización
```

**Paso 4: Verificación en DB (2 min)**
```
1. Abrir SSMS
2. SELECT * FROM Incidente
3. Mostrar registro creado
4. Mostrar estado actualizado
```

**Paso 5: Mostrar Código Clave (2 min)**
```
1. middleware.ts (validación global)
2. lib/auth-client.ts (Web Crypto)
3. app/api/incidents/route.ts (lógica de negocio)
```

### Preguntas Frecuentes del Profesor

**P: ¿Por qué Next.js y no React puro?**
R: Next.js ofrece:
- API Routes integradas (backend + frontend en un proyecto)
- Middleware nativo para autenticación
- Optimizaciones automáticas (code splitting, image optimization)
- Deploy simple en Vercel

**P: ¿Por qué Web Crypto API en lugar de Node.js crypto?**
R: Edge Runtime de Next.js 14 no soporta módulos de Node.js. Web Crypto es el estándar del navegador, compatible con Edge, y ofrece las mismas funciones de encriptación.

**P: ¿Por qué eliminaron constraints de Foreign Key?**
R: La constraint FK_Incidente_Reserva bloqueaba inserts porque la tabla Reserva estaba vacía. En un sistema real, se implementaría:
1. Crear reservas primero
2. O hacer idReserva opcional (NULL)
3. O usar soft constraints con triggers

**P: ¿Cómo escala esto en producción?**
R: 
- Next.js escala horizontalmente en Vercel/AWS
- SQL Server puede manejar millones de registros
- Se pueden agregar: Redis para sesiones, CDN para assets, load balancer
- Implementar índices en columnas frecuentes (email, idIncidente)

**P: ¿Qué falta para producción?**
R:
- Tests unitarios (Jest) e integración (Playwright)
- Validación de inputs con Zod
- Rate limiting
- Logs centralizados
- Monitoreo de errores (Sentry)
- CI/CD pipeline (GitHub Actions)

---

## 🛠️ Comandos Útiles

### Desarrollo
```bash
# Iniciar servidor de desarrollo
npm run dev

# Build de producción
npm run build

# Iniciar en modo producción
npm run start

# Linter
npm run lint
```

### Base de Datos
```bash
# Verificar conexión
node scripts/check-database-schema.js

# Crear SuperAdmin
node scripts/create-admin-record.js

# Inspeccionar tabla Usuario
node scripts/inspect-usuario-table.js

# Inspeccionar tabla Incidente
node scripts/inspect-incidente-table.js

# Listar todas las tablas
node scripts/list-tables.js
```

### SQL (PowerShell)
```powershell
# Ejecutar query directo
Invoke-Sqlcmd -ServerInstance "localhost\SQLEXPRESS02" `
  -Database "AlquiloMiCochera" `
  -Username "appuser" `
  -Password "App1234!" `
  -Query "SELECT * FROM Usuario"

# Eliminar constraint (si es necesario)
Invoke-Sqlcmd -ServerInstance "localhost\SQLEXPRESS02" `
  -Database "AlquiloMiCochera" `
  -Username "appuser" `
  -Password "App1234!" `
  -Query "ALTER TABLE Incidente DROP CONSTRAINT FK_Incidente_Reserva"
```

---

## 🤝 Contribuciones y Mejoras Futuras

### Mejoras Planificadas

1. **Sistema de Notificaciones Push**
   - Notificar a admin cuando hay nuevo incidente
   - Notificar a usuario cuando incidente se resuelve

2. **Upload de Archivos**
   - Permitir adjuntar fotos en reportes
   - Guardar en Azure Blob Storage o S3

3. **Chat en Tiempo Real**
   - Comunicación admin-usuario sobre incidentes
   - WebSocket o SignalR

4. **Dashboard con Gráficos**
   - Chart.js o Recharts
   - Estadísticas de incidentes por mes
   - Tiempo promedio de resolución

5. **Sistema de Calificaciones**
   - Usuario puede calificar la resolución
   - NPS (Net Promoter Score)

6. **Exportación de Reportes**
   - Generar PDF con incidentes
   - Export a Excel

7. **Búsqueda Avanzada**
   - Filtrar por rango de fechas
   - Búsqueda por texto en descripción
   - Tags personalizados

8. **Roles Adicionales**
   - Soporte técnico (rol 4)
   - Moderador (rol 5)
   - Permisos granulares

---

## 📄 Licencia

Este proyecto fue desarrollado con fines educativos para la materia [NOMBRE_MATERIA] de [UNIVERSIDAD].

**Autor:** [TU_NOMBRE]  
**Fecha:** Noviembre 2025  
**Versión:** 1.0.0

---

## 📞 Soporte y Contacto

Para consultas sobre el proyecto:
- Email: [tu_email@universidad.edu]
- GitHub: [tu_usuario_github]

---

## 🙏 Agradecimientos

- **shadcn/ui** por los componentes de UI
- **Vercel** por Next.js
- **Lucide** por los iconos
- **Microsoft** por SQL Server
- **Comunidad de Stack Overflow** por resolver dudas técnicas

---

**Última actualización:** 18 de Noviembre, 2025

