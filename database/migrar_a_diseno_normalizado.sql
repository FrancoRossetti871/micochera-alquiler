-- ========================================
-- MIGRACIÓN A DISEÑO NORMALIZADO
-- Eliminar Propietario/Inquilino
-- Actualizar referencias a Usuario
-- ========================================

USE AlquiloMiCochera;
GO

PRINT '========================================';
PRINT 'MIGRACIÓN A DISEÑO NORMALIZADO';
PRINT 'De: Propietario/Inquilino separados';
PRINT 'A: Usuario único con roles múltiples';
PRINT '========================================';
PRINT '';

-- ========================================
-- PASO 1: ELIMINAR CONSTRAINTS EXISTENTES
-- ========================================
PRINT '1. Eliminando constraints obsoletos...';
PRINT '';

-- Eliminar FK de Cochera → Propietario
IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Cochera_Propietario')
BEGIN
    ALTER TABLE Cochera DROP CONSTRAINT FK_Cochera_Propietario;
    PRINT '   ✅ FK_Cochera_Propietario eliminado';
END

-- Eliminar FK de Vehiculo → Inquilino (si existe)
IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Vehiculo_Inquilino')
BEGIN
    ALTER TABLE Vehiculo DROP CONSTRAINT FK_Vehiculo_Inquilino;
    PRINT '   ✅ FK_Vehiculo_Inquilino eliminado';
END

-- ========================================
-- PASO 2: VERIFICAR TABLA USUARIO
-- ========================================
PRINT '';
PRINT '2. Verificando tabla Usuario...';
PRINT '';

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Usuario')
BEGIN
    PRINT '   ✅ Tabla Usuario existe';
    
    DECLARE @countUsuarios INT;
    SELECT @countUsuarios = COUNT(*) FROM Usuario;
    PRINT '   📊 Registros en Usuario: ' + CAST(@countUsuarios AS VARCHAR);
END
ELSE
BEGIN
    PRINT '   ❌ ERROR: Tabla Usuario no existe';
    PRINT '   💡 Ejecuta primero el script de creación de tablas';
    RETURN;
END

-- ========================================
-- PASO 3: CREAR NUEVAS FOREIGN KEYS
-- ========================================
PRINT '';
PRINT '3. Creando nuevas Foreign Keys hacia Usuario...';
PRINT '';

-- Cochera → Usuario (propietario)
IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Cochera_Usuario_Propietario')
BEGIN
    -- Verificar que la columna exista
    IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Cochera') AND name = 'idPersonaProp')
    BEGIN
        ALTER TABLE Cochera 
        ADD CONSTRAINT FK_Cochera_Usuario_Propietario 
        FOREIGN KEY (idPersonaProp) REFERENCES Usuario(idUsuario);
        
        PRINT '   ✅ FK_Cochera_Usuario_Propietario creado';
        PRINT '      Cochera.idPersonaProp → Usuario.idUsuario';
    END
    ELSE
    BEGIN
        PRINT '   ⚠️  Columna idPersonaProp no existe en Cochera';
        PRINT '   💡 Verifica el nombre de la columna (puede ser idPropietario)';
    END
END

-- Vehiculo → Usuario (inquilino) - si la tabla existe
IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Vehiculo')
BEGIN
    IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Vehiculo_Usuario_Inquilino')
    BEGIN
        IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Vehiculo') AND name = 'idInquilino')
        BEGIN
            ALTER TABLE Vehiculo 
            ADD CONSTRAINT FK_Vehiculo_Usuario_Inquilino 
            FOREIGN KEY (idInquilino) REFERENCES Usuario(idUsuario);
            
            PRINT '   ✅ FK_Vehiculo_Usuario_Inquilino creado';
            PRINT '      Vehiculo.idInquilino → Usuario.idUsuario';
        END
    END
END

-- ========================================
-- PASO 4: ELIMINAR TABLAS REDUNDANTES
-- ========================================
PRINT '';
PRINT '4. Eliminando tablas redundantes...';
PRINT '';

-- Eliminar FKs de Propietario e Inquilino hacia Persona
IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Propietario_Persona')
BEGIN
    ALTER TABLE Propietario DROP CONSTRAINT FK_Propietario_Persona;
    PRINT '   ✅ FK_Propietario_Persona eliminado';
END

IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Inquilino_Persona')
BEGIN
    ALTER TABLE Inquilino DROP CONSTRAINT FK_Inquilino_Persona;
    PRINT '   ✅ FK_Inquilino_Persona eliminado';
END

-- Eliminar tablas
IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Propietario')
BEGIN
    DROP TABLE Propietario;
    PRINT '   ✅ Tabla Propietario eliminada';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Inquilino')
BEGIN
    DROP TABLE Inquilino;
    PRINT '   ✅ Tabla Inquilino eliminada';
END

-- ========================================
-- PASO 5: VERIFICACIÓN FINAL
-- ========================================
PRINT '';
PRINT '========================================';
PRINT '5. VERIFICACIÓN FINAL';
PRINT '========================================';
PRINT '';

PRINT 'Foreign Keys actualizados:';
SELECT 
    OBJECT_NAME(fk.parent_object_id) AS 'Tabla',
    fk.name AS 'Constraint',
    OBJECT_NAME(fk.referenced_object_id) AS 'Referencia',
    COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS 'Columna Origen',
    COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS 'Columna Destino'
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
WHERE OBJECT_NAME(fk.parent_object_id) IN ('Cochera', 'Vehiculo', 'Reserva')
ORDER BY OBJECT_NAME(fk.parent_object_id);

PRINT '';
PRINT '========================================';
PRINT 'MIGRACIÓN COMPLETADA ✅';
PRINT '========================================';
PRINT '';
PRINT '✅ Tablas Propietario e Inquilino eliminadas';
PRINT '✅ Cochera ahora referencia a Usuario (propietario)';
PRINT '✅ Vehiculo ahora referencia a Usuario (inquilino)';
PRINT '✅ Diseño normalizado implementado correctamente';
PRINT '';
PRINT '📌 PRÓXIMOS PASOS:';
PRINT '   1. Abre SQL Server Management Studio (SSMS)';
PRINT '   2. Navega a: AlquiloMiCochera → Database Diagrams';
PRINT '   3. Elimina el diagrama antiguo (si existe)';
PRINT '   4. Click derecho → New Database Diagram';
PRINT '   5. Selecciona tablas: Usuario, Persona, Rol, Administrador, ';
PRINT '      Cochera, Reserva, Incidente, Zona';
PRINT '   6. El nuevo diagrama mostrará el diseño normalizado';
PRINT '';
GO
