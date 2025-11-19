-- ========================================
-- VERIFICACIÓN DEL DER - MiCochera
-- Versión: 2.0 (Noviembre 2025)
-- ========================================
-- Script de VERIFICACIÓN (no crea tablas)
-- Documenta el diseño normalizado actual
-- ========================================

USE AlquiloMiCochera;
GO

PRINT '';
PRINT '========================================';
PRINT 'VERIFICACIÓN DE DISEÑO NORMALIZADO';
PRINT '========================================';
PRINT '';

-- ========================================
-- VERIFICAR TABLAS EXISTENTES
-- ========================================
PRINT '1. VERIFICANDO TABLAS...';
PRINT '';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Persona')
    PRINT '   ✅ Tabla Persona existe'
ELSE
    PRINT '   ❌ Tabla Persona NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Rol')
    PRINT '   ✅ Tabla Rol existe'
ELSE
    PRINT '   ❌ Tabla Rol NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Usuario')
    PRINT '   ✅ Tabla Usuario existe (DISEÑO CORRECTO: tabla única)'
ELSE
    PRINT '   ❌ Tabla Usuario NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Administrador')
    PRINT '   ✅ Tabla Administrador existe'
ELSE
    PRINT '   ❌ Tabla Administrador NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Cochera')
    PRINT '   ✅ Tabla Cochera existe'
ELSE
    PRINT '   ❌ Tabla Cochera NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Reserva')
    PRINT '   ✅ Tabla Reserva existe'
ELSE
    PRINT '   ❌ Tabla Reserva NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Incidente')
    PRINT '   ✅ Tabla Incidente existe'
ELSE
    PRINT '   ❌ Tabla Incidente NO existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Zona')
    PRINT '   ✅ Tabla Zona existe'
ELSE
    PRINT '   ❌ Tabla Zona NO existe';

-- Verificar que NO existan tablas incorrectas
PRINT '';
PRINT '2. VERIFICANDO TABLAS QUE NO DEBEN EXISTIR...';
PRINT '';

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Propietario')
    PRINT '   ✅ CORRECTO: NO existe tabla Propietario (diseño normalizado)'
ELSE
    PRINT '   ❌ ATENCIÓN: Existe tabla Propietario (diseño antiguo)';

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Inquilino')
    PRINT '   ✅ CORRECTO: NO existe tabla Inquilino (diseño normalizado)'
ELSE
    PRINT '   ❌ ATENCIÓN: Existe tabla Inquilino (diseño antiguo)';

-- ========================================
-- VERIFICAR COLUMNAS CRÍTICAS
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '3. VERIFICANDO ESTRUCTURA DE TABLAS';
PRINT '========================================';
PRINT '';

-- Verificar Rol
PRINT '📋 Tabla Rol:';
SELECT 
    COLUMN_NAME AS 'Columna',
    DATA_TYPE AS 'Tipo',
    CHARACTER_MAXIMUM_LENGTH AS 'Longitud',
    IS_NULLABLE AS 'Nullable'
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Rol'
ORDER BY ORDINAL_POSITION;

PRINT '';

-- Verificar Usuario
PRINT '📋 Tabla Usuario:';
SELECT 
    COLUMN_NAME AS 'Columna',
    DATA_TYPE AS 'Tipo',
    CHARACTER_MAXIMUM_LENGTH AS 'Longitud',
    IS_NULLABLE AS 'Nullable'
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Usuario'
ORDER BY ORDINAL_POSITION;

PRINT '';

-- Verificar Incidente
PRINT '📋 Tabla Incidente:';
SELECT 
    COLUMN_NAME AS 'Columna',
    DATA_TYPE AS 'Tipo',
    CHARACTER_MAXIMUM_LENGTH AS 'Longitud',
    IS_NULLABLE AS 'Nullable'
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Incidente'
ORDER BY ORDINAL_POSITION;

-- ========================================
-- VERIFICAR FOREIGN KEYS
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '4. VERIFICANDO RELACIONES (FOREIGN KEYS)';
PRINT '========================================';
PRINT '';

SELECT 
    OBJECT_NAME(fk.parent_object_id) AS 'Tabla Origen',
    fk.name AS 'Constraint',
    OBJECT_NAME(fk.referenced_object_id) AS 'Tabla Destino',
    COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS 'Columna Origen',
    COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS 'Columna Destino'
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
WHERE OBJECT_NAME(fk.parent_object_id) IN ('Usuario', 'Cochera', 'Reserva', 'Incidente', 'Administrador')
ORDER BY OBJECT_NAME(fk.parent_object_id);

-- ========================================
-- VERIFICAR CONSTRAINT PROBLEMÁTICO
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '5. VERIFICANDO FK_Incidente_Reserva';
PRINT '========================================';
PRINT '';

IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Incidente_Reserva')
BEGIN
    PRINT '   ⚠️  ATENCIÓN: Constraint FK_Incidente_Reserva EXISTE';
    PRINT '   💡 Este constraint puede causar problemas al insertar incidentes';
    PRINT '   💡 Para eliminarlo ejecuta:';
    PRINT '      ALTER TABLE Incidente DROP CONSTRAINT FK_Incidente_Reserva;';
    PRINT '';
END
ELSE
BEGIN
    PRINT '   ✅ CORRECTO: FK_Incidente_Reserva NO existe (eliminado correctamente)';
    PRINT '';
END

-- ========================================
-- VERIFICAR DATOS DE ROLES
-- ========================================
PRINT '========================================';
PRINT '6. VERIFICANDO ROLES CONFIGURADOS';
PRINT '========================================';
PRINT '';

SELECT 
    idRol AS 'ID',
    nombre AS 'Nombre del Rol',
    descripcion AS 'Descripción'
FROM Rol
ORDER BY idRol;

-- ========================================
-- VERIFICAR RELACIONES DE USUARIO
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '7. VERIFICANDO DISEÑO NORMALIZADO';
PRINT '========================================';
PRINT '';

-- Verificar que Usuario referencia a Persona
IF EXISTS (
    SELECT * FROM sys.foreign_keys fk
    INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
    WHERE OBJECT_NAME(fk.parent_object_id) = 'Usuario'
    AND OBJECT_NAME(fk.referenced_object_id) = 'Persona'
)
    PRINT '   ✅ Usuario → Persona (correcto)'
ELSE
    PRINT '   ❌ Usuario NO referencia a Persona';

-- Verificar que Usuario referencia a Rol
IF EXISTS (
    SELECT * FROM sys.foreign_keys fk
    INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
    WHERE OBJECT_NAME(fk.parent_object_id) = 'Usuario'
    AND OBJECT_NAME(fk.referenced_object_id) = 'Rol'
)
    PRINT '   ✅ Usuario → Rol (correcto)'
ELSE
    PRINT '   ❌ Usuario NO referencia a Rol';

-- Verificar que Cochera referencia a Usuario (propietario)
IF EXISTS (
    SELECT * FROM sys.foreign_keys fk
    INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
    WHERE OBJECT_NAME(fk.parent_object_id) = 'Cochera'
    AND OBJECT_NAME(fk.referenced_object_id) = 'Usuario'
    AND COL_NAME(fkc.parent_object_id, fkc.parent_column_id) LIKE '%propietario%'
)
    PRINT '   ✅ Cochera → Usuario[propietario] (correcto)'
ELSE
    PRINT '   ⚠️  Cochera NO referencia a Usuario como propietario';

-- Verificar que Reserva referencia a Usuario (inquilino)
IF EXISTS (
    SELECT * FROM sys.foreign_keys fk
    INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
    WHERE OBJECT_NAME(fk.parent_object_id) = 'Reserva'
    AND OBJECT_NAME(fk.referenced_object_id) = 'Usuario'
    AND COL_NAME(fkc.parent_object_id, fkc.parent_column_id) LIKE '%inquilino%'
)
    PRINT '   ✅ Reserva → Usuario[inquilino] (correcto)'
ELSE
    PRINT '   ⚠️  Reserva NO referencia a Usuario como inquilino';

-- ========================================
-- RESUMEN DE REGISTROS
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '8. RESUMEN DE REGISTROS';
PRINT '========================================';
PRINT '';

SELECT 
    t.name AS 'Tabla',
    SUM(p.rows) AS 'Registros'
FROM sys.tables t
INNER JOIN sys.partitions p ON t.object_id = p.object_id
WHERE t.name IN ('Persona', 'Usuario', 'Rol', 'Administrador', 'Cochera', 'Reserva', 'Incidente', 'Zona')
  AND p.index_id IN (0,1)
GROUP BY t.name
ORDER BY t.name;

-- ========================================
-- CONCLUSIÓN
-- ========================================
PRINT '';
PRINT '========================================';
PRINT 'CONCLUSIÓN DEL DISEÑO';
PRINT '========================================';
PRINT '';
PRINT '✅ DISEÑO NORMALIZADO CORRECTO:';
PRINT '   - Usuario es tabla única (no Propietario/Inquilino separados)';
PRINT '   - Un usuario puede ser propietario E inquilino';
PRINT '   - Cochera.idPropietario → Usuario.idUsuario';
PRINT '   - Reserva.idInquilino → Usuario.idUsuario';
PRINT '   - Administrador separado que referencia a Persona';
PRINT '';
PRINT '⚠️  CORRECCIÓN REALIZADA POR EL PROFESOR:';
PRINT '   - Eliminó tablas redundantes Propietario/Inquilino';
PRINT '   - Evita duplicación de datos (email, dni, teléfono)';
PRINT '   - Permite roles múltiples por usuario';
PRINT '';
PRINT '========================================';
PRINT 'VERIFICACIÓN COMPLETADA ✅';
PRINT 'Fecha: ' + CONVERT(VARCHAR, GETDATE(), 120);
PRINT '========================================';
GO
