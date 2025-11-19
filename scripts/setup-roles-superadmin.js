const sql = require('mssql');
const bcrypt = require('bcrypt');

const config = {
  server: '127.0.0.1',
  port: 1433,
  database: 'AlquiloMiCochera',
  user: 'appuser',
  password: 'App1234!',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true
  }
};

async function setupRolesAndSuperAdmin() {
  try {
    const pool = await sql.connect(config);
    console.log('\n🔄 CONFIGURANDO SISTEMA DE ROLES Y SUPERADMIN\n');
    
    // 1. Actualizar nombres de roles
    console.log('📝 Paso 1: Actualizando nombres de roles...');
    await pool.request().query(`
      UPDATE Rol SET nombre = 'Administrador', descripcion = 'Acceso total al sistema' WHERE idRol = 1;
      UPDATE Rol SET nombre = 'Propietario', descripcion = 'Puede publicar cocheras' WHERE idRol = 2;
      UPDATE Rol SET nombre = 'Conductor', descripcion = 'Puede reservar cocheras' WHERE idRol = 3;
    `);
    console.log('  ✅ Roles actualizados correctamente\n');
    
    // Verificar roles
    const roles = await pool.request().query('SELECT * FROM Rol');
    console.log('  Roles configurados:');
    roles.recordset.forEach(r => {
      console.log(`    ${r.idRol} - ${r.nombre}: ${r.descripcion}`);
    });
    
    // 2. Verificar si existe el SuperAdmin
    console.log('\n📝 Paso 2: Verificando SuperAdmin...');
    const existingSuperAdmin = await pool.request()
      .input('email', sql.NVarChar, 'admin@micochera.com')
      .query('SELECT * FROM Usuario WHERE email = @email');
    
    if (existingSuperAdmin.recordset.length > 0) {
      console.log('  ⚠️  SuperAdmin ya existe');
      console.log(`    Email: ${existingSuperAdmin.recordset[0].email}`);
      console.log(`    ID: ${existingSuperAdmin.recordset[0].idUsuario}`);
    } else {
      console.log('  🔐 Creando cuenta SuperAdmin...');
      
      // Crear persona para SuperAdmin
      const personaResult = await pool.request()
        .input('nombre', sql.NVarChar, 'Super')
        .input('apellido', sql.NVarChar, 'Administrador')
        .input('dni', sql.NVarChar, '00000000')
        .input('telefono', sql.NVarChar, '0000000000')
        .query(`
          INSERT INTO Persona (nombre, apellido, dni, telefono)
          OUTPUT INSERTED.idPersona
          VALUES (@nombre, @apellido, @dni, @telefono)
        `);
      
      const idPersona = personaResult.recordset[0].idPersona;
      console.log(`    ✅ Persona creada con ID: ${idPersona}`);
      
      // Encriptar contraseña
      const contraseñaHash = await bcrypt.hash('S3rv3rMaster!42090', 10);
      
      // Crear usuario SuperAdmin
      const usuarioResult = await pool.request()
        .input('email', sql.NVarChar, 'admin@micochera.com')
        .input('contraseñaHash', sql.NVarChar, contraseñaHash)
        .input('estadoUsuario', sql.NVarChar, 'Activo')
        .input('idPersona', sql.Int, idPersona)
        .input('idRol', sql.Int, 1) // Rol Administrador
        .query(`
          INSERT INTO Usuario (email, contraseñaHash, estadoUsuario, idPersona, idRol)
          OUTPUT INSERTED.idUsuario
          VALUES (@email, @contraseñaHash, @estadoUsuario, @idPersona, @idRol)
        `);
      
      const idUsuario = usuarioResult.recordset[0].idUsuario;
      console.log(`    ✅ Usuario SuperAdmin creado con ID: ${idUsuario}`);
      console.log(`    📧 Email: admin@micochera.com`);
      console.log(`    🔑 Contraseña: S3rv3rMaster!42090`);
    }
    
    // 3. Verificar tabla PostulacionAdministrador
    console.log('\n📝 Paso 3: Verificando tabla PostulacionAdministrador...');
    const tableExists = await pool.request().query(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'PostulacionAdministrador'
    `);
    
    if (tableExists.recordset[0].count > 0) {
      console.log('  ✅ Tabla PostulacionAdministrador existe');
      
      // Mostrar estructura
      const columns = await pool.request().query(`
        SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'PostulacionAdministrador'
        ORDER BY ORDINAL_POSITION
      `);
      
      console.log('    Columnas:');
      columns.recordset.forEach(col => {
        console.log(`      - ${col.COLUMN_NAME} (${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? '(' + col.CHARACTER_MAXIMUM_LENGTH + ')' : ''})`);
      });
    } else {
      console.log('  ⚠️  Tabla PostulacionAdministrador NO existe. Ejecuta create_postulacion_admin.sql');
    }
    
    console.log('\n✅ CONFIGURACIÓN COMPLETADA\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎯 CREDENCIALES SUPERADMIN:');
    console.log('   Email: admin@micochera.com');
    console.log('   Contraseña: S3rv3rMaster!42090');
    console.log('   Rol: Administrador (ID: 1)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    await pool.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  process.exit(0);
}

setupRolesAndSuperAdmin();
