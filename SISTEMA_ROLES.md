# 🔐 SISTEMA DE AUTENTICACIÓN CON ROLES - MICOCHERA

## ✅ IMPLEMENTACIÓN COMPLETADA

---

## 📋 1. ROLES DEL SISTEMA

| Rol ID | Nombre        | Descripción                                     |
|--------|---------------|-------------------------------------------------|
| 1      | Administrador | Acceso total al sistema                         |
| 2      | Propietario   | Puede publicar cocheras                         |
| 3      | Conductor     | Puede reservar cocheras                         |

---

## 🔑 2. CREDENCIALES SUPERADMIN

```
📧 Email: admin@micochera.com
🔐 Contraseña: S3rv3rMaster!42090
👤 Rol: Administrador (ID: 1)
⭐ Es SuperAdmin: SÍ
```

### Características del SuperAdmin:
- ✅ Cuenta única e inamovible
- ✅ No puede ser degradada
- ✅ ÚNICO que puede aprobar/rechazar postulaciones de administrador
- ✅ Acceso total al sistema
- ✅ Puede ver todas las postulaciones

---

## 🏗️ 3. ESTRUCTURA DE BASE DE DATOS

### Tabla: Usuario
```sql
- idUsuario (INT, PK)
- email (NVARCHAR(100), UNIQUE)
- contraseñaHash (NVARCHAR(200))
- estadoUsuario (NVARCHAR(30))
- idPersona (INT, FK)
- idRol (INT, FK)
```

### Tabla: Rol
```sql
- idRol (INT, PK)
- nombre (NVARCHAR(50))
- descripcion (NVARCHAR(200))
- estado (INT)
```

### Tabla: PostulacionAdministrador
```sql
- idPostulacion (INT, PK, IDENTITY)
- idUsuario (INT, FK)
- fechaPostulacion (DATETIME)
- cv (VARBINARY(MAX))
- nombreArchivo (NVARCHAR(255))
- tamañoArchivo (INT)
- experiencia (NVARCHAR(500))
- motivacion (NVARCHAR(1000))
- estado (NVARCHAR(20)) -- 'Pendiente', 'Aprobada', 'Rechazada'
- comentarioEvaluador (NVARCHAR(500))
- fechaEvaluacion (DATETIME)
- idEvaluador (INT, FK)
```

---

## 🌐 4. API ENDPOINTS IMPLEMENTADOS

### 4.1. Autenticación

#### GET /api/auth/me
Obtiene información del usuario autenticado.

**Respuesta:**
```json
{
  "success": true,
  "user": {
    "id": "5",
    "email": "admin@micochera.com",
    "rol": "1",
    "rolId": 1,
    "rolNombre": "Administrador",
    "nombre": "Super",
    "apellido": "Administrador",
    "isSuperAdmin": true
  }
}
```

#### POST /api/auth/login
Autentica usuario y establece cookie de sesión.

**Request:**
```json
{
  "email": "admin@micochera.com",
  "password": "S3rv3rMaster!42090"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "user": {
    "id": "5",
    "email": "admin@micochera.com",
    "rol": "1"
  }
}
```

---

### 4.2. Postulación de Administrador

#### POST /api/admin/apply
Permite a usuarios postularse como administradores.

**Requiere:** Usuario autenticado (cualquier rol excepto Administrador)

**Request:**
```json
{
  "experiencia": "Tengo 5 años de experiencia gestionando plataformas...",
  "motivacion": "Me gustaría contribuir al crecimiento...",
  "cv": "BASE64_ENCODED_PDF",
  "nombreArchivo": "cv.pdf",
  "tamañoArchivo": 204800,
  "email": "usuario@email.com",
  "password": "su_contraseña"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Postulación enviada exitosamente",
  "postulacion": {
    "id": 1,
    "estado": "Pendiente"
  }
}
```

---

### 4.3. Gestión de Postulaciones (SOLO SUPERADMIN)

#### GET /api/admin/applications
Lista todas las postulaciones.

**Requiere:** SuperAdmin (admin@micochera.com)

**Query params:**
- `estado` (opcional): Pendiente | Aprobada | Rechazada
- `limit` (opcional): número de resultados (default: 50)
- `offset` (opcional): offset para paginación (default: 0)

