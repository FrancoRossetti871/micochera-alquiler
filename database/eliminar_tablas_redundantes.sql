-- ========================================
-- ELIMINAR TABLAS REDUNDANTES
-- Propietario e Inquilino (diseño antiguo)
-- ========================================

USE AlquiloMiCochera;
GO

PRINT '========================================';
PRINT 'ELIMINANDO TABLAS REDUNDANTES';
PRINT '========================================';
PRINT '';

-- ========================================
-- VERIFICAR DEPENDENCIAS
-- ========================================
PRINT '1. Verificando dependencias de Propietario...';

IF EXISTS (
    SELECT * FROM sys.foreign_keys 
    WHERE referenced_object_id = OBJECT_ID('Propietario')
)
BEGIN
    PRINT '   ⚠️  ATENCIÓN: Existen Foreign Keys que referencian a Propietario:';
    
    SELECT 
        OBJECT_NAME(fk.parent_object_id) AS 'Tabla que referencia',
        fk.name AS 'Constraint'
    FROM sys.foreign_keys fk
    WHERE fk.referenced_object_id = OBJECT_ID('Propietario');
    
    PRINT '';
    PRINT '   💡 Estas constraints deben eliminarse primero.';
    PRINT '';
END
ELSE
BEGIN
    PRINT '   ✅ No hay Foreign Keys que referencien a Propietario';
END

PRINT '';
PRINT '2. Verificando dependencias de Inquilino...';

IF EXISTS (
    SELECT * FROM sys.foreign_keys 
    WHERE referenced_object_id = OBJECT_ID('Inquilino')
)
BEGIN
    PRINT '   ⚠️  ATENCIÓN: Existen Foreign Keys que referencian a Inquilino:';
    
    SELECT 
        OBJECT_NAME(fk.parent_object_id) AS 'Tabla que referencia',
        fk.name AS 'Constraint'
    FROM sys.foreign_keys fk
    WHERE fk.referenced_object_id = OBJECT_ID('Inquilino');
    
    PRINT '';
    PRINT '   💡 Estas constraints deben eliminarse primero.';
    PRINT '';
END
ELSE
BEGIN
    PRINT '   ✅ No hay Foreign Keys que referencien a Inquilino';
END

-- ========================================
-- VERIFICAR DATOS EXISTENTES
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '3. Verificando datos en tablas a eliminar...';
PRINT '========================================';
PRINT '';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Propietario')
BEGIN
    DECLARE @countPropietario INT;
    SELECT @countPropietario = COUNT(*) FROM Propietario;
    
    IF @countPropietario > 0
        PRINT '   ⚠️  Tabla Propietario contiene ' + CAST(@countPropietario AS VARCHAR) + ' registros';
    ELSE
        PRINT '   ✅ Tabla Propietario está vacía';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Inquilino')
BEGIN
    DECLARE @countInquilino INT;
    SELECT @countInquilino = COUNT(*) FROM Inquilino;
    
    IF @countInquilino > 0
        PRINT '   ⚠️  Tabla Inquilino contiene ' + CAST(@countInquilino AS VARCHAR) + ' registros';
    ELSE
        PRINT '   ✅ Tabla Inquilino está vacía';
END

-- ========================================
-- ELIMINAR FOREIGN KEYS QUE REFERENCIAN
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '4. Eliminando constraints que referencian tablas obsoletas...';
PRINT '========================================';
PRINT '';

-- Eliminar FKs que referencian a Propietario
DECLARE @sql NVARCHAR(MAX);

DECLARE fk_cursor CURSOR FOR
SELECT 'ALTER TABLE ' + OBJECT_NAME(fk.parent_object_id) + 
       ' DROP CONSTRAINT ' + fk.name
FROM sys.foreign_keys fk
WHERE fk.referenced_object_id IN (OBJECT_ID('Propietario'), OBJECT_ID('Inquilino'));

OPEN fk_cursor;
FETCH NEXT FROM fk_cursor INTO @sql;

WHILE @@FETCH_STATUS = 0
BEGIN
    PRINT '   Ejecutando: ' + @sql;
    EXEC sp_executesql @sql;
    PRINT '   ✅ Constraint eliminado';
    FETCH NEXT FROM fk_cursor INTO @sql;
END

CLOSE fk_cursor;
DEALLOCATE fk_cursor;

-- ========================================
-- ELIMINAR TABLAS
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '5. Eliminando tablas redundantes...';
PRINT '========================================';
PRINT '';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Propietario')
BEGIN
    DROP TABLE Propietario;
    PRINT '   ✅ Tabla Propietario eliminada';
END
ELSE
    PRINT '   ⚠️  Tabla Propietario no existe';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Inquilino')
BEGIN
    DROP TABLE Inquilino;
    PRINT '   ✅ Tabla Inquilino eliminada';
END
ELSE
    PRINT '   ⚠️  Tabla Inquilino no existe';

-- ========================================
-- VERIFICACIÓN FINAL
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '6. VERIFICACIÓN FINAL';
PRINT '========================================';
PRINT '';

PRINT 'Tablas que permanecen en la base de datos:';
SELECT 
    name AS 'Tabla',
    create_date AS 'Fecha Creación'
FROM sys.tables
WHERE name IN ('Usuario', 'Persona', 'Rol', 'Administrador', 'Cochera', 'Reserva', 'Incidente', 'Zona')
ORDER BY name;

PRINT '';
PRINT '========================================';
PRINT 'LIMPIEZA COMPLETADA ✅';
PRINT '========================================';
PRINT '';
PRINT '✅ Tablas redundantes Propietario e Inquilino eliminadas';
PRINT '✅ Diseño normalizado con tabla Usuario única';
PRINT '';
PRINT '💡 PRÓXIMO PASO:';
PRINT '   1. Abre SQL Server Management Studio';
PRINT '   2. Navega a Database Diagrams';
PRINT '   3. Elimina el diagrama antiguo';
PRINT '   4. Crea nuevo diagrama con: Usuario, Persona, Rol, Administrador, Cochera, Reserva, Incidente, Zona';
PRINT '   5. El nuevo diagrama mostrará el diseño normalizado correcto';
PRINT '';
GO
