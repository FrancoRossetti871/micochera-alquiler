const sql = require('mssql');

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

async function getUsuarios() {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request().query(`
      SELECT 
        u.idUsuario,
        u.email,
        u.estadoUsuario,
        r.nombreRol,
        p.nombre,
        p.apellido,
        p.dni,
        p.telefono
      FROM Usuario u
      INNER JOIN Persona p ON u.idPersona = p.idPersona
      INNER JOIN Rol r ON u.idRol = r.idRol
      ORDER BY u.idUsuario
    `);
    
    console.log('\n=== Usuarios Registrados ===\n');
    result.recordset.forEach(user => {
      console.log(`ID: ${user.idUsuario}`);
      console.log(`  Nombre: ${user.nombre} ${user.apellido}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  DNI: ${user.dni}`);
      console.log(`  Teléfono: ${user.telefono || 'N/A'}`);
      console.log(`  Rol: ${user.nombreRol}`);
      console.log(`  Estado: ${user.estadoUsuario}`);
      console.log('---');
    });
    
    console.log(`Total: ${result.recordset.length} usuario(s)\n`);
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

getUsuarios();