**Response:**
```json
{
  "success": true,
  "applications": [
    {
      "idPostulacion": 1,
      "idUsuario": 1005,
      "nombreUsuario": "Franco",
      "apellidoUsuario": "Rossetti",
      "emailUsuario": "franrossetticolon@gmail.com",
      "fechaPostulacion": "2025-11-17T10:30:00",
      "experiencia": "...",
      "motivacion": "...",
      "estado": "Pendiente",
      "nombreArchivo": "cv.pdf",
      "tamañoArchivo": 204800
    }
  ],
  "total": 1
}
```

#### POST /api/admin/applications/[id]/approve
Aprueba una postulación y convierte al usuario en Administrador.

**Requiere:** SOLO SuperAdmin

**Request:**
```json
{
  "comentario": "Postulación aprobada. Bienvenido al equipo."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Postulación aprobada. El usuario ahora es Administrador."
}
```

**Acción:** Cambia el `idRol` del usuario de 2 o 3 a 1 (Administrador).

#### POST /api/admin/applications/[id]/reject
Rechaza una postulación.

**Requiere:** SOLO SuperAdmin

**Request:**
```json
{
  "comentario": "No cumple con los requisitos de experiencia mínima."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Postulación rechazada"
}
```

#### GET /api/admin/applications/[id]/cv
Descarga el CV de una postulación.

**Requiere:** Administrador

**Response:** Archivo PDF del CV

---

## 🛡️ 5. MIDDLEWARE Y PROTECCIÓN DE RUTAS

### Rutas Públicas
- `/` - Home
- `/app` - Aplicación móvil (con login)
- `/mobile` - Vista móvil
- `/api/auth/*` - Endpoints de autenticación

### Rutas Protegidas (Requieren Autenticación)
- `/views/dashboard`
- `/views/garages`
- `/views/users`

### Rutas de SOLO ADMINISTRADOR (Rol 1)
- `/views/admin/*` - Panel administrativo
- `/api/admin/applications` - Ver postulaciones

### Rutas de SOLO SUPERADMIN
- `/api/admin/applications/[id]/approve` - Aprobar postulaciones
- `/api/admin/applications/[id]/reject` - Rechazar postulaciones

### Lógica del Middleware

```typescript
// Verificar si es SuperAdmin
const isSuperAdmin = userEmail === "admin@micochera.com" && userRol === 1

// Para aprobar/rechazar
if (!isSuperAdmin) {
  return 403 // Forbidden
}

// Para ver panel admin
if (userRol !== 1) {
  return redirect("/app?error=forbidden")
}
```

---

## 📱 6. FLUJO DE POSTULACIÓN

### Paso 1: Usuario se postula
1. Usuario con rol Propietario (2) o Conductor (3) entra a la app
2. Navega a la pantalla "Postularme como Administrador"
3. Completa el formulario:
   - Experiencia previa (mín. 50 caracteres)
   - Motivación (mín. 30 caracteres)
   - Carga CV en PDF (opcional)
   - Confirma con email y contraseña
4. Sistema crea registro en `PostulacionAdministrador` con estado "Pendiente"

### Paso 2: SuperAdmin revisa
1. SuperAdmin ingresa con `admin@micochera.com`
2. Accede al panel de postulaciones en `/views/admin/postulaciones`
3. Ve lista de postulaciones pendientes
4. Hace clic en una postulación para ver detalles completos
5. Puede descargar el CV

### Paso 3: SuperAdmin aprueba o rechaza
**Si aprueba:**
- Estado cambia a "Aprobada"
- El `idRol` del usuario cambia de 2 o 3 a 1
- Usuario ahora es Administrador
- Puede acceder a `/views/admin/*`

**Si rechaza:**
- Estado cambia a "Rechazada"
- Usuario mantiene su rol actual
- Puede ver el motivo del rechazo

---

## 🚫 7. RESTRICCIONES IMPLEMENTADAS

### Usuario Común (rol 2 o 3):
- ❌ NO puede ver `/views/admin/*`
- ❌ NO puede acceder a `/api/admin/applications`
- ❌ NO puede aprobar solicitudes
- ✅ PUEDE postularse como administrador
- ✅ PUEDE usar todas las funciones normales

### Administrador Normal (rol 1, NO SuperAdmin):
- ✅ PUEDE acceder al panel de administración
- ✅ PUEDE gestionar usuarios, cocheras, etc.
- ✅ PUEDE ver lista de postulaciones
- ❌ NO PUEDE aprobar postulaciones
- ❌ NO PUEDE rechazar postulaciones
- ❌ NO PUEDE degradar al SuperAdmin

