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

async function updateSuperAdminPassword() {
  try {
    const pool = await sql.connect(config);
    console.log('\n🔐 ACTUALIZANDO CONTRASEÑA DEL SUPERADMIN\n');
    
    const nuevaContraseña = 'S3rv3rMaster!42090';
    const contraseñaHash = await bcrypt.hash(nuevaContraseña, 10);
    
    const result = await pool.request()
      .input('email', sql.NVarChar, 'admin@micochera.com')
      .input('contraseñaHash', sql.NVarChar, contraseñaHash)
      .query(`
        UPDATE Usuario 
        SET contraseñaHash = @contraseñaHash
        WHERE email = @email
      `);
    
    if (result.rowsAffected[0] > 0) {
      console.log('✅ Contraseña actualizada exitosamente\n');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🎯 CREDENCIALES SUPERADMIN ACTUALIZADAS:');
      console.log('   Email: admin@micochera.com');
      console.log('   Contraseña: S3rv3rMaster!42090');
      console.log('   Rol: Administrador (SuperAdmin)');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    } else {
      console.log('⚠️  No se encontró el usuario SuperAdmin');
    }
    
    await pool.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  process.exit(0);
}

updateSuperAdminPassword();
