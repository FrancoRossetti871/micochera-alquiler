const sql = require('mssql');
const bcrypt = require('bcrypt');

const config = {
  server: 'LAPTOP-J5UHCACT\\SQLEXPRESS02',
  database: 'AlquiloMiCochera',
  user: 'appuser',
  password: 'App1234!',
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

async function checkUser() {
  try {
    const pool = await sql.connect(config);
    
    // Buscar el usuario
    const result = await pool.request()
      .input('email', sql.VarChar, 'franrossetticolon@icloud.com')
      .query(`
        SELECT u.idUsuario, u.email, u.contraseñaHash, p.nombre, p.apellido
        FROM Usuario u
        INNER JOIN Persona p ON u.idPersona = p.idPersona
        WHERE u.email = @email
      `);
    
    if (result.recordset.length === 0) {
      console.log('\n Usuario NO ENCONTRADO con ese email\n');
    } else {
      const user = result.recordset[0];
      console.log('\n Usuario encontrado:');
      console.log(`  ID: ${user.idUsuario}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Nombre: ${user.nombre} ${user.apellido}`);
      console.log(`  Hash: ${user.contraseñaHash.substring(0, 20)}...`);
      
      // Probar la contraseña
      const isValid = await bcrypt.compare('trap', user.contraseñaHash);
      console.log(`\n  Contraseña "trap" es ${isValid ? ' CORRECTA' : ' INCORRECTA'}\n`);
    }
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

checkUser();