### SuperAdmin (admin@micochera.com):
- ✅ PUEDE hacer TODO
- ✅ PUEDE aprobar postulaciones
- ✅ PUEDE rechazar postulaciones
- ✅ PUEDE gestionar todos los usuarios
- ✅ Es el ÚNICO que puede crear nuevos administradores

### Registro:
- ❌ Nadie puede registrarse directamente como Administrador
- ✅ Solo se permite registro como Propietario o Conductor
- ✅ Para ser Administrador: postulación → aprobación del SuperAdmin

---

## 🧪 8. PRUEBAS Y VALIDACIÓN

### Test 1: Login como SuperAdmin
```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@micochera.com",
  "password": "S3rv3rMaster!42090"
}

# Expected: 200 OK con user.isSuperAdmin = true
```

### Test 2: Verificar sesión SuperAdmin
```bash
GET http://localhost:3000/api/auth/me
Cookie: auth_token=...

# Expected: user.isSuperAdmin = true, user.rolNombre = "Administrador"
```

### Test 3: Usuario normal intenta aprobar postulación
```bash
POST http://localhost:3000/api/admin/applications/1/approve
Cookie: auth_token=... (usuario no SuperAdmin)

# Expected: 403 Forbidden
```

### Test 4: SuperAdmin aprueba postulación
```bash
POST http://localhost:3000/api/admin/applications/1/approve
Cookie: auth_token=... (SuperAdmin)
Content-Type: application/json

{
  "comentario": "Aprobado"
}

# Expected: 200 OK, usuario cambia a rol 1
```

---

## 📜 9. SCRIPTS DE CONFIGURACIÓN

### Configurar roles y SuperAdmin
```bash
node scripts/setup-roles-superadmin.js
```

**Resultado:**
- ✅ Actualiza nombres de roles (Administrador, Propietario, Conductor)
- ✅ Crea cuenta SuperAdmin si no existe
- ✅ Verifica tabla PostulacionAdministrador

### Actualizar contraseña SuperAdmin
```bash
node scripts/update-superadmin-password.js
```

**Resultado:**
- ✅ Actualiza contraseña a `S3rv3rMaster!42090`
- ✅ Verifica que el usuario exista

---

## 🎯 10. PRÓXIMOS PASOS PENDIENTES

- [ ] Crear vista UI para panel de postulaciones (frontend)
- [ ] Agregar notificaciones al usuario cuando su postulación es evaluada
- [ ] Implementar modo "Admin" y "Usuario" para alternar vista
- [ ] Agregar logs de auditoría para cambios de roles
- [ ] Agregar sistema de permisos granular (opcional)

---

## 📝 11. NOTAS IMPORTANTES

1. **SuperAdmin no puede ser degradado:** La lógica del sistema previene que el rol del SuperAdmin sea modificado.

2. **Sesiones con cookie httpOnly:** Las sesiones se manejan con cookies seguras que no pueden ser accedidas desde JavaScript del cliente.

3. **Contraseñas encriptadas:** Todas las contraseñas se almacenan con bcrypt (10 rounds).

4. **Validación de identidad:** Al postularse, el usuario debe confirmar con su email y contraseña actual.

5. **CV opcional:** Los usuarios pueden postularse sin CV, pero es recomendable incluirlo.

6. **Un SuperAdmin:** Solo existe una cuenta SuperAdmin. Otros administradores no tienen permisos para gestionar postulaciones.

---

## ✅ RESUMEN DE IMPLEMENTACIÓN

### Backend ✅
- [x] Tabla Usuario con idRol
- [x] Tabla Rol con 3 roles
- [x] Tabla PostulacionAdministrador
- [x] SuperAdmin creado (admin@micochera.com)
- [x] API /auth/me con isSuperAdmin
- [x] API /admin/apply
- [x] API /admin/applications (GET)
- [x] API /admin/applications/[id]/approve
- [x] API /admin/applications/[id]/reject
- [x] API /admin/applications/[id]/cv
- [x] Middleware protegiendo rutas

### Frontend (Pendiente)
- [ ] Pantalla de postulación (conectar con API)
- [ ] Panel de revisión de postulaciones para SuperAdmin
- [ ] Botón alternar modo Admin/Usuario
- [ ] Indicador visual de rol actual

---

## 🔗 RECURSOS

- **Documentación de Roles:** ROLES.md
- **Casos de uso:** CASOS_DE_USO.md
- **Autenticación:** AUTENTICACION.md
- **Base de datos:** database/schema.sql

---

**Última actualización:** 17 de noviembre de 2025
**Versión:** 1.0.0
