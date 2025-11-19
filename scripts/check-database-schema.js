const sql = require('mssql');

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

async function checkSchema() {
  try {
    const pool = await sql.connect(config);
    
    console.log('\n=== TABLAS EXISTENTES ===\n');
    const tables = await pool.request().query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `);
    tables.recordset.forEach(t => console.log(`  📋 ${t.TABLE_NAME}`));
    
    console.log('\n=== ESTRUCTURA TABLA Usuario ===\n');
    const usuarioColumns = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Usuario' 
      ORDER BY ORDINAL_POSITION
    `);
    
    if (usuarioColumns.recordset.length > 0) {
      usuarioColumns.recordset.forEach(col => {
        console.log(`  ${col.COLUMN_NAME} (${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? '(' + col.CHARACTER_MAXIMUM_LENGTH + ')' : ''}) - ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
    } else {
      console.log('  ⚠️  Tabla Usuario no existe');
    }
    
    console.log('\n=== ESTRUCTURA TABLA Rol ===\n');
    const rolColumns = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Rol' 
      ORDER BY ORDINAL_POSITION
    `);
    
    if (rolColumns.recordset.length > 0) {
      rolColumns.recordset.forEach(col => {
        console.log(`  ${col.COLUMN_NAME} (${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? '(' + col.CHARACTER_MAXIMUM_LENGTH + ')' : ''}) - ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
      
      // Mostrar datos de roles
      const roles = await pool.request().query('SELECT * FROM Rol');
      console.log('\n  Roles actuales:');
      roles.recordset.forEach(r => {
        console.log(`    ${r.idRol} - ${r.nombreRol}`);
      });
    } else {
      console.log('  ⚠️  Tabla Rol no existe');
    }
    
    console.log('\n=== ESTRUCTURA TABLA Persona ===\n');
    const personaColumns = await pool.request().query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Persona' 
      ORDER BY ORDINAL_POSITION
    `);
    
    if (personaColumns.recordset.length > 0) {
      personaColumns.recordset.forEach(col => {
        console.log(`  ${col.COLUMN_NAME} (${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? '(' + col.CHARACTER_MAXIMUM_LENGTH + ')' : ''}) - ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
    } else {
      console.log('  ⚠️  Tabla Persona no existe');
    }
    
    await pool.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

checkSchema();
