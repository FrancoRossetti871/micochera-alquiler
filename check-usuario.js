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

async function checkUsuarioTable() {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Usuario' 
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('\n=== Estructura de la tabla Usuario ===\n');
    result.recordset.forEach(col => {
      console.log(`${col.COLUMN_NAME} (${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? '(' + col.CHARACTER_MAXIMUM_LENGTH + ')' : ''}) - ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

checkUsuarioTable();
